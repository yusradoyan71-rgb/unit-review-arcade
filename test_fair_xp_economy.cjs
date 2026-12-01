/**
 * UNIT REVIEW ARCADE — COMPREHENSIVE FAIR XP ECONOMY TEST SUITE
 *
 * Verifies:
 * 1. Question-based XP rules (+2 first correct, +1 recovery after mistake, 0 already mastered, 0 wrong)
 * 2. Canonical question identity resolution & cross-game/MatchIt/MemoryMatch/Wordle/WordConnect deduplication
 * 3. Server-side answer verification against CANONICAL_ANSWER_KEYS (anti-tamper protection)
 * 4. All 9 Games Zone engines server validation (games_zone_complete_attempt) & Coin separation
 * 5. Grade isolation enforcement across Games Zone and Unit Review
 * 6. Idempotency & LockService resilience on complete & retry endpoints
 * 7. Lifetime XP preservation, historical xp <= 0 fallback capture, and post-season 0-XP non-inflation (including Arena!)
 * 8. Dual XP profile & Season XP leaderboard ranking (starts at 0)
 * 9. Teacher section analytics games_zone isolation & student_get_mistakes games_zone exclusion
 * 10. Read-only reconciliation (dryRunFairXpReconciliation), idempotent migration (executeFairXpMigration), and rollback (rollbackFairXpMigration)
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const assert = require('assert');
const { createJiti } = require('jiti');

const ROOT = __dirname;
const jiti = createJiti(ROOT);

console.log('⚖️  Starting Fair XP Economy Comprehensive Test Suite...\n');

// ---------------------------------------------------------------------------
// 1. Mock Spreadsheet & Google Apps Script VM (Code.gs + arena_backend.js)
// ---------------------------------------------------------------------------
function parseA1Notation(a1) {
  const parts = a1.replace(/\$/g, '').split(':');
  function cellToRowCol(cellStr) {
    const match = cellStr.match(/^([A-Z]+)([0-9]+)$/);
    if (!match) throw new Error(`Invalid cell: ${cellStr}`);
    let col = 0;
    for (let i = 0; i < match[1].length; i++) {
      col = col * 26 + (match[1].charCodeAt(i) - 64);
    }
    return { row: parseInt(match[2], 10), col };
  }
  const start = cellToRowCol(parts[0]);
  if (parts.length === 1) return { row: start.row, col: start.col, numRows: 1, numCols: 1 };
  const end = cellToRowCol(parts[1]);
  return {
    row: Math.min(start.row, end.row),
    col: Math.min(start.col, end.col),
    numRows: Math.abs(end.row - start.row) + 1,
    numCols: Math.abs(end.col - start.col) + 1,
  };
}

class MockRange {
  constructor(sheet, row, col, numRows = 1, numCols = 1) {
    this.sheet = sheet;
    this.row = row;
    this.col = col;
    this.numRows = numRows;
    this.numCols = numCols;
  }
  getNumRows() { return this.numRows; }
  getNumColumns() { return this.numCols; }
  merge() { return this; }
  getValues() {
    const out = [];
    for (let r = 0; r < this.numRows; r++) {
      const src = this.sheet.rows[this.row - 1 + r] || [];
      const rowArr = [];
      for (let c = 0; c < this.numCols; c++) {
        const val = src[this.col - 1 + c];
        rowArr.push(val !== undefined ? val : '');
      }
      out.push(rowArr);
    }
    return out;
  }
  getValue() {
    const v = this.getValues();
    return v[0] ? v[0][0] : '';
  }
  setValues(values) {
    this.sheet._writes++;
    for (let r = 0; r < this.numRows; r++) {
      const targetRowIdx = this.row - 1 + r;
      while (this.sheet.rows.length <= targetRowIdx) this.sheet.rows.push([]);
      for (let c = 0; c < this.numCols; c++) {
        this.sheet.rows[targetRowIdx][this.col - 1 + c] = values[r][c];
      }
    }
    return this;
  }
  setValue(val) { return this.setValues([[val]]); }
  setFontWeight() { return this; }
  setFontSize() { return this; }
  setBackground() { return this; }
  setFontColor() { return this; }
  setHorizontalAlignment() { return this; }
  setNumberFormat() { return this; }
}

class MockSheet {
  constructor(name, spreadsheet) {
    this.name = name;
    this.spreadsheet = spreadsheet;
    this.rows = [];
    this._writes = 0;
  }
  getParent() { return this.spreadsheet; }
  setColumnWidth() { return this; }
  getName() { return this.name; }
  getLastRow() { return this.rows.length; }
  getLastColumn() {
    let max = 0;
    for (const r of this.rows) if (r && r.length > max) max = r.length;
    return max;
  }
  getDataRange() {
    return new MockRange(this, 1, 1, Math.max(1, this.getLastRow()), Math.max(1, this.getLastColumn()));
  }
  getRange(a, b, c, d) {
    if (typeof a === 'string') {
      const p = parseA1Notation(a);
      return new MockRange(this, p.row, p.col, p.numRows, p.numCols);
    }
    return new MockRange(this, a, b, c || 1, d || 1);
  }
  appendRow(arr) {
    this.rows.push([...arr]);
    this._writes++;
    return this;
  }
  clear() { this.rows = []; return this; }
  setTabColor() { return this; }
  setFrozenRows() { return this; }
  deleteRow(rowIdx) {
    if (rowIdx >= 1 && rowIdx <= this.rows.length) this.rows.splice(rowIdx - 1, 1);
    return this;
  }
}

class MockSpreadsheet {
  constructor(name = 'Unit Review Arcade [Fair XP Test]') {
    this.name = name;
    this.sheets = {};
    this._insertCount = 0;
  }
  getName() { return this.name; }
  getId() { return 'fair_xp_test_ss'; }
  getSheetByName(n) { return this.sheets[n] || null; }
  getSheets() { return Object.values(this.sheets); }
  insertSheet(n) {
    this._insertCount++;
    const s = new MockSheet(n, this);
    this.sheets[n] = s;
    return s;
  }
  deleteSheet(s) {
    const n = s && typeof s.getName === 'function' ? s.getName() : String(s);
    delete this.sheets[n];
  }
  getTotalWrites() {
    return Object.values(this.sheets).reduce((acc, s) => acc + s._writes, 0);
  }
}

function createGasEnv() {
  const ss = new MockSpreadsheet();
  const propsStore = {};
  const mockLock = {
    lockCalls: 0,
    releaseCalls: 0,
    tryLock() { this.lockCalls++; return true; },
    waitLock() { this.lockCalls++; return true; },
    releaseLock() { this.releaseCalls++; },
  };
  const ctx = {
    console, Date, Math, String, Number, Boolean, Array, Object, JSON,
    Logger: { log: () => {} },
    ContentService: {
      createTextOutput: (text) => ({ text, setMimeType() {}, getContent: () => text }),
      MimeType: { JSON: 'application/json' },
    },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'SHA_256' },
      computeDigest: (_algo, val) => Array.from(crypto.createHash('sha256').update(String(val), 'utf8').digest()),
      newBlob: (str) => ({ getBytes: () => Array.from(Buffer.from(String(str), 'utf8')) }),
      base64Encode: (s) => Buffer.from(s).toString('base64'),
      base64Decode: (s) => Array.from(Buffer.from(s, 'base64')),
      getUuid: () => crypto.randomUUID(),
      formatDate: (d, _tz, fmt) => {
        const dt = new Date(d);
        if (fmt === 'yyyy-MM-dd') return dt.toISOString().split('T')[0];
        return dt.toISOString();
      },
    },
    PropertiesService: {
      getScriptProperties: () => ({
        getProperty: (k) => propsStore[k] || null,
        setProperty: (k, v) => { propsStore[k] = String(v); },
        setProperties: (obj) => { Object.entries(obj).forEach(([k, v]) => { propsStore[k] = String(v); }); },
        deleteProperty: (k) => { delete propsStore[k]; },
        getProperties: () => ({ ...propsStore }),
      }),
    },
    LockService: {
      getScriptLock: () => mockLock,
      getUserLock: () => mockLock,
      getDocumentLock: () => mockLock,
    },
    SpreadsheetApp: {
      getActiveSpreadsheet: () => ss,
      openById: () => ss,
      flush: () => {},
    },
  };
  vm.createContext(ctx);
  const codeGs = fs.readFileSync(path.join(ROOT, 'google-apps-script', 'Code.gs'), 'utf8');
  const arenaJs = fs.readFileSync(path.join(ROOT, 'google-apps-script', 'arena_backend.js'), 'utf8');
  vm.runInContext(codeGs, ctx);
  vm.runInContext(arenaJs, ctx);

  function callDoPost(payload) {
    const out = ctx.doPost({ postData: { contents: JSON.stringify(payload) } });
    return JSON.parse(out.getContent());
  }

  return { ss, ctx, callDoPost, propsStore, mockLock };
}

let passed = 0;
function check(cond, msg) {
  assert(cond, msg);
  passed++;
  console.log(`  ✓ ${msg}`);
}

// ---------------------------------------------------------------------------
// TEST 1: Frontend Question Identity Registry & TS Modules
// ---------------------------------------------------------------------------
console.log('--- TEST 1: Canonical Question Identity & Deduplication ---');
const qIdMod = jiti('./src/utils/questionIdentity.ts');
const compatMod = jiti('./src/utils/questionBankCompat.ts');
const gzServiceMod = jiti('./src/services/gamesZoneService.ts');

// Scoped Match It pair IDs never collide across games
const pUnit = qIdMod.normalizeMatchPairId('g7-u1-match', 'p1');
const pGenEng = qIdMod.normalizeMatchPairId('ge_g7_voc_01', 'p1');
check(pUnit === 'g7-u1-match::p1', 'Unit Review Match It pair p1 scoped properly');
check(pGenEng === 'ge_g7_voc_01::p1', 'General English Match It pair p1 scoped separately');
check(pUnit !== pGenEng, 'Scoped p1 IDs across activities do not collide');

// Word Connect canonical word deduplication
const wcWord1 = qIdMod.resolveCanonicalQuestionId('wc_g7_e_01::WIFI', { parentQuestionId: 'wc_g7_e_01', word: 'WIFI' });
const wcWord2 = qIdMod.resolveCanonicalQuestionId('wc_g8_h_03::WIFI', { parentQuestionId: 'wc_g8_h_03', word: 'WIFI' });
check(wcWord1 === 'wc_word::WIFI' && wcWord2 === 'wc_word::WIFI', 'Word Connect target words resolve to canonical wc_word::WORD');

// QuestionBankCompat scopes match_it pair IDs
const mockMatchBank = compatMod.convertBankItemToAnyQuestion({
  id: 'qb_match_test',
  unitId: 'u1',
  gradeId: 'grade-7',
  questionType: 'match_it',
  prompt: 'Match',
  explanation: '',
  points: 10,
  difficulty: 'medium',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  payload: { pairs: [{ id: 'p1', left: 'upload', right: 'yuklemek' }] },
});
check(mockMatchBank.pairs[0].id === 'qb_match_test::p1', 'questionBankCompat scopes match_it pairs by parent ID');
check(typeof gzServiceMod.GamesZoneService.calculateXpEarned === 'undefined', 'GamesZoneService client-side XP calculator is retired');

// ---------------------------------------------------------------------------
// TEST 2: Historical Balance Preservation, Read-Only Reconciliation & Migration
// ---------------------------------------------------------------------------
console.log('\n--- TEST 2: Legacy Reconciliation, xp<=0 Fallback Snapshot, Migration & Rollback ---');
const env = createGasEnv();
const { ss, ctx, callDoPost } = env;

// Bootstrap default sheets and pre-season students (701, 702, 801)
ctx.setupArcadeDatabase(ss);
ctx.initializeTeacherCredentials('TestMasterSecret123!');
const studentsSheet = ss.getSheetByName('Students');
const attemptsSheet = ss.getSheetByName('Attempts');
const answersSheet = ss.getSheetByName('Answers');
const sHeaders = ctx.CONFIG.STUDENT_HEADERS;
const aHeaders = ctx.CONFIG.ATTEMPT_HEADERS;

function addAttemptRow(overrides) {
  const row = new Array(aHeaders.length).fill('');
  const set = (k, v) => { const idx = aHeaders.indexOf(k); if (idx !== -1) row[idx] = v; };
  set('attempt_id', overrides.attemptId);
  set('session_id', 'sess_legacy');
  set('student_id', overrides.studentId || 'stu_801');
  set('student_number', overrides.studentNumber);
  set('class', overrides.className);
  set('grade_id', overrides.gradeId);
  set('unit_id', overrides.unitId || 'g8-u1');
  set('unit_title', 'Unit 1');
  set('activity_id', overrides.activityId || 'g8-u1-act1');
  set('activity_title', 'Quiz');
  set('game_type', 'quiz_battle');
  set('attempt_number', 1);
  set('score', overrides.score ?? 10);
  set('total_questions', 10);
  set('answered_questions', 10);
  set('correct_answers', overrides.score ?? 10);
  set('incorrect_answers', 10 - (overrides.score ?? 10));
  set('skipped_questions', 0);
  set('percentage', overrides.percentage ?? 100);
  set('started_at', '2026-10-01T10:00:00.000Z');
  set('completed_at', overrides.completedAt || '2026-10-01T10:05:00.000Z');
  set('duration_seconds', 60);
  set('status', 'completed');
  set('xp_earned', overrides.xpEarned);
  attemptsSheet.appendRow(row);
}

// Student 801: 4 legacy attempts with xp_earned=100 PLUS 1 legacy attempt with xp_earned=0 & 100% (=125 fallback)
// Total legacyDisplayedXp = 400 + 125 = 525 XP (> 500 Monster unlock threshold!)
for (let i = 1; i <= 4; i++) {
  addAttemptRow({ attemptId: `att_leg_${i}`, studentNumber: '801', className: '8A', gradeId: 'grade-8', activityId: `g8-u1-a${i}`, xpEarned: 100, percentage: 80 });
}
addAttemptRow({ attemptId: 'att_leg_zero_bug', studentNumber: '801', className: '8A', gradeId: 'grade-8', activityId: 'g8-u1-a5', xpEarned: 0, percentage: 100 });

// Student 802: 6 legacy attempts with xp=125 = 750 XP (Wardrobe unlock threshold!)
for (let i = 1; i <= 6; i++) {
  addAttemptRow({ attemptId: `att_802_${i}`, studentNumber: '802', studentId: 'stu_802', className: '8A', gradeId: 'grade-8', activityId: `g8-u1-a${i}`, xpEarned: 125, percentage: 100 });
}

// Verify pre-migration login & profile for 801
const login801 = callDoPost({ action: 'student_login', studentNumber: '801', pin: '1234' });
check(login801.success === true, 'Student 801 login succeeds pre-migration');
const tok801 = login801.sessionToken;
const preProfile = callDoPost({ action: 'student_get_profile', sessionToken: tok801 });
check(preProfile.profile.fairXpActive === false, 'Fair XP stays INACTIVE after GAS deployment until migration runs');
check(preProfile.profile.totalXp === 525, `Pre-migration displayed XP includes xp<=0 fallback (525, got ${preProfile.profile.totalXp})`);

// Seed pre-migration Games Zone 0-XP row & achievement for 801 -> must NOT add 125 XP fallback!
const gzPreRes = callDoPost({
  action: 'games_zone_complete_attempt',
  sessionToken: tok801,
  attemptId: 'att_pre_mig_gz_801',
  gameId: 'word_ninja',
  gameTitle: 'Word Ninja',
  gradeId: 'grade-8',
  difficulty: 'easy',
  score: 100,
  totalQuestions: 10,
  correctAnswers: 10,
  incorrectAnswers: 0,
  accuracyPercentage: 100,
  durationSeconds: 30,
  completedAt: '2026-11-30T10:00:00.000Z',
  questionOutcomes: [],
});
check(gzPreRes.success === true && gzPreRes.xpEarned === 0, 'Pre-migration GZ deployment gap awards 0 legacy XP');
const preProfileAfterGz = callDoPost({ action: 'student_get_profile', sessionToken: tok801 });
check(preProfileAfterGz.profile.totalXp === 525, `Pre-migration GZ attempt does not trigger 125 XP fallback (got ${preProfileAfterGz.profile.totalXp})`);

const achSheet = ctx.getOrCreateSheet(ss, ctx.CONFIG.SHEET_NAMES.ACHIEVEMENTS);
if (achSheet.getLastRow() === 0) ctx.setupSheetHeaders(achSheet, ctx.CONFIG.ACHIEVEMENT_HEADERS, '#1e293b', '#eab308');
achSheet.appendRow(['ach_seed_801', 'stu_801', '801', '8A', 'first_game', 'First Steps', '2026-10-01T10:05:00.000Z', 'att_leg_1']);

const attemptsSnapshotBeforeMig = attemptsSheet.rows.map((r) => [...r]);

// Test dryRunFairXpReconciliation is 100% READ-ONLY
const writesBeforeRecon = ss.getTotalWrites();
const sheetsBeforeRecon = ss.getSheets().length;
const recon = ctx.dryRunFairXpReconciliation(ss);
check(recon.success === true && recon.dryRun === true, 'dryRunFairXpReconciliation succeeds');
check(ss.getTotalWrites() === writesBeforeRecon, 'dryRunFairXpReconciliation performed 0 sheet writes');
check(ss.getSheets().length === sheetsBeforeRecon, 'dryRunFairXpReconciliation created 0 new sheets');
const s801Recon = recon.students.find((s) => s.studentNumber === '801');
check(s801Recon.rawAttemptXpSum === 400 && s801Recon.legacyDisplayedXp === 525 && s801Recon.legacyZeroXpRowCount === 1, 'Reconciliation accurately distinguishes rawAttemptXpSum (400) vs legacyDisplayedXp (525) & zeroXpRows (1)');
check(s801Recon.monsterUnlocked === true && s801Recon.projectedNewSeasonXp === 0, 'Reconciliation detects Monster unlocked (525 >= 500) & Season XP starts at 0');

// Execute Migration
const seasonStartIso = '2026-12-01T00:00:00.000Z';
const mig1 = ctx.executeFairXpMigration(ss, seasonStartIso);
check(mig1.success === true && mig1.baselinesInserted >= 2, 'executeFairXpMigration initializes baselines and activates Fair XP season');

// Verify historical Attempts rows were NEVER mutated by migration
const attemptsSnapshotAfterMig = attemptsSheet.rows.slice(0, attemptsSnapshotBeforeMig.length);
check(JSON.stringify(attemptsSnapshotAfterMig) === JSON.stringify(attemptsSnapshotBeforeMig), 'Migration left all historical Attempts rows completely untouched');

// Verify Idempotency of second migration run
const mig2 = ctx.executeFairXpMigration(ss, seasonStartIso);
check(mig2.success === true && mig2.baselinesInserted === 0, 'Second executeFairXpMigration is idempotent (0 duplicate baselines)');

// Post-migration profile check: Season XP = 0, Lifetime XP = 525 preserved, Achievements preserved!
const postProfile801 = callDoPost({ action: 'student_get_profile', sessionToken: tok801 });
check(postProfile801.profile.fairXpActive === true, 'Profile reports fairXpActive === true');
check(postProfile801.profile.seasonXp === 0, `Student 801 starts New Season XP at 0 (got ${postProfile801.profile.seasonXp})`);
check(postProfile801.profile.totalXp === 525, `Student 801 Lifetime XP preserved at 525 (got ${postProfile801.profile.totalXp})`);
check(postProfile801.profile.achievements.some((a) => a.id === 'first_game' && Boolean(a.unlockedAt)), 'Student 801 existing achievements remain unlocked after migration');

const login802 = callDoPost({ action: 'student_login', studentNumber: '802', pin: '1234' });
const tok802 = login802.sessionToken;
const postProfile802 = callDoPost({ action: 'student_get_profile', sessionToken: tok802 });
check(postProfile802.profile.seasonXp === 0 && postProfile802.profile.totalXp === 750, 'Student 802 Season XP = 0 & Lifetime XP preserved at 750');

// Verify Monster Shop unlock (750 XP) still works using Lifetime XP!
ctx.recordCoinTransaction(ss, '802', '8A', 500, 'seed', 'test_seed', new Date().toISOString());
const purchase802 = callDoPost({ action: 'student_purchase_accessory', sessionToken: tok802, itemId: 'hat_party' });
check(purchase802.success === true, '750 Lifetime XP student retains Monster Wardrobe access even at 0 Season XP');

// ---------------------------------------------------------------------------
// TEST 3: Core Question Mastery Policy (+2 / +1 / 0 / 0) & Server Answer Verification
// ---------------------------------------------------------------------------
console.log('\n--- TEST 3: Question Mastery (+2 / +1 / 0 / 0), Tamper Rejection & Idempotency ---');
const login701 = callDoPost({ action: 'student_login', studentNumber: '701', pin: '1234' });
const tok701 = login701.sessionToken;

// Look up 3 real Grade 7 questions from QuestionBank / Registry
const keysMap = ctx.CANONICAL_ANSWER_KEYS;
const g7QuizIds = Object.keys(keysMap).filter((k) => k.startsWith('g7-u1') && keysMap[k].t === 'm');
check(g7QuizIds.length >= 3, `Found >= 3 Grade 7 MCQ questions in CANONICAL_ANSWER_KEYS (${g7QuizIds.length})`);
const q1 = g7QuizIds[0];
const q2 = g7QuizIds[1];
const q3 = g7QuizIds[2];

// Attempt 1 for Student 701:
// - q1 answered correctly -> +2 XP
// - q2 answered incorrectly -> +0 XP
// - q3 SPOOFED: studentResponse is WRONG, client sends isCorrect: true -> Server MUST reject -> +0 XP!
const start1 = callDoPost({
  action: 'game_start_attempt',
  sessionToken: tok701,
  attemptId: 'att_701_1',
  gradeId: 'grade-7',
  unitId: 'g7-u1',
  unitTitle: 'Unit 1',
  activityId: 'g7-u1-qb',
  activityTitle: 'Quiz Battle 1',
  gameType: 'quiz_battle',
  totalQuestions: 3,
});
check(start1.success === true, 'Student 701 started Attempt 1');

const comp1 = callDoPost({
  action: 'game_complete_attempt',
  sessionToken: tok701,
  attemptId: 'att_701_1',
  score: 2,
  totalQuestions: 3,
  answeredQuestions: 3,
  correctAnswers: 2,
  incorrectAnswers: 1,
  skippedQuestions: 0,
  percentage: 67,
  durationSeconds: 30,
  completedAt: '2026-12-01T12:00:00.000Z',
  finalAnswers: [
    { answerId: 'a1', questionId: q1, questionOrder: 1, questionPrompt: 'Q1', studentResponse: keysMap[q1].a, correctAnswer: keysMap[q1].a, isCorrect: true, timeSpentSeconds: 5 },
    { answerId: 'a2', questionId: q2, questionOrder: 2, questionPrompt: 'Q2', studentResponse: '__wrong_answer__', correctAnswer: keysMap[q2].a, isCorrect: false, timeSpentSeconds: 5 },
    { answerId: 'a3', questionId: q3, questionOrder: 3, questionPrompt: 'Q3', studentResponse: '__tampered_wrong__', correctAnswer: keysMap[q3].a, isCorrect: true, timeSpentSeconds: 5 },
  ],
});

check(comp1.success === true, 'Attempt 1 completed');
check(comp1.gamification.xpEarned === 2, `Only genuinely correct q1 earns +2 XP; wrong q2 & spoofed q3 earn 0 (got ${comp1.gamification.xpEarned})`);
check(comp1.gamification.firstCorrectCount === 1 && comp1.gamification.seasonXp === 2, 'firstCorrectCount === 1 and seasonXp === 2');
check(comp1.gamification.xpPolicyVersion === 'fair_xp_v2', 'xpPolicyVersion === fair_xp_v2');

// Duplicate submission idempotency check
const dupComp1 = callDoPost({
  action: 'game_complete_attempt',
  sessionToken: tok701,
  attemptId: 'att_701_1',
  score: 3,
  totalQuestions: 3,
  percentage: 100,
  durationSeconds: 30,
  completedAt: '2026-12-01T12:00:00.000Z',
  finalAnswers: [
    { answerId: 'a1_dup', questionId: q1, questionOrder: 1, questionPrompt: 'Q1', studentResponse: keysMap[q1].a, correctAnswer: keysMap[q1].a, isCorrect: true, timeSpentSeconds: 5 },
  ],
});
check(dupComp1.success === true && dupComp1.alreadyCompleted === true && dupComp1.gamification.seasonXp === 2, 'Duplicate completion does not double-award XP');

// Attempt 2: Replay q1 (already mastered -> 0 XP) + recover q2 (previously wrong -> +1 XP)!
const start2 = callDoPost({
  action: 'game_start_attempt',
  sessionToken: tok701,
  attemptId: 'att_701_2',
  gradeId: 'grade-7',
  unitId: 'g7-u1',
  unitTitle: 'Unit 1',
  activityId: 'g7-u1-qb',
  activityTitle: 'Quiz Battle 1',
  gameType: 'quiz_battle',
  totalQuestions: 2,
});
const comp2 = callDoPost({
  action: 'game_complete_attempt',
  sessionToken: tok701,
  attemptId: 'att_701_2',
  score: 2,
  totalQuestions: 2,
  answeredQuestions: 2,
  correctAnswers: 2,
  incorrectAnswers: 0,
  skippedQuestions: 0,
  percentage: 100,
  durationSeconds: 20,
  completedAt: '2026-12-01T12:05:00.000Z',
  finalAnswers: [
    { answerId: 'b1', questionId: q1, questionOrder: 1, questionPrompt: 'Q1', studentResponse: keysMap[q1].a, correctAnswer: keysMap[q1].a, isCorrect: true, timeSpentSeconds: 5 },
    { answerId: 'b2', questionId: q2, questionOrder: 2, questionPrompt: 'Q2', studentResponse: keysMap[q2].a, correctAnswer: keysMap[q2].a, isCorrect: true, timeSpentSeconds: 5 },
  ],
});
check(comp2.gamification.xpEarned === 1, `Mastered q1 awards 0 XP, recovered q2 awards +1 XP -> total +1 XP (got ${comp2.gamification.xpEarned})`);
check(comp2.gamification.alreadyMasteredCount === 1 && comp2.gamification.recoveryCorrectCount === 1, 'Breakdown reports alreadyMastered=1, recoveryCorrect=1');
check(comp2.gamification.seasonXp === 3, `Student 701 Season XP is now 3 (got ${comp2.gamification.seasonXp})`);

// Attempt 3: Replay mastered q1 & q2 again -> +0 XP, Unlimited Practice allowed, ZERO xp<=0 inflation!
const start3 = callDoPost({
  action: 'game_start_attempt',
  sessionToken: tok701,
  attemptId: 'att_701_3',
  gradeId: 'grade-7',
  unitId: 'g7-u1',
  unitTitle: 'Unit 1',
  activityId: 'g7-u1-qb',
  activityTitle: 'Quiz Battle 1',
  gameType: 'quiz_battle',
  totalQuestions: 2,
});
const comp3 = callDoPost({
  action: 'game_complete_attempt',
  sessionToken: tok701,
  attemptId: 'att_701_3',
  score: 2,
  totalQuestions: 2,
  answeredQuestions: 2,
  correctAnswers: 2,
  incorrectAnswers: 0,
  skippedQuestions: 0,
  percentage: 100,
  durationSeconds: 18,
  completedAt: '2026-12-01T12:10:00.000Z',
  finalAnswers: [
    { answerId: 'c1', questionId: q1, questionOrder: 1, questionPrompt: 'Q1', studentResponse: keysMap[q1].a, correctAnswer: keysMap[q1].a, isCorrect: true, timeSpentSeconds: 4 },
    { answerId: 'c2', questionId: q2, questionOrder: 2, questionPrompt: 'Q2', studentResponse: keysMap[q2].a, correctAnswer: keysMap[q2].a, isCorrect: true, timeSpentSeconds: 4 },
  ],
});
check(comp3.success === true && comp3.gamification.xpEarned === 0 && comp3.gamification.seasonXp === 3, 'Replay of mastered questions awards 0 XP without blocking gameplay');

// Verify post-season 0-XP row NEVER triggers legacy xp <= 0 fallback in Profile or Arena!
const p701 = callDoPost({ action: 'student_get_profile', sessionToken: tok701 });
check(p701.profile.totalXp === 3 && p701.profile.seasonXp === 3, `0-XP post-season replay did NOT inflate Lifetime XP to 125+ (got ${p701.profile.totalXp})`);
const arena701 = callDoPost({ action: 'arena_get_status', sessionToken: tok701 });
check(arena701.success === true && arena701.metrics.spendableXp === 3, `Arena spendableXp matches exact 3 XP (no 125 XP fallback leak, got ${arena701.metrics.spendableXp})`);

// ---------------------------------------------------------------------------
// TEST 4: Mistake Retry Fair XP (+1 XP recovery once, 0 XP after mastered)
// ---------------------------------------------------------------------------
console.log('\n--- TEST 4: Mistake Retry Recovery & Anti-Tamper ---');
// Student 701 got q3 wrong earlier (spoofed Attempt 1). Retry q3 with WRONG answer -> 0 XP
const retryWrong = callDoPost({
  action: 'student_record_mistake_retry',
  sessionToken: tok701,
  questionId: q3,
  activityId: 'g7-u1-qb',
  unitId: 'g7-u1',
  isCorrect: true, // tampered client flag
  studentResponse: '__still_wrong__',
  correctAnswer: keysMap[q3].a,
  questionPrompt: 'Q3',
});
check(retryWrong.success === true && retryWrong.isCorrect === false && retryWrong.xpAwarded === 0, 'Tampered mistake retry rejected server-side (+0 XP)');

// Retry q3 with ACTUAL correct answer -> +1 XP recovery!
const retryRight = callDoPost({
  action: 'student_record_mistake_retry',
  sessionToken: tok701,
  questionId: q3,
  activityId: 'g7-u1-qb',
  unitId: 'g7-u1',
  isCorrect: true,
  studentResponse: keysMap[q3].a,
  correctAnswer: keysMap[q3].a,
  questionPrompt: 'Q3',
});
check(retryRight.success === true && retryRight.isCorrect === true && retryRight.xpAwarded === 1, `Valid mistake retry recovery awards +1 XP (got ${retryRight.xpAwarded})`);

// Retry q3 AGAIN -> already mastered -> +0 XP!
const retryDup = callDoPost({
  action: 'student_record_mistake_retry',
  sessionToken: tok701,
  questionId: q3,
  activityId: 'g7-u1-qb',
  unitId: 'g7-u1',
  isCorrect: true,
  studentResponse: keysMap[q3].a,
  correctAnswer: keysMap[q3].a,
  questionPrompt: 'Q3',
});
check(retryDup.success === true && retryDup.xpAwarded === 0 && retryDup.seasonXp === 4, 'Second retry of already mastered question awards 0 XP (Season XP = 4)');

// ---------------------------------------------------------------------------
// TEST 5: All 9 Games Zone Engines, Canonical Deduplication & Coin Separation
// ---------------------------------------------------------------------------
console.log('\n--- TEST 5: All 9 Games Zone Engines, Canonical Aliases & Coin Separation ---');
const aliasesMap = ctx.CANONICAL_QUESTION_ALIASES;

// Find one real Grade 7 item from each of the 9 Games Zone banks via registry keys
const gzGamesSamples = [
  { gameId: 'word_ninja', prefix: 'wn_g7_', mkOutcome: (id, spec) => ({ questionId: id, questionOrder: 1, questionPrompt: 'WN', studentResponse: spec.a, correctAnswer: spec.a, isCorrect: true }) },
  { gameId: 'grammar_runner', prefix: 'gr_g7_', mkOutcome: (id, spec) => ({ questionId: id, questionOrder: 1, questionPrompt: 'GR', studentResponse: spec.a, correctAnswer: spec.a, isCorrect: true }) },
  { gameId: 'word_fishing', prefix: 'wf_g7_', mkOutcome: (id, spec) => ({ questionId: id, questionOrder: 1, questionPrompt: 'WF', studentResponse: spec.a, correctAnswer: spec.a, isCorrect: true }) },
  { gameId: 'sentence_tower', prefix: 'st_g7_', mkOutcome: (id, spec) => ({ questionId: id, questionOrder: 1, questionPrompt: 'ST', studentResponse: spec.a[0], correctAnswer: spec.a[0], isCorrect: true }) },
  { gameId: 'grammar_basketball', prefix: 'bb_g7_', mkOutcome: (id, spec) => ({ questionId: id, questionOrder: 1, questionPrompt: 'BB', studentResponse: spec.a, correctAnswer: spec.a, isCorrect: true }) },
  { gameId: 'vocabulary_invaders', prefix: 'vi_g7_', mkOutcome: (id, spec) => ({ questionId: id, questionOrder: 1, questionPrompt: 'VI', studentResponse: spec.a, correctAnswer: spec.a, isCorrect: true }) },
  { gameId: 'memory_match', prefix: 'p_g7_', mkOutcome: (id, spec) => ({ questionId: id, parentQuestionId: 'mm_g7_e_01', questionOrder: 1, questionPrompt: 'MM', studentResponse: `${spec.l} ➔ ${spec.r}`, correctAnswer: `${spec.l} ➔ ${spec.r}`, isCorrect: true }) },
];

function findSampleByPrefix(prefix) {
  for (const rawId of Object.keys(aliasesMap)) {
    if (rawId.startsWith(prefix)) {
      const canon = aliasesMap[rawId];
      if (keysMap[canon]) return { rawId, spec: keysMap[canon] };
    }
  }
  for (const id of Object.keys(keysMap)) {
    if (id.startsWith(prefix)) return { rawId: id, spec: keysMap[id] };
  }
  return null;
}

// Track expected XP starting from 4
let expected701Xp = 4;

for (const cfg of gzGamesSamples) {
  const sample = findSampleByPrefix(cfg.prefix);
  assert(sample, `Missing sample for ${cfg.gameId}`);
  const outcome = cfg.mkOutcome(sample.rawId, sample.spec);
  const res = callDoPost({
    action: 'games_zone_complete_attempt',
    sessionToken: tok701,
    attemptId: `att_test_${cfg.gameId}_1`,
    gameId: cfg.gameId,
    gameTitle: cfg.gameId,
    gradeId: 'grade-7',
    difficulty: 'easy',
    score: 100,
    totalQuestions: 1,
    correctAnswers: 1,
    incorrectAnswers: 0,
    accuracyPercentage: 100,
    durationSeconds: 15,
    completedAt: '2026-12-01T12:15:00.000Z',
    questionOutcomes: [outcome],
  });
  check(res.success === true && res.xpEarned === 2, `Games Zone '${cfg.gameId}' awards +2 XP for verified first correct (${sample.rawId})`);
  expected701Xp += 2;

  // Replay exact same Games Zone attempt / question -> +0 XP!
  const replayRes = callDoPost({
    action: 'games_zone_complete_attempt',
    sessionToken: tok701,
    attemptId: `att_test_${cfg.gameId}_2`,
    gameId: cfg.gameId,
    gameTitle: cfg.gameId,
    gradeId: 'grade-7',
    difficulty: 'easy',
    score: 100,
    totalQuestions: 1,
    correctAnswers: 1,
    incorrectAnswers: 0,
    accuracyPercentage: 100,
    durationSeconds: 12,
    completedAt: '2026-12-01T12:16:00.000Z',
    questionOutcomes: [outcome],
  });
  check(replayRes.success === true && replayRes.xpEarned === 0, `Games Zone '${cfg.gameId}' replay awards +0 XP`);
}

// Test #8: Wordle English + duplicate alias deduction
const weSample = findSampleByPrefix('we_g7_');
assert(weSample, 'Found Wordle G7 sample');
const weRes = callDoPost({
  action: 'games_zone_complete_attempt',
  sessionToken: tok701,
  attemptId: 'att_test_we_1',
  gameId: 'wordle_english',
  gameTitle: 'Wordle English',
  gradeId: 'grade-7',
  difficulty: 'easy',
  score: 140,
  totalQuestions: 1,
  correctAnswers: 1,
  incorrectAnswers: 0,
  accuracyPercentage: 100,
  durationSeconds: 20,
  completedAt: '2026-12-01T12:20:00.000Z',
  questionOutcomes: [{
    questionId: weSample.rawId,
    word: weSample.spec.a.toUpperCase(),
    questionOrder: 1,
    questionPrompt: 'Wordle test',
    studentResponse: weSample.spec.a.toUpperCase(),
    correctAnswer: weSample.spec.a.toUpperCase(),
    isCorrect: true,
  }],
});
check(weRes.success === true && weRes.xpEarned === 2, `Games Zone 'wordle_english' awards +2 XP (${weSample.rawId})`);
expected701Xp += 2;

// Test #9: Word Connect canonical word deduplication (wc_g7_e_01::WORD vs wc_g7_m_02::WORD -> 1 XP only once)
const wcRawKeys = Object.keys(aliasesMap).filter((k) => k.startsWith('wc_g7_') && aliasesMap[k].startsWith('wc_word::'));
const wcCanonGroups = {};
for (const k of wcRawKeys) {
  const c = aliasesMap[k];
  if (!wcCanonGroups[c]) wcCanonGroups[c] = [];
  wcCanonGroups[c].push(k);
}
const dupWcEntry = Object.entries(wcCanonGroups).find(([, list]) => list.length >= 2) || Object.entries(wcCanonGroups)[0];
assert(dupWcEntry, 'Found Word Connect canonical word group');
const [wcCanon, wcAliasList] = dupWcEntry;
const wcWordText = wcCanon.replace('wc_word::', '');
const wcRes1 = callDoPost({
  action: 'games_zone_complete_attempt',
  sessionToken: tok701,
  attemptId: 'att_test_wc_1',
  gameId: 'word_connect',
  gameTitle: 'Word Connect',
  gradeId: 'grade-7',
  difficulty: 'easy',
  score: 120,
  totalQuestions: 1,
  correctAnswers: 1,
  incorrectAnswers: 0,
  accuracyPercentage: 100,
  durationSeconds: 18,
  completedAt: '2026-12-01T12:22:00.000Z',
  questionOutcomes: [{
    questionId: wcAliasList[0],
    parentQuestionId: wcAliasList[0].split('::')[0],
    word: wcWordText,
    questionOrder: 1,
    questionPrompt: 'Word Connect test',
    studentResponse: wcWordText,
    correctAnswer: wcWordText,
    isCorrect: true,
  }],
});
check(wcRes1.success === true && wcRes1.xpEarned === 2, `Word Connect unique word '${wcWordText}' awards +2 XP`);
expected701Xp += 2;

const secondWcRaw = wcAliasList[1] || wcAliasList[0];
const wcRes2 = callDoPost({
  action: 'games_zone_complete_attempt',
  sessionToken: tok701,
  attemptId: 'att_test_wc_2',
  gameId: 'word_connect',
  gameTitle: 'Word Connect',
  gradeId: 'grade-7',
  difficulty: 'medium',
  score: 120,
  totalQuestions: 1,
  correctAnswers: 1,
  incorrectAnswers: 0,
  accuracyPercentage: 100,
  durationSeconds: 14,
  completedAt: '2026-12-01T12:23:00.000Z',
  questionOutcomes: [{
    questionId: secondWcRaw,
    parentQuestionId: secondWcRaw.split('::')[0],
    word: wcWordText,
    questionOrder: 1,
    questionPrompt: 'Word Connect replay puzzle',
    studentResponse: wcWordText,
    correctAnswer: wcWordText,
    isCorrect: true,
  }],
});
check(wcRes2.success === true && wcRes2.xpEarned === 0, `Same canonical Word Connect word '${wcWordText}' across puzzles awards +0 XP`);

// Cross-grade security guard in Games Zone: Grade 7 student blocked from Grade 8 content
const g8Sample = findSampleByPrefix('bb_g8_');
const crossGradeGz = callDoPost({
  action: 'games_zone_complete_attempt',
  sessionToken: tok701,
  attemptId: 'att_test_cross_gz',
  gameId: 'grammar_basketball',
  gameTitle: 'Grammar Basketball',
  gradeId: 'grade-7',
  difficulty: 'easy',
  score: 100,
  totalQuestions: 1,
  correctAnswers: 1,
  incorrectAnswers: 0,
  accuracyPercentage: 100,
  durationSeconds: 10,
  completedAt: '2026-12-01T12:24:00.000Z',
  questionOutcomes: [{
    questionId: g8Sample.rawId,
    questionOrder: 1,
    questionPrompt: 'G8',
    studentResponse: g8Sample.spec.a,
    correctAnswer: g8Sample.spec.a,
    isCorrect: true,
  }],
});
check(crossGradeGz.success === false && crossGradeGz.code === 'GRADE_UNAUTHORIZED', 'Grade 7 student submitting Grade 8 Games Zone question is rejected (GRADE_UNAUTHORIZED)');

// Verify Games Zone Coins stay independent of Season XP
const gzCoinRes = callDoPost({
  action: 'student_record_games_zone_coins',
  sessionToken: tok701,
  gameId: 'word_ninja',
  difficulty: 'hard',
  accuracyPercentage: 100,
  correctAnswers: 10,
  attemptId: 'att_test_word_ninja_1',
});
check(gzCoinRes.success === true && gzCoinRes.coinsEarned > 0, `Games Zone Coins awarded independently (+${gzCoinRes.coinsEarned} Coins)`);

const afterAllGzProfile = callDoPost({ action: 'student_get_profile', sessionToken: tok701 });
check(afterAllGzProfile.profile.seasonXp === expected701Xp, `Student 701 Season XP matches exact expected sum (${expected701Xp}, got ${afterAllGzProfile.profile.seasonXp})`);

// ---------------------------------------------------------------------------
// TEST 6: Dual XP Leaderboard, Mistake Isolation & Teacher Analytics Separation
// ---------------------------------------------------------------------------
console.log('\n--- TEST 6: Season Leaderboard, Mistake Isolation & Rollback ---');
const lb8A = callDoPost({ action: 'student_get_leaderboard', sessionToken: tok801, classId: '8A' });
check(lb8A.success === true && lb8A.leaderboard.fairXpActive === true && lb8A.leaderboard.boardType === 'season', 'Leaderboard activates Fair Season mode');
const e801 = lb8A.leaderboard.entries.find((e) => e.isCurrentStudent);
const e802 = lb8A.leaderboard.entries.find((e) => e.displayName.startsWith('Elif')); // 802
check(e801.seasonXp === 0 && e801.totalXp === 525, `801 Leaderboard entry shows seasonXp=0 and preserved totalXp=525`);

// Ensure student_get_mistakes excludes Games Zone attempts
// Record a wrong Games Zone outcome for 701 and check student_get_mistakes
const gzWrong = callDoPost({
  action: 'games_zone_complete_attempt',
  sessionToken: tok701,
  attemptId: 'att_test_gz_wrong_1',
  gameId: 'grammar_basketball',
  gameTitle: 'Grammar Basketball',
  gradeId: 'grade-7',
  difficulty: 'easy',
  score: 0,
  totalQuestions: 1,
  correctAnswers: 0,
  incorrectAnswers: 1,
  accuracyPercentage: 0,
  durationSeconds: 10,
  completedAt: '2026-12-01T12:25:00.000Z',
  questionOutcomes: [{
    questionId: 'bb_g7_e_999',
    questionOrder: 1,
    questionPrompt: 'Wrong GZ Q',
    studentResponse: 'wrong',
    correctAnswer: 'right',
    isCorrect: false,
  }],
});
check(gzWrong.success === true && gzWrong.xpEarned === 0, 'Wrong Games Zone answer awards 0 XP');
const mistakes701 = callDoPost({ action: 'student_get_mistakes', sessionToken: tok701 });
check(mistakes701.success === true && !mistakes701.mistakes.some((m) => m.unitId === 'games_zone'), 'student_get_mistakes keeps Games Zone excluded from curriculum mistakes');

// Teacher section analytics keeps games_zone separate from unitReview
const tLogin = callDoPost({ action: 'teacher_login', passcode: 'TestMasterSecret123!' });
if (tLogin.success && tLogin.teacherToken) {
  const secRes = callDoPost({ action: 'teacher_get_section_analytics', teacherToken: tLogin.teacherToken, filters: { gradeId: 'grade-7' } });
  check(secRes.success === true && secRes.sectionBreakdown.gamesZone && secRes.sectionBreakdown.gamesZone.completedAttempts >= 1, 'teacher_get_section_analytics separates gamesZone from unitReview');
}

// ---------------------------------------------------------------------------
// TEST 7: Security Gate — Fail-Closed Missing Keys, Valid QuestionBank & Cutover Safety
// ---------------------------------------------------------------------------
console.log('\n--- TEST 7: Security Gate — Fail-Closed Keys, QuestionBank & Legacy Cutover ---');

// Seed authoritative QuestionBank rows covering all question formats
const qbHeaders = ctx.CONFIG.QUESTION_BANK_HEADERS;
const qbSheet = ss.getSheetByName(ctx.CONFIG.SHEET_NAMES.QUESTION_BANK) || ss.insertSheet(ctx.CONFIG.SHEET_NAMES.QUESTION_BANK);
if (qbSheet.getLastRow() === 0) qbSheet.appendRow(qbHeaders);
function addQbRow(qId, qType, payloadObj) {
  const row = qbHeaders.map((h) => {
    if (h === 'question_id') return qId;
    if (h === 'grade_id') return 'grade-7';
    if (h === 'unit_id') return 'g7-u1';
    if (h === 'question_type') return qType;
    if (h === 'payload_json') return JSON.stringify(payloadObj);
    if (h === 'status') return 'active';
    return '';
  });
  qbSheet.appendRow(row);
}
addQbRow('qb_mc_sec_1', 'multiple_choice', { prompt: 'MC Q', options: ['Apple', 'Banana'], correctOptionIndex: 1 });
addQbRow('qb_tf_sec_1', 'true_false', { prompt: 'TF Q1', isTrue: true });
addQbRow('qb_tf_sec_tamper', 'true_false', { prompt: 'TF Q2', isTrue: true });
addQbRow('qb_sb_sec_1', 'sentence_builder', { prompt: 'SB Q', correctSentence: 'She likes English' });
addQbRow('qb_match_sec_1', 'match_it', { prompt: 'Match Q', pairs: [{ id: 'p_sec_1', left: 'huge', right: 'enormous' }] });
addQbRow('qb_incomplete_no_key', 'multiple_choice', { prompt: 'Broken QB without key' });

// 7A: Missing answer key (custom teacher ID + incomplete QB) MUST fail closed (0 XP), save Answers row, and report diagnostic
const startSecMissing = callDoPost({
  action: 'game_start_attempt',
  sessionToken: tok701,
  attemptId: 'att_701_sec_missing',
  gradeId: 'grade-7',
  unitId: 'g7-u1',
  unitTitle: 'Unit 1',
  activityId: 'g7-u1-qb',
  activityTitle: 'Custom Teacher Quiz',
  gameType: 'quiz_battle',
  totalQuestions: 2,
});
check(startSecMissing.success === true, 'Start attempt with missing-key teacher questions succeeds');

const compSecMissing = callDoPost({
  action: 'game_complete_attempt',
  sessionToken: tok701,
  attemptId: 'att_701_sec_missing',
  score: 2,
  totalQuestions: 2,
  answeredQuestions: 2,
  correctAnswers: 2,
  incorrectAnswers: 0,
  skippedQuestions: 0,
  percentage: 100,
  durationSeconds: 12,
  completedAt: '2026-12-01T12:26:00.000Z',
  finalAnswers: [
    {
      answerId: 'ans_sec_missing_1',
      questionId: 'teacher_custom_no_key_99',
      questionOrder: 1,
      questionPrompt: 'Custom Teacher Question Without Key',
      studentResponse: 'student custom answer',
      correctAnswer: 'student custom answer',
      isCorrect: true, // client claims true, server must fail closed!
      timeSpentSeconds: 6,
    },
    {
      answerId: 'ans_sec_missing_2',
      questionId: 'qb_incomplete_no_key',
      questionOrder: 2,
      questionPrompt: 'Broken QB without key',
      studentResponse: 'something',
      correctAnswer: 'something',
      isCorrect: true,
      timeSpentSeconds: 6,
    },
  ],
});
check(compSecMissing.success === true && compSecMissing.gamification.xpEarned === 0, `Missing answer keys fail closed with 0 XP (got ${compSecMissing.gamification.xpEarned})`);
check(compSecMissing.unverifiedCount === 2 && Array.isArray(compSecMissing.verificationDiagnostics) && compSecMissing.verificationDiagnostics.length === 2, 'Diagnostics report 2 unverified questions with MISSING_AUTHORITATIVE_ANSWER_KEY');
check(compSecMissing.verificationDiagnostics.every((d) => String(d.diagnostic || '').includes('MISSING_AUTHORITATIVE_ANSWER_KEY')), 'Every missing key diagnostic contains MISSING_AUTHORITATIVE_ANSWER_KEY');

// Verify student's answer row WAS preserved in Answers sheet while Question_Mastery stayed clean
const answersSheetObj = ss.getSheetByName(ctx.CONFIG.SHEET_NAMES.ANSWERS);
const answersRows = answersSheetObj.getDataRange().getValues();
const ansHdr = answersRows[0];
const savedMissingRow = answersRows.find((r) => r[ansHdr.indexOf('answer_id')] === 'ans_sec_missing_1');
check(
  Boolean(savedMissingRow) &&
  savedMissingRow[ansHdr.indexOf('student_response')] === 'student custom answer' &&
  savedMissingRow[ansHdr.indexOf('is_correct')] === false &&
  savedMissingRow[ansHdr.indexOf('question_version')] === 'unverified_missing_key',
  'Missing-key answer preserves student_response in Answers with is_correct=false and unverified_missing_key version tag'
);

// 7B: Missing answer key in Mistake Retry ALSO fails closed & preserves retry row
const retryMissing = callDoPost({
  action: 'student_record_mistake_retry',
  sessionToken: tok701,
  questionId: 'teacher_custom_no_key_99',
  activityId: 'g7-u1-qb',
  unitId: 'g7-u1',
  isCorrect: true,
  studentResponse: 'student custom answer',
  correctAnswer: 'student custom answer',
  questionPrompt: 'Custom Teacher Question Without Key',
});
check(
  retryMissing.success === true &&
  retryMissing.xpAwarded === 0 &&
  retryMissing.isCorrect === false &&
  retryMissing.hasAuthoritativeKey === false &&
  String(retryMissing.diagnostic || '').includes('MISSING_AUTHORITATIVE_ANSWER_KEY'),
  'Mistake retry on question without authoritative key fails closed (0 XP + diagnostic)'
);

// 7C: Valid QuestionBank questions (MC, TF, SentenceBuilder, MatchIt) earn Fair XP + reject tamper!
callDoPost({
  action: 'game_start_attempt',
  sessionToken: tok701,
  attemptId: 'att_701_sec_valid_qb',
  gradeId: 'grade-7',
  unitId: 'g7-u1',
  unitTitle: 'Unit 1',
  activityId: 'g7-u1-qb',
  activityTitle: 'Teacher QuestionBank Quiz',
  gameType: 'quiz_battle',
  totalQuestions: 5,
});
const compSecValidQb = callDoPost({
  action: 'game_complete_attempt',
  sessionToken: tok701,
  attemptId: 'att_701_sec_valid_qb',
  score: 5,
  totalQuestions: 5,
  answeredQuestions: 5,
  correctAnswers: 5,
  incorrectAnswers: 0,
  skippedQuestions: 0,
  percentage: 100,
  durationSeconds: 30,
  completedAt: '2026-12-01T12:27:00.000Z',
  finalAnswers: [
    { answerId: 'qv1', questionId: 'qb_mc_sec_1', questionOrder: 1, questionPrompt: 'MC Q', studentResponse: 'Banana', correctAnswer: 'Banana', isCorrect: true, timeSpentSeconds: 5 },
    { answerId: 'qv2', questionId: 'qb_tf_sec_1', questionOrder: 2, questionPrompt: 'TF Q1', studentResponse: 'true', correctAnswer: 'true', isCorrect: true, timeSpentSeconds: 5 },
    { answerId: 'qv3', questionId: 'qb_tf_sec_tamper', questionOrder: 3, questionPrompt: 'TF Q2', studentResponse: 'false', correctAnswer: 'true', isCorrect: true, timeSpentSeconds: 5 }, // tampered client flag!
    { answerId: 'qv4', questionId: 'qb_sb_sec_1', questionOrder: 4, questionPrompt: 'SB Q', studentResponse: 'she likes english!', correctAnswer: 'She likes English', isCorrect: true, timeSpentSeconds: 5 },
    { answerId: 'qv5', questionId: 'qb_match_sec_1::p_sec_1', parentQuestionId: 'qb_match_sec_1', questionOrder: 5, questionPrompt: 'Match', studentResponse: 'huge ➔ enormous', correctAnswer: 'enormous', isCorrect: true, timeSpentSeconds: 5 },
  ],
});
check(compSecValidQb.success === true && compSecValidQb.gamification.xpEarned === 8, `Valid QuestionBank questions award +8 XP (4 valid x +2, 1 tampered TF rejected; got ${compSecValidQb.gamification.xpEarned})`);
expected701Xp += 8;

// 7D: Legacy cached frontend cutover safeguards
const legacyUnauthGz = callDoPost({
  action: 'game_complete_attempt',
  attemptId: 'att_legacy_gz_cached',
  unit_id: 'games_zone',
  activity_id: 'gz_word_ninja',
  score: 100,
});
check(
  legacyUnauthGz.success === false &&
  legacyUnauthGz.code === 'LEGACY_CLIENT_UPDATE_REQUIRED' &&
  legacyUnauthGz.requiresRefresh === true,
  'Legacy unauthenticated games_zone attempt is flagged with LEGACY_CLIENT_UPDATE_REQUIRED + requiresRefresh=true'
);

const staleGzOutcomesRes = callDoPost({
  action: 'games_zone_complete_attempt',
  sessionToken: tok701,
  attemptId: 'att_701_stale_gz',
  gameId: 'word_ninja',
  gameTitle: 'Word Ninja',
  gradeId: 'grade-7',
  difficulty: 'easy',
  score: 80,
  totalQuestions: 5,
  correctAnswers: 5,
  incorrectAnswers: 0,
  accuracyPercentage: 100,
  durationSeconds: 15,
  completedAt: '2026-12-01T12:28:00.000Z',
  questionOutcomes: [], // stale frontend omitted outcomes & clientPolicyVersion
});
check(
  staleGzOutcomesRes.success === true &&
  staleGzOutcomesRes.xpEarned === 0 &&
  staleGzOutcomesRes.requiresRefresh === true,
  'Stale Games Zone client missing questionOutcomes & clientPolicyVersion returns requiresRefresh=true and 0 fake XP'
);

const staleGzCoinRes = callDoPost({
  action: 'student_record_games_zone_coins',
  sessionToken: tok701,
  gameId: 'word_ninja',
  difficulty: 'easy',
  accuracyPercentage: 100,
  correctAnswers: 5,
  attemptId: 'att_701_stale_gz_coins',
});
check(
  staleGzCoinRes.success === true &&
  staleGzCoinRes.coinsEarned > 0 &&
  staleGzCoinRes.requiresRefresh === true,
  `Legacy Games Zone Coins endpoint still awards earned coins (+${staleGzCoinRes.coinsEarned}) while returning requiresRefresh=true`
);

const preRollback701 = callDoPost({ action: 'student_get_profile', sessionToken: tok701 });
const preRollback801 = callDoPost({ action: 'student_get_profile', sessionToken: tok801 });
check(preRollback701.profile.totalXp === expected701Xp, `Student 701 Total XP before rollback is exact ${expected701Xp} (got ${preRollback701.profile.totalXp})`);

// Test Rollback preserves baselines/ledger & ALL post-migration earned XP (including Mistake Retry +1 XP!) while blocking 0-XP inflation
const rbRes = ctx.rollbackFairXpMigration(ss);
check(rbRes.success === true && rbRes.fairXpActive === false, 'rollbackFairXpMigration cleanly deactivates Fair XP season');
check(ss.getSheetByName('XP_Season_Baselines').getLastRow() >= 3, 'Rollback preserves XP_Season_Baselines audit records intact');
const rbProfile801 = callDoPost({ action: 'student_get_profile', sessionToken: tok801 });
check(rbProfile801.profile.fairXpActive === false && rbProfile801.profile.totalXp === preRollback801.profile.totalXp, `Post-rollback profile preserves 801 XP cleanly (525, got ${rbProfile801.profile.totalXp})`);
const rbProfile701 = callDoPost({ action: 'student_get_profile', sessionToken: tok701 });
check(
  rbProfile701.profile.totalXp === expected701Xp,
  `Post-rollback 701 preserves ALL post-migration XP including Mistake Retry +1 XP without 0-XP replay inflation (expected ${expected701Xp}, got ${rbProfile701.profile.totalXp})`
);
const rbArena701 = callDoPost({ action: 'arena_get_status', sessionToken: tok701 });
check(
  rbArena701.success === true && rbArena701.metrics.spendableXp === expected701Xp,
  `Post-rollback Arena spendableXp preserves exact ${expected701Xp} XP (including Mistake Retry ledger XP, got ${rbArena701.metrics.spendableXp})`
);
const rbLb7A = callDoPost({ action: 'student_get_leaderboard', sessionToken: tok701, classId: '7A' });
const rbEntry701 = rbLb7A.leaderboard.entries.find((e) => e.isCurrentStudent);
check(
  rbEntry701 && rbEntry701.totalXp === expected701Xp,
  `Post-rollback Leaderboard preserves exact ${expected701Xp} XP for 701 (got ${rbEntry701 ? rbEntry701.totalXp : 'none'})`
);

// Test fail-closed lock timeout on migration & rollback
const origTryLock = env.mockLock.tryLock;
env.mockLock.tryLock = () => false;
const migLocked = ctx.executeFairXpMigration(ss, seasonStartIso);
const rbLocked = ctx.rollbackFairXpMigration(ss);
env.mockLock.tryLock = origTryLock;
check(migLocked.success === false && migLocked.code === 'LOCK_TIMEOUT', 'executeFairXpMigration fails closed on lock timeout');
check(rbLocked.success === false && rbLocked.code === 'LOCK_TIMEOUT', 'rollbackFairXpMigration fails closed on lock timeout');

console.log('\n======================================================');
console.log(`🎉 ALL FAIR XP ECONOMY TESTS PASSED! (${passed} checks, 0 failures)`);
console.log('======================================================');
