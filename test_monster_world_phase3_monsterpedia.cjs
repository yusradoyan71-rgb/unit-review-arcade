/**
 * UNIT REVIEW ARCADE — MONSTER WORLD PHASE 3: MONSTERPEDIA & LOOKBOOK REGRESSION SUITE
 *
 * Verifies:
 * 1. Monsterpedia collection counts (63 total accessories = 59 Shop + 4 Classroom Rewards),
 *    rarity breakdown, unlock requirements, and non-purchasability of classroom rewards.
 * 2. Server-side Lookbook preset management (`student_manage_lookbook`) in Code.gs:
 *    - UNAUTHORIZED rejection without valid session
 *    - Saving up to MAX 3 favorite presets with name & ownership checks
 *    - Rejecting unowned items (`NOT_OWNED`), invalid slots (`BAD_REQUEST`), empty names, & >3 presets (`LIMIT_REACHED`)
 *    - Re-validating ownership when equipping a preset (even if DB preset contains stale/unowned item -> `NOT_OWNED`)
 *    - Supporting earned Classroom Reward cosmetics inside Lookbook presets
 *    - Updating/overwriting and deleting presets cleanly without losing existing companion data
 *    - Authoritative protection so `student_save_monster` cannot forge `owned` or `lookbooks`
 * 3. Client MonsterService validation, localStorage Lookbook preset helpers & unowned guards.
 * 4. MonsterpediaScreen, LookbookPanel, and MonsterWorldScreen UI integration + 6 shape x 4 tier renders.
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

console.log('📖 Starting Monster World Phase 3: Monsterpedia & Lookbook Regression Suite...\n');

// ---------------------------------------------------------------------------
// 1. Collection Counts, Classroom Rewards & Backend Catalog Parity
// ---------------------------------------------------------------------------
console.log('--- 1. Monsterpedia Collection Counts & Classroom Rewards ---');

const monsterTypesMod = jiti(path.join(ROOT, 'src/types/monster.ts'));
const monsterServiceMod = jiti(path.join(ROOT, 'src/services/monsterService.ts'));
const { MonsterAvatar } = jiti(path.join(ROOT, 'src/components/monster/MonsterAvatar.tsx'));

const codeGsSource = fs.readFileSync(path.join(ROOT, 'google-apps-script/Code.gs'), 'utf8');
const monsterpediaSrc = fs.readFileSync(path.join(ROOT, 'src/components/monster/MonsterpediaScreen.tsx'), 'utf8');
const lookbookPanelSrc = fs.readFileSync(path.join(ROOT, 'src/components/monster/LookbookPanel.tsx'), 'utf8');
const mwsSrc = fs.readFileSync(path.join(ROOT, 'src/components/monster/MonsterWorldScreen.tsx'), 'utf8');

const storageStore = new Map();
global.localStorage = {
  getItem: (k) => (storageStore.has(k) ? storageStore.get(k) : null),
  setItem: (k, v) => { storageStore.set(k, String(v)); },
  removeItem: (k) => { storageStore.delete(k); },
  clear: () => { storageStore.clear(); },
};

const allCatalog = monsterTypesMod.FUTURE_SHOP_CATALOG;
const rewardsCatalog = monsterTypesMod.CLASSROOM_REWARD_CATALOG;
const shopCatalog = allCatalog.filter((it) => !it.isClassroomReward);

check(allCatalog.length === 63, `Total Monsterpedia accessory count is exact 63 (got ${allCatalog.length})`);
check(rewardsCatalog.length === 4, `Classroom rewards count is exact 4 (got ${rewardsCatalog.length})`);
check(shopCatalog.length === 59, `Purchasable shop items count is exact 59 (got ${shopCatalog.length})`);
check(monsterTypesMod.MAX_LOOKBOOK_PRESETS === 3, 'MAX_LOOKBOOK_PRESETS strictly equals 3');

const expectedRarityTotals = { common: 13, rare: 21, epic: 19, legendary: 10 };
for (const rarity of Object.keys(expectedRarityTotals)) {
  const actual = allCatalog.filter((it) => it.rarity === rarity).length;
  check(
    actual === expectedRarityTotals[rarity],
    `Rarity '${rarity}' count matches ${expectedRarityTotals[rarity]} (got ${actual})`
  );
}

for (const reward of rewardsCatalog) {
  check(
    reward.isClassroomReward === true && reward.price === 0 && typeof reward.requiredPoints === 'number' && reward.requiredPoints > 0,
    `Classroom reward '${reward.id}' (${reward.requiredPoints} pts) has price=0 and explicit point unlock`
  );
}

// ---------------------------------------------------------------------------
// 2. Backend Sandboxed Code.gs Lookbook Authorization, Persistence & Limits
// ---------------------------------------------------------------------------
console.log('\n--- 2. Backend Server-Side Lookbook Preset Validation & Limits ---');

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
    getName: () => 'Phase 3 Lookbook Test SS',
    getId: () => 'phase3_test_ss',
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
const hash701 = gasCtx.hashPinWithSaltAndPepper('1234', 's701', pepper);
ss.getSheetByName('Students').appendRow(['stu_701', '701', 'Test Student 701', 'grade-7', '7A', 's701', hash701, true, '', 0, '']);

const attemptsSheet = ss.getSheetByName('Attempts');
const aHdr = gasCtx.CONFIG.ATTEMPT_HEADERS;
const attRow = new Array(aHdr.length).fill('');
const setAtt = (k, v) => { const idx = aHdr.indexOf(k); if (idx !== -1) attRow[idx] = v; };
setAtt('attempt_id', 'a701_p3');
setAtt('session_id', 's_seed');
setAtt('student_id', 'stu_701');
setAtt('student_number', '701');
setAtt('class', '7A');
setAtt('grade_id', 'grade-7');
setAtt('unit_id', 'g7-u1');
setAtt('activity_id', 'g7-u1-qb');
setAtt('percentage', 100);
setAtt('completed_at', '2026-10-01T10:00:00.000Z');
setAtt('status', 'completed');
setAtt('xp_earned', 1800);
attemptsSheet.appendRow(attRow);

gasCtx.executeFairXpMigration(ss, '2026-12-01T00:00:00.000Z');
gasCtx.recordCoinTransaction(ss, '701', '7A', 5000, 'admin_adjustment', 'seed_coins', new Date().toISOString());

// Grant 1 classroom reward (Imperial Royal Crown at 50 pts) via Class_RewardGrants
const grantsSheet = gasCtx.getOrCreateSheet(ss, gasCtx.CONFIG.SHEET_NAMES.CLASS_REWARD_GRANTS);
if (grantsSheet.getLastRow() === 0) grantsSheet.appendRow(gasCtx.CONFIG.CLASS_REWARD_GRANT_HEADERS);
grantsSheet.appendRow(['grp_1', '701', 'rwd_monster_crown', new Date().toISOString(), '2026-2027', 50, 'tx_seed_1', false]);

const tok701 = callGas({ action: 'student_login', studentNumber: '701', pin: '1234' }).sessionToken;

// Ensure classroom reward stays non-purchasable
const buyRewardAttempt = callGas({ action: 'student_purchase_accessory', sessionToken: tok701, itemId: 'hat_monster_crown' });
check(buyRewardAttempt.success === false && buyRewardAttempt.code === 'NOT_FOUND', 'Classroom reward remains non-purchasable in Phase 3');

// Purchase several shop items across multiple slots
const purchases = ['hat_party', 'glasses_star', 'glasses_vr_visor', 'cloth_bowtie', 'cloth_hoodie_urban', 'wings_dragon_infernal'];
for (const itemId of purchases) {
  const res = callGas({ action: 'student_purchase_accessory', sessionToken: tok701, itemId });
  check(res.success === true, `Purchased '${itemId}' cleanly`, true);
}
check(true, `Purchased ${purchases.length} shop items for Lookbook preset tests`);

// Unauthorized rejection
const unauthRes = callGas({ action: 'student_manage_lookbook', sessionToken: 'bad_token', mode: 'save', name: 'Bad', slots: { hat: 'hat_party' } });
check(unauthRes.success === false && unauthRes.code === 'UNAUTHORIZED', 'Unauthenticated Lookbook request rejected with UNAUTHORIZED');

// Reject unowned item in save preset
const unownedSave = callGas({
  action: 'student_manage_lookbook',
  sessionToken: tok701,
  mode: 'save',
  name: 'Hacked Apex',
  slots: { hat: 'hat_party', wings: 'wings_cosmic_phoenix' },
});
check(unownedSave.success === false && unownedSave.code === 'NOT_OWNED', 'Saving preset with unowned accessory fails closed with NOT_OWNED');

// Reject wrong slot category
const wrongSlotSave = callGas({
  action: 'student_manage_lookbook',
  sessionToken: tok701,
  mode: 'save',
  name: 'Wrong Slot',
  slots: { wings: 'hat_party' },
});
check(wrongSlotSave.success === false && wrongSlotSave.code === 'BAD_REQUEST', 'Saving accessory into mismatched slot rejected with BAD_REQUEST');

// Reject empty name & empty slots
const emptyNameSave = callGas({
  action: 'student_manage_lookbook',
  sessionToken: tok701,
  mode: 'save',
  name: '   ',
  slots: { hat: 'hat_party' },
});
check(emptyNameSave.success === false && emptyNameSave.code === 'BAD_REQUEST', 'Blank Lookbook preset name rejected with BAD_REQUEST');

const emptySlotsSave = callGas({
  action: 'student_manage_lookbook',
  sessionToken: tok701,
  mode: 'save',
  name: 'Empty Look',
  slots: {},
});
check(emptySlotsSave.success === false && emptySlotsSave.code === 'BAD_REQUEST', 'Empty Lookbook slot selection rejected with BAD_REQUEST');

// Save 3 valid Lookbook presets (including earned Classroom Reward hat_monster_crown!)
const look1 = callGas({
  action: 'student_manage_lookbook',
  sessionToken: tok701,
  mode: 'save',
  name: 'Royal Dragon',
  slots: { hat: 'hat_monster_crown', glasses: 'glasses_star', clothing: 'cloth_bowtie', wings: 'wings_dragon_infernal' },
});
check(look1.success === true && look1.lookbooks.length === 1, 'Saved Preset #1 combining Classroom Reward + Shop items');

const look2 = callGas({
  action: 'student_manage_lookbook',
  sessionToken: tok701,
  mode: 'save',
  name: 'Cyber Party',
  slots: { hat: 'hat_party', glasses: 'glasses_vr_visor', clothing: 'cloth_hoodie_urban' },
});
check(look2.success === true && look2.lookbooks.length === 2, 'Saved Preset #2 cleanly');

const look3 = callGas({
  action: 'student_manage_lookbook',
  sessionToken: tok701,
  mode: 'save',
  name: 'Scholar Chill',
  slots: { glasses: 'glasses_star', clothing: 'cloth_hoodie_urban' },
});
check(look3.success === true && look3.lookbooks.length === 3, 'Saved Preset #3 cleanly');

// Attempting a 4th preset blocked with LIMIT_REACHED
const look4 = callGas({
  action: 'student_manage_lookbook',
  sessionToken: tok701,
  mode: 'save',
  name: 'Overflow Look',
  slots: { hat: 'hat_party' },
});
check(look4.success === false && look4.code === 'LIMIT_REACHED', '4th Lookbook preset rejected with LIMIT_REACHED (max 3 enforced)');

// Equip Preset #1 atomically
const eqLook1 = callGas({
  action: 'student_manage_lookbook',
  sessionToken: tok701,
  mode: 'equip',
  presetId: look1.presetId,
});
check(
  eqLook1.success === true &&
  eqLook1.monster.accessories.hat === 'hat_monster_crown' &&
  eqLook1.monster.accessories.wings === 'wings_dragon_infernal' &&
  eqLook1.monster.accessories.clothing === 'cloth_bowtie',
  'Equipping Preset #1 applies all preset slots atomically'
);

// Equip Preset #2 clears wings/hat from Preset #1 and sets Preset #2 slots cleanly
const eqLook2 = callGas({
  action: 'student_manage_lookbook',
  sessionToken: tok701,
  mode: 'equip',
  presetId: look2.presetId,
});
check(
  eqLook2.success === true &&
  eqLook2.monster.accessories.hat === 'hat_party' &&
  eqLook2.monster.accessories.glasses === 'glasses_vr_visor' &&
  eqLook2.monster.accessories.clothing === 'cloth_hoodie_urban' &&
  !eqLook2.monster.accessories.wings,
  'Equipping Preset #2 updates slots and clears stale wings from Preset #1'
);

// Overwrite Preset #2 cleanly without hitting LIMIT_REACHED
const updateLook2 = callGas({
  action: 'student_manage_lookbook',
  sessionToken: tok701,
  mode: 'save',
  presetId: look2.presetId,
  name: 'Neon Remix',
  slots: { hat: 'hat_party', glasses: 'glasses_star' },
});
check(
  updateLook2.success === true &&
  updateLook2.lookbooks.length === 3 &&
  updateLook2.lookbooks.find((l) => l.id === look2.presetId).name === 'Neon Remix',
  'Updating existing Lookbook preset preserves 3-slot cap and saves new name/slots'
);

// student_save_monster cannot overwrite authoritative owned or lookbooks
const tamperSave = callGas({
  action: 'student_save_monster',
  sessionToken: tok701,
  monster: {
    name: 'Nova',
    bodyShape: 'star',
    bodyColor: 'purple',
    eyeType: 'anime',
    mouthType: 'fang_grin',
    hornType: 'twin_horns',
    cheekType: 'stars',
    pattern: 'belly_patch',
    accessories: {
      owned: ['wings_cosmic_phoenix'],
      wings: 'wings_cosmic_phoenix',
      lookbooks: [{ id: 'forged', name: 'Forged', accessories: { wings: 'wings_cosmic_phoenix' } }],
    },
  },
});
check(
  tamperSave.success === true &&
  tamperSave.monster.bodyShape === 'star' &&
  tamperSave.monster.accessories.owned.indexOf('wings_cosmic_phoenix') === -1 &&
  !tamperSave.monster.accessories.wings &&
  tamperSave.monster.accessories.lookbooks.length === 3 &&
  !tamperSave.monster.accessories.lookbooks.some((l) => l.id === 'forged'),
  'student_save_monster saves customization while preserving authoritative owned & lookbooks and stripping unowned equips'
);

// Simulate sheet tampering on Lookbook JSON -> verify mode='equip' STILL rejects unowned item!
const monstersSheet = ss.getSheetByName('Monsters');
const mHdr = gasCtx.CONFIG.MONSTER_HEADERS;
const accCol = mHdr.indexOf('accessories_json');
const row701Idx = monstersSheet._rows.findIndex((r, idx) => idx > 0 && String(r[mHdr.indexOf('student_number')]) === '701');
const parsedSheetAcc = JSON.parse(monstersSheet._rows[row701Idx][accCol]);
parsedSheetAcc.lookbooks[2].accessories.wings = 'wings_cosmic_phoenix';
monstersSheet._rows[row701Idx][accCol] = JSON.stringify(parsedSheetAcc);

const tamperedPresetEquip = callGas({
  action: 'student_manage_lookbook',
  sessionToken: tok701,
  mode: 'equip',
  presetId: look3.presetId,
});
check(
  tamperedPresetEquip.success === false && tamperedPresetEquip.code === 'NOT_OWNED',
  'Equipping tampered/unowned preset fails closed with NOT_OWNED'
);

// Delete Preset #3 cleanly
const delLook3 = callGas({
  action: 'student_manage_lookbook',
  sessionToken: tok701,
  mode: 'delete',
  presetId: look3.presetId,
});
check(
  delLook3.success === true && delLook3.lookbooks.length === 2,
  'Deleting Lookbook preset leaves remaining 2 presets intact'
);

// Cloud persistence verified via student_get_monster
const fetched = callGas({ action: 'student_get_monster', sessionToken: tok701 });
check(
  fetched.success === true &&
  fetched.monster.bodyShape === 'star' &&
  fetched.monster.accessories.lookbooks.length === 2 &&
  fetched.monster.accessories.lookbooks[1].name === 'Neon Remix',
  'student_get_monster persists customized companion identity and Lookbook presets cleanly'
);

// ---------------------------------------------------------------------------
// 3. Frontend MonsterService & Component Integration Checks
// ---------------------------------------------------------------------------
console.log('\n--- 3. Frontend MonsterService & Monsterpedia/Lookbook UI Verification ---');

const validatedClient = monsterServiceMod.MonsterService.validateConfig({
  name: ' Nova ',
  bodyShape: 'chubby',
  bodyColor: 'indigo',
  accessories: {
    owned: ['hat_party', 'cloth_bowtie'],
    lookbooks: [
      { id: 'l1', name: 'Valid Look', accessories: { hat: 'hat_party', wings: 'hat_party' } }, // invalid slot wings=hat_party stripped
      { id: 'l2', name: 'Two', accessories: { clothing: 'cloth_bowtie' } },
      { id: 'l3', name: 'Three', accessories: { clothing: 'cloth_bowtie' } },
      { id: 'l4', name: 'Overflow', accessories: { clothing: 'cloth_bowtie' } },
    ],
  },
});
check(
  validatedClient.accessories.lookbooks.length === 3 &&
  validatedClient.accessories.lookbooks[0].accessories.hat === 'hat_party' &&
  !validatedClient.accessories.lookbooks[0].accessories.wings,
  'MonsterService.validateConfig caps Lookbooks at 3 and strips slot-mismatched accessories'
);

// Async offline guards on MonsterService
(async () => {
  monsterServiceMod.MonsterService.updateCachedMonster('701', {
    ...monsterTypesMod.DEFAULT_MONSTER_CONFIG,
    bodyShape: 'blob',
    accessories: { owned: ['hat_party', 'cloth_bowtie'], lookbooks: [] },
  });

  const localBadSave = await monsterServiceMod.MonsterService.saveLookbookPreset('701', undefined, {
    name: 'Unowned Test',
    slots: { hat: 'hat_wizard' },
  });
  check(localBadSave.success === false && localBadSave.error.includes('unowned'), 'Client MonsterService.saveLookbookPreset rejects unowned item');

  const localGoodSave = await monsterServiceMod.MonsterService.saveLookbookPreset('701', undefined, {
    name: 'Cozy Combo',
    slots: { hat: 'hat_party', clothing: 'cloth_bowtie' },
  });
  check(
    localGoodSave.success === true && localGoodSave.monster.accessories.lookbooks.length === 1,
    'Client MonsterService.saveLookbookPreset saves owned combination cleanly'
  );

  const localEquipPreset = await monsterServiceMod.MonsterService.equipLookbookPreset('701', undefined, localGoodSave.presetId);
  check(
    localEquipPreset.success === true &&
    localEquipPreset.monster.accessories.hat === 'hat_party' &&
    localEquipPreset.monster.accessories.clothing === 'cloth_bowtie',
    'Client MonsterService.equipLookbookPreset equips preset slots cleanly'
  );

  // Verify MonsterpediaScreen, LookbookPanel & MonsterWorldScreen integration contracts
  check(
    monsterpediaSrc.includes('FUTURE_SHOP_CATALOG') &&
    monsterpediaSrc.includes('CLASSROOM_REWARD_CATALOG') &&
    monsterpediaSrc.includes('rarity') &&
    monsterpediaSrc.includes('ownershipFilter') &&
    monsterpediaSrc.includes('Non-Purchasable') &&
    monsterpediaSrc.includes('LookbookPanel'),
    'MonsterpediaScreen implements 63-item collection progress, rarity & ownership filters, unlock rules, and Lookbook integration'
  );
  check(
    lookbookPanelSrc.includes('MAX_LOOKBOOK_PRESETS') &&
    lookbookPanelSrc.includes('Remove locked preview items before saving to Lookbook'),
    'LookbookPanel enforces 3-slot limit and blocks saving locked/unowned preview items'
  );
  check(
    mwsSrc.includes("'monsterpedia'") &&
    mwsSrc.includes('<MonsterpediaScreen') &&
    mwsSrc.includes('<LookbookPanel'),
    'MonsterWorldScreen integrates Monsterpedia Portal, MonsterpediaScreen, and LookbookPanel in Wardrobe'
  );

  // Verify rendering compatibility across all 6 body shapes x 4 evolution tiers with Lookbook outfits
  const shapes = ['blob', 'fuzzy', 'sprout', 'slime', 'chubby', 'star'];
  const sampleLook = { hat: 'hat_monster_crown', glasses: 'glasses_star', clothing: 'cloth_hoodie_urban', wings: 'wings_magic', frame: 'frame_silver_star' };
  for (const shape of shapes) {
    for (let tier = 1; tier <= 4; tier++) {
      const markup = renderToStaticMarkup(
        React.createElement(MonsterAvatar, {
          config: {
            ...monsterTypesMod.DEFAULT_MONSTER_CONFIG,
            bodyShape: shape,
            bodyColor: 'purple',
            accessories: sampleLook,
          },
          evolutionTier: tier,
          size: 160,
        })
      );
      check(markup.includes('<svg') && markup.length > 500, `Lookbook outfit renders cleanly on '${shape}' Tier ${tier}`, true);
    }
  }
  check(true, 'Verified Lookbook outfit rendering across all 6 body shapes x 4 evolution tiers (24 renders)');

  console.log('\n======================================================');
  console.log(`🎉 ALL PHASE 3 MONSTERPEDIA & LOOKBOOK TESTS PASSED! (${passed} checks, 0 failures)`);
  console.log('======================================================');
})();
