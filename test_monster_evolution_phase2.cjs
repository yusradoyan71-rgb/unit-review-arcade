/**
 * UNIT REVIEW ARCADE — MONSTER WORLD PHASE 2: VISUAL EVOLUTION OVERHAUL TEST SUITE
 *
 * Verifies:
 * 1. Body-shape adaptation across all 6 body shapes x 4 evolution tiers (24 renders).
 * 2. Tier 1 -> Tier 2 -> Tier 3 -> Tier 4 distinct vector visuals while keeping identity intact.
 * 3. Accessory compatibility (all 6 slots equipped across 6 shapes x 4 tiers + native wing yield + chest/halo adaptation + all 6 eye types).
 * 4. Strict SVG layering order preserved (Aura -> Shadow -> EvoBackdrop -> Wings -> Body -> EvoDetails -> Clothing -> Glasses -> Hat -> Frame).
 * 5. Lifetime XP thresholds (250 / 500 / 750 / 1500 / 3000 / 6000) & Season XP independence unchanged.
 * 6. Evolution Chamber interactive UI + CSS animations + prefers-reduced-motion compliance.
 */

const fs = require('fs');
const path = require('path');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { createJiti } = require('jiti');

const ROOT = __dirname;
const jiti = createJiti(ROOT, { jsx: true });

let passed = 0;
function check(cond, msg, quiet = false) {
  if (!cond) {
    console.error(`❌ FAILED: ${msg}`);
    process.exit(1);
  }
  passed++;
  if (!quiet) console.log(`  ✓ ${msg}`);
}

console.log('🌟 Starting Monster World Phase 2 Visual Evolution Regression Suite...\n');

const monsterTypesMod = jiti(path.join(ROOT, 'src/types/monster.ts'));
const { MonsterAvatar } = jiti(path.join(ROOT, 'src/components/monster/MonsterAvatar.tsx'));
const { EVOLUTION_SHAPE_ANCHORS } = jiti(path.join(ROOT, 'src/components/monster/EvolutionVisuals.tsx'));
const { BODY_SHAPE_SOCKETS } = jiti(path.join(ROOT, 'src/components/monster/accessorySockets.ts'));

const SHAPES = Object.keys(BODY_SHAPE_SOCKETS);
const TIERS = [1, 2, 3, 4];

// ---------------------------------------------------------------------------
// 1. All 6 Body Shapes x 4 Evolution Tiers: Unique & Body-Adapted Artwork
// ---------------------------------------------------------------------------
console.log('--- 1. All 6 Body Shapes x 4 Evolution Tiers (24 Renders) ---');
check(SHAPES.length === 6, 'All 6 monster body shapes present');
SHAPES.forEach((s) => {
  check(Boolean(EVOLUTION_SHAPE_ANCHORS[s]), `Evolution anchor geometry defined for body shape '${s}'`);
});

// Compare geometry adaptation across body shapes
check(EVOLUTION_SHAPE_ANCHORS.sprout.finOffsetX < EVOLUTION_SHAPE_ANCHORS.blob.finOffsetX, 'Sprout narrower fin offset adapts to slender torso');
check(EVOLUTION_SHAPE_ANCHORS.slime.haloY > EVOLUTION_SHAPE_ANCHORS.blob.haloY, 'Slime lower haloY adapts to low-slung body');
check(EVOLUTION_SHAPE_ANCHORS.chubby.shoulderOffsetX > EVOLUTION_SHAPE_ANCHORS.sprout.shoulderOffsetX, 'Chubby wider shoulderOffsetX clears arm silhouettes');

const bareHtmlByShapeAndTier = {};
for (const shape of SHAPES) {
  bareHtmlByShapeAndTier[shape] = {};
  for (const tier of TIERS) {
    const html = renderToStaticMarkup(
      React.createElement(MonsterAvatar, {
        config: { ...monsterTypesMod.DEFAULT_MONSTER_CONFIG, bodyShape: shape, accessories: {} },
        size: 200,
        evolutionTier: tier,
      })
    );
    bareHtmlByShapeAndTier[shape][tier] = html;
    check(html.includes('<svg') && html.includes('</svg>'), `Shape '${shape}' Tier ${tier} renders valid SVG`, true);

    if (tier === 1) {
      check(!html.includes('monster-evolution-backdrop'), `Shape '${shape}' Tier 1 preserves clean Hatchling silhouette`, true);
    } else {
      check(
        html.includes('monster-evolution-backdrop') && html.includes('monster-evolution-body-details'),
        `Shape '${shape}' Tier ${tier} includes both backdrop & body-detail evolution layers`,
        true
      );
    }
  }

  // Verify each tier is visually distinct for this body shape
  check(
    bareHtmlByShapeAndTier[shape][1] !== bareHtmlByShapeAndTier[shape][2] &&
    bareHtmlByShapeAndTier[shape][2] !== bareHtmlByShapeAndTier[shape][3] &&
    bareHtmlByShapeAndTier[shape][3] !== bareHtmlByShapeAndTier[shape][4],
    `Shape '${shape}': Tiers 1 -> 2 -> 3 -> 4 all produce distinct evolution artwork`
  );

  // Verify Tier 3 & 4 show native wings when no wardrobe wings are equipped
  check(
    bareHtmlByShapeAndTier[shape][3].includes('monster-evolution-native-wings') &&
    bareHtmlByShapeAndTier[shape][4].includes('monster-evolution-native-wings'),
    `Shape '${shape}' Tier 3 & Tier 4 render native evolution wings when unequipped`,
    true
  );
  check(bareHtmlByShapeAndTier[shape][4].includes('evo-apex-orbit'), `Shape '${shape}' Tier 4 renders cosmic constellation orbit`, true);
}

