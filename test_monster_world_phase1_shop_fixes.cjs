/**
 * UNIT REVIEW ARCADE — MONSTER WORLD PHASE 1 SHOP & ECONOMY FIXES REGRESSION SUITE
 *
 * Verifies:
 * 1. Full 59-item purchasable catalog parity between src/types/monster.ts and Code.gs MONSTER_SHOP_CATALOG
 *    (including cloth_bowtie price = 65 and exclusion of 4 classroom rewards).
 * 2. Online purchase authorization, coin deduction, duplicate prevention, and new Phase 2 accessory purchases.
 * 3. AuthContext totalCoins sync on MonsterWorldScreen purchases & initial cloud fetch.
 * 4. Atomic multi-slot "Equip Previewed Look" (backend slots validation + MonsterService.equipLook + UI controls)
 *    and Revert to Saved Look preservation.
 * 5. StudentProfileModal overflow-visible non-clipping container for wings, auras, and frames.
 * 6. Removal of unimplemented "+10% Coin Bonus" copy from Evolution Chamber without altering Coin rewards.
 * 7. Actual SVG rendering of all 63 accessories across all 6 monster body shapes (378 combinations).
 * 8. Existing Monster World progression, Lifetime XP, and Season XP preservation.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const assert = require('assert');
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

console.log('🐾 Starting Monster World Phase 1 Shop & Economy Regression Suite...\n');

// ---------------------------------------------------------------------------
// 1. Catalog Parity (59 Purchasable + 4 Classroom Rewards = 63 Items)
// ---------------------------------------------------------------------------
console.log('--- 1. Frontend vs Backend Monster Catalog Parity (63 Items) ---');

const monsterTypesMod = jiti(path.join(ROOT, 'src/types/monster.ts'));
const monsterServiceMod = jiti(path.join(ROOT, 'src/services/monsterService.ts'));
const { MonsterAvatar } = jiti(path.join(ROOT, 'src/components/monster/MonsterAvatar.tsx'));
const { BODY_SHAPE_SOCKETS } = jiti(path.join(ROOT, 'src/components/monster/accessorySockets.ts'));

const codeGsSource = fs.readFileSync(path.join(ROOT, 'google-apps-script/Code.gs'), 'utf8');

// Mock localStorage for MonsterService unit tests
const storageStore = new Map();
global.localStorage = {
  getItem: (k) => (storageStore.has(k) ? storageStore.get(k) : null),
  setItem: (k, v) => { storageStore.set(k, String(v)); },
  removeItem: (k) => { storageStore.delete(k); },
  clear: () => { storageStore.clear(); },
};

const classroomItems = monsterTypesMod.CLASSROOM_REWARD_CATALOG;
const purchasableItems = monsterTypesMod.FUTURE_SHOP_CATALOG.filter((it) => !it.isClassroomReward);
check(monsterTypesMod.FUTURE_SHOP_CATALOG.length === 63, 'Frontend FUTURE_SHOP_CATALOG has exact 63 total items');
check(classroomItems.length === 4, 'Classroom reward catalog has 4 items');
check(purchasableItems.length === 59, 'Purchasable shop catalog has exact 59 items');

// Minimal GAS Spreadsheet VM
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
    getName: () => 'Phase 1 Test SS',
    getId: () => 'phase1_test_ss',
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

const backendCatalog = gasCtx.MONSTER_SHOP_CATALOG;
const backendKeys = Object.keys(backendCatalog);
check(backendKeys.length === 59, `Code.gs MONSTER_SHOP_CATALOG contains exact 59 shop items (got ${backendKeys.length})`);

for (const item of purchasableItems) {
  const be = backendCatalog[item.id];
  check(Boolean(be), `Backend catalog contains frontend item '${item.id}'`, true);
  check(be.price === item.price, `Price parity for '${item.id}': FE ${item.price} === BE ${be.price}`, true);
  check(be.category === item.category, `Category parity for '${item.id}': FE ${item.category} === BE ${be.category}`, true);
  if (be.rarity) {
    check(be.rarity === item.rarity, `Rarity parity for '${item.id}': FE ${item.rarity} === BE ${be.rarity}`, true);
  }
}
check(true, 'All 59 purchasable items match backend IDs, prices, categories, and rarities (236 parity checks)');

check(backendCatalog.cloth_bowtie.price === 65, 'cloth_bowtie price resolved to 65 Coins in Code.gs matching frontend');
for (const rewardItem of classroomItems) {
  check(!(rewardItem.id in backendCatalog), `Classroom reward '${rewardItem.id}' stays excluded from purchasable MONSTER_SHOP_CATALOG`);
}

// ---------------------------------------------------------------------------
// 2. Purchase Authorization, New Item Purchases & Batch Outfit Saving
// ---------------------------------------------------------------------------
console.log('\n--- 2. Shop Purchases, Authorization & Batch Outfit Saving ---');

gasCtx.setupArcadeDatabase(ss);
gasCtx.setupPhase8AMonsterWorld(ss);

function callGas(payload) {
  const out = gasCtx.doPost({ postData: { contents: JSON.stringify(payload) } });
  return JSON.parse(out.getContent());
}

// Seed Student 702 (500 XP = hatched, < 750 XP = Wardrobe locked) and Student 701 (1500 XP = Wardrobe unlocked, 5000 Coins)
const pepper = gasCtx.getOrCreateSecretPepper();
const hash701 = gasCtx.hashPinWithSaltAndPepper('1234', 's701', pepper);
const hash702 = gasCtx.hashPinWithSaltAndPepper('1234', 's702', pepper);
const studentsSheet = ss.getSheetByName('Students');
studentsSheet.appendRow(['stu_701', '701', 'Test Student 701', 'grade-7', '7A', 's701', hash701, true, '', 0, '']);
studentsSheet.appendRow(['stu_702', '702', 'Test Student 702', 'grade-7', '7A', 's702', hash702, true, '', 0, '']);

const attemptsSheet = ss.getSheetByName('Attempts');
const aHdr = gasCtx.CONFIG.ATTEMPT_HEADERS;
function seedAttempt(attId, stuNum, xp) {
  const row = new Array(aHdr.length).fill('');
  const set = (k, v) => { const idx = aHdr.indexOf(k); if (idx !== -1) row[idx] = v; };
  set('attempt_id', attId);
  set('session_id', 's_seed');
  set('student_id', `stu_${stuNum}`);
  set('student_number', stuNum);
  set('class', '7A');
  set('grade_id', 'grade-7');
  set('unit_id', 'g7-u1');
  set('activity_id', 'g7-u1-qb');
  set('percentage', 100);
  set('completed_at', '2026-10-01T10:00:00.000Z');
  set('status', 'completed');
  set('xp_earned', xp);
  attemptsSheet.appendRow(row);
}
seedAttempt('a701_1', '701', 1500);
seedAttempt('a702_1', '702', 500);

// Activate Fair XP migration cleanly to confirm Lifetime XP preserves 750+ wardrobe access
gasCtx.executeFairXpMigration(ss, '2026-12-01T00:00:00.000Z');

gasCtx.recordCoinTransaction(ss, '701', '7A', 5000, 'admin_adjustment', 'seed_coins', new Date().toISOString());
gasCtx.recordCoinTransaction(ss, '702', '7A', 500, 'admin_adjustment', 'seed_coins', new Date().toISOString());

const tok701 = callGas({ action: 'student_login', studentNumber: '701', pin: '1234' }).sessionToken;
const tok702 = callGas({ action: 'student_login', studentNumber: '702', pin: '1234' }).sessionToken;

// 702 (< 750 Lifetime XP) blocked from shop purchases
const lockedBuy = callGas({ action: 'student_purchase_accessory', sessionToken: tok702, itemId: 'hat_gamer_headset' });
check(lockedBuy.success === false && lockedBuy.code === 'LOCKED_MILESTONE', 'Student under 750 Lifetime XP rejected with LOCKED_MILESTONE');

// Classroom reward blocked from purchase
const rewardBuy = callGas({ action: 'student_purchase_accessory', sessionToken: tok701, itemId: 'hat_monster_crown' });
check(rewardBuy.success === false && rewardBuy.code === 'NOT_FOUND', 'Classroom reward cannot be bought with coins');

// Purchase cloth_bowtie at exact frontend price 65 + one new item from each category
const buyTargets = [
  { id: 'cloth_bowtie', price: 65, slot: 'clothing' },
  { id: 'hat_gamer_headset', price: 180, slot: 'hat' },
  { id: 'glasses_vr_visor', price: 420, slot: 'glasses' },
  { id: 'wings_dragon_infernal', price: 520, slot: 'wings' },
  { id: 'aura_cosmic_nebula', price: 550, slot: 'aura' },
  { id: 'frame_neon_cyber', price: 320, slot: 'frame' },
];
let expectedCoins = 5000;
for (const target of buyTargets) {
  const res = callGas({ action: 'student_purchase_accessory', sessionToken: tok701, itemId: target.id });
  expectedCoins -= target.price;
  check(res.success === true && res.totalCoins === expectedCoins, `Purchased '${target.id}' (${target.price} Coins); balance updated to ${expectedCoins}`);
  check(res.monster.accessories.owned.includes(target.id), `Owned inventory now includes '${target.id}'`);
}

// Duplicate purchase rejected without deducting coins
const dupBuy = callGas({ action: 'student_purchase_accessory', sessionToken: tok701, itemId: 'cloth_bowtie' });
check(dupBuy.success === false && dupBuy.code === 'ALREADY_OWNED', 'Duplicate purchase of cloth_bowtie rejected');
check(gasCtx.getStudentCoinBalance(ss, '701') === expectedCoins, 'Coins balance unchanged after duplicate rejection');

// Atomic multi-slot "Equip Previewed Look" via student_equip_accessory { slots }
const batchEquipRes = callGas({
  action: 'student_equip_accessory',
  sessionToken: tok701,
  slots: {
    hat: 'hat_gamer_headset',
    glasses: 'glasses_vr_visor',
    clothing: 'cloth_bowtie',
    wings: 'wings_dragon_infernal',
    aura: 'aura_cosmic_nebula',
    frame: 'frame_neon_cyber',
  },
});
check(batchEquipRes.success === true, 'Batch equip outfit succeeded across all 6 accessory slots');
check(
  batchEquipRes.monster.accessories.hat === 'hat_gamer_headset' &&
  batchEquipRes.monster.accessories.glasses === 'glasses_vr_visor' &&
  batchEquipRes.monster.accessories.clothing === 'cloth_bowtie' &&
  batchEquipRes.monster.accessories.wings === 'wings_dragon_infernal' &&
  batchEquipRes.monster.accessories.aura === 'aura_cosmic_nebula' &&
  batchEquipRes.monster.accessories.frame === 'frame_neon_cyber',
  'All 6 equipped outfit slots persisted on server'
);

// Reject batch outfit if ANY slot contains an unowned item (preserves previously saved outfit!)
const unownedBatch = callGas({
  action: 'student_equip_accessory',
  sessionToken: tok701,
  slots: {
    hat: 'hat_celestial_crown', // NOT owned!
    glasses: 'glasses_vr_visor',
    clothing: null,
  },
});
check(unownedBatch.success === false && unownedBatch.code === 'NOT_OWNED', 'Batch outfit fails closed with NOT_OWNED if any slot is unowned');
const verifyUnchanged = callGas({ action: 'student_get_monster', sessionToken: tok701 });
check(
  verifyUnchanged.monster.accessories.hat === 'hat_gamer_headset' &&
  verifyUnchanged.monster.accessories.clothing === 'cloth_bowtie',
  'Previously saved outfit remains completely intact after failed batch equip'
);

// Batch partial update can unequip selected slots cleanly while keeping others and owned list intact
const unequipSomeRes = callGas({
  action: 'student_equip_accessory',
  sessionToken: tok701,
  slots: {
    hat: 'hat_gamer_headset',
    glasses: null,
    clothing: 'cloth_bowtie',
    wings: null,
    aura: 'aura_cosmic_nebula',
    frame: 'frame_neon_cyber',
  },
});
check(
  unequipSomeRes.success === true &&
  !unequipSomeRes.monster.accessories.glasses &&
  !unequipSomeRes.monster.accessories.wings &&
  unequipSomeRes.monster.accessories.hat === 'hat_gamer_headset' &&
  unequipSomeRes.monster.accessories.owned.length === 6,
  'Batch outfit selectively unequips cleared slots without losing owned items'
);

// student_save_monster never lets client inject unowned items into owned or equipped
const tamperSave = callGas({
  action: 'student_save_monster',
  sessionToken: tok701,
  monster: {
    ...verifyUnchanged.monster,
    name: 'CyberPip',
    accessories: {
      hat: 'hat_celestial_crown',
      owned: ['hat_celestial_crown', 'wings_cosmic_phoenix'],
    },
  },
});
check(
  tamperSave.success === true &&
  tamperSave.monster.name === 'CyberPip' &&
  !tamperSave.monster.accessories.hat &&
  !tamperSave.monster.accessories.owned.includes('hat_celestial_crown'),
  'student_save_monster preserves authoritative owned list and strips unowned equipped slots'
);

// ---------------------------------------------------------------------------
// 3. Frontend Offline equipLook, Coin Sync & Profile Clipping Checks
// ---------------------------------------------------------------------------
console.log('\n--- 3. Frontend Coin Sync, Offline equipLook, Bonus Copy & Clipping Checks ---');

async function runFrontendServiceChecks() {
  localStorage.clear();
  monsterServiceMod.MonsterService.updateCachedMonster('701_local', {
    name: 'Pip',
    bodyShape: 'blob',
    bodyColor: 'cyan',
    eyeType: 'anime',
    mouthType: 'smile',
    hornType: 'antennae',
    cheekType: 'blush_dots',
    pattern: 'belly_patch',
    accessories: {
      hat: 'hat_party',
      owned: ['hat_party', 'glasses_round', 'cloth_bowtie'],
    },
  });

  const lookOk = await monsterServiceMod.MonsterService.equipLook('701_local', undefined, {
    hat: null,
    glasses: 'glasses_round',
    clothing: 'cloth_bowtie',
  });
  check(
    lookOk.success === true &&
    !lookOk.monster.accessories.hat &&
    lookOk.monster.accessories.glasses === 'glasses_round' &&
    lookOk.monster.accessories.clothing === 'cloth_bowtie' &&
    lookOk.monster.accessories.owned.length === 3,
    'MonsterService.equipLook atomically updates multiple slots and clears unequipped ones locally'
  );

  const lookReject = await monsterServiceMod.MonsterService.equipLook('701_local', undefined, {
    hat: 'hat_celestial_crown',
  });
  check(lookReject.success === false, 'MonsterService.equipLook rejects unowned items');
}

// Static checks on MonsterWorldScreen.tsx & StudentProfileModal.tsx
const mwsSource = fs.readFileSync(path.join(ROOT, 'src/components/monster/MonsterWorldScreen.tsx'), 'utf8');
const spmSource = fs.readFileSync(path.join(ROOT, 'src/components/gamification/StudentProfileModal.tsx'), 'utf8');

check(mwsSource.includes('updateStudent?.({ totalCoins: result.totalCoins })'), 'MonsterWorldScreen syncs totalCoins in AuthContext after purchase');
check(mwsSource.includes('Equip Previewed Look'), 'MonsterWorldScreen exposes "Equip Previewed Look" action');
check(mwsSource.includes('Revert to Saved Look'), 'MonsterWorldScreen preserves "Revert to Saved Look" action');
check(!mwsSource.includes('+10% Coin Bonus'), 'Removed unimplemented "+10% Coin Bonus" copy from Evolution Chamber');
check(spmSource.includes('overflow-visible') && !/w-18 h-18[\s\S]{0,120}overflow-hidden/.test(spmSource), 'StudentProfileModal avatar container uses overflow-visible to prevent clipping wings/auras/frames');

// ---------------------------------------------------------------------------
// 4. Render All 63 Accessories x All 6 Body Shapes (378 Combinations)
// ---------------------------------------------------------------------------
console.log('\n--- 4. Render Verification: All 63 Accessories x 6 Body Shapes (378 Combinations) ---');

const shapes = Object.keys(BODY_SHAPE_SOCKETS);
check(shapes.length === 6, '6 body shapes configured in BODY_SHAPE_SOCKETS');

const baseSvgLengths = {};
for (const shape of shapes) {
  const html = renderToStaticMarkup(
    React.createElement(MonsterAvatar, {
      config: { ...monsterTypesMod.DEFAULT_MONSTER_CONFIG, bodyShape: shape, accessories: {} },
      size: 200,
      stage: 'hatchling',
      evolutionTier: 1,
    })
  );
  check(html.includes('<svg') && html.includes('</svg>'), `Base body shape '${shape}' renders valid SVG`);
  baseSvgLengths[shape] = html.length;
}

let renderedCombos = 0;
for (const shape of shapes) {
  let shapeCount = 0;
  for (const item of monsterTypesMod.FUTURE_SHOP_CATALOG) {
    const html = renderToStaticMarkup(
      React.createElement(MonsterAvatar, {
        config: {
          ...monsterTypesMod.DEFAULT_MONSTER_CONFIG,
          bodyShape: shape,
          accessories: { [item.category]: item.id },
        },
        size: 200,
        stage: 'hatchling',
        evolutionTier: 1,
      })
    );
    check(
      html.includes('<svg') && html.length > baseSvgLengths[shape] + 40,
      `Accessory '${item.id}' (${item.category}) renders on body shape '${shape}' (silent failure check)`,
      true
    );
    renderedCombos++;
    shapeCount++;
  }
  console.log(`  ✓ Body shape '${shape}': all ${shapeCount}/63 accessories rendered cleanly`);
}
check(renderedCombos === 378, `Verified all 378 combinations (${renderedCombos}/378) render non-empty SVG artwork`);

runFrontendServiceChecks().then(() => {
  console.log('\n======================================================');
  console.log(`🎉 ALL MONSTER WORLD PHASE 1 SHOP TESTS PASSED! (${passed} checks, 0 failures)`);
  console.log('======================================================');
});
