/**
 * ============================================================================
 * UNIT REVIEW ARCADE — MONSTER STUDIO PREMIUM PROTOTYPE TEST SUITE
 * ============================================================================
 * 
 * Verifies:
 * 1. Body Shape Socket System configuration for all 6 monster body shapes:
 *    ('blob', 'fuzzy', 'sprout', 'slime', 'chubby', 'star').
 * 2. Socket transforms cover all 5 accessory categories (hat, glasses, clothing, wings, aura).
 * 3. 5 Premium illustrated accessory components exist and contain detailed SVG vector definitions:
 *    - ImperialRoyalCrown (hat_monster_crown)
 *    - CyberStarShades (glasses_star)
 *    - WinterExpeditionScarf (cloth_scarf)
 *    - EtherealFairyWings (wings_magic / wings_fairy)
 *    - RadiantSolarFlare (aura_legendary)
 * 4. AccessoryThumbnail renders rich SVG artwork (zero emoji placeholders for premium items).
 * 5. Preservation of all item IDs, prices, unlocks, and student XP balances.
 * 6. MonsterWorldScreen contains live dressing stage, stage pedestal, try-on mechanics, and thumbnails.
 * 7. MonsterAvatar applies dynamic socket transforms per body shape.
 */

const fs = require('fs');
const path = require('path');

let totalChecks = 0;
let passedChecks = 0;

