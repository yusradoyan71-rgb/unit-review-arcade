/**
 * UNIT REVIEW ARCADE — MONSTER WORLD TYPES & ECONOMY CONFIG (PHASE 8A)
 * Version: 8.0.0
 * 
 * Defines data structures for:
 * 1. Layered Monster Vector Character Customization
 * 2. Monster Coins Earning Rules & Anti-Farming Economy
 * 3. Future Wardrobe Shop Catalog (Design Only)
 */

export type MonsterBodyShape = 'blob' | 'fuzzy' | 'sprout' | 'slime' | 'chubby' | 'star';

export type MonsterBodyColor = 
  | 'cyan'       // Electric Cyan (#06b6d4)
  | 'purple'     // Mystic Purple (#8b5cf6)
  | 'pink'       // Bubblegum Pink (#ec4899)
  | 'lime'       // Neon Lime (#84cc16)
  | 'orange'     // Sunset Orange (#f97316)
  | 'amber'      // Golden Amber (#f59e0b)
  | 'emerald'    // Emerald Green (#10b981)
  | 'indigo';    // Deep Indigo (#6366f1)

export type MonsterEyeType = 
  | 'cyclops'    // Big friendly single eye with glint
  | 'anime'      // Twin sparkly anime eyes
  | 'sleepy'     // Relaxed cute sleepy eyes
  | 'wink'       // Mischievous wink
  | 'three_eyes' // Playful alien triple eyes
  | 'googly';    // Quirky offset pupils

export type MonsterMouthType = 
  | 'smile'       // Sweet curved smile
  | 'fang_grin'   // Happy grin with cute upper fangs
  | 'laughing'    // Wide open mouth with tongue
  | 'goofy_teeth' // Two cute buck teeth
  | 'cat_mouth'   // Playful 'w' cat mouth
  | 'whistle';    // Cute whistling circle

export type MonsterHornType = 
  | 'none'
  | 'single_horn' // Unicorn magic horn
  | 'twin_horns'  // Two cute curved horns
  | 'antennae'    // Two bouncy orb antennae
  | 'leaves'      // Sprout leaves on head
  | 'cat_ears';   // Soft rounded ears

export type MonsterCheekType = 
  | 'none'
  | 'blush_dots'  // Rosy pink blush circles
  | 'freckles'    // Three tiny dots per side
  | 'spiral'      // Cartoon spiral swirls
  | 'stars';      // Sparkle star blush

export type MonsterPattern = 
  | 'none'
  | 'belly_patch' // Lighter pastel belly oval
  | 'spots'       // Soft decorative dots
  | 'stripes'     // Gentle tiger stripes
  | 'heart';      // Sweet heart patch on chest

export type MonsterAccessorySlot = 'hat' | 'glasses' | 'clothing' | 'wings' | 'aura' | 'frame';

export const MONSTER_ACCESSORY_SLOTS: MonsterAccessorySlot[] = [
  'hat',
  'glasses',
  'clothing',
  'wings',
  'aura',
  'frame',
];

export const MAX_LOOKBOOK_PRESETS = 3;

export interface MonsterOutfitPreset {
  id: string;
  name: string;
  accessories: Partial<Record<MonsterAccessorySlot, string | null>>;
  updatedAt?: string;
}

export interface MonsterAccessories {
  hat?: string | null;       // e.g. 'hat_party', 'hat_crown', 'hat_wizard', 'hat_monster_crown'
  glasses?: string | null;   // e.g. 'glasses_round', 'glasses_star', 'glasses_pixel'
  clothing?: string | null;  // e.g. 'cloth_bowtie', 'cloth_hero_cape', 'cloth_scarf'
  wings?: string | null;     // e.g. 'wings_fairy', 'wings_cosmic_phoenix', 'wings_magic'
  aura?: string | null;      // e.g. 'aura_legendary'
  frame?: string | null;     // e.g. 'frame_silver_star'
  owned?: string[];          // List of purchased / owned accessory IDs
  lookbooks?: MonsterOutfitPreset[]; // Saved favorite outfit presets (max 3)
}

export interface MonsterConfig {
  name: string;
  bodyShape: MonsterBodyShape;
  bodyColor: MonsterBodyColor;
  eyeType: MonsterEyeType;
  mouthType: MonsterMouthType;
  hornType: MonsterHornType;
  cheekType: MonsterCheekType;
  pattern: MonsterPattern;
  accessories?: MonsterAccessories;
  updatedAt?: string;
}