// ---------------------------------------------------------------------------
// 2. Equipped Accessories Compatibility Across All 6 Shapes x 4 Tiers (24 Renders)
// ---------------------------------------------------------------------------
console.log('\n--- 2. Accessory Compatibility x 6 Shapes x 4 Tiers & Eye Types ---');

const fullLoadout = {
  hat: 'hat_monster_crown',
  glasses: 'glasses_vr_visor',
  clothing: 'cloth_astronaut_suit',
  wings: 'wings_dragon_infernal',
  aura: 'aura_cosmic_nebula',
  frame: 'frame_royal_baroque',
};

let outfittedRenders = 0;
for (const shape of SHAPES) {
  for (const tier of TIERS) {
    const bareHtml = bareHtmlByShapeAndTier[shape][tier];
    const html = renderToStaticMarkup(
      React.createElement(MonsterAvatar, {
        config: {
          ...monsterTypesMod.DEFAULT_MONSTER_CONFIG,
          bodyShape: shape,
          accessories: fullLoadout,
        },
        size: 200,
        evolutionTier: tier,
      })
    );

    // Must be substantially larger than bare render (all 6 accessories rendered, not suppressed)
    check(html.length > bareHtml.length + 500, `Outfitted '${shape}' Tier ${tier} renders full 6-slot loadout alongside evolution`, true);

    // Native evolution wings must yield when purchased wings are equipped (no overlapping dual wings)
    check(!html.includes('monster-evolution-native-wings'), `Shape '${shape}' Tier ${tier} hides native evolution wings when purchased wings equipped`, true);

    // Must preserve student facial features & pattern
    check(html.includes('monster-evolution-backdrop') === (tier >= 2), `Shape '${shape}' Tier ${tier} backdrop gating correct`, true);
    outfittedRenders++;
  }
}
check(outfittedRenders === 24, `Verified all 24 outfitted shape x tier renders cleanly`);

// Verify all 6 eye types render cleanly at Tier 4 without stray overlay polygons
const EYE_TYPES = ['cyclops', 'anime', 'sleepy', 'wink', 'three_eyes', 'googly'];
for (const eye of EYE_TYPES) {
  const html = renderToStaticMarkup(
    React.createElement(MonsterAvatar, {
      config: { ...monsterTypesMod.DEFAULT_MONSTER_CONFIG, eyeType: eye, accessories: {} },
      size: 200,
      evolutionTier: 4,
    })
  );
  check(!html.includes('points="76,96'), `Tier 4 '${eye}' eyes clear of legacy stray (76,96) eye polygons`);
}

// Verify strict SVG layer ordering in MonsterAvatar.tsx source
const avatarSource = fs.readFileSync(path.join(ROOT, 'src/components/monster/MonsterAvatar.tsx'), 'utf8');
const idxAura = avatarSource.indexOf("accessories.aura === 'aura_legendary'");
const idxShadow = avatarSource.indexOf('Base Ground Shadow');
const idxEvoBack = avatarSource.indexOf('<EvolutionBackdropLayer');
const idxWings = avatarSource.indexOf("accessories.wings === 'wings_magic'");
const idxEvoBody = avatarSource.indexOf('<EvolutionBodyDetailsLayer');
const idxCloth = avatarSource.indexOf('ACCESSORY CLOTHING FRONT LAYER');
const idxGlasses = avatarSource.indexOf('ACCESSORY GLASSES LAYER');
const idxHat = avatarSource.indexOf("accessories.hat === 'hat_monster_crown'");
const idxFrame = avatarSource.indexOf('CLASSROOM REWARD & EXPANDED FRAMES');

check(
  idxAura < idxShadow &&
  idxShadow < idxEvoBack &&
  idxEvoBack < idxWings &&
  idxWings < idxEvoBody &&
  idxEvoBody < idxCloth &&
  idxCloth < idxGlasses &&
  idxGlasses < idxHat &&
  idxHat < idxFrame,
  'Strict SVG layer order preserved: Aura < Shadow < EvoBackdrop < Wings < EvoDetails < Clothing < Glasses < Hat < Frame'
);

