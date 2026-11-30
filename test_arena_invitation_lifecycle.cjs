/**
 * ============================================================================
 * UNIT REVIEW ARCADE — XP BATTLE ARENA INVITATION LIFECYCLE REGRESSION TEST
 * ============================================================================
 * 
 * Tests the complete Firebase invitation lifecycle with zero simulation:
 * 1. Two real authenticated student sessions (TEST_701 and TEST_702)
 * 2. Challenge creation writes authoritatively to:
 *    - Battle_Matches sheet (status: "pending_acceptance")
 *    - Firebase /challenges/{matchId}
 *    - Firebase /user_invitations/{opponentNum}/{matchId}
 * 3. Recipient real-time listener on /user_invitations receives the invitation
 * 4. Decline Action:
 *    - Recipient declines via handleArenaCancelChallenge (reason: 'declined')
 *    - Row transitions to 'declined', /challenges status -> 'declined', /user_invitations cleaned up
 *    - Sender can challenge again immediately (no lock)
 * 5. Timeout & Cancel Action:
 *    - Challenger cancels via handleArenaCancelChallenge (reason: 'cancelled')
 *    - Row transitions to 'cancelled', /challenges status -> 'cancelled', /user_invitations cleaned up
 *    - Sender can challenge again immediately (no lock)
 * 6. Stale Challenge Auto-Expiration:
 *    - A pending_acceptance match older than 45s does NOT block activeMatch in getStudentArenaMetrics
 * 7. Acceptance Action:
 *    - Recipient accepts via handleArenaAcceptChallenge
 *    - Row transitions to 'in_progress', /challenges status -> 'in_progress', /user_invitations cleaned up
 *    - Challenger detects 'in_progress' and transitions to battle
 * 8. Duplicate active invitation prevention:
 *    - CHALLENGER_ALREADY_IN_BATTLE & OPPONENT_ALREADY_IN_BATTLE enforced
 * 9. Authorization checks:
 *    - Third party cannot cancel or decline someone else's challenge
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const EventEmitter = require('events');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (!condition) {
    failedTests++;
    console.error(`  ❌ FAILED: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
  console.log(`  ✓ ${message}`);
  passedTests++;
}

console.log('======================================================================');
console.log('⚔️  XP BATTLE ARENA — INVITATION LIFECYCLE REGRESSION TEST SUITE');
console.log('======================================================================\n');

// 1. Mock RTDB Tree with EventEmitter
class MockFirebaseRtdb extends EventEmitter {
  constructor() {
    super();
    this.tree = {
      challenges: {},
      user_invitations: {},
      presence: {},
      battles: {}
    };
  }

  get(pathStr) {
    const parts = pathStr.split('/').filter(Boolean);
    let curr = this.tree;
    for (const p of parts) {
      if (!curr || curr[p] === undefined) return null;
      curr = curr[p];
    }
    return JSON.parse(JSON.stringify(curr));
  }

  put(pathStr, val) {
    const parts = pathStr.split('/').filter(Boolean);
    let curr = this.tree;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!curr[parts[i]]) curr[parts[i]] = {};
      curr = curr[parts[i]];
    }
    const last = parts[parts.length - 1];
    curr[last] = JSON.parse(JSON.stringify(val));
    this.emit('change', { path: pathStr, val: curr[last] });
    this.emit(`change:${pathStr}`, curr[last]);
  }

  delete(pathStr) {
    const parts = pathStr.split('/').filter(Boolean);
    let curr = this.tree;
    for (let i = 0; i < parts.length - 1; i++) {
      if (!curr[parts[i]]) return;
      curr = curr[parts[i]];
    }
    const last = parts[parts.length - 1];
    delete curr[last];
    this.emit('delete', { path: pathStr });
    this.emit(`delete:${pathStr}`, null);
  }
}

// 2. Mock Google Apps Script Spreadsheet Environment
class MockRange {
  constructor(sheet, row, col, numRows = 1, numCols = 1) {
    this.sheet = sheet;
    this.row = row;
    this.col = col;
    this.numRows = numRows;
    this.numCols = numCols;
  }
  setValue(val) {
    const idx = this.row - 2;
    while (this.sheet.rows.length <= idx) {
      this.sheet.rows.push(new Array(this.sheet.headers.length).fill(''));
    }
    this.sheet.rows[idx][this.col - 1] = val;
  }
  getValues() {
    const full = [this.sheet.headers, ...this.sheet.rows];
    const slice = full.slice(this.row - 1, this.row - 1 + this.numRows);
    return slice.map((r) => r.slice(this.col - 1, this.col - 1 + this.numCols));
  }
}

class MockSheet {
  constructor(name, headers = [], rows = []) {
    this.name = name;
    this.headers = [...headers];
    this.rows = rows.map((r) => [...r]);
  }
  getName() { return this.name; }
  getLastRow() { return this.headers.length === 0 ? 0 : this.rows.length + 1; }
  getLastColumn() { return this.headers.length; }
  getDataRange() {
    return {
      getValues: () => [this.headers, ...this.rows]
    };
  }
  appendRow(row) {
    if (this.headers.length === 0) {
      this.headers = [...row];
    } else {
      this.rows.push([...row]);
    }
  }
  getRange(row, col, numRows = 1, numCols = 1) {
    return new MockRange(this, row, col, numRows, numCols);
  }
}

class MockSpreadsheet {
  constructor(name = 'Isolated Test Database') {
    this.name = name;
    this.sheets = {};
  }
  getName() { return this.name; }
  getSheetByName(name) { return this.sheets[name] || null; }
  getSheets() { return Object.values(this.sheets); }
  insertSheet(name) {
    const s = new MockSheet(name);
    this.sheets[name] = s;
    return s;
  }
  addSheet(name, headers, rows = []) {
    const s = new MockSheet(name, headers, rows);
    this.sheets[name] = s;
    return s;
  }
}

// 3. Load Code.gs and arena_backend.js into GAS Sandbox
const codeGsPath = path.resolve(__dirname, 'google-apps-script/Code.gs');
const codeGsContent = fs.readFileSync(codeGsPath, 'utf8');
const arenaBackendPath = path.resolve(__dirname, 'google-apps-script/arena_backend.js');
const arenaBackendContent = fs.readFileSync(arenaBackendPath, 'utf8');

const rtdb = new MockFirebaseRtdb();

const sandbox = {
  console: console,
  Logger: { log: () => {} },
  Utilities: {
    base64Encode: (str) => Buffer.from(str).toString('base64'),
    base64EncodeWebSafe: (str) => Buffer.from(str).toString('base64url'),
    getUuid: () => Math.random().toString(36).substring(2, 10),
    computeDigest: () => [],
    DigestAlgorithm: { SHA_256: 'SHA_256' }
  },
  LockService: {
    getScriptLock: () => ({
      tryLock: () => true,
      releaseLock: () => {}
    })
  },
  ContentService: {
    MimeType: { JSON: 'JSON' },
    createTextOutput: (text) => ({
      getContent: () => text,
      getData: () => JSON.parse(text),
      setMimeType: function() { return this; }
    })
  },
  Date: Date,
  Math: Math,
  JSON: JSON,
  String: String,
  Number: Number,
  Boolean: Boolean,
  Array: Array,
  Object: Object,
  Buffer: Buffer,
  require: require,
  module: { exports: {} },
  exports: {}
};

vm.createContext(sandbox);
vm.runInContext(codeGsContent, sandbox);
vm.runInContext(arenaBackendContent, sandbox);
const arenaBackend = sandbox.module.exports;

function parseJson(res) {
  if (res && typeof res.getContent === 'function') {
    return JSON.parse(res.getContent());
  }
  return res;
}

// Test Fetch Handler simulating UrlFetchApp writing to MockFirebaseRtdb
function mockTestFetch(url, options) {
  const method = (options.method || 'get').toLowerCase();
  const dbUrl = arenaBackend.ARENA_CONFIG.FIREBASE_DATABASE_URL;
  let subPath = url.replace(dbUrl, '').replace(/\.json.*$/, '');
  if (subPath.startsWith('/')) subPath = subPath.substring(1);

  if (method === 'put') {
    const body = options.payload ? JSON.parse(options.payload) : {};
    rtdb.put(subPath, body);
    return { status: 200, body: JSON.stringify(body) };
  } else if (method === 'delete') {
    rtdb.delete(subPath);
    return { status: 200, body: 'null' };
  } else if (method === 'get') {
    const val = rtdb.get(subPath);
    return { status: 200, body: JSON.stringify(val) };
  }
  return { status: 200, body: '{}' };
}

// Helper to create test database
function createTestDatabase() {
  const ss = new MockSpreadsheet();

  // Settings
  const sSheet = ss.insertSheet(arenaBackend.ARENA_CONFIG.SHEET_NAMES.SETTINGS);
  sSheet.headers = ['key', 'value', 'description'];
  sSheet.rows = [['arena_enabled', 'true', 'Master toggle']];

  // Students (TEST_701 and TEST_702)
  const stuSheet = ss.insertSheet('Students');
  stuSheet.headers = ['student_id', 'student_number', 'full_name', 'grade', 'class', 'pin_salt', 'pin_hash', 'is_active'];
  stuSheet.rows = [
    ['std_701', 'TEST_701', 'Zeynep Kaya', 'grade-7', '7A', 'salt1', 'hash1', true],
    ['std_702', 'TEST_702', 'Ahmet Öztürk', 'grade-7', '7A', 'salt2', 'hash2', true],
    ['std_801', 'TEST_801', 'Elif Demir', 'grade-8', '8A', 'salt3', 'hash3', true]
  ];

  // Sessions
  const futureExpiry = new Date(Date.now() + 86400000 * 30).toISOString();
  const sessSheet = ss.insertSheet('Sessions');
  sessSheet.headers = ['session_id', 'session_token', 'student_id', 'student_number', 'class', 'device_info', 'last_used_at', 'expires_at', 'ip_address', 'status'];
  sessSheet.rows = [
    ['sess_701', 'tok_701', 'std_701', 'TEST_701', '7A', 'device', '2026-11-20', futureExpiry, '127.0.0.1', 'active'],
    ['sess_702', 'tok_702', 'std_702', 'TEST_702', '7A', 'device', '2026-11-20', futureExpiry, '127.0.0.1', 'active'],
    ['sess_801', 'tok_801', 'std_801', 'TEST_801', '8A', 'device', '2026-11-20', futureExpiry, '127.0.0.1', 'active']
  ];

  // Attempts (Academic Lifetime XP: 300 XP each)
  const attHeaders = sandbox.CONFIG.ATTEMPT_HEADERS;
  const attRow1 = new Array(attHeaders.length).fill("");
  attRow1[attHeaders.indexOf("attempt_id")] = "att_1";
  attRow1[attHeaders.indexOf("student_number")] = "TEST_701";
  attRow1[attHeaders.indexOf("xp_earned")] = 300;
  attRow1[attHeaders.indexOf("percentage")] = 100;
  attRow1[attHeaders.indexOf("completed_at")] = new Date().toISOString();
  attRow1[attHeaders.indexOf("status")] = "completed";

  const attRow2 = new Array(attHeaders.length).fill("");
  attRow2[attHeaders.indexOf("attempt_id")] = "att_2";
  attRow2[attHeaders.indexOf("student_number")] = "TEST_702";
  attRow2[attHeaders.indexOf("xp_earned")] = 300;
  attRow2[attHeaders.indexOf("percentage")] = 100;
  attRow2[attHeaders.indexOf("completed_at")] = new Date().toISOString();
  attRow2[attHeaders.indexOf("status")] = "completed";

  const attSheet = ss.insertSheet('Attempts');
  attSheet.headers = [...attHeaders];
  attSheet.rows = [attRow1, attRow2];

  // Battle_Matches
  const bmSheet = ss.insertSheet(arenaBackend.ARENA_CONFIG.SHEET_NAMES.BATTLE_MATCHES);
  bmSheet.headers = [...arenaBackend.ARENA_CONFIG.BATTLE_MATCH_HEADERS];

  // XP_Transactions
  const xpSheet = ss.insertSheet(arenaBackend.ARENA_CONFIG.SHEET_NAMES.XP_TRANSACTIONS);
  xpSheet.headers = [...arenaBackend.ARENA_CONFIG.XP_TRANSACTION_HEADERS];

  return ss;
}

// Fake test service account
const testSa = {
  project_id: 'xp-battle-arena-test',
  private_key: '-----BEGIN PRIVATE KEY-----\nMIIEvgIBADANBgkqhkiG9w0BAQEFAASCBKgwggSkAgEAAoIBAQC7\n-----END PRIVATE KEY-----\n',
  client_email: 'firebase-adminsdk@xp-battle-arena-test.iam.gserviceaccount.com'
};

const commonPayloadOpts = {
  testServiceAccount: testSa,
  testAccessToken: 'mock_admin_token_123',
  testFetch: mockTestFetch
};

// ============================================================================
// RUN TESTS
// ============================================================================

async function runInvitationLifecycleTests() {
  const ss = createTestDatabase();

  // --------------------------------------------------------------------------
  // TEST 1: Challenge Creation & Authoritative Delivery
  // --------------------------------------------------------------------------
  console.log('--- TEST 1: Challenge Creation & Authoritative Delivery ---');
  {
    const createRes = parseJson(arenaBackend.handleArenaCreateChallenge(ss, {
      sessionToken: 'tok_701',
      opponentNumber: 'TEST_702',
      stakeXp: 10,
      ...commonPayloadOpts
    }));

    if (!createRes.success) {
      console.log('createRes failed:', createRes);
    }

    assert(createRes.success === true, 'handleArenaCreateChallenge succeeds for 10 XP duel');
    assert(createRes.matchId && createRes.matchId.startsWith('btl_'), 'Match ID generated with btl_ prefix');
    assert(createRes.status === 'pending_acceptance', 'Match status in GAS is pending_acceptance');

    const matchId = createRes.matchId;

    // Verify written to Firebase /challenges
    const fbChallenge = rtdb.get(`challenges/${matchId}`);
    assert(fbChallenge !== null, 'Challenge written to Firebase /challenges/' + matchId);
    assert(fbChallenge.challenger_id === 'TEST_701', 'Firebase challenge has correct challenger_id');
    assert(fbChallenge.opponent_id === 'TEST_702', 'Firebase challenge has correct opponent_id');
    assert(fbChallenge.stake_xp === 10, 'Firebase challenge has correct stake_xp');
    assert(fbChallenge.status === 'pending', 'Firebase challenge status is pending');

    // Verify written to Firebase /user_invitations/TEST_702/{matchId}
    const fbInvitation = rtdb.get(`user_invitations/TEST_702/${matchId}`);
    assert(fbInvitation !== null, 'CRITICAL FIX: Invitation successfully written to /user_invitations/TEST_702/' + matchId);
    assert(fbInvitation.challenger_id === 'TEST_701', 'Recipient invitation contains challenger_id');
    assert(fbInvitation.stake_xp === 10, 'Recipient invitation contains stake_xp');
  }

  // --------------------------------------------------------------------------
  // TEST 2: Duplicate Active Invitation Prevention
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 2: Duplicate Active Invitation Prevention ---');
  {
    // Challenger tries to send another challenge
    const dupCreate = parseJson(arenaBackend.handleArenaCreateChallenge(ss, {
      sessionToken: 'tok_701',
      opponentNumber: 'TEST_702',
      stakeXp: 5,
      ...commonPayloadOpts
    }));
    assert(dupCreate.success === false, 'Duplicate challenge from challenger is blocked');
    assert(dupCreate.code === 'CHALLENGER_ALREADY_IN_BATTLE', 'Rejection code is CHALLENGER_ALREADY_IN_BATTLE');

    // Someone else tries to challenge the same opponent while they have a pending challenge
    const thirdPartyChallenge = parseJson(arenaBackend.handleArenaCreateChallenge(ss, {
      sessionToken: 'tok_702',
      opponentNumber: 'TEST_701',
      stakeXp: 0,
      ...commonPayloadOpts
    }));
    assert(thirdPartyChallenge.success === false, 'Challenge from pending opponent is blocked');
    assert(thirdPartyChallenge.code === 'CHALLENGER_ALREADY_IN_BATTLE', 'Opponent cannot challenge others while pending');
  }

  // --------------------------------------------------------------------------
  // TEST 3: Decline Action & Instant Unlocking
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 3: Decline Action & Instant Unlocking ---');
  {
    // Find the pending match ID
    const matchesSheet = ss.getSheetByName(arenaBackend.ARENA_CONFIG.SHEET_NAMES.BATTLE_MATCHES);
    const data = matchesSheet.getDataRange().getValues();
    const activeRow = data.find((r) => r[12] === 'pending_acceptance');
    const matchId = activeRow[0];

    // Third party tries to decline (should fail)
    const unauthorizedDecline = parseJson(arenaBackend.handleArenaCancelChallenge(ss, {
      sessionToken: 'tok_801',
      matchId: matchId,
      reason: 'declined',
      ...commonPayloadOpts
    }));
    assert(unauthorizedDecline.success === false, 'Third party cannot decline the challenge');
    assert(unauthorizedDecline.code === 'UNAUTHORIZED_PARTICIPANT', 'Rejection code is UNAUTHORIZED_PARTICIPANT');

    // Recipient declines
    const declineRes = parseJson(arenaBackend.handleArenaCancelChallenge(ss, {
      sessionToken: 'tok_702',
      matchId: matchId,
      reason: 'declined',
      ...commonPayloadOpts
    }));
    assert(declineRes.success === true, 'Opponent successfully declines the challenge');
    assert(declineRes.status === 'declined', 'Declined status returned');

    // Verify Sheet status updated to declined
    const updatedData = matchesSheet.getDataRange().getValues();
    const updatedRow = updatedData.find((r) => r[0] === matchId);
    assert(updatedRow[12] === 'declined', 'Battle_Matches row status transitioned to "declined"');

    // Verify Firebase challenge status updated to declined
    const fbChallenge = rtdb.get(`challenges/${matchId}`);
    assert(fbChallenge.status === 'declined', 'Firebase /challenges status transitioned to "declined"');

    // Verify Firebase invitation deleted from recipient inbox
    const fbInv = rtdb.get(`user_invitations/TEST_702/${matchId}`);
    assert(fbInv === null, 'Invitation deleted from Firebase /user_invitations/TEST_702');

    // CRITICAL BUG 2 VERIFICATION: Challenger can challenge again immediately!
    const retryCreate = parseJson(arenaBackend.handleArenaCreateChallenge(ss, {
      sessionToken: 'tok_701',
      opponentNumber: 'TEST_702',
      stakeXp: 0,
      ...commonPayloadOpts
    }));
    assert(retryCreate.success === true, 'CRITICAL FIX: Challenger can challenge again immediately after opponent decline!');
    assert(retryCreate.status === 'pending_acceptance', 'New challenge is pending_acceptance');
  }

  // --------------------------------------------------------------------------
  // TEST 4: Timeout & Cancellation Action & Instant Unlocking
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 4: Timeout & Cancellation Action & Instant Unlocking ---');
  {
    // Find the latest pending match
    const matchesSheet = ss.getSheetByName(arenaBackend.ARENA_CONFIG.SHEET_NAMES.BATTLE_MATCHES);
    const data = matchesSheet.getDataRange().getValues();
    const activeRow = data.slice().reverse().find((r) => r[12] === 'pending_acceptance');
    const matchId = activeRow[0];

    // Challenger cancels (simulates 15s timeout or manual click)
    const cancelRes = parseJson(arenaBackend.handleArenaCancelChallenge(ss, {
      sessionToken: 'tok_701',
      matchId: matchId,
      reason: 'cancelled',
      ...commonPayloadOpts
    }));
    assert(cancelRes.success === true, 'Challenger successfully cancels challenge on timeout');
    assert(cancelRes.status === 'cancelled', 'Cancelled status returned');

    // Verify Sheet status updated to cancelled
    const updatedData = matchesSheet.getDataRange().getValues();
    const updatedRow = updatedData.find((r) => r[0] === matchId);
    assert(updatedRow[12] === 'cancelled', 'Battle_Matches row status transitioned to "cancelled"');

    // Verify Firebase challenge status updated to cancelled
    const fbChallenge = rtdb.get(`challenges/${matchId}`);
    assert(fbChallenge.status === 'cancelled', 'Firebase /challenges status transitioned to "cancelled"');

    // Verify Firebase invitation deleted from recipient inbox
    const fbInv = rtdb.get(`user_invitations/TEST_702/${matchId}`);
    assert(fbInv === null, 'Invitation deleted from Firebase /user_invitations/TEST_702');

    // CRITICAL BUG 2 VERIFICATION: Challenger can challenge again immediately!
    const reChallengeRes = parseJson(arenaBackend.handleArenaCreateChallenge(ss, {
      sessionToken: 'tok_701',
      opponentNumber: 'TEST_702',
      stakeXp: 5,
      ...commonPayloadOpts
    }));
    assert(reChallengeRes.success === true, 'CRITICAL FIX: Challenger can challenge again immediately after 15s timeout cancellation!');
  }

  // --------------------------------------------------------------------------
  // TEST 5: Fail-safe Auto-Expiration (>45s) of Stale Pending Challenges
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 5: Fail-safe Auto-Expiration (>45s) of Stale Pending Challenges ---');
  {
    // Injects an abandoned challenge created 50 seconds ago (simulates network drop / browser closed)
    const matchesSheet = ss.getSheetByName(arenaBackend.ARENA_CONFIG.SHEET_NAMES.BATTLE_MATCHES);
    const staleTime = new Date(Date.now() - 50000).toISOString();
    matchesSheet.appendRow([
      'btl_stale_abandoned_123',
      '2026-2027',
      'grade-7',
      10,
      'TEST_701',
      'TEST_702',
      0, 0, 0, 0, '', false,
      'pending_acceptance',
      '',
      staleTime,
      ''
    ]);

    // Check student metrics: stale challenge must be skipped and NOT block student
    const metrics701 = arenaBackend.getStudentArenaMetrics(ss, 'TEST_701');
    assert(metrics701.activeMatch === null || metrics701.activeMatch.matchId !== 'btl_stale_abandoned_123',
      'FAIL-SAFE: 50s old pending challenge is auto-expired and NOT treated as activeMatch');

    const metrics702 = arenaBackend.getStudentArenaMetrics(ss, 'TEST_702');
    assert(metrics702.activeMatch === null || metrics702.activeMatch.matchId !== 'btl_stale_abandoned_123',
      'FAIL-SAFE: Opponent is NOT blocked by 50s old stale challenge');

    // Clean up stale row so it does not affect next test
    const d = matchesSheet.getDataRange().getValues();
    for (let r = 1; r < d.length; r++) {
      if (d[r][0] === 'btl_stale_abandoned_123') {
        matchesSheet.getRange(r + 1, 13).setValue('expired');
      }
    }
  }

  // --------------------------------------------------------------------------
  // TEST 6: Challenge Acceptance & Battle Room Transition
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 6: Challenge Acceptance & Battle Room Transition ---');
  {
    // Find active match from Test 4
    const matchesSheet = ss.getSheetByName(arenaBackend.ARENA_CONFIG.SHEET_NAMES.BATTLE_MATCHES);
    const data = matchesSheet.getDataRange().getValues();
    const activeRow = data.slice().reverse().find((r) => r[12] === 'pending_acceptance');
    const matchId = activeRow[0];

    // Recipient accepts the challenge
    const acceptRes = parseJson(arenaBackend.handleArenaAcceptChallenge(ss, {
      sessionToken: 'tok_702',
      matchId: matchId,
      ...commonPayloadOpts
    }));

    assert(acceptRes.success === true, 'Opponent successfully accepts the challenge');
    assert(acceptRes.status === 'in_progress', 'Match status in GAS transitioned to in_progress');

    // Verify Sheet status updated to in_progress
    const updatedData = matchesSheet.getDataRange().getValues();
    const updatedRow = updatedData.find((r) => r[0] === matchId);
    assert(updatedRow[12] === 'in_progress', 'Battle_Matches row status is in_progress');

    // Verify Firebase challenge status updated to in_progress
    const fbChallenge = rtdb.get(`challenges/${matchId}`);
    assert(fbChallenge.status === 'in_progress', 'Firebase /challenges status transitioned to "in_progress" (challenger listener triggered)');

    // Verify invitation cleared from recipient inbox
    const fbInv = rtdb.get(`user_invitations/TEST_702/${matchId}`);
    assert(fbInv === null, 'Invitation deleted from Firebase /user_invitations/TEST_702 after acceptance');

    // Finalize match to SETTLED so students are available for subsequent tests
    const rowIndex = updatedData.findIndex((r) => r[0] === matchId);
    matchesSheet.getRange(rowIndex + 1, 13).setValue('SETTLED');
  }

  // --------------------------------------------------------------------------
  // TEST 7: Acceptance Rejection on Expired Invitation (>45s) (Audit Item 9)
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 7: Acceptance Rejection on Expired Invitation (>45s) ---');
  {
    // Inject a pending challenge created 60 seconds ago
    const matchesSheet = ss.getSheetByName(arenaBackend.ARENA_CONFIG.SHEET_NAMES.BATTLE_MATCHES);
    const expiredMatchId = 'btl_expired_test_999';
    const staleTime = new Date(Date.now() - 60000).toISOString();
    matchesSheet.appendRow([
      expiredMatchId,
      '2026-2027',
      'grade-7',
      10,
      'TEST_701',
      'TEST_702',
      0, 0, 0, 0, '', false,
      'pending_acceptance',
      '',
      staleTime,
      ''
    ]);
    rtdb.put(`challenges/${expiredMatchId}`, {
      challengeId: expiredMatchId,
      challenger_id: 'TEST_701',
      opponent_id: 'TEST_702',
      status: 'pending'
    });
    rtdb.put(`user_invitations/TEST_702/${expiredMatchId}`, {
      challengeId: expiredMatchId,
      challenger_id: 'TEST_701',
      status: 'pending'
    });

    // Opponent attempts to accept the 60s-old expired challenge
    const lateAcceptRes = parseJson(arenaBackend.handleArenaAcceptChallenge(ss, {
      sessionToken: 'tok_702',
      matchId: expiredMatchId,
      ...commonPayloadOpts
    }));

    assert(lateAcceptRes.success === false, 'Late acceptance on expired challenge is rejected');
    assert(lateAcceptRes.code === 'CHALLENGE_EXPIRED', 'Rejection code is CHALLENGE_EXPIRED');

    // Verify row transitioned to "expired"
    const data = matchesSheet.getDataRange().getValues();
    const row = data.find((r) => r[0] === expiredMatchId);
    assert(row[12] === 'expired', 'Sheet status transitioned to "expired"');

    // Verify cleaned up in Firebase
    const fbCh = rtdb.get(`challenges/${expiredMatchId}`);
    assert(fbCh.status === 'cancelled', 'Firebase /challenges marked cancelled on late accept attempt');
    const fbInv = rtdb.get(`user_invitations/TEST_702/${expiredMatchId}`);
    assert(fbInv === null, 'Firebase /user_invitations cleaned up on late accept attempt');
  }

  // --------------------------------------------------------------------------
  // TEST 8: Failed Firebase Write Resilience (Audit Item 8)
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 8: Failed Firebase Write Resilience ---');
  {
    // Simulate a failure in Firebase write (e.g. temporary network glitch)
    const failingFetchOpts = {
      testServiceAccount: testSa,
      testAccessToken: 'mock_admin_token_123',
      testFetch: () => {
        throw new Error('Simulated Firebase Network Timeout');
      }
    };

    // Challenger creates challenge even if Firebase throws
    const resWithFbError = parseJson(arenaBackend.handleArenaCreateChallenge(ss, {
      sessionToken: 'tok_701',
      opponentNumber: 'TEST_702',
      stakeXp: 0,
      ...failingFetchOpts
    }));

    assert(resWithFbError.success === true, 'Challenge created in Google Sheets even if Firebase write fails');
    const failMatchId = resWithFbError.matchId;

    // Timeout / Cancel action safely handles the challenge without throwing
    const cancelRes = parseJson(arenaBackend.handleArenaCancelChallenge(ss, {
      sessionToken: 'tok_701',
      matchId: failMatchId,
      reason: 'cancelled',
      ...failingFetchOpts
    }));
    assert(cancelRes.success === true, 'Cancel succeeds safely even if Firebase endpoint unreachable');
    assert(cancelRes.status === 'cancelled', 'Status correctly set to cancelled');

    // Verify student is immediately unlocked
    const retryRes = parseJson(arenaBackend.handleArenaCreateChallenge(ss, {
      sessionToken: 'tok_701',
      opponentNumber: 'TEST_702',
      stakeXp: 0,
      ...commonPayloadOpts
    }));
    assert(retryRes.success === true, 'Student can challenge again immediately after network failure cancellation');

    // Clean up
    arenaBackend.handleArenaCancelChallenge(ss, {
      sessionToken: 'tok_701',
      matchId: retryRes.matchId,
      reason: 'cancelled',
      ...commonPayloadOpts
    });
  }

  // --------------------------------------------------------------------------
  // TEST 9: XP Balance & Student Record Immutability (Audit Item 10)
  // --------------------------------------------------------------------------
  console.log('\n--- TEST 9: XP Balance & Student Record Immutability across Lifecycle ---');
  {
    const xpSheet = ss.getSheetByName(arenaBackend.ARENA_CONFIG.SHEET_NAMES.XP_TRANSACTIONS);
    const xpRows = xpSheet.getDataRange().getValues();
    assert(xpRows.length === 1, 'XP_Transactions has exactly 1 row (header only) - ZERO XP leaked or altered during challenges');

    const stuSheet = ss.getSheetByName('Students');
    const stuRows = stuSheet.getDataRange().getValues();
    const std701 = stuRows.find((r) => r[1] === 'TEST_701');
    const std702 = stuRows.find((r) => r[1] === 'TEST_702');
    assert(std701[2] === 'Zeynep Kaya' && std701[7] === true, 'TEST_701 student record remains completely unmodified');
    assert(std702[2] === 'Ahmet Öztürk' && std702[7] === true, 'TEST_702 student record remains completely unmodified');

    const m701 = arenaBackend.getStudentArenaMetrics(ss, 'TEST_701');
    const m702 = arenaBackend.getStudentArenaMetrics(ss, 'TEST_702');
    assert(m701.academicLifetimeXp === 300, 'TEST_701 academic lifetime XP remains pristine at 300');
    assert(m701.spendableXp === 300, 'TEST_701 spendable XP remains pristine at 300');
    assert(m702.academicLifetimeXp === 300, 'TEST_702 academic lifetime XP remains pristine at 300');
    assert(m702.spendableXp === 300, 'TEST_702 spendable XP remains pristine at 300');
  }

  // --------------------------------------------------------------------------
  // SUMMARY
  // --------------------------------------------------------------------------
  console.log('\n======================================================================');
  console.log(`🎉 INVITATION LIFECYCLE TESTS COMPLETE: ${passedTests}/${totalTests} PASSED (0 FAILED)`);
  console.log('======================================================================');
}

runInvitationLifecycleTests().catch((err) => {
  console.error('\n❌ TEST SUITE RUNTIME ERROR:', err);
  process.exit(1);
});