export const DEFAULT_MONSTER_CONFIG: MonsterConfig = {
  name: 'Pip',
  bodyShape: 'blob',
  bodyColor: 'cyan',
  eyeType: 'anime',
  mouthType: 'smile',
  hornType: 'antennae',
  cheekType: 'blush_dots',
  pattern: 'belly_patch',
  accessories: {},
};

// ---------------------------------------------------------------------------
// MONSTER COIN ECONOMY CONFIGURATION
// ---------------------------------------------------------------------------

export const COIN_ECONOMY = {
  // Activity Completion Rewards
  FIRST_COMPLETION: 5,        // First time completing an activity
  HIGH_ACCURACY_BONUS: 3,     // Accuracy >= 90%
  PERFECT_SCORE_BONUS: 5,     // Accuracy === 100% (Stacks with high accuracy bonus: 5 + 3 + 5 = 13)
  DAILY_FIRST_ACTIVITY: 5,    // First successful learning activity of the day
  LEVEL_UP_REWARD: 10,        // Coins per newly reached level

  // Anti-Farming & Replay Decay
  REPLAY_IMPROVED: 2,         // Replaying activity and improving score
  REPLAY_PRACTICE: 1,         // Replaying without improvement (decay practice coin)
  MAX_DAILY_REPLAY_COINS: 5,  // Daily cap on non-improving replay practice coins

  // Games Zone Rewards
  GAMES_ZONE_EASY: 3,         // Games Zone Easy completion (accuracy >= 50%)
  GAMES_ZONE_MEDIUM: 4,       // Games Zone Medium completion
  GAMES_ZONE_HARD: 5,         // Games Zone Hard completion
  GAMES_ZONE_HIGH_ACC: 1,     // Games Zone accuracy >= 90% bonus
  MAX_DAILY_GAMES_ZONE_COINS: 25, // Daily cap on Games Zone coins
};

export type CoinTransactionReason = 
  | 'activity_completion'
  | 'high_accuracy_bonus'
  | 'perfect_score_bonus'
  | 'daily_first_activity'
  | 'level_up_bonus'
  | 'replay_improvement'
  | 'replay_practice'
  | 'games_zone_completion'
  | 'shop_purchase'
  | 'admin_adjustment';

export interface CoinTransaction {
  id: string;
  studentNumber: string;
  class: string;
  amount: number;
  balanceAfter: number;
  reason: CoinTransactionReason;
  sourceId: string; // e.g. attemptId or level number
  createdAt: string;
}

export interface MonsterCoinsSummary {
  balance: number;
  todayEarned: number;
  lifetimeEarned: number;
}

// ---------------------------------------------------------------------------
// MONSTER LIFECYCLE, HATCHING & EVOLUTION MILESTONES (PHASE 8B)
// ---------------------------------------------------------------------------

export type MonsterLifecycleStage = 
  | 'egg'          // 0 - 249 XP: Mysterious incubating egg
  | 'cracking'     // 250 - 499 XP: Cracked egg with glowing light fissures
  | 'hatchling'    // 500 - 1,499 XP: Stage 1 Baby companion (Creator unlocked!)
  | 'adventurer'   // 1,500 - 2,999 XP: Stage 2 Evolution (Athletic runner form)
  | 'titan'        // 3,000 - 5,999 XP: Stage 3 Evolution (Champion Titan with wings)
  | 'apex_legend'; // 6,000+ XP: Stage 4 Legendary Evolution (Cosmic Apex Legend)

export const MONSTER_MILESTONES = {
  EGG_CRACKING_XP: 250,
  HATCHING_XP: 500,
  SHOP_UNLOCK_XP: 750,
  EVOLUTION_1_XP: 1500, // Stage 2: Adventurer Form
  EVOLUTION_2_XP: 3000, // Stage 3: Champion Titan
  EVOLUTION_3_XP: 6000, // Stage 4: Cosmic Apex Legend
};

export interface MonsterMilestoneInfo {
  stage: MonsterLifecycleStage;
  stageName: string;
  minXp: number;
  nextMilestoneXp: number | null;
  progressPercent: number;
  isEgg: boolean;
  isCracked: boolean;
  isHatched: boolean;
  isShopUnlocked: boolean;
  evolutionTier: number; // 0 for egg/cracked, 1 for Hatchling, 2 for Adventurer, 3 for Titan, 4 for Apex Legend
}