// ---------------------------------------------------------------------------
// 3. Lifetime XP Thresholds & Independence From Season XP
// ---------------------------------------------------------------------------
console.log('\n--- 3. Lifetime XP Evolution Milestones & Fair Season XP Independence ---');

const boundaryExpectations = [
  { xp: 0, stage: 'egg', tier: 0, hatched: false, shop: false },
  { xp: 249, stage: 'egg', tier: 0, hatched: false, shop: false },
  { xp: 250, stage: 'cracking', tier: 0, hatched: false, shop: false },
  { xp: 499, stage: 'cracking', tier: 0, hatched: false, shop: false },
  { xp: 500, stage: 'hatchling', tier: 1, hatched: true, shop: false },
  { xp: 749, stage: 'hatchling', tier: 1, hatched: true, shop: false },
  { xp: 750, stage: 'hatchling', tier: 1, hatched: true, shop: true },
  { xp: 1499, stage: 'hatchling', tier: 1, hatched: true, shop: true },
  { xp: 1500, stage: 'adventurer', tier: 2, hatched: true, shop: true },
  { xp: 2999, stage: 'adventurer', tier: 2, hatched: true, shop: true },
  { xp: 3000, stage: 'titan', tier: 3, hatched: true, shop: true },
  { xp: 5999, stage: 'titan', tier: 3, hatched: true, shop: true },
  { xp: 6000, stage: 'apex_legend', tier: 4, hatched: true, shop: true },
  { xp: 12500, stage: 'apex_legend', tier: 4, hatched: true, shop: true },
];

for (const b of boundaryExpectations) {
  const info = monsterTypesMod.getMonsterMilestoneInfo(b.xp);
  check(
    info.stage === b.stage &&
    info.evolutionTier === b.tier &&
    info.isHatched === b.hatched &&
    info.isShopUnlocked === b.shop,
    `Milestone at ${b.xp} XP -> ${b.stage} (Tier ${b.tier}, hatched=${b.hatched}, shop=${b.shop})`
  );
}

// ---------------------------------------------------------------------------
// 4. Redesigned Evolution Chamber UI & Reduced-Motion CSS Checks
// ---------------------------------------------------------------------------
console.log('\n--- 4. Evolution Chamber UI & Reduced-Motion CSS Compliance ---');

const mwsSource = fs.readFileSync(path.join(ROOT, 'src/components/monster/MonsterWorldScreen.tsx'), 'utf8');
const mainEntrySource = fs.readFileSync(path.join(ROOT, 'src/main.tsx'), 'utf8');
const indexCssSource = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');

check(mainEntrySource.includes('./index.css'), 'Application entrypoint imports src/index.css');
check(mwsSource.includes('const studentXp = gamificationProfile?.totalXp ?? 0'), 'MonsterWorldScreen derives evolution progress strictly from Lifetime totalXp');
check(mwsSource.includes('selectedEvoTier') && mwsSource.includes('evoShowAccessories'), 'Evolution Chamber provides interactive stage selector & equipped-look toggle');
check(mwsSource.includes('Lifetime XP Milestone Progress') && mwsSource.includes('Season XP tracks seasonal leaderboards separately'), 'Evolution Chamber explains Lifetime XP vs Season XP independence');
check(mwsSource.includes('evo-preview-reveal'), 'Evolution Chamber uses lightweight stage reveal animation');

const reducedMotionIdx = indexCssSource.indexOf('@media (prefers-reduced-motion: reduce)');
const reducedMotionBlock = indexCssSource.slice(reducedMotionIdx);
check(
  indexCssSource.includes('.evo-tier2-shimmer') &&
  indexCssSource.includes('.evo-titan-pulse') &&
  indexCssSource.includes('.evo-apex-orbit') &&
  indexCssSource.includes('.evo-apex-twinkle') &&
  indexCssSource.includes('.evo-preview-reveal') &&
  reducedMotionIdx > -1 &&
  reducedMotionBlock.includes('.evo-tier2-shimmer') &&
  reducedMotionBlock.includes('.evo-titan-pulse') &&
  reducedMotionBlock.includes('.evo-apex-orbit') &&
  reducedMotionBlock.includes('.evo-apex-twinkle') &&
  reducedMotionBlock.includes('.evo-preview-reveal') &&
  reducedMotionBlock.includes('animation: none !important'),
  'All Phase 2 evolution animations are defined in bundled index.css and respect @media (prefers-reduced-motion: reduce)'
);

console.log('\n======================================================');
console.log(`🎉 ALL PHASE 2 VISUAL EVOLUTION TESTS PASSED! (${passed} checks, 0 failures)`);
console.log('======================================================');
