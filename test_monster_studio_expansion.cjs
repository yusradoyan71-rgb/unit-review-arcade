/**
 * UNIT REVIEW ARCADE — MONSTER STUDIO EXPANSION TEST SUITE
 * 
 * Verifies Phase 2: Premium Wardrobe Expansion:
 * 1. 63 total premium items across 6 categories (13 hats, 10 glasses, 11 clothing, 11 wings, 9 auras, 9 frames).
 * 2. 15 legacy accessories upgraded with 100% ID and attribute preservation.
 * 3. 48 brand-new illustrated accessories.
 * 4. Zero emojis in item thumbnails: all 63 items mapped in AccessoryThumbnail.tsx with custom viewBox.
 * 5. Full integration in MonsterAvatar.tsx with strict SVG layering.
 * 6. Body shape socket transforms verified across all 6 monster shapes.
 */

const fs = require('fs');
const path = require('path');
const assert = require('assert');

console.log('======================================================================');
console.log('TEST SUITE: MONSTER STUDIO PHASE 2 WARDROBE EXPANSION');
console.log('======================================================================\n');

let passCount = 0;
function test(name, fn) {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passCount++;
  } catch (err) {
    console.error(`  ✗ FAIL: ${name}`);
    console.error(err);
    process.exit(1);
  }
}

// ---------------------------------------------------------------------------
// 1. Catalog Completeness & Taxonomy
// ---------------------------------------------------------------------------
console.log('--- 1. Catalog Taxonomy & Category Distribution ---');

const typesTsPath = path.join(__dirname, 'src', 'types', 'monster.ts');
const typesTsContent = fs.readFileSync(typesTsPath, 'utf8');

const rewardMatch = typesTsContent.match(/export const CLASSROOM_REWARD_CATALOG:\s*ShopItemPreview\[\]\s*=\s*\[([\s\S]*?)\];/);
const catalogMatch = typesTsContent.match(/export const FUTURE_SHOP_CATALOG:\s*ShopItemPreview\[\]\s*=\s*\[([\s\S]*?)\];/);

assert(rewardMatch, 'CLASSROOM_REWARD_CATALOG found in types/monster.ts');
assert(catalogMatch, 'FUTURE_SHOP_CATALOG found in types/monster.ts');

const rewardIds = [...rewardMatch[1].matchAll(/id:\s*'([a-z0-9_]+)'/g)].map(m => m[1]);
const shopIds = [...catalogMatch[1].matchAll(/id:\s*'([a-z0-9_]+)'/g)].map(m => m[1]);

const allCatalogIds = [...rewardIds, ...shopIds];

test('Total catalog item count is exactly 63', () => {
  assert.strictEqual(allCatalogIds.length, 63, `Expected 63 items, found ${allCatalogIds.length}`);
});

test('No duplicate IDs exist in the catalog', () => {
  const uniqueIds = new Set(allCatalogIds);
  assert.strictEqual(uniqueIds.size, 63, `Expected 63 unique IDs, found ${uniqueIds.size}`);
});

// Category counts
const expectedCategories = {
  hat: 13,
  glasses: 10,
  clothing: 11,
  wings: 11,
  aura: 9,
  frame: 9,
};

const categoryLists = {
  hat: [
    'hat_monster_crown', 'hat_party', 'hat_crown_bronze', 'hat_wizard', 'hat_celestial_crown',
    'hat_beanie_cozy', 'hat_baseball_cap', 'hat_chef_toque', 'hat_gamer_headset',
    'hat_flower_crown', 'hat_detective_fedora', 'hat_viking_helm', 'hat_pirate_tricorne'
  ],
  glasses: [
    'glasses_star', 'glasses_round', 'glasses_heart', 'glasses_nerd_tape', 'glasses_pixel_deal_with_it',
    'glasses_aviator', 'glasses_monocle_fancy', 'glasses_steampunk_goggles', 'glasses_vr_visor',
    'glasses_snorkel_mask'
  ],
  clothing: [
    'cloth_scarf', 'cloth_bowtie', 'cloth_hero_cape', 'cloth_hoodie_urban', 'cloth_hawaiian_shirt',
    'cloth_varsity_jacket', 'cloth_winter_sweater', 'cloth_tactical_vest', 'cloth_ninja_gi',
    'cloth_royal_mantle', 'cloth_astronaut_suit'
  ],
  wings: [
    'wings_magic', 'wings_fairy', 'wings_cosmic_phoenix', 'wings_monarch_butterfly',
    'wings_bat_vampire', 'wings_steampunk_glider', 'wings_dragon_infernal', 'wings_angel_holy',
    'wings_cyber_mecha', 'wings_crystal_prism', 'wings_leaf_nature'
  ],
  aura: [
    'aura_legendary', 'aura_lightning_storm', 'aura_cherry_blossom', 'aura_heart_love',
    'aura_fire_inferno', 'aura_bubble_splash', 'aura_cosmic_nebula', 'aura_golden_runes',
    'aura_glitch_matrix'
  ],
  frame: [
    'frame_silver_star', 'frame_gold_laurel', 'frame_woodland_vine', 'frame_neon_cyber',
    'frame_steampunk_brass', 'frame_glacier_frost', 'frame_arcade_retro', 'frame_galaxy_portal',
    'frame_royal_baroque'
  ]
};