/**
 * Resolves the student's exact monster lifecycle stage and milestones from accumulated XP.
 */
export function getMonsterMilestoneInfo(xp: number): MonsterMilestoneInfo {
  const currentXp = Math.max(0, Math.floor(xp || 0));

  if (currentXp < MONSTER_MILESTONES.EGG_CRACKING_XP) {
    const progress = Math.min(100, Math.round((currentXp / MONSTER_MILESTONES.HATCHING_XP) * 100));
    return {
      stage: 'egg',
      stageName: 'Mysterious Egg',
      minXp: 0,
      nextMilestoneXp: MONSTER_MILESTONES.HATCHING_XP,
      progressPercent: progress,
      isEgg: true,
      isCracked: false,
      isHatched: false,
      isShopUnlocked: false,
      evolutionTier: 0,
    };
  }

  if (currentXp < MONSTER_MILESTONES.HATCHING_XP) {
    const progress = Math.min(100, Math.round((currentXp / MONSTER_MILESTONES.HATCHING_XP) * 100));
    return {
      stage: 'cracking',
      stageName: 'Cracking Egg',
      minXp: MONSTER_MILESTONES.EGG_CRACKING_XP,
      nextMilestoneXp: MONSTER_MILESTONES.HATCHING_XP,
      progressPercent: progress,
      isEgg: true,
      isCracked: true,
      isHatched: false,
      isShopUnlocked: false,
      evolutionTier: 0,
    };
  }

  if (currentXp < MONSTER_MILESTONES.EVOLUTION_1_XP) {
    const nextTarget = currentXp < MONSTER_MILESTONES.SHOP_UNLOCK_XP
      ? MONSTER_MILESTONES.SHOP_UNLOCK_XP
      : MONSTER_MILESTONES.EVOLUTION_1_XP;
    const rangeSpan = nextTarget - MONSTER_MILESTONES.HATCHING_XP;
    const progress = Math.min(100, Math.max(0, Math.round(((currentXp - MONSTER_MILESTONES.HATCHING_XP) / rangeSpan) * 100)));
    return {
      stage: 'hatchling',
      stageName: 'Hatchling Pal',
      minXp: MONSTER_MILESTONES.HATCHING_XP,
      nextMilestoneXp: nextTarget,
      progressPercent: progress,
      isEgg: false,
      isCracked: false,
      isHatched: true,
      isShopUnlocked: currentXp >= MONSTER_MILESTONES.SHOP_UNLOCK_XP,
      evolutionTier: 1,
    };
  }

  if (currentXp < MONSTER_MILESTONES.EVOLUTION_2_XP) {
    const rangeSpan = MONSTER_MILESTONES.EVOLUTION_2_XP - MONSTER_MILESTONES.EVOLUTION_1_XP;
    const progress = Math.min(100, Math.max(0, Math.round(((currentXp - MONSTER_MILESTONES.EVOLUTION_1_XP) / rangeSpan) * 100)));
    return {
      stage: 'adventurer',
      stageName: 'Adventurer Form',
      minXp: MONSTER_MILESTONES.EVOLUTION_1_XP,
      nextMilestoneXp: MONSTER_MILESTONES.EVOLUTION_2_XP,
      progressPercent: progress,
      isEgg: false,
      isCracked: false,
      isHatched: true,
      isShopUnlocked: true,
      evolutionTier: 2,
    };
  }

  if (currentXp < MONSTER_MILESTONES.EVOLUTION_3_XP) {
    const rangeSpan = MONSTER_MILESTONES.EVOLUTION_3_XP - MONSTER_MILESTONES.EVOLUTION_2_XP;
    const progress = Math.min(100, Math.max(0, Math.round(((currentXp - MONSTER_MILESTONES.EVOLUTION_2_XP) / rangeSpan) * 100)));
    return {
      stage: 'titan',
      stageName: 'Champion Titan',
      minXp: MONSTER_MILESTONES.EVOLUTION_2_XP,
      nextMilestoneXp: MONSTER_MILESTONES.EVOLUTION_3_XP,
      progressPercent: progress,
      isEgg: false,
      isCracked: false,
      isHatched: true,
      isShopUnlocked: true,
      evolutionTier: 3,
    };
  }

  // 6,000+ XP: Cosmic Apex Legend
  return {
    stage: 'apex_legend',
    stageName: 'Cosmic Apex Legend',
    minXp: MONSTER_MILESTONES.EVOLUTION_3_XP,
    nextMilestoneXp: null,
    progressPercent: 100,
    isEgg: false,
    isCracked: false,
    isHatched: true,
    isShopUnlocked: true,
    evolutionTier: 4,
  };
}

