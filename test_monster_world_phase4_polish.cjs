/**
 * UNIT REVIEW ARCADE — MONSTER WORLD PHASE 4: VISUAL POLISH & SOCIAL SHOWCASE REGRESSION SUITE
 *
 * Verifies:
 * 1. Class Leaderboard Privacy & Minimal Monster Appearance Data (`student_get_leaderboard` in Code.gs):
 *    - Returns sanitized `monster` appearance ONLY for active students in the requester's same class
 *    - Excludes inactive/archived students, sibling classes (`7B` when requester is `7A`), and cross-grade classes
 *    - Strips PII / private fields (`name`, `studentNumber`, `owned`, `lookbooks`, `updatedAt`, unowned slots)
 * 2. Idle Animations, Tap Interactions & `prefers-reduced-motion` Compliance (`index.css` & `MonsterAvatar.tsx`).
 * 3. ClassLeaderboardModal, Egg Incubation, Monster World Hub & Monster Studio Redesign + Responsive Layout Checks.
 * 4. Full SVG Rendering across Egg stages + all 6 body shapes x 4 evolution tiers at Leaderboard (`38px`) & Studio (`220px`) sizes.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const { createJiti } = require('jiti');

const ROOT = __dirname;
const jiti = createJiti(ROOT, { jsx: true });

const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');

let passed = 0;
function check(cond, msg, quiet = false) {
  if (!cond) {
    console.error(`❌ FAILED: ${msg}`);
    process.exit(1);
  }
  passed++;
  if (!quiet) console.log(`  ✓ ${msg}`);
}

console.log('✨ Starting Monster World Phase 4: Visual Polish & Social Showcase Suite...\n');

const monsterTypesMod = jiti(path.join(ROOT, 'src/types/monster.ts'));
const { MonsterAvatar } = jiti(path.join(ROOT, 'src/components/monster/MonsterAvatar.tsx'));

const codeGsSource = fs.readFileSync(path.join(ROOT, 'google-apps-script/Code.gs'), 'utf8');
const indexCssSource = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
const avatarSource = fs.readFileSync(path.join(ROOT, 'src/components/monster/MonsterAvatar.tsx'), 'utf8');
const leaderboardSrc = fs.readFileSync(path.join(ROOT, 'src/components/gamification/ClassLeaderboardModal.tsx'), 'utf8');
const mwsSource = fs.readFileSync(path.join(ROOT, 'src/components/monster/MonsterWorldScreen.tsx'), 'utf8');

// ---------------------------------------------------------------------------
// 1. Class Leaderboard Privacy & Minimal Monster Appearance Verification
// ---------------------------------------------------------------------------
console.log('--- 1. Class Leaderboard Privacy & Minimal Monster Data (Code.gs VM) ---');

function createMockSpreadsheet() {
  const sheets = {};
  function makeSheet(name) {
    const rows = [];
    const s = {
      getName: () => name,
      getLastRow: () => rows.length,
      getLastColumn: () => rows.reduce((m, r) => Math.max(m, r.length), 0),
      appendRow: (arr) => { rows.push([...arr]); return s; },
      clear: () => { rows.length = 0; return s; },
      setTabColor: () => s,
      setFrozenRows: () => s,
      setColumnWidth: () => s,
      getParent: () => ss,
      getDataRange: () => ({
        getValues: () => (rows.length === 0 ? [[]] : rows.map((r) => [...r])),
      }),
      getRange: (r, c, nr = 1, nc = 1) => {
        if (typeof r === 'string') {
          const p = r.replace(/\$/g, '').split(':');
          const rc = (sCell) => {
            const m = sCell.match(/^([A-Z]+)([0-9]+)$/);
            let colN = 0;
            for (let i = 0; i < m[1].length; i++) colN = colN * 26 + (m[1].charCodeAt(i) - 64);
            return { row: parseInt(m[2], 10), col: colN };
          };
          const a = rc(p[0]);
          const b = p[1] ? rc(p[1]) : a;
          r = Math.min(a.row, b.row);
          c = Math.min(a.col, b.col);
          nr = Math.abs(b.row - a.row) + 1;
          nc = Math.abs(b.col - a.col) + 1;
        }
        const rangeObj = {
          getNumRows: () => nr,
          getNumColumns: () => nc,
          getValues: () => {
            const out = [];
            for (let ri = 0; ri < nr; ri++) {
              const src = rows[r - 1 + ri] || [];
              const rowOut = [];
              for (let ci = 0; ci < nc; ci++) rowOut.push(src[c - 1 + ci] !== undefined ? src[c - 1 + ci] : '');
              out.push(rowOut);
            }
            return out;
          },
          getValue: () => (rows[r - 1] && rows[r - 1][c - 1] !== undefined ? rows[r - 1][c - 1] : ''),
          setValue: (v) => {
            while (rows.length < r) rows.push([]);
            rows[r - 1][c - 1] = v;
            return rangeObj;
          },
          setValues: (vals) => {
            for (let ri = 0; ri < vals.length; ri++) {
              while (rows.length < r + ri) rows.push([]);
              for (let ci = 0; ci < vals[ri].length; ci++) {
                rows[r - 1 + ri][c - 1 + ci] = vals[ri][ci];
              }
            }
            return rangeObj;
          },
          setFontWeight: () => rangeObj,
          setFontSize: () => rangeObj,
          setFontColor: () => rangeObj,
          setBackground: () => rangeObj,
          setHorizontalAlignment: () => rangeObj,
          setNumberFormat: () => rangeObj,
          merge: () => rangeObj,
        };
        return rangeObj;
      },
      _rows: rows,
    };
    return s;
  }
  const ss = {
    getSheetByName: (n) => sheets[n] || null,
    insertSheet: (n) => { sheets[n] = makeSheet(n); return sheets[n]; },
    getSheets: () => Object.values(sheets),
    getName: () => 'Phase 4 Test SS',
    getId: () => 'phase4_test_ss',
  };
  return ss;
}

const ss = createMockSpreadsheet();
const lockMock = { tryLock: () => true, waitLock: () => true, releaseLock: () => {} };
const props = {};
const gasCtx = {
  console, Date, Math, String, Number, Boolean, Array, Object, JSON, RegExp,
  Logger: { log: () => {} },
  ContentService: {
    createTextOutput: (t) => ({ text: t, setMimeType() {}, getContent: () => t }),
    MimeType: { JSON: 'application/json' },
  },
  Utilities: {
    DigestAlgorithm: { SHA_256: 'SHA_256' },
    computeDigest: (_a, v) => Array.from(crypto.createHash('sha256').update(String(v), 'utf8').digest()),
    newBlob: (s) => ({ getBytes: () => Array.from(Buffer.from(String(s), 'utf8')) }),
    base64Encode: (s) => Buffer.from(s).toString('base64'),
    base64Decode: (s) => Array.from(Buffer.from(s, 'base64')),
    getUuid: () => crypto.randomUUID(),
    formatDate: (d, _tz, fmt) => (fmt === 'yyyy-MM-dd' ? new Date(d).toISOString().split('T')[0] : new Date(d).toISOString()),
  },
  PropertiesService: {
    getScriptProperties: () => ({
      getProperty: (k) => props[k] || null,
      setProperty: (k, v) => { props[k] = String(v); },
      setProperties: (o) => Object.entries(o).forEach(([k, v]) => { props[k] = String(v); }),
      getProperties: () => ({ ...props }),
    }),
  },
  LockService: { getScriptLock: () => lockMock, getUserLock: () => lockMock, getDocumentLock: () => lockMock },
  SpreadsheetApp: { getActiveSpreadsheet: () => ss, openById: () => ss, flush: () => {} },
};
vm.createContext(gasCtx);
vm.runInContext(codeGsSource, gasCtx);

gasCtx.setupArcadeDatabase(ss);
gasCtx.setupPhase8AMonsterWorld(ss);

function callGas(payload) {
  const out = gasCtx.doPost({ postData: { contents: JSON.stringify(payload) } });
  return JSON.parse(out.getContent());
}

const pepper = gasCtx.getOrCreateSecretPepper();
const studentsSheet = ss.getSheetByName('Students');
studentsSheet._rows.splice(1); // Clear auto-seeded demo students for deterministic isolation test
const addStudent = (num, fullName, grade, cls, active) => {
  const h = gasCtx.hashPinWithSaltAndPepper('1234', `s${num}`, pepper);
  studentsSheet.appendRow([`stu_${num}`, num, fullName, grade, cls, `s${num}`, h, active, '', 0, '']);
};

addStudent('701', 'Alice Demir', 'grade-7', '7A', true);
addStudent('703', 'Bora Yilmaz', 'grade-7', '7A', true);
addStudent('704', 'Archived Demo', 'grade-7', '7A', false);
addStudent('711', 'Cem Kaya', 'grade-7', '7B', true);
addStudent('801', 'Deniz Ak', 'grade-8', '8A', true);

const attemptsSheet = ss.getSheetByName('Attempts');
const aHdr = gasCtx.CONFIG.ATTEMPT_HEADERS;
const seedAtt = (attId, num, grade, cls, xp) => {
  const row = new Array(aHdr.length).fill('');
  const set = (k, v) => { const idx = aHdr.indexOf(k); if (idx !== -1) row[idx] = v; };
  set('attempt_id', attId);
  set('session_id', 's_seed');
  set('student_id', `stu_${num}`);
  set('student_number', num);
  set('class', cls);
  set('grade_id', grade);
  set('unit_id', grade === 'grade-7' ? 'g7-u1' : 'g8-u1');
  set('activity_id', 'u1-act1');
  set('percentage', 100);
  set('completed_at', '2026-10-01T10:00:00.000Z');
  set('status', 'completed');
  set('xp_earned', xp);
  attemptsSheet.appendRow(row);
};

seedAtt('a701', '701', 'grade-7', '7A', 3200);
seedAtt('a703', '703', 'grade-7', '7A', 300);
seedAtt('a704', '704', 'grade-7', '7A', 9000);
seedAtt('a711', '711', 'grade-7', '7B', 4200);
seedAtt('a801', '801', 'grade-8', '8A', 5000);

gasCtx.executeFairXpMigration(ss, '2026-12-01T00:00:00.000Z');
gasCtx.recordCoinTransaction(ss, '701', '7A', 1000, 'admin_adjustment', 'seed', new Date().toISOString());

// Seed monsters directly (including unowned tamper check on 703, private name & lookbooks on 701, plus inactive 704)
const mSheet = ss.getSheetByName('Monsters');
const mHdr = gasCtx.CONFIG.MONSTER_HEADERS;
const seedMonsterRow = (num, cls, shape, color, accObj, name = 'SecretCompanion') => {
  const row = new Array(mHdr.length).fill('');
  const set = (k, v) => { const idx = mHdr.indexOf(k); if (idx !== -1) row[idx] = v; };
  set('student_number', num);
  set('class', cls);
  set('monster_name', name);
  set('body_shape', shape);
  set('body_color', color);
  set('eye_type', 'three_eyes');
  set('mouth_type', 'fang_grin');
  set('horn_type', 'twin_horns');
  set('cheek_type', 'stars');
  set('pattern', 'heart');
  set('accessories_json', JSON.stringify(accObj));
  set('updated_at', '2026-12-02T10:00:00.000Z');
  mSheet.appendRow(row);
};

seedMonsterRow('701', '7A', 'star', 'purple', {
  hat: 'hat_party',
  clothing: 'cloth_bowtie',
  owned: ['hat_party', 'cloth_bowtie', 'glasses_star'],
  lookbooks: [{ id: 'look_1', name: 'Private Look', accessories: { hat: 'hat_party' } }],
}, 'AlicePrivatePet');
seedMonsterRow('703', '7A', 'slime', 'lime', {
  hat: 'hat_wizard', // NOT in owned list -> must be stripped!
  glasses: 'glasses_round',
  owned: ['glasses_round'],
}, 'BoraSecretPet');
seedMonsterRow('704', '7A', 'chubby', 'amber', { hat: 'hat_party', owned: ['hat_party'] }, 'ArchivedPet');
seedMonsterRow('711', '7B', 'fuzzy', 'indigo', { hat: 'hat_party', owned: ['hat_party'] }, 'CemPet');

const tok701 = callGas({ action: 'student_login', studentNumber: '701', pin: '1234' }).sessionToken;

// Same-class query (7A for 701)
const lb7A = callGas({ action: 'student_get_leaderboard', sessionToken: tok701, classId: '7A' });
check(lb7A.success === true, 'student_get_leaderboard succeeds for same class 7A');
const entries7A = lb7A.leaderboard.entries;
check(entries7A.length === 2, `Class 7A returns only 2 active students (got ${entries7A.length}; archived 704 excluded)`);
check(!entries7A.some((e) => String(e.displayName).includes('Archived')), 'Inactive student 704 excluded from leaderboard');

const aliceEntry = entries7A.find((e) => e.isCurrentStudent);
const boraEntry = entries7A.find((e) => !e.isCurrentStudent);

check(aliceEntry && aliceEntry.monster && aliceEntry.monster.bodyShape === 'star' && aliceEntry.monster.bodyColor === 'purple', 'Same-class active student 701 receives customized bodyShape/color');
check(aliceEntry.monster.accessories.hat === 'hat_party' && aliceEntry.monster.accessories.clothing === 'cloth_bowtie', 'Same-class student 701 receives equipped worn accessories');
check(
  !('name' in aliceEntry.monster) &&
  !('updatedAt' in aliceEntry.monster) &&
  !('owned' in aliceEntry.monster.accessories) &&
  !('lookbooks' in aliceEntry.monster.accessories) &&
  !('studentNumber' in aliceEntry),
  'Leaderboard strips private fields (companion name, owned inventory, lookbooks, updatedAt, studentNumber)'
);

check(boraEntry && boraEntry.monster && boraEntry.monster.bodyShape === 'slime', 'Same-class classmate 703 receives customized appearance');
check(!boraEntry.monster.accessories.hat && boraEntry.monster.accessories.glasses === 'glasses_round', 'Unowned item in stored accessories_json is stripped from leaderboard thumbnail');

// Sibling-class query (7B requested by 7A student 701)
const lb7B = callGas({ action: 'student_get_leaderboard', sessionToken: tok701, classId: '7B' });
check(lb7B.success === true && lb7B.leaderboard.classId === '7B', 'Grade-7 student can view sibling class 7B rankings');
check(
  lb7B.leaderboard.entries.length === 1 && lb7B.leaderboard.entries[0].monster === undefined,
  'Sibling class 7B omits monster appearance data for cross-class privacy'
);

// Cross-grade query (8A requested by Grade-7 student 701 -> blocked/clamped to Grade-7)
const lbCrossGrade = callGas({ action: 'student_get_leaderboard', sessionToken: tok701, classId: '8A' });
check(
  lbCrossGrade.success === true && lbCrossGrade.leaderboard.classId !== '8A' && !lbCrossGrade.leaderboard.entries.some((e) => e.displayName.includes('Deniz')),
  'Cross-grade leaderboard request clamped strictly to requester grade'
);

// ---------------------------------------------------------------------------
// 2. Idle Animations, Reduced-Motion & Interactive Component Checks
// ---------------------------------------------------------------------------
console.log('\n--- 2. Idle Animations, Reduced-Motion & Studio/Hub/Leaderboard UI ---');

const rmBlock = indexCssSource.slice(indexCssSource.indexOf('@media (prefers-reduced-motion: reduce)'));
check(
  indexCssSource.includes('@keyframes bounceGentle') &&
  indexCssSource.includes('.animate-bounce-gentle') &&
  indexCssSource.includes('@keyframes monsterTapPop') &&
  indexCssSource.includes('.monster-tap-pop') &&
  indexCssSource.includes('.egg-warm-glow'),
  'src/index.css defines lightweight idle and tap monster animations'
);
check(
  rmBlock.includes('.animate-bounce-gentle') &&
  rmBlock.includes('.monster-tap-pop') &&
  rmBlock.includes('.egg-warm-glow') &&
  rmBlock.includes('animation: none !important'),
  'All Phase 4 idle & tap animations respect @media (prefers-reduced-motion: reduce)'
);

check(
  avatarSource.includes('interactive?: boolean') && avatarSource.includes('handleInteractiveTap'),
  'MonsterAvatar supports optional interactive tap reaction cleanly'
);
check(
  leaderboardSrc.includes('MonsterAvatar') &&
  leaderboardSrc.includes('entry.monster') &&
  leaderboardSrc.includes('getMonsterMilestoneInfo(entry.totalXp)') &&
  leaderboardSrc.includes('overflow-visible'),
  'ClassLeaderboardModal renders compact milestone-aware MonsterAvatar thumbnails without clipping'
);
check(
  mwsSource.includes('studioColorSwatches') &&
  mwsSource.includes('STUDIO_TAB_ORDER') &&
  mwsSource.includes('handleRevertStudioUnsaved') &&
  mwsSource.includes('egg-warm-glow') &&
  mwsSource.includes('grid-cols-1 lg:grid-cols-12') &&
  mwsSource.includes('grid-cols-2 sm:grid-cols-4'),
  'MonsterWorldScreen redesigns Egg Incubation, Hub Showcase, and Monster Studio with swatches, stepper & responsive grids'
);

// Preserve existing Phase 3 Monsterpedia & Lookbook hooks
check(
  mwsSource.includes('<MonsterpediaScreen') && mwsSource.includes('<LookbookPanel'),
  'Existing Monsterpedia and Lookbook integrations remain intact in MonsterWorldScreen'
);

// ---------------------------------------------------------------------------
// 3. Multi-Size SVG Rendering: Egg, Evolution Tiers & 6 Body Shapes
// ---------------------------------------------------------------------------
console.log('\n--- 3. Avatar Rendering Compatibility (38px Leaderboard & 220px Studio) ---');

const shapes = ['blob', 'fuzzy', 'sprout', 'slime', 'chubby', 'star'];
const sampleAccessories = {
  hat: 'hat_monster_crown',
  glasses: 'glasses_star',
  clothing: 'cloth_hoodie_urban',
  wings: 'wings_magic',
  aura: 'aura_legendary',
  frame: 'frame_silver_star',
};

const eggMarkup = renderToStaticMarkup(
  React.createElement(MonsterAvatar, {
    config: { ...monsterTypesMod.DEFAULT_MONSTER_CONFIG, bodyColor: 'cyan' },
    stage: 'egg',
    size: 38,
    animate: false,
  })
);
const crackingMarkup = renderToStaticMarkup(
  React.createElement(MonsterAvatar, {
    config: { ...monsterTypesMod.DEFAULT_MONSTER_CONFIG, bodyColor: 'purple' },
    stage: 'cracking',
    size: 210,
    animate: true,
    interactive: true,
  })
);
check(eggMarkup.includes('<svg') && eggMarkup.includes('width="38"'), 'Egg thumbnail renders cleanly at 38px Leaderboard size');
check(crackingMarkup.includes('<svg') && crackingMarkup.includes('animate-bounce-gentle') && crackingMarkup.includes('monster-interactive'), 'Cracking Egg renders cleanly at 210px with idle/interactive hooks');

for (const shape of shapes) {
  for (let tier = 1; tier <= 4; tier++) {
    for (const sizePx of [38, 220]) {
      const html = renderToStaticMarkup(
        React.createElement(MonsterAvatar, {
          config: { ...monsterTypesMod.DEFAULT_MONSTER_CONFIG, bodyShape: shape, bodyColor: 'indigo', accessories: sampleAccessories },
          evolutionTier: tier,
          size: sizePx,
          frame: sampleAccessories.frame,
          interactive: sizePx === 220,
          animate: sizePx === 220,
        })
      );
      check(
        html.includes('<svg') && html.includes(`width="${sizePx}"`),
        `Shape '${shape}' Tier ${tier} renders cleanly at ${sizePx}px`,
        true
      );
    }
  }
}
check(true, 'Verified all 6 body shapes x 4 evolution tiers render cleanly at both 38px (Leaderboard) and 220px (Studio) sizes (48 renders)');

console.log('\n======================================================');
console.log(`🎉 ALL PHASE 4 VISUAL POLISH & SOCIAL TESTS PASSED! (${passed} checks, 0 failures)`);
console.log('======================================================');