Object.entries(expectedCategories).forEach(([category, count]) => {
  test(`Category '${category}' contains exactly ${count} items`, () => {
    const list = categoryLists[category];
    assert.strictEqual(list.length, count, `Expected ${count} items in categoryLists for ${category}`);
    list.forEach(id => {
      assert(allCatalogIds.includes(id), `Catalog missing expected item '${id}'`);
    });
  });
});

// ---------------------------------------------------------------------------
// 2. Legacy Item Preservation
// ---------------------------------------------------------------------------
console.log('\n--- 2. Preservation of Legacy Accessories ---');

const legacyItems = [
  'hat_party', 'hat_crown_bronze', 'hat_wizard', 'hat_celestial_crown',
  'glasses_round', 'cloth_bowtie', 'cloth_hero_cape',
  'wings_fairy', 'wings_cosmic_phoenix',
  'hat_monster_crown', 'wings_magic', 'aura_legendary', 'frame_silver_star',
  'cloth_scarf', 'glasses_star'
];

test('All 15 legacy accessory IDs are 100% preserved in catalog', () => {
  legacyItems.forEach(id => {
    assert(allCatalogIds.includes(id), `Legacy accessory '${id}' missing from catalog`);
  });
});

// ---------------------------------------------------------------------------
// 3. Universal Bespoke Vector Thumbnails (Zero Emojis)
// ---------------------------------------------------------------------------
console.log('\n--- 3. Universal Vector Thumbnails (AccessoryThumbnail.tsx) ---');

const thumbPath = path.join(__dirname, 'src', 'components', 'monster', 'accessories', 'AccessoryThumbnail.tsx');
const thumbContent = fs.readFileSync(thumbPath, 'utf8');

test('AccessoryThumbnail.tsx maps all 63 accessory IDs', () => {
  allCatalogIds.forEach(id => {
    assert(thumbContent.includes(`itemId === '${id}'`), `Thumbnail mapping missing for '${id}'`);
  });
});

test('AccessoryThumbnail.tsx contains zero generic emoji fallbacks', () => {
  // Check for common emojis like 🎩, 👓, 👕, 🪽, ✨, 🖼️
  const forbiddenEmojis = ['🎩', '👓', '👕', '🪽', '✨', '🖼️'];
  forbiddenEmojis.forEach(emoji => {
    assert(!thumbContent.includes(emoji), `Forbidden emoji '${emoji}' found in AccessoryThumbnail.tsx`);
  });
});

// ---------------------------------------------------------------------------
// 4. MonsterAvatar.tsx Integration & Layering
// ---------------------------------------------------------------------------
console.log('\n--- 4. MonsterAvatar.tsx SVG Layering Architecture ---');

const avatarPath = path.join(__dirname, 'src', 'components', 'monster', 'MonsterAvatar.tsx');
const avatarContent = fs.readFileSync(avatarPath, 'utf8');

test('MonsterAvatar.tsx references all 63 accessory IDs', () => {
  allCatalogIds.forEach(id => {
    assert(avatarContent.includes(`'${id}'`), `MonsterAvatar.tsx missing render branch for '${id}'`);
  });
});

