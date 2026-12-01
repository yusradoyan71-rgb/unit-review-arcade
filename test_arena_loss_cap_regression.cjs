/**
 * ============================================================================
 * UNIT REVIEW ARCADE — XP BATTLE ARENA LOSS CAP & CONCURRENCY REGRESSION SUITE
 * ============================================================================
 * 
 * Verifies strict daily gross loss cap and challenge concurrency invariants:
 * 1. Initial 20 XP daily loss allowance and available stakes [0, 5, 10, 20]
 * 2. Pre-creation rejection: 20 XP stake blocked when student has 10 XP losses
 * 3. Pre-creation rejection: 10 XP & 20 XP stakes blocked when student has 15 XP losses
 * 4. Pre-acceptance rejection: Challenge cancelled if losses increased prior to acceptance
 * 5. Exact 20 XP cap saturation: all paid stakes [5, 10, 20] blocked; 0 XP friendly allowed
 * 6. Mathematical impossibility: Total gross loss can NEVER exceed 20 XP under any path
 * 7. Settlement defense-in-depth: Clamping effective debit to remaining loss allowance
 * 8. Concurrent challenges prevention: Single Active Match Invariant
 * 9. Daily rollover: Full reset of loss allowance and match count at 00:00 Europe/Istanbul
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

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

// Deterministic clock for reproducible timezone rollover & daily cap testing
const RealDate = Date;
let deterministicNowMs = RealDate.parse('2026-11-27T12:00:00Z');
function setDeterministicNow(isoOrMs) {
  deterministicNowMs = typeof isoOrMs === 'number' ? isoOrMs : RealDate.parse(isoOrMs);
}
const DeterministicDate = new Proxy(RealDate, {
  construct(target, args, newTarget) {
    if (args.length === 0) {
      return Reflect.construct(target, [deterministicNowMs], newTarget);
    }
    return Reflect.construct(target, args, newTarget);
  },
  apply() {
    return new RealDate(deterministicNowMs).toString();
  },
  get(target, prop, receiver) {
    if (prop === 'now') return () => deterministicNowMs;
    return Reflect.get(target, prop, receiver);
  }
});

// Load Code.gs and arena_backend.js into VM context
const codeGsPath = path.resolve(__dirname, 'google-apps-script/Code.gs');
const codeGsContent = fs.readFileSync(codeGsPath, 'utf8');
const arenaBackendPath = path.resolve(__dirname, 'google-apps-script/arena_backend.js');
const arenaBackendContent = fs.readFileSync(arenaBackendPath, 'utf8');

const sandbox = {
  console: console,
  Logger: { log: () => {} },
  Utilities: {
    base64Encode: (str) => Buffer.from(str).toString('base64'),
    base64EncodeWebSafe: (str) => Buffer.from(str).toString('base64url'),
    getUuid: () => Math.random().toString(36).substring(2, 10),
    computeDigest: () => [],
    DigestAlgorithm: { SHA_256: 'SHA_256' },
  },
  LockService: {
    getScriptLock: () => ({
      tryLock: () => true,
      releaseLock: () => {},
    }),
  },
  ContentService: {
    MimeType: { JSON: 'JSON' },
    createTextOutput: (text) => ({
      mimeType: null,
      setMimeType: function(mt) { this.mimeType = mt; return this; },
      getContent: () => text,
    }),
  },
  Date: DeterministicDate,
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

// Mock Spreadsheet Implementation
class MockSheet {
  constructor(name, headers = [], rows = []) {
    this._name = name;
    this.headers = [...headers];
    this.rows = rows.map(r => [...r]);
  }
  getName() { return this._name; }
  getDataRange() {
    const full = [this.headers, ...this.rows];
    return { getValues: () => full.map(r => [...r]) };
  }
  appendRow(row) {
    if (this.headers.length === 0) this.headers = [...row];
    else this.rows.push([...row]);
  }
  getRange(row, col, numRows = 1, numCols = 1) {
    return {
      setValue: (val) => {
        const rIdx = row - 2;
        if (rIdx >= 0 && this.rows[rIdx]) {
          this.rows[rIdx][col - 1] = val;
        }
      },
      getValues: () => [[this.rows[row - 2] ? this.rows[row - 2][col - 1] : '']]
    };
  }
}

class MockSpreadsheet {
  constructor() { this.sheets = {}; }
  getSheetByName(name) { return this.sheets[name] || null; }
  insertSheet(name) {
    const s = new MockSheet(name);
    this.sheets[name] = s;
    return s;
  }
  addSheet(name, headers, rows) {
    const s = new MockSheet(name, headers, rows);
    this.sheets[name] = s;
    return s;
  }
}

function parseJson(res) {
  if (res && typeof res.getContent === 'function') {
    return JSON.parse(res.getContent());
  }
  return res;
}

function createFreshTestDb() {
  const ss = new MockSpreadsheet();
  
  // Settings
  ss.addSheet('Settings', ['key', 'value', 'description'], [
    ['arena_enabled', 'true', 'Master toggle']
  ]);

  // Students (Grade 7 students)
  ss.addSheet('Students', [
    'student_id', 'student_number', 'full_name', 'grade', 'class', 'pin_salt', 'pin_hash', 'is_active'
  ], [
    ['s1', 'TEST_701', 'Zeynep Test', 'grade-7', '7A', 'salt', 'hash', true],
    ['s2', 'TEST_702', 'Ali Test', 'grade-7', '7A', 'salt', 'hash', true],
    ['s3', 'TEST_703', 'Can Test', 'grade-7', '7A', 'salt', 'hash', true]
  ]);

  // Attempts (Initial Lifetime Academic XP: 500 XP each)
  const attHeaders = ['attempt_id', 'student_number', 'status', 'xp_earned', 'percentage', 'completed_at'];
  ss.addSheet('Attempts', attHeaders, [
    ['att_1', 'TEST_701', 'completed', 500, 100, new DeterministicDate().toISOString()],
    ['att_2', 'TEST_702', 'completed', 500, 100, new DeterministicDate().toISOString()],
    ['att_3', 'TEST_703', 'completed', 500, 100, new DeterministicDate().toISOString()]
  ]);

  // Battle_Matches
  ss.addSheet(arenaBackend.ARENA_CONFIG.SHEET_NAMES.BATTLE_MATCHES, arenaBackend.ARENA_CONFIG.BATTLE_MATCH_HEADERS, []);

  // XP_Transactions
  ss.addSheet(arenaBackend.ARENA_CONFIG.SHEET_NAMES.XP_TRANSACTIONS, arenaBackend.ARENA_CONFIG.XP_TRANSACTION_HEADERS, []);

  return ss;
}

// Attach helpers to sandbox
const helpers = {
  getSheetRobust: (ss, name) => ss.getSheetByName(name),
  getOrCreateSheet: (ss, name) => ss.getSheetByName(name) || ss.insertSheet(name),
  getSheetColumnMap: (sheet, headers) => {
    const map = {};
    sheet.headers.forEach((h, i) => { map[h] = i + 1; });
    return map;
  },
  createJsonResponse: (obj) => obj,
  getLevelFromXp: (xp) => ({ level: 5, title: 'Master' }),
  CONFIG: {
    SHEET_NAMES: { STUDENTS: 'Students' },
    STUDENT_HEADERS: ['student_number', 'full_name', 'class', 'grade', 'is_active'],
    ATTEMPT_HEADERS: ['attempt_id', 'student_number', 'status', 'xp_earned', 'percentage', 'completed_at'],
    ACADEMIC_YEAR: '2026-2027'
  }
};
Object.assign(sandbox, helpers);

// Mock student sessions
function mockSession(studentNumber) {
  sandbox.validateSessionAndGetStudent = () => ({
    success: true,
    studentNumber: studentNumber,
    grade: 'grade-7',
    displayName: studentNumber + ' Name'
  });
}

console.log('======================================================================');
console.log('🛡️ XP BATTLE ARENA — DAILY LOSS CAP & CONCURRENCY REGRESSION SUITE');
console.log('======================================================================\n');

// ============================================================================
// 1. Initial State: 20 XP Allowance & Stake Availability
// ============================================================================
console.log('--- 1. Initial State: 20 XP Allowance & Stake Availability ---');
{
  const ss = createFreshTestDb();
  const m702 = arenaBackend.getStudentArenaMetrics(ss, 'TEST_702');
  assert(m702.todayGrossLossXp === 0, 'Initial gross loss is 0 XP');
  assert(m702.remainingLossAllowance === 20, 'Initial daily loss allowance is 20 XP');
  assert(JSON.stringify(m702.availableStakes) === JSON.stringify([0, 5, 10, 20]), 'All stakes [0, 5, 10, 20] are initially available');
}

// ============================================================================
// 2. Pre-Creation Gate: 10 XP Loss Blocks 20 XP Match
// ============================================================================
console.log('\n--- 2. Cumulative Losses: 10 XP Loss Blocks 20 XP Match ---');
{
  const ss = createFreshTestDb();
  mockSession('TEST_701');
  
  // Match 1: 10 XP stake. TEST_701 wins, TEST_702 loses 10 XP.
  const create1 = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_702', stakeXp: 10 }));
  assert(create1.success === true, '10 XP challenge created');
  
  mockSession('TEST_702');
  const accept1 = parseJson(arenaBackend.handleArenaAcceptChallenge(ss, { matchId: create1.matchId }));
  assert(accept1.success === true, '10 XP challenge accepted');
  
  // Settle Match 1 (TEST_702 loses)
  const settle1 = arenaBackend.handleBattleArenaSettleMatch(ss, {
    matchId: create1.matchId,
    p1Score: 10, p2Score: 8,
    p1TotalTimeMs: 1000, p2TotalTimeMs: 1200
  });
  assert(settle1.p2XpChange === -10, 'TEST_702 debited -10 XP');

  // Verify TEST_702 metrics after Match 1
  const m702 = arenaBackend.getStudentArenaMetrics(ss, 'TEST_702');
  assert(m702.todayGrossLossXp === 10, 'TEST_702 todayGrossLossXp is 10 XP');
  assert(m702.remainingLossAllowance === 10, 'TEST_702 remaining loss allowance is 10 XP (20 - 10)');
  assert(JSON.stringify(m702.availableStakes) === JSON.stringify([0, 5, 10]), 'Available stakes reduced to [0, 5, 10]; 20 XP stake excluded');

  // Challenger attempts to challenge TEST_702 for 20 XP -> PRE-CREATION REJECTION!
  mockSession('TEST_701');
  const reject20 = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_702', stakeXp: 20 }));
  assert(reject20.success === false && reject20.code === 'OPPONENT_GROSS_LOSS_EXCEEDED', 
    'PRE-CREATION REJECTION: 20 XP challenge against TEST_702 rejected (10 lost + 20 stake > 20 cap)');
}

// ============================================================================
// 3. Pre-Creation Gate: 15 XP Loss Blocks 10 XP & 20 XP Matches
// ============================================================================
console.log('\n--- 3. Cumulative Losses: 15 XP Loss Blocks 10 XP & 20 XP Matches ---');
{
  const ss = createFreshTestDb();
  
  // Match 1: 10 XP loss for TEST_702
  mockSession('TEST_701');
  const c1 = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_702', stakeXp: 10 }));
  mockSession('TEST_702');
  arenaBackend.handleArenaAcceptChallenge(ss, { matchId: c1.matchId });
  arenaBackend.handleBattleArenaSettleMatch(ss, { matchId: c1.matchId, p1Score: 10, p2Score: 8, p1TotalTimeMs: 1000, p2TotalTimeMs: 1200 });

  // Match 2: 5 XP loss for TEST_702 (allowed: 10 + 5 = 15 <= 20)
  mockSession('TEST_701');
  const c2 = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_702', stakeXp: 5 }));
  assert(c2.success === true, '5 XP challenge created when loss is 10 XP (10 + 5 = 15 <= 20)');
  mockSession('TEST_702');
  arenaBackend.handleArenaAcceptChallenge(ss, { matchId: c2.matchId });
  arenaBackend.handleBattleArenaSettleMatch(ss, { matchId: c2.matchId, p1Score: 10, p2Score: 8, p1TotalTimeMs: 1000, p2TotalTimeMs: 1200 });

  // Verify TEST_702 metrics after Match 2
  const m702 = arenaBackend.getStudentArenaMetrics(ss, 'TEST_702');
  assert(m702.todayGrossLossXp === 15, 'TEST_702 todayGrossLossXp is exactly 15 XP');
  assert(m702.remainingLossAllowance === 5, 'TEST_702 remaining loss allowance is exactly 5 XP (20 - 15)');
  assert(JSON.stringify(m702.availableStakes) === JSON.stringify([0, 5]), 'Available stakes strictly restricted to [0, 5]');

  // TEST_702 attempts to challenge with 10 XP -> PRE-CREATION REJECTION!
  mockSession('TEST_702');
  const rejectSelf10 = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_701', stakeXp: 10 }));
  assert(rejectSelf10.success === false && rejectSelf10.code === 'GROSS_LOSS_LIMIT_EXCEEDED',
    'PRE-CREATION REJECTION: 10 XP challenge rejected for TEST_702 (15 lost + 10 stake = 25 > 20 cap)');

  // TEST_702 attempts to challenge with 20 XP -> PRE-CREATION REJECTION!
  const rejectSelf20 = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_701', stakeXp: 20 }));
  assert(rejectSelf20.success === false && rejectSelf20.code === 'GROSS_LOSS_LIMIT_EXCEEDED',
    'PRE-CREATION REJECTION: 20 XP challenge rejected for TEST_702 (15 lost + 20 stake = 35 > 20 cap)');

  // Opponent attempts to challenge TEST_702 with 10 XP -> PRE-CREATION REJECTION!
  mockSession('TEST_701');
  const rejectOpp10 = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_702', stakeXp: 10 }));
  assert(rejectOpp10.success === false && rejectOpp10.code === 'OPPONENT_GROSS_LOSS_EXCEEDED',
    'PRE-CREATION REJECTION: Opponent cannot challenge TEST_702 for 10 XP (exceeds TEST_702 loss allowance)');
}

// ============================================================================
// 4. Pre-Acceptance Gate: Match Cancelled if Loss Allowance Decreased
// ============================================================================
console.log('\n--- 4. Pre-Acceptance Gate: Challenge Cancelled Prior to Acceptance ---');
{
  const ss = createFreshTestDb();
  
  // Student TEST_702 has 10 XP losses.
  mockSession('TEST_701');
  const c1 = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_702', stakeXp: 10 }));
  mockSession('TEST_702');
  arenaBackend.handleArenaAcceptChallenge(ss, { matchId: c1.matchId });
  arenaBackend.handleBattleArenaSettleMatch(ss, { matchId: c1.matchId, p1Score: 10, p2Score: 8, p1TotalTimeMs: 1000, p2TotalTimeMs: 1200 });

  // TEST_701 sends a 10 XP challenge to TEST_702 (allowed at creation time: 10 + 10 = 20 <= 20)
  mockSession('TEST_701');
  const pendingChallenge = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_702', stakeXp: 10 }));
  assert(pendingChallenge.success === true, '10 XP challenge created while remaining allowance is 10 XP');

  // SIMULATION: Prior to accepting, an external adjustment/loss of 5 XP occurs for TEST_702
  const xpTxSheet = ss.getSheetByName(arenaBackend.ARENA_CONFIG.SHEET_NAMES.XP_TRANSACTIONS);
  xpTxSheet.appendRow(['tx_adj', 'idemp_adj', '2026-2027', 'TEST_702', -5, 485, 'battle_loss', 'btl_ext', 'TEST_703', new DeterministicDate().toISOString(), 'POSTED']);

  // Now TEST_702 has lost 10 + 5 = 15 XP! Remaining allowance is only 5 XP!
  const m702BeforeAccept = arenaBackend.getStudentArenaMetrics(ss, 'TEST_702');
  assert(m702BeforeAccept.todayGrossLossXp === 15, 'TEST_702 todayGrossLossXp is 15 XP');
  assert(m702BeforeAccept.remainingLossAllowance === 5, 'Remaining allowance is 5 XP');

  // Now TEST_702 attempts to accept the pending 10 XP challenge -> PRE-ACCEPTANCE REJECTION!
  mockSession('TEST_702');
  const acceptAttempt = parseJson(arenaBackend.handleArenaAcceptChallenge(ss, { matchId: pendingChallenge.matchId }));
  assert(acceptAttempt.success === false && acceptAttempt.code === 'GROSS_LOSS_LIMIT_EXCEEDED',
    'PRE-ACCEPTANCE REJECTION: Acceptance rejected because 15 lost + 10 stake = 25 > 20 cap');

  // Verify match was cancelled in Battle_Matches sheet
  const matchesSheet = ss.getSheetByName(arenaBackend.ARENA_CONFIG.SHEET_NAMES.BATTLE_MATCHES);
  const matchRows = matchesSheet.getDataRange().getValues();
  const lastMatch = matchRows[matchRows.length - 1];
  assert(lastMatch[12] === 'cancelled_loss_limit', 'Match status in database transitioned to "cancelled_loss_limit"');
}

// ============================================================================
// 5. Exact 20 XP Cap Saturation: Only 0 XP Friendly Battles Permitted
// ============================================================================
console.log('\n--- 5. Exact 20 XP Cap Saturation: Only 0 XP Friendly Allowed ---');
{
  const ss = createFreshTestDb();
  
  // Two 10 XP matches lost by TEST_702 -> exactly 20 XP lost
  for (let i = 1; i <= 2; i++) {
    mockSession('TEST_701');
    const c = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_702', stakeXp: 10 }));
    mockSession('TEST_702');
    arenaBackend.handleArenaAcceptChallenge(ss, { matchId: c.matchId });
    arenaBackend.handleBattleArenaSettleMatch(ss, { matchId: c.matchId, p1Score: 10, p2Score: 8, p1TotalTimeMs: 1000, p2TotalTimeMs: 1200 });
  }

  const m702 = arenaBackend.getStudentArenaMetrics(ss, 'TEST_702');
  assert(m702.todayGrossLossXp === 20, 'TEST_702 todayGrossLossXp reached EXACTLY 20 XP cap');
  assert(m702.remainingLossAllowance === 0, 'Remaining loss allowance is exactly 0 XP');
  assert(JSON.stringify(m702.availableStakes) === JSON.stringify([0]), 'Available stakes strictly restricted to [0] (Friendly ONLY)');

  // All paid stakes [5, 10, 20] are rejected
  [5, 10, 20].forEach(stake => {
    mockSession('TEST_701');
    const res = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_702', stakeXp: stake }));
    assert(res.success === false && res.code === 'OPPONENT_GROSS_LOSS_EXCEEDED', `Paid stake ${stake} XP is rejected against student with 20 XP losses`);
  });

  // 0 XP Friendly Battle is STILL ALLOWED!
  mockSession('TEST_701');
  const friendlyChallenge = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_702', stakeXp: 0 }));
  assert(friendlyChallenge.success === true, '0 XP Friendly Battle successfully created even after 20 XP loss cap reached');
  
  mockSession('TEST_702');
  const friendlyAccept = parseJson(arenaBackend.handleArenaAcceptChallenge(ss, { matchId: friendlyChallenge.matchId }));
  assert(friendlyAccept.success === true, '0 XP Friendly Battle successfully accepted');
}

// ============================================================================
// 6. Settlement Defense-in-Depth Clamping (Mathematical Impossibility)
// ============================================================================
console.log('\n--- 6. Settlement Defense-in-Depth Clamping (Mathematical Impossibility) ---');
{
  const ss = createFreshTestDb();
  
  // Seed a student with 18 XP in losses (only 2 XP allowance remaining)
  const xpTxSheet = ss.getSheetByName(arenaBackend.ARENA_CONFIG.SHEET_NAMES.XP_TRANSACTIONS);
  xpTxSheet.appendRow(['tx_seed', 'idemp_seed', '2026-2027', 'TEST_702', -18, 482, 'battle_loss', 'btl_seed', 'TEST_701', new DeterministicDate().toISOString(), 'POSTED']);

  // Suppose an anomalous 20 XP match reached in_progress
  const matchesSheet = ss.getSheetByName(arenaBackend.ARENA_CONFIG.SHEET_NAMES.BATTLE_MATCHES);
  matchesSheet.appendRow(['btl_anomaly', '2026-2027', 'grade-7', 20, 'TEST_701', 'TEST_702', 0, 0, 0, 0, '', false, 'in_progress', '', new DeterministicDate().toISOString(), '']);

  // Settle the anomalous match
  const settleAnomaly = arenaBackend.handleBattleArenaSettleMatch(ss, {
    matchId: 'btl_anomaly',
    p1Score: 10, p2Score: 8,
    p1TotalTimeMs: 1000, p2TotalTimeMs: 1200
  });

  // Defense-in-depth: effectiveStake MUST be clamped to remaining allowance (2 XP)!
  assert(settleAnomaly.p2XpChange === -2, 'DEFENSE-IN-DEPTH: Loser debit clamped to remaining allowance (-2 XP, not -20 XP)');
  assert(settleAnomaly.p1XpChange === 2, 'DEFENSE-IN-DEPTH: Winner credit clamped to effective stake (+2 XP, zero leakage)');
  assert(settleAnomaly.p1XpChange + settleAnomaly.p2XpChange === 0, 'XP Conservation: Net delta is exactly 0');

  const m702Final = arenaBackend.getStudentArenaMetrics(ss, 'TEST_702');
  assert(m702Final.todayGrossLossXp === 20, 'Gross losses are mathematically bounded: 18 + 2 = EXACTLY 20 XP (never 38 XP)');
}

// ============================================================================
// 7. Concurrent Challenges & Single Active Match Invariant
// ============================================================================
console.log('\n--- 7. Concurrent Challenges & Single Active Match Invariant ---');
{
  const ss = createFreshTestDb();
  
  // TEST_701 sends challenge to TEST_702
  mockSession('TEST_701');
  const c1 = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_702', stakeXp: 10 }));
  assert(c1.success === true, 'TEST_701 created challenge for TEST_702');

  // Concurrent Attempt A: TEST_701 tries to create another challenge to TEST_703
  const c1Duplicate = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_703', stakeXp: 10 }));
  assert(c1Duplicate.success === false && c1Duplicate.code === 'CHALLENGER_ALREADY_IN_BATTLE',
    'CONCURRENCY BLOCKED: Challenger cannot create simultaneous second challenge');

  // Concurrent Attempt B: Third student TEST_703 tries to challenge TEST_702
  mockSession('TEST_703');
  const cTargetBusy = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_702', stakeXp: 10 }));
  assert(cTargetBusy.success === false && cTargetBusy.code === 'OPPONENT_ALREADY_IN_BATTLE',
    'CONCURRENCY BLOCKED: Opponent cannot be challenged by another student while having a pending challenge');

  // Once match is in_progress, neither participant can create or receive challenges
  mockSession('TEST_702');
  arenaBackend.handleArenaAcceptChallenge(ss, { matchId: c1.matchId });

  mockSession('TEST_703');
  const cInBattle = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_701', stakeXp: 10 }));
  assert(cInBattle.success === false && cInBattle.code === 'OPPONENT_ALREADY_IN_BATTLE',
    'CONCURRENCY BLOCKED: Player in active battle cannot receive challenges');

  mockSession('TEST_701');
  const cSendFromBattle = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_703', stakeXp: 10 }));
  assert(cSendFromBattle.success === false && cSendFromBattle.code === 'CHALLENGER_ALREADY_IN_BATTLE',
    'CONCURRENCY BLOCKED: Player in active battle cannot send challenges');
}

// ============================================================================
// 8. Daily Rollover (Europe/Istanbul UTC+3)
// ============================================================================
console.log('\n--- 8. Daily Rollover (Europe/Istanbul UTC+3) ---');
{
  setDeterministicNow('2026-11-27T12:00:00Z');
  const ss = createFreshTestDb();
  
  // Student loses 20 XP on deterministic reference day (2026-11-27)
  mockSession('TEST_701');
  const c1 = parseJson(arenaBackend.handleArenaCreateChallenge(ss, { opponentNumber: 'TEST_702', stakeXp: 20 }));
  mockSession('TEST_702');
  arenaBackend.handleArenaAcceptChallenge(ss, { matchId: c1.matchId });
  arenaBackend.handleBattleArenaSettleMatch(ss, { matchId: c1.matchId, p1Score: 10, p2Score: 8, p1TotalTimeMs: 1000, p2TotalTimeMs: 1200 });

  const mToday = arenaBackend.getStudentArenaMetrics(ss, 'TEST_702');
  assert(mToday.todayGrossLossXp === 20, 'Today (2026-11-27) gross loss is 20 XP');
  assert(mToday.remainingLossAllowance === 0, 'Today loss allowance is 0 XP');
  assert(mToday.todayMatchCount === 1, 'Today match count is 1');

  // Advance deterministic clock past midnight Europe/Istanbul (2026-11-28T00:00:01+03:00)
  setDeterministicNow('2026-11-28T00:00:01+03:00');
  const mTomorrow = arenaBackend.getStudentArenaMetrics(ss, 'TEST_702');
  assert(mTomorrow.todayGrossLossXp === 0, 'Tomorrow (2026-11-28) gross loss resets to 0 XP');
  assert(mTomorrow.remainingLossAllowance === 20, 'Tomorrow loss allowance fully restored to 20 XP');
  assert(mTomorrow.todayMatchCount === 0, 'Tomorrow match count resets to 0');
  assert(mTomorrow.remainingMatches === 5, 'Tomorrow match limit fully restored to 5');
  assert(JSON.stringify(mTomorrow.availableStakes) === JSON.stringify([0, 5, 10, 20]), 'Tomorrow all stakes [0, 5, 10, 20] are fully restored');
}

console.log('\n======================================================================');
console.log(`🏁 LOSS CAP REGRESSION SUITE COMPLETE: ${passedTests}/${totalTests} PASSED (${failedTests} FAILED)`);
console.log('======================================================================\n');

if (failedTests > 0) process.exit(1);