// ---------------------------------------------------------------------------
// MONSTER WARDROBE SHOP CATALOG (PHASE 8B)
// ---------------------------------------------------------------------------

export type ShopItemRarity = 'common' | 'rare' | 'epic' | 'legendary';
export type ShopItemCategory = 'hat' | 'glasses' | 'clothing' | 'wings' | 'aura' | 'frame';

export interface ShopItemPreview {
  id: string;
  name: string;
  category: ShopItemCategory;
  rarity: ShopItemRarity;
  price: number;
  description: string;
  icon: string;
  isClassroomReward?: boolean;
  requiredPoints?: number;
}

export type ShopAccessoryItem = ShopItemPreview;

/**
 * Authoritative Classroom Behavior Reward Cosmetics (Phase 3.4D)
 * Earned through classroom positive points and tracked via Class_RewardGrants.
 * Never costs Monster Coins.
 */
export const CLASSROOM_REWARD_CATALOG: ShopItemPreview[] = [
  {
    id: 'frame_silver_star',
    name: 'Silver Star Frame',
    category: 'frame',
    rarity: 'rare',
    price: 0,
    description: 'Polished silver star frame encasing your explorer portrait. Unlocked at 25 positive points!',
    icon: 'Star',
    isClassroomReward: true,
    requiredPoints: 25,
  },
  {
    id: 'hat_monster_crown',
    name: 'Imperial Royal Crown',
    category: 'hat',
    rarity: 'epic',
    price: 0,
    description: 'Majestic imperial velvet crown encrusted with a faceted ruby, sapphires, and luminous pearl finials. Unlocked at 50 positive points!',
    icon: 'Crown',
    isClassroomReward: true,
    requiredPoints: 50,
  },
  {
    id: 'wings_magic',
    name: 'Ethereal Fairy Wings',
    category: 'wings',
    rarity: 'epic',
    price: 0,
    description: 'Iridescent celestial butterfly wings pulsating with starlight veins and floating magical sparkles. Unlocked at 100 positive points!',
    icon: 'Feather',
    isClassroomReward: true,
    requiredPoints: 100,
  },
  {
    id: 'aura_legendary',
    name: 'Radiant Solar Flare',
    category: 'aura',
    rarity: 'legendary',
    price: 0,
    description: 'Mythic celestial solar aura with golden orbital energy rings, sunburst rays, and sparkling diamond stars. Unlocked at 250 positive points!',
    icon: 'Sparkles',
    isClassroomReward: true,
    requiredPoints: 250,
  },
];