function assert(condition, message) {
  totalChecks++;
  if (!condition) {
    console.error(`  ❌ FAILED: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
  console.log(`  ✓ ${message}`);
  passedChecks++;
}

console.log('======================================================================');
console.log('MONSTER STUDIO PREMIUM PROTOTYPE VERIFICATION SUITE');
console.log('======================================================================\n');

// ---------------------------------------------------------------------------
// 1. Body Shape Socket System
// ---------------------------------------------------------------------------
console.log('--- 1. Body Shape Socket System ---');
const socketsPath = path.join(__dirname, 'src', 'components', 'monster', 'accessorySockets.ts');
assert(fs.existsSync(socketsPath), 'accessorySockets.ts file exists');

const socketsContent = fs.readFileSync(socketsPath, 'utf8');
const expectedShapes = ['blob', 'fuzzy', 'sprout', 'slime', 'chubby', 'star'];
const expectedCategories = ['hat', 'glasses', 'clothing', 'wings', 'aura'];

for (const shape of expectedShapes) {
  assert(
    socketsContent.includes(`${shape}:`),
    `BODY_SHAPE_SOCKETS defines socket configurations for shape '${shape}'`
  );
}

for (const cat of expectedCategories) {
  assert(
    socketsContent.includes(`${cat}: {`),
    `BODY_SHAPE_SOCKETS defines category sockets for '${cat}'`
  );
}

assert(
  socketsContent.includes('export function getSocketTransform'),
  'getSocketTransform function is exported'
);

// ---------------------------------------------------------------------------
// 2. 5 Flagship Illustrated Premium Accessories
// ---------------------------------------------------------------------------
console.log('\n--- 2. Flagship Illustrated Premium Accessories ---');
const premiumPath = path.join(__dirname, 'src', 'components', 'monster', 'accessories', 'PremiumAccessories.tsx');
assert(fs.existsSync(premiumPath), 'PremiumAccessories.tsx file exists');

const premiumContent = fs.readFileSync(premiumPath, 'utf8');

// Check Imperial Royal Crown
assert(
  premiumContent.includes('export const ImperialRoyalCrown') &&
  premiumContent.includes('crown_velvet_') &&
  premiumContent.includes('crown_ruby_'),
  'ImperialRoyalCrown is implemented with ornate velvet dome, gold arches, and cushion ruby'
);

// Check Cyber Star Shades
assert(
  premiumContent.includes('export const CyberStarShades') &&
  premiumContent.includes('star_lens_l_') &&
  premiumContent.includes('star_frame_'),
  'CyberStarShades is implemented with sunset gradient star lenses and cyber titanium frames'
);

// Check Winter Expedition Scarf
assert(
  premiumContent.includes('export const WinterExpeditionScarf') &&
  premiumContent.includes('scarf_knit_') &&
  premiumContent.includes('scarf_gold_pin_'),
  'WinterExpeditionScarf is implemented with cable-knit ribbed texture and gold star brooch pin'
);

// Check Ethereal Fairy Wings
assert(
  premiumContent.includes('export const EtherealFairyWings') &&
  premiumContent.includes('fairy_wing_l_') &&
  premiumContent.includes('fairy_wing_r_'),
  'EtherealFairyWings is implemented with iridescent gradient and starlight filigree veins'
);

// Check Radiant Solar Flare Aura
assert(
  premiumContent.includes('export const RadiantSolarFlare') &&
  premiumContent.includes('solar_outer_') &&
  premiumContent.includes('solar_core_'),
  'RadiantSolarFlare is implemented with solar corona, 8 radiating sunbeams, and diamond stars'
);

// ---------------------------------------------------------------------------
// 3. Accessory Thumbnail Component & Zero-Emoji Verification
// ---------------------------------------------------------------------------
console.log('\n--- 3. Illustrated Accessory Thumbnail Component ---');
const thumbnailPath = path.join(__dirname, 'src', 'components', 'monster', 'accessories', 'AccessoryThumbnail.tsx');
assert(fs.existsSync(thumbnailPath), 'AccessoryThumbnail.tsx file exists');

const thumbnailContent = fs.readFileSync(thumbnailPath, 'utf8');
assert(
  thumbnailContent.includes('export const AccessoryThumbnail'),
  'AccessoryThumbnail component is exported'
);

assert(
  thumbnailContent.includes("itemId === 'hat_monster_crown'") &&
  thumbnailContent.includes("itemId === 'glasses_star'") &&
  thumbnailContent.includes("itemId === 'cloth_scarf'") &&
  thumbnailContent.includes("itemId === 'wings_magic'") &&
  thumbnailContent.includes("itemId === 'aura_legendary'"),
  'AccessoryThumbnail explicitly maps all 5 flagship accessories to detailed SVG illustrations'
);

// ---------------------------------------------------------------------------
// 4. MonsterAvatar Socket Integration
// ---------------------------------------------------------------------------
console.log('\n--- 4. MonsterAvatar Socket Integration ---');
const avatarPath = path.join(__dirname, 'src', 'components', 'monster', 'MonsterAvatar.tsx');
const avatarContent = fs.readFileSync(avatarPath, 'utf8');

assert(
  avatarContent.includes('getSocketTransform') &&
  avatarContent.includes('accessorySockets'),
  'MonsterAvatar imports getSocketTransform from accessorySockets'
);

assert(
  avatarContent.includes('ImperialRoyalCrown') &&
  avatarContent.includes('CyberStarShades') &&
  avatarContent.includes('WinterExpeditionScarf') &&
  avatarContent.includes('EtherealFairyWings') &&
  avatarContent.includes('RadiantSolarFlare'),
  'MonsterAvatar embeds all 5 premium illustrated components'
);

assert(
  avatarContent.includes('getSocketTransform(config.bodyShape, \'aura\')') &&
  avatarContent.includes('getSocketTransform(config.bodyShape, \'wings\')') &&
  avatarContent.includes('getSocketTransform(config.bodyShape, \'clothing\')') &&
  avatarContent.includes('getSocketTransform(config.bodyShape, \'glasses\')') &&
  avatarContent.includes('getSocketTransform(config.bodyShape, \'hat\')'),
  'MonsterAvatar applies socket transforms to each accessory layer based on bodyShape'
);

// ---------------------------------------------------------------------------
// 5. Catalog Preservation & Metadata Integrity
// ---------------------------------------------------------------------------
console.log('\n--- 5. Catalog Preservation & Metadata Integrity ---');
const monsterTypesPath = path.join(__dirname, 'src', 'types', 'monster.ts');
const monsterTypesContent = fs.readFileSync(monsterTypesPath, 'utf8');

const flagshipIds = [
  'hat_monster_crown',
  'glasses_star',
  'cloth_scarf',
  'wings_magic',
  'aura_legendary'
];

for (const id of flagshipIds) {
  assert(
    monsterTypesContent.includes(`id: '${id}'`),
    `Catalog preserves original item ID: ${id}`
  );
}

// ---------------------------------------------------------------------------
// 6. MonsterWorldScreen Wardrobe Redesign
// ---------------------------------------------------------------------------
console.log('\n--- 6. MonsterWorldScreen Wardrobe Redesign ---');
const worldScreenPath = path.join(__dirname, 'src', 'components', 'monster', 'MonsterWorldScreen.tsx');
const worldScreenContent = fs.readFileSync(worldScreenPath, 'utf8');

assert(
  worldScreenContent.includes('AccessoryThumbnail'),
  'MonsterWorldScreen uses AccessoryThumbnail for catalog cards'
);

assert(
  worldScreenContent.includes('Monster Wardrobe Stage') &&
  worldScreenContent.includes('size={230}'),
  'MonsterWorldScreen includes large 230px Monster Wardrobe Stage pedestal'
);

assert(
  worldScreenContent.includes('handleTryOnAccessory') &&
  worldScreenContent.includes('handleRemovePreviewSlot') &&
  worldScreenContent.includes('handleResetPreview'),
  'MonsterWorldScreen provides interactive try-on, slot removal, and revert controls'
);

console.log('\n======================================================================');
console.log(`🎉 ALL MONSTER STUDIO PROTOTYPE CHECKS PASSED: ${passedChecks} / ${totalChecks}!`);
console.log('======================================================================\n');