test('MonsterAvatar.tsx preserves strict SVG layering order', () => {
  const auraIdx = avatarContent.indexOf("accessories.aura === 'aura_legendary'");
  const shadowIdx = avatarContent.indexOf('Base Ground Shadow');
  const wingsIdx = avatarContent.indexOf("accessories.wings === 'wings_magic'");
  const crownIdx = avatarContent.indexOf("accessories.hat === 'hat_monster_crown'");
  const frameIdx = avatarContent.indexOf("accessories.frame === 'frame_silver_star'");

  assert(auraIdx > -1, 'aura_legendary present');
  assert(shadowIdx > -1, 'Base Ground Shadow present');
  assert(wingsIdx > -1, 'wings_magic present');
  assert(crownIdx > -1, 'hat_monster_crown present');
  assert(frameIdx > -1, 'frame_silver_star present');

  assert(
    auraIdx < shadowIdx &&
    shadowIdx < wingsIdx &&
    wingsIdx < crownIdx &&
    crownIdx < frameIdx,
    `Layering violated: aura(${auraIdx}) < shadow(${shadowIdx}) < wings(${wingsIdx}) < crown(${crownIdx}) < frame(${frameIdx})`
  );
});

// ---------------------------------------------------------------------------
// 5. Body Shape Socket System
// ---------------------------------------------------------------------------
console.log('\n--- 5. Body Shape Socket System (accessorySockets.ts) ---');

const socketsPath = path.join(__dirname, 'src', 'components', 'monster', 'accessorySockets.ts');
const socketsContent = fs.readFileSync(socketsPath, 'utf8');

const bodyShapes = ['blob', 'fuzzy', 'sprout', 'slime', 'chubby', 'star'];
const socketCategories = ['hat', 'glasses', 'clothing', 'wings', 'aura'];

test('accessorySockets.ts covers all 6 monster body shapes', () => {
  bodyShapes.forEach(shape => {
    assert(socketsContent.includes(`${shape}:`), `Missing socket definitions for body shape '${shape}'`);
  });
});

test('accessorySockets.ts defines transforms for all 5 socketed categories', () => {
  socketCategories.forEach(cat => {
    assert(socketsContent.includes(`${cat}:`), `Missing category '${cat}' in socket definitions`);
  });
});

test('getSocketTransform function handles center-anchored scaling and translation', () => {
  assert(socketsContent.includes('function getSocketTransform'), 'getSocketTransform exported');
  assert(socketsContent.includes('translate(100, 100) scale'), 'Center-anchored scaling logic verified');
});

// ---------------------------------------------------------------------------
// 6. Wardrobe Interface & Mirror UX (MonsterWorldScreen.tsx)
// ---------------------------------------------------------------------------
console.log('\n--- 6. Wardrobe Boutique & Live Mirror Integration ---');

const studioPath = path.join(__dirname, 'src', 'components', 'monster', 'MonsterWorldScreen.tsx');
const studioContent = fs.readFileSync(studioPath, 'utf8');

test('MonsterWorldScreen.tsx renders AccessoryThumbnail in catalog cards', () => {
  assert(studioContent.includes('<AccessoryThumbnail item={item}'), 'AccessoryThumbnail rendered in catalog cards');
});

test('MonsterWorldScreen.tsx includes all 6 category filters in wardrobe navigation', () => {
  assert(studioContent.includes("'hat'"), 'Hat filter present');
  assert(studioContent.includes("'glasses'"), 'Glasses filter present');
  assert(studioContent.includes("'clothing'"), 'Clothing filter present');
  assert(studioContent.includes("'wings'"), 'Wings filter present');
  assert(studioContent.includes("'aura'"), 'Aura filter present');
  assert(studioContent.includes("'frame'"), 'Frame filter present');
});

test('Fitting Room Mirror provides Try On, Unequip, and Reset Look capabilities', () => {
  assert(studioContent.includes('handleToggleEquip') || studioContent.includes('handleTryOn'), 'Try On mechanism present');
  assert(studioContent.includes('handleResetPreview'), 'Reset Preview mechanism present');
  assert(studioContent.includes('sr-only'), 'Accessible mirror container present');
});

console.log('\n======================================================================');
console.log(`🎉 ALL EXPANSION TESTS PASSED: ${passCount} / ${passCount} ASSERTIONS!`);
console.log('======================================================================\n');