export const FUTURE_SHOP_CATALOG: ShopItemPreview[] = [
  ...CLASSROOM_REWARD_CATALOG,
  // Common (50 - 95 Coins) — Accessible to every student within regular learning
  {
    id: 'hat_party',
    name: 'Party Cone Hat',
    category: 'hat',
    rarity: 'common',
    price: 60,
    description: 'A colorful celebration party hat with metallic gold stars, scalloped ruffle brim, and fluffy pompom topper.',
    icon: 'PartyPopper',
  },
  {
    id: 'glasses_round',
    name: 'Study Spectacles',
    category: 'glasses',
    rarity: 'common',
    price: 50,
    description: 'Vintage round gold wireframe spectacles with arched nose bridge and specular glare streaks.',
    icon: 'Glasses',
  },
  {
    id: 'cloth_bowtie',
    name: 'Dapper Bowtie',
    category: 'clothing',
    rarity: 'common',
    price: 65,
    description: 'A pleated crimson satin bowtie with silk contour highlights and gold wrapped knot.',
    icon: 'Sparkles',
  },
  {
    id: 'cloth_scarf',
    name: 'Winter Expedition Scarf',
    category: 'clothing',
    rarity: 'common',
    price: 75,
    description: 'Warm chunky cable-knit scarf with soft azure drape, hanging fringe tassels, and a golden star brooch.',
    icon: 'Shirt',
  },
  {
    id: 'hat_beanie_cozy',
    name: 'Cozy Winter Beanie',
    category: 'hat',
    rarity: 'common',
    price: 70,
    description: 'Warm ribbed-knit slouchy beanie with folded golden cuff and soft fluffy snowball pompom.',
    icon: 'Sparkles',
  },
  {
    id: 'hat_baseball_cap',
    name: 'Street Rebel Snapback',
    category: 'hat',
    rarity: 'common',
    price: 80,
    description: 'Two-tone street snapback cap with flat red bill, gold authenticity foil, and embroidered star crest.',
    icon: 'Sparkles',
  },
  {
    id: 'hat_chef_toque',
    name: 'Master Chef Toque',
    category: 'hat',
    rarity: 'common',
    price: 90,
    description: 'Crisp pleated white pastry chef hat with billowy cloud dome and golden spoon insignia.',
    icon: 'Sparkles',
  },
  {
    id: 'glasses_heart',
    name: 'Retro Heart Shades',
    category: 'glasses',
    rarity: 'common',
    price: 85,
    description: 'Ruby-red heart frames with rose gradient lenses and sparkling gloss reflections.',
    icon: 'Sun',
  },
  {
    id: 'glasses_nerd_tape',
    name: 'Classic Nerd Frames',
    category: 'glasses',
    rarity: 'common',
    price: 60,
    description: 'Chunky horn-rimmed black glasses with iconic white taped center bridge and corner rivets.',
    icon: 'Glasses',
  },
  {
    id: 'glasses_snorkel_mask',
    name: 'Aqua Explorer Snorkel Mask',
    category: 'glasses',
    rarity: 'common',
    price: 95,
    description: 'Panoramic tempered dive mask with blue silicone strap and curved yellow breathing snorkel.',
    icon: 'Sun',
  },
  {
    id: 'cloth_hoodie_urban',
    name: 'Streetwear Pastel Hoodie',
    category: 'clothing',
    rarity: 'common',
    price: 95,
    description: 'Cozy oversized pink pastel hoodie with folded collar, dangling drawstrings, and kangaroo pouch seams.',
    icon: 'Shirt',
  },
  {
    id: 'cloth_hawaiian_shirt',
    name: 'Tropical Aloha Shirt',
    category: 'clothing',
    rarity: 'common',
    price: 85,
    description: 'Vibrant turquoise camp collar shirt patterned with coral hibiscus blooms and coconut wood buttons.',
    icon: 'Shirt',
  },
  {
    id: 'cloth_winter_sweater',
    name: 'Festive Reindeer Knit Sweater',
    category: 'clothing',
    rarity: 'common',
    price: 90,
    description: 'Warm crimson jacquard knit sweater featuring snowflake needlework bands and red-nosed reindeer crest.',
    icon: 'Shirt',
  },

  // Rare (120 - 250 Coins)
  {
    id: 'hat_crown_bronze',
    name: 'Starlight Tiara',
    category: 'hat',
    rarity: 'rare',
    price: 150,
    description: 'Delicate elven princess tiara with arched gold filigree peaks and glowing central aquamarine star gem.',
    icon: 'Crown',
  },
  {
    id: 'glasses_star',
    name: 'Cyber Star Shades',
    category: 'glasses',
    rarity: 'rare',
    price: 180,
    description: 'Chunky cyber star shades with radiant neon lenses, high-gloss specular glare, and polished gold frames.',
    icon: 'Sun',
  },
  {
    id: 'cloth_hero_cape',
    name: 'Arcade Champion Cape',
    category: 'clothing',
    rarity: 'rare',
    price: 220,
    description: 'Flowing indigo champion cape fluttering with dynamic folds and an arcade star buckle.',
    icon: 'Flame',
  },
  {
    id: 'hat_gamer_headset',
    name: 'Pro RGB Gaming Headset',
    category: 'hat',
    rarity: 'rare',
    price: 180,
    description: 'Cyber acoustic earcups with neon rainbow lighting strip, padded arch, and glowing boom mic.',
    icon: 'Sparkles',
  },
  {
    id: 'hat_flower_crown',
    name: 'Spring Blossom Flora Wreath',
    category: 'hat',
    rarity: 'rare',
    price: 200,
    description: 'Braided forest vine circlet blooming with pink roses, daisies, and glowing dewdrop leaves.',
    icon: 'Sparkles',
  },
  {
    id: 'hat_detective_fedora',
    name: 'Sleuth Detective Fedora',
    category: 'hat',
    rarity: 'rare',
    price: 220,
    description: 'Classic pinched tweed fedora with crimson grosgrain ribbon and golden feather plume accent.',
    icon: 'Sparkles',
  },
  {
    id: 'glasses_pixel_deal_with_it',
    name: '8-Bit Boss Pixel Shades',
    category: 'glasses',
    rarity: 'rare',
    price: 120,
    description: 'Stepped retro arcade pixel sunglasses with white staircase specular glints.',
    icon: 'Sun',
  },
  {
    id: 'glasses_aviator',
    name: 'Maverick Gold Aviators',
    category: 'glasses',
    rarity: 'rare',
    price: 160,
    description: 'Classic teardrop aviators with double gold brow bar and sunset gradient reflective mirror tint.',
    icon: 'Sun',
  },
  {
    id: 'glasses_monocle_fancy',
    name: 'Aristocrat Golden Monocle',
    category: 'glasses',
    rarity: 'rare',
    price: 210,
    description: 'Ornate Victorian brass monocle with crystal lens reflections and dangling golden chain.',
    icon: 'Glasses',
  },
  {
    id: 'cloth_varsity_jacket',
    name: 'Collegiate Letterman Jacket',
    category: 'clothing',
    rarity: 'rare',
    price: 190,
    description: 'Navy blue wool varsity jacket with white leather raglan sleeves and golden chenille letter badge.',
    icon: 'Shirt',
  },
  {
    id: 'cloth_tactical_vest',
    name: 'Adventure Utility Vest',
    category: 'clothing',
    rarity: 'rare',
    price: 210,
    description: 'Expedition khaki safari vest with snap cargo pockets, brass zipper, and explorer carabiner.',
    icon: 'Shirt',
  },
  {
    id: 'wings_monarch_butterfly',
    name: 'Monarch Stained Butterfly Wings',
    category: 'wings',
    rarity: 'rare',
    price: 180,
    description: 'Vivid orange stained-glass butterfly wings with bold black vein borders and white polka dots.',
    icon: 'Feather',
  },
  {
    id: 'wings_bat_vampire',
    name: 'Nocturnal Vampire Bat Wings',
    category: 'wings',
    rarity: 'rare',
    price: 220,
    description: 'Deep purple leathery bat wings with distinct bone struts and scalloped trailing edges.',
    icon: 'Feather',
  },
  {
    id: 'wings_leaf_nature',
    name: 'Sylvan Forest Sprite Wings',
    category: 'wings',
    rarity: 'rare',
    price: 160,
    description: 'Translucent emerald oak foliage wings laced with glowing dewdrop veins.',
    icon: 'Feather',
  },
  {
    id: 'aura_lightning_storm',
    name: 'Plasma Thunderstorm Aura',
    category: 'aura',
    rarity: 'rare',
    price: 250,
    description: 'Crackling blue electric plasma arcs, orbital lightning bolts, and ion spark bursts.',
    icon: 'Zap',
  },
  {
    id: 'aura_cherry_blossom',
    name: 'Sakura Blossom Whirlwind',
    category: 'aura',
    rarity: 'rare',
    price: 220,
    description: 'Gentle swirling vortex of soft pink cherry petals and floating pastel pollen dust.',
    icon: 'Sparkles',
  },
  {
    id: 'aura_heart_love',
    name: 'Sweet Valentine Hearts Aura',
    category: 'aura',
    rarity: 'rare',
    price: 180,
    description: 'Fluttering pastel hearts and glowing rose halos pulsing with affection.',
    icon: 'Sparkles',
  },
  {
    id: 'aura_bubble_splash',
    name: 'Oceanic Coral Bubble Aura',
    category: 'aura',
    rarity: 'rare',
    price: 170,
    description: 'Translucent soap bubbles floating upward with watery ripples and droplet sparkles.',
    icon: 'Sparkles',
  },
  {
    id: 'frame_gold_laurel',
    name: 'Imperial Golden Laurel Frame',
    category: 'frame',
    rarity: 'rare',
    price: 190,
    description: 'Polished golden laurel wreath of victory leaves tied with a royal red ribbon bow.',
    icon: 'Crown',
  },
  {
    id: 'frame_woodland_vine',
    name: 'Enchanted Bramble Blossom Frame',
    category: 'frame',
    rarity: 'rare',
    price: 180,
    description: 'Braided living wood vine border sprouting green leaves, thorns, and blushing wild roses.',
    icon: 'Sparkles',
  },

  // Epic (320 - 580 Coins)
  {
    id: 'hat_wizard',
    name: 'Sorcerer Hat',
    category: 'hat',
    rarity: 'epic',
    price: 350,
    description: 'Pointed midnight indigo hat with crumpled peaks, gold embroidered band, crescent buckle, and spark tip.',
    icon: 'Wand2',
  },
  {
    id: 'hat_viking_helm',
    name: 'Warlord Horned Helm',
    category: 'hat',
    rarity: 'epic',
    price: 380,
    description: 'Burnished steel helmet with studded rivets, iron brow band, and carved curved ivory horns.',
    icon: 'Sparkles',
  },
  {
    id: 'hat_pirate_tricorne',
    name: 'Corsair Captain Tricorne',
    category: 'hat',
    rarity: 'epic',
    price: 420,
    description: 'Black leather pirate tricorne with gold lace trim, skull medallion, and flowing crimson feather plume.',
    icon: 'Sparkles',
  },
  {
    id: 'glasses_steampunk_goggles',
    name: 'Brass Clockwork Goggles',
    category: 'glasses',
    rarity: 'epic',
    price: 340,
    description: 'Industrial leather goggles with heavy brass cogs, gear teeth, and glowing amber crystal lenses.',
    icon: 'Glasses',
  },
  {
    id: 'glasses_vr_visor',
    name: 'Holo-Grid VR Cyber Visor',
    category: 'glasses',
    rarity: 'epic',
    price: 420,
    description: 'Wraparound curved cyber visor with neon cyan digital scanning HUD readout.',
    icon: 'Sun',
  },
  {
    id: 'cloth_ninja_gi',
    name: 'Shadow Shinobi Kimono Wrap',
    category: 'clothing',
    rarity: 'epic',
    price: 360,
    description: 'Midnight crossover ninja tunic with golden dragon obi sash and tied ribbon knot.',
    icon: 'Shirt',
  },
  {
    id: 'cloth_royal_mantle',
    name: 'Sovereign Ermine Mantle',
    category: 'clothing',
    rarity: 'epic',
    price: 480,
    description: 'Heavy crimson velvet mantle trimmed with spotted white ermine fur and gold filigree chain clasp.',
    icon: 'Crown',
  },
  {
    id: 'wings_fairy',
    name: 'Glimmer Wings',
    category: 'wings',
    rarity: 'epic',
    price: 450,
    description: 'Gossamer dragonfly wings with emerald-cyan shimmering gradient, intricate veins, and tip gems.',
    icon: 'Feather',
  },
  {
    id: 'wings_steampunk_glider',
    name: 'Clockwork Brass Glider Wings',
    category: 'wings',
    rarity: 'epic',
    price: 380,
    description: 'Articulated mechanical wings with brass struts, copper gear joints, and riveted canvas sails.',
    icon: 'Feather',
  },
  {
    id: 'wings_dragon_infernal',
    name: 'Infernal Crimson Drake Wings',
    category: 'wings',
    rarity: 'epic',
    price: 520,
    description: 'Powerful drake wings with obsidian bone spines, clawed wingtip hooks, and glowing lava fissures.',
    icon: 'Flame',
  },
  {
    id: 'wings_angel_holy',
    name: 'Seraphim Golden Angel Wings',
    category: 'wings',
    rarity: 'epic',
    price: 580,
    description: 'Multi-tiered divine feathered wings glowing with warm celestial gold aura and white down plumes.',
    icon: 'Feather',
  },
  {
    id: 'aura_fire_inferno',
    name: 'Blazing Pyroclastic Inferno',
    category: 'aura',
    rarity: 'epic',
    price: 390,
    description: 'Swirling ring of incandescent flame crests, fire embers, and thermal orange corona.',
    icon: 'Flame',
  },
  {
    id: 'aura_cosmic_nebula',
    name: 'Deep Space Galaxy Nebula',
    category: 'aura',
    rarity: 'epic',
    price: 550,
    description: 'Swirling violet-and-indigo cosmic dust cloud with orbiting ringed micro-planet and starlight glints.',
    icon: 'Sparkles',
  },
  {
    id: 'frame_neon_cyber',
    name: 'Hexagonal Cyberpunk Neon Border',
    category: 'frame',
    rarity: 'epic',
    price: 320,
    description: 'Futuristic angular cyan-and-magenta dual neon light tube ring with corner circuitry nodes.',
    icon: 'Zap',
  },
  {
    id: 'frame_steampunk_brass',
    name: 'Clockwork Gearwork Brass Frame',
    category: 'frame',
    rarity: 'epic',
    price: 350,
    description: 'Heavy industrial circular border made of interlocking rotating brass gears, cogs, and steel rivets.',
    icon: 'Sparkles',
  },
  {
    id: 'frame_glacier_frost',
    name: 'Glacial Ice Crystal Border',
    category: 'frame',
    rarity: 'epic',
    price: 410,
    description: 'Jagged frozen icicles and crystalline diamond shards framing the avatar in shimmering frost.',
    icon: 'Sparkles',
  },
  {
    id: 'frame_arcade_retro',
    name: 'Synthwave Retro Sunset Frame',
    category: 'frame',
    rarity: 'epic',
    price: 480,
    description: '1980s neon synthwave horizon lines with vibrant magenta neon halo and wireframe grid.',
    icon: 'Sparkles',
  },

  // Legendary (620 - 900 Coins)
  {
    id: 'hat_celestial_crown',
    name: 'Celestial Archon Diadem',
    category: 'hat',
    rarity: 'legendary',
    price: 750,
    description: 'Floating sacred geometry halo of radiant starlight spires and central levitating sapphire prism.',
    icon: 'Sparkles',
  },
  {
    id: 'cloth_astronaut_suit',
    name: 'Odyssey Space Suit Rig',
    category: 'clothing',
    rarity: 'legendary',
    price: 680,
    description: 'High-tech pressurized EVA collar with oxygen valve fittings, mission space patch, and thermal piping.',
    icon: 'Sparkles',
  },
  {
    id: 'wings_cosmic_phoenix',
    name: 'Cosmic Phoenix Wings',
    category: 'wings',
    rarity: 'legendary',
    price: 900,
    description: 'Majestic sweeping fiery wings with layered blazing solar plumes and incandescent ember sparkles.',
    icon: 'Zap',
  },
  {
    id: 'wings_cyber_mecha',
    name: 'Mecha Jet Thruster Wings',
    category: 'wings',
    rarity: 'legendary',
    price: 640,
    description: 'Hardpoint composite armor wings equipped with glowing cyan plasma thrusters and exhaust plumes.',
    icon: 'Zap',
  },
  {
    id: 'wings_crystal_prism',
    name: 'Glacial Crystal Prism Wings',
    category: 'wings',
    rarity: 'legendary',
    price: 720,
    description: 'Geometric faceted ice crystal shards that sparkle with chromatic prismatic reflections.',
    icon: 'Sparkles',
  },
  {
    id: 'aura_golden_runes',
    name: 'Archaic Runic Sigil Circle',
    category: 'aura',
    rarity: 'legendary',
    price: 620,
    description: 'Ancient glowing golden runes and geometric circles rotating in an arcane boundary.',
    icon: 'Sparkles',
  },
  {
    id: 'aura_glitch_matrix',
    name: 'Cyberpunk Digital Glitch Stream',
    category: 'aura',
    rarity: 'legendary',
    price: 700,
    description: 'Cascading matrix binary code streams with digital horizontal slice glitches.',
    icon: 'Zap',
  },
  {
    id: 'frame_galaxy_portal',
    name: 'Event Horizon Cosmic Portal',
    category: 'frame',
    rarity: 'legendary',
    price: 750,
    description: 'Swirling deep space vortex ring with starry accretion sparkles and purple celestial distortion.',
    icon: 'Sparkles',
  },
  {
    id: 'frame_royal_baroque',
    name: 'Sovereign Gilded Baroque Frame',
    category: 'frame',
    rarity: 'legendary',
    price: 820,
    description: 'Extravagant museum-grade gilded gold leaf filigree scrollwork with ornate corner medallions.',
    icon: 'Crown',
  },
];

