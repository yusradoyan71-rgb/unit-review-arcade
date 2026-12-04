import React from 'react';
import type { MonsterConfig, MonsterBodyColor, MonsterLifecycleStage, MonsterAccessories } from '../../types/monster';
import { DEFAULT_MONSTER_CONFIG } from '../../types/monster';
import { getSocketTransform } from './accessorySockets';
import { EvolutionBackdropLayer, EvolutionBodyDetailsLayer } from './EvolutionVisuals';
import {
  ImperialRoyalCrown,
  PartyConeHat,
  StarlightTiara,
  SorcererHat,
  CelestialArchonDiadem,
  CozyWinterBeanie,
  StreetRebelSnapback,
  MasterChefToque,
  ProGamerHeadset,
  SpringBlossomWreath,
  SleuthDetectiveFedora,
  WarlordHornedHelm,
  CorsairCaptainTricorne,
} from './accessories/HeadwearCollection';
import {
  CyberStarShades,
  StudySpectacles,
  RetroHeartShades,
  ClassicNerdFrames,
  PixelBossShades,
  MaverickGoldAviators,
  AristocratGoldenMonocle,
  SteampunkClockworkGoggles,
  HoloGridCyberVisor,
  AquaExplorerSnorkelMask,
} from './accessories/EyewearCollection';
import {
  WinterExpeditionScarf,
  DapperBowtie,
  ArcadeChampionCape,
  StreetwearPastelHoodie,
  TropicalAlohaShirt,
  CollegiateLettermanJacket,
  FestiveReindeerSweater,
  AdventureUtilityVest,
  ShadowShinobiWrap,
  SovereignErmineMantle,
  OdysseySpaceSuitRig,
} from './accessories/OutfitsCollection';
import {
  EtherealFairyWings,
  GlimmerWings,
  CosmicPhoenixWings,
  MonarchButterflyWings,
  VampireBatWings,
  ClockworkGliderWings,
  InfernalDrakeWings,
  SeraphimAngelWings,
  MechaJetThrusterWings,
  GlacialCrystalWings,
  SylvanSpriteLeafWings,
} from './accessories/WingsCollection';
import {
  RadiantSolarFlare,
  PlasmaThunderstormAura,
  SakuraBlossomWhirlwind,
  SweetValentineHeartsAura,
  BlazingPyroclasticInferno,
  OceanicCoralBubbleAura,
  DeepSpaceGalaxyNebula,
  ArchaicRunicSigilCircle,
  CyberpunkDigitalGlitchStream,
} from './accessories/AurasCollection';
import {
  SilverStarFrame,
  ImperialGoldenLaurelFrame,
  EnchantedBrambleVineFrame,
  HexagonalCyberpunkNeonBorder,
  ClockworkGearworkBrassFrame,
  GlacialIceCrystalBorder,
  SynthwaveRetroSunsetFrame,
  EventHorizonCosmicPortal,
  SovereignGildedBaroqueFrame,
} from './accessories/FramesCollection';

export interface MonsterAvatarProps {
  config?: MonsterConfig;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'studio' | number;
  animate?: boolean;
  interactive?: boolean;
  onTap?: () => void;
  className?: string;
  stage?: MonsterLifecycleStage;
  evolutionTier?: number;
  equippedAccessories?: MonsterAccessories;
  frame?: string | null;
}

const SIZE_MAP = {
  sm: 36,
  md: 48,
  lg: 84,
  xl: 128,
  studio: 220,
};

const COLOR_PALETTES: Record<MonsterBodyColor, { light: string; dark: string; shadow: string; belly: string }> = {
  cyan: { light: '#38bdf8', dark: '#0284c7', shadow: '#0369a1', belly: '#e0f2fe' },
  purple: { light: '#c084fc', dark: '#7e22ce', shadow: '#581c87', belly: '#f3e8ff' },
  pink: { light: '#f472b6', dark: '#db2777', shadow: '#9d174d', belly: '#fce7f3' },
  lime: { light: '#a3e635', dark: '#65a30d', shadow: '#3f6212', belly: '#ecfccb' },
  orange: { light: '#fb923c', dark: '#ea580c', shadow: '#9a3412', belly: '#ffedd5' },
  amber: { light: '#fbbf24', dark: '#d97706', shadow: '#78350f', belly: '#fef3c7' },
  emerald: { light: '#34d399', dark: '#059669', shadow: '#064e3b', belly: '#d1fae5' },
  indigo: { light: '#818cf8', dark: '#4338ca', shadow: '#312e81', belly: '#e0e7ff' },
};

export const MonsterAvatar: React.FC<MonsterAvatarProps> = ({
  config = DEFAULT_MONSTER_CONFIG,
  size = 'md',
  animate = false,
  interactive = false,
  onTap,
  className = '',
  stage,
  evolutionTier: explicitTier,
  equippedAccessories,
  frame,
}) => {
  const [isTapPopping, setIsTapPopping] = React.useState(false);
  const tapTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    };
  }, []);

  const handleInteractiveTap = () => {
    if (!interactive) return;
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);
    setIsTapPopping(true);
    tapTimerRef.current = setTimeout(() => setIsTapPopping(false), 380);
    onTap?.();
  };

  const pixelSize = typeof size === 'number' ? size : SIZE_MAP[size] || 48;
  const palette = COLOR_PALETTES[config.bodyColor] || COLOR_PALETTES.cyan;
  const uid = React.useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const gradientId = `monster_grad_${config.bodyColor}_${uid}`;
  const eggGradId = `egg_grad_${uid}`;
  const auraGradId = `aura_glow_${uid}`;
  const auraInnerGradId = `aura_inner_${uid}`;
  const crownGradId = `crown_gold_${uid}`;
  const wingGradLId = `wing_magic_l_${uid}`;
  const wingGradRId = `wing_magic_r_${uid}`;
  const silverFrameMainId = `silver_frame_main_${uid}`;
  const silverFrameInnerId = `silver_frame_inner_${uid}`;

  // Determine stage and evolution tier
  // If neither stage nor evolutionTier is provided, we default to hatched Stage 1 (e.g. in Monster Studio)
  const isEggStage = stage === 'egg' || (explicitTier === 0 && !stage);
  const isCrackingStage = stage === 'cracking';
  const isEgg = isEggStage || isCrackingStage;

  let tier = explicitTier !== undefined ? explicitTier : 1;
  if (stage === 'egg' || stage === 'cracking') tier = 0;
  else if (stage === 'hatchling') tier = 1;
  else if (stage === 'adventurer') tier = 2;
  else if (stage === 'titan') tier = 3;
  else if (stage === 'apex_legend') tier = 4;

  const accessories: MonsterAccessories = equippedAccessories || config.accessories || {};
  const activeFrame = frame || accessories.frame;

  return (
    <div
      onClick={interactive ? handleInteractiveTap : undefined}
      role={interactive ? 'button' : undefined}
      tabIndex={interactive ? 0 : undefined}
      onKeyDown={interactive ? (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleInteractiveTap();
        }
      } : undefined}
      title={interactive ? `Tap ${config.name || 'companion'}!` : undefined}
      className={`inline-flex items-center justify-center shrink-0 ${
        animate ? 'animate-bounce-gentle' : ''
      } ${interactive ? 'monster-interactive select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 rounded-2xl' : ''} ${
        isTapPopping ? 'monster-tap-pop' : ''
      } ${className}`}
      style={{ width: pixelSize, height: pixelSize }}
    >
      <svg
        viewBox="0 0 200 200"
        width={pixelSize}
        height={pixelSize}
        className="w-full h-full overflow-visible select-none drop-shadow-sm"
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={palette.light} />
            <stop offset="100%" stopColor={palette.dark} />
          </linearGradient>
          <linearGradient id={eggGradId} x1="20%" y1="10%" x2="90%" y2="90%">
            <stop offset="0%" stopColor="#fdf4ff" />
            <stop offset="35%" stopColor={palette.light} />
            <stop offset="70%" stopColor={palette.dark} />
            <stop offset="100%" stopColor={palette.shadow} />
          </linearGradient>
          <filter id="shadow-blur" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
          <filter id="soft-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          {/* Classroom Behavior Reward Gradients (Phase 3.4D) */}
          <radialGradient id={auraGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.85" />
            <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={auraInnerGradId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="45%" stopColor="#fde047" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#ca8a04" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={crownGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          <linearGradient id={wingGradLId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
          <linearGradient id={wingGradRId} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="50%" stopColor="#c084fc" />
            <stop offset="100%" stopColor="#ec4899" />
          </linearGradient>
          <linearGradient id={silverFrameMainId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="30%" stopColor="#94a3b8" />
            <stop offset="60%" stopColor="#f1f5f9" />
            <stop offset="85%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#cbd5e1" />
          </linearGradient>
          <linearGradient id={silverFrameInnerId} x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="50%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#94a3b8" />
          </linearGradient>
        </defs>

        {/* ================================================================= */}
        {/* CASE 1 & 2: EGG / CRACKING EGG STAGES                             */}
        {/* ================================================================= */}
        {isEgg ? (
          <g>
            {/* Ground / Nest Shadow */}
            <ellipse cx="100" cy="182" rx="60" ry="10" fill="#0f172a" opacity="0.25" filter="url(#shadow-blur)" />

            {/* Cozy Woven Crystal Nest (Back) */}
            <path d="M 35 165 C 45 140 155 140 165 165 C 170 185 30 185 35 165 Z" fill="#312e81" opacity="0.5" />
            <ellipse cx="100" cy="172" rx="68" ry="18" fill="#1e1b4b" stroke="#4338ca" strokeWidth="2.5" />

            {/* The Egg Body */}
            <path
              d="M 100 35 C 145 35 168 85 168 135 C 168 175 140 180 100 180 C 60 180 32 175 32 135 C 32 85 55 35 100 35 Z"
              fill={`url(#${eggGradId})`}
              stroke={palette.shadow}
              strokeWidth="3.5"
            />

            {/* Egg Magic Spots & Swirls */}
            <circle cx="75" cy="85" r="10" fill="#fdf4ff" opacity="0.45" />
            <circle cx="125" cy="115" r="14" fill="#fdf4ff" opacity="0.4" />
            <circle cx="75" cy="140" r="9" fill="#fdf4ff" opacity="0.35" />
            <circle cx="130" cy="75" r="7" fill="#fdf4ff" opacity="0.4" />

            {/* Gentle Golden Heart Crest */}
            <path
              d="M 100 102 C 100 102 94 94 88 96 C 82 98 82 106 87 110 L 100 122 L 113 110 C 118 106 118 98 112 96 C 106 94 100 102 100 102 Z"
              fill="#fde047"
              stroke="#ca8a04"
              strokeWidth="1.5"
            />

            {/* Glossy Egg Highlight */}
            <ellipse cx="75" cy="70" rx="16" ry="28" transform="rotate(-25 75 70)" fill="#ffffff" opacity="0.3" />

            {/* IF CRACKING: Radiant Glowing Fissures & Sparks */}
            {isCrackingStage && (
              <g>
                {/* Main Fissure */}
                <path
                  d="M 100 45 L 110 70 L 96 88 L 115 110 L 94 130 L 108 150 L 100 170"
                  stroke="#fef08a"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M 100 45 L 110 70 L 96 88 L 115 110 L 94 130 L 108 150 L 100 170"
                  stroke="#ffffff"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                {/* Left Branch */}
                <path d="M 96 88 L 74 100 L 64 120" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M 96 88 L 74 100 L 64 120" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />

                {/* Right Branch */}
                <path d="M 115 110 L 138 120 L 148 138" stroke="#fef08a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M 115 110 L 138 120 L 148 138" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />

                {/* Sparkling escaped energy particles */}
                <circle cx="96" cy="88" r="4.5" fill="#ffffff" />
                <circle cx="115" cy="110" r="5" fill="#fde047" />
                <circle cx="94" cy="130" r="4" fill="#38bdf8" />
                <circle cx="74" cy="100" r="3.5" fill="#fde047" />
                <circle cx="138" cy="120" r="3.5" fill="#38bdf8" />
              </g>
            )}

            {/* Front Nest Twigs & Decorative Crystals */}
            <path d="M 35 168 Q 100 188 165 168" stroke="#a855f7" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <polygon points="50,166 58,150 66,168" fill="#38bdf8" opacity="0.85" />
            <polygon points="135,168 143,148 151,165" fill="#f472b6" opacity="0.85" />
            <polygon points="94,175 100,158 106,175" fill="#fde047" opacity="0.95" />
          </g>
        ) : (
          /* ================================================================= */
          /* CASE 3: HATCHED MONSTER (TIERS 1 - 4 + ACCESSORIES)               */
          /* ================================================================= */
          <g>
            {/* LAYER 1: CLASSROOM REWARD — LEGENDARY AURA & EXPANDED AURAS (Behind Monster, Wings, and Shadow) */}
            {accessories.aura && (
              <g transform={getSocketTransform(config.bodyShape, 'aura')}>
                {accessories.aura === 'aura_legendary' && <RadiantSolarFlare uniqueId={auraGradId} />}
                {accessories.aura === 'aura_lightning_storm' && <PlasmaThunderstormAura uniqueId={auraGradId} />}
                {accessories.aura === 'aura_cherry_blossom' && <SakuraBlossomWhirlwind uniqueId={auraGradId} />}
                {accessories.aura === 'aura_heart_love' && <SweetValentineHeartsAura uniqueId={auraGradId} />}
                {accessories.aura === 'aura_fire_inferno' && <BlazingPyroclasticInferno uniqueId={auraGradId} />}
                {accessories.aura === 'aura_bubble_splash' && <OceanicCoralBubbleAura uniqueId={auraGradId} />}
                {accessories.aura === 'aura_cosmic_nebula' && <DeepSpaceGalaxyNebula uniqueId={auraGradId} />}
                {accessories.aura === 'aura_golden_runes' && <ArchaicRunicSigilCircle uniqueId={auraGradId} />}
                {accessories.aura === 'aura_glitch_matrix' && <CyberpunkDigitalGlitchStream uniqueId={auraGradId} />}
              </g>
            )}

            {/* 1. Base Ground Shadow */}
            <ellipse cx="100" cy="180" rx="55" ry="10" fill="#0f172a" opacity="0.18" filter="url(#shadow-blur)" />

            {/* 2. Body-Adapted Evolution Backdrop (kinetic fins, Titan/Apex native wings & halo) */}
            <EvolutionBackdropLayer
              tier={tier}
              bodyShape={config.bodyShape}
              palette={palette}
              uniqueId={uid}
              hasWings={Boolean(accessories.wings)}
              hasAura={Boolean(accessories.aura)}
              hasClothing={Boolean(accessories.clothing)}
              hasHat={Boolean(accessories.hat)}
            />

            {/* 3. ACCESSORY WINGS (Behind body, rendered over evolution backdrop) */}
            {/* LAYER 2: ETHEREAL FAIRY & MAGIC WINGS + EXPANDED WINGS */}
            {accessories.wings && (
              <g transform={getSocketTransform(config.bodyShape, 'wings')}>
                {accessories.wings === 'wings_magic' && <EtherealFairyWings uniqueId={wingGradLId} />}
                {accessories.wings === 'wings_fairy' && <GlimmerWings uniqueId={wingGradLId} />}
                {accessories.wings === 'wings_cosmic_phoenix' && <CosmicPhoenixWings uniqueId={wingGradLId} />}
                {accessories.wings === 'wings_monarch_butterfly' && <MonarchButterflyWings uniqueId={wingGradLId} />}
                {accessories.wings === 'wings_bat_vampire' && <VampireBatWings uniqueId={wingGradLId} />}
                {accessories.wings === 'wings_steampunk_glider' && <ClockworkGliderWings uniqueId={wingGradLId} />}
                {accessories.wings === 'wings_dragon_infernal' && <InfernalDrakeWings uniqueId={wingGradLId} />}
                {accessories.wings === 'wings_angel_holy' && <SeraphimAngelWings uniqueId={wingGradLId} />}
                {accessories.wings === 'wings_cyber_mecha' && <MechaJetThrusterWings uniqueId={wingGradLId} />}
                {accessories.wings === 'wings_crystal_prism' && <GlacialCrystalWings uniqueId={wingGradLId} />}
                {accessories.wings === 'wings_leaf_nature' && <SylvanSpriteLeafWings uniqueId={wingGradLId} />}
              </g>
            )}

            {/* 4. Horns / Antennae / Ears Layer (Back) */}
            {config.hornType === 'antennae' && (
              <g stroke={palette.shadow} strokeWidth="4" strokeLinecap="round">
                <path d="M 70 70 Q 55 35 45 40" fill="none" />
                <circle cx="43" cy="40" r="9" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
                <path d="M 130 70 Q 145 35 155 40" fill="none" />
                <circle cx="157" cy="40" r="9" fill="#facc15" stroke="#ca8a04" strokeWidth="2" />
              </g>
            )}

            {config.hornType === 'single_horn' && (
              <g>
                <path
                  d="M 92 68 L 100 20 L 108 68 Z"
                  fill="#fbbf24"
                  stroke="#b45309"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path d="M 94 56 Q 100 52 106 56" stroke="#f59e0b" strokeWidth="2" fill="none" />
                <path d="M 96 42 Q 100 38 104 42" stroke="#f59e0b" strokeWidth="2" fill="none" />
              </g>
            )}

            {config.hornType === 'twin_horns' && (
              <g>
                <path
                  d="M 65 75 C 50 45 40 35 30 42 C 40 55 52 65 62 82 Z"
                  fill="#f87171"
                  stroke="#b91c1c"
                  strokeWidth="2.5"
                />
                <path
                  d="M 135 75 C 150 45 160 35 170 42 C 160 55 148 65 138 82 Z"
                  fill="#f87171"
                  stroke="#b91c1c"
                  strokeWidth="2.5"
                />
                {tier >= 2 && (
                  <g stroke="#fde047" strokeWidth="2" fill="none">
                    <path d="M 38 48 Q 42 44 48 50" />
                    <path d="M 162 48 Q 158 44 152 50" />
                  </g>
                )}
              </g>
            )}

            {config.hornType === 'leaves' && (
              <g>
                <path d="M 100 68 Q 98 42 100 38" stroke="#15803d" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                <path
                  d="M 100 40 Q 75 30 78 48 Q 90 52 100 42 Z"
                  fill="#4ade80"
                  stroke="#15803d"
                  strokeWidth="2"
                />
                <path
                  d="M 100 40 Q 125 30 122 48 Q 110 52 100 42 Z"
                  fill="#22c55e"
                  stroke="#15803d"
                  strokeWidth="2"
                />
              </g>
            )}

            {config.hornType === 'cat_ears' && (
              <g>
                <path
                  d="M 58 75 L 48 42 L 80 58 Z"
                  fill={palette.dark}
                  stroke={palette.shadow}
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path d="M 60 70 L 54 48 L 74 60 Z" fill="#fda4af" />
                <path
                  d="M 142 75 L 152 42 L 120 58 Z"
                  fill={palette.dark}
                  stroke={palette.shadow}
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                />
                <path d="M 140 70 L 146 48 L 126 60 Z" fill="#fda4af" />
              </g>
            )}

            {/* 5. Monster Body Shape Layer */}
            {config.bodyShape === 'blob' && (
              <path
                d="M 100 50 C 145 50 165 85 165 130 C 165 165 140 178 100 178 C 60 178 35 165 35 130 C 35 85 55 50 100 50 Z"
                fill={`url(#${gradientId})`}
                stroke={palette.shadow}
                strokeWidth="4"
              />
            )}

            {config.bodyShape === 'fuzzy' && (
              <path
                d="M 100 50 C 120 50 135 55 148 68 C 158 64 168 76 162 88 C 172 96 172 110 164 120 C 174 132 165 148 152 152 C 148 165 132 176 100 176 C 68 176 52 165 48 152 C 35 148 26 132 36 120 C 28 110 28 96 38 88 C 32 76 42 64 52 68 C 65 55 80 50 100 50 Z"
                fill={`url(#${gradientId})`}
                stroke={palette.shadow}
                strokeWidth="4"
              />
            )}

            {config.bodyShape === 'sprout' && (
              <path
                d="M 100 45 C 135 45 150 70 145 110 C 142 145 148 165 140 176 C 130 180 70 180 60 176 C 52 165 58 145 55 110 C 50 70 65 45 100 45 Z"
                fill={`url(#${gradientId})`}
                stroke={palette.shadow}
                strokeWidth="4"
              />
            )}

            {config.bodyShape === 'slime' && (
              <path
                d="M 100 62 C 125 62 170 105 170 145 C 170 172 145 178 100 178 C 55 178 30 172 30 145 C 30 105 75 62 100 62 Z"
                fill={`url(#${gradientId})`}
                stroke={palette.shadow}
                strokeWidth="4"
              />
            )}

            {config.bodyShape === 'chubby' && (
              <g>
                <ellipse cx="32" cy="125" rx="10" ry="14" fill={palette.dark} stroke={palette.shadow} strokeWidth="3" />
                <ellipse cx="168" cy="125" rx="10" ry="14" fill={palette.dark} stroke={palette.shadow} strokeWidth="3" />
                <path
                  d="M 100 52 C 150 52 166 85 166 128 C 166 168 142 178 100 178 C 58 178 34 168 34 128 C 34 85 50 52 100 52 Z"
                  fill={`url(#${gradientId})`}
                  stroke={palette.shadow}
                  strokeWidth="4"
                />
              </g>
            )}

            {config.bodyShape === 'star' && (
              <path
                d="M 100 45 C 115 58 128 62 144 58 C 150 75 160 84 175 92 C 165 108 165 122 172 138 C 155 144 148 155 142 172 C 125 168 112 175 100 178 C 88 175 75 168 58 172 C 52 155 45 144 28 138 C 35 122 35 108 25 92 C 40 84 50 75 56 58 C 72 62 85 58 100 45 Z"
                fill={`url(#${gradientId})`}
                stroke={palette.shadow}
                strokeWidth="4"
              />
            )}

            {/* 6. Pattern Overlay */}
            {config.pattern === 'belly_patch' && (
              <ellipse cx="100" cy="138" rx="42" ry="32" fill={palette.belly} opacity="0.9" />
            )}

            {config.pattern === 'spots' && (
              <g fill={palette.belly} opacity="0.8">
                <circle cx="72" cy="98" r="8" />
                <circle cx="128" cy="104" r="10" />
                <circle cx="100" cy="152" r="12" />
              </g>
            )}

            {config.pattern === 'stripes' && (
              <g stroke={palette.belly} strokeWidth="6" strokeLinecap="round" opacity="0.75">
                <path d="M 80 82 Q 100 88 120 82" fill="none" />
                <path d="M 75 100 Q 100 106 125 100" fill="none" />
                <path d="M 78 118 Q 100 124 122 118" fill="none" />
              </g>
            )}

            {config.pattern === 'heart' && (
              <path
                d="M 100 135 C 100 130 90 120 78 126 C 65 133 72 148 100 162 C 128 148 135 133 122 126 C 110 120 100 130 100 135 Z"
                fill="#fda4af"
                opacity="0.9"
              />
            )}

            {/* 7. EVOLUTION BODY TRAITS (Body-adapted pauldrons, core crests, and energy sheen) */}
            <EvolutionBodyDetailsLayer
              tier={tier}
              bodyShape={config.bodyShape}
              palette={palette}
              uniqueId={uid}
              hasWings={Boolean(accessories.wings)}
              hasAura={Boolean(accessories.aura)}
              hasClothing={Boolean(accessories.clothing)}
              hasHat={Boolean(accessories.hat)}
            />

            {/* 8. Cheeks Layer */}
            {config.cheekType === 'blush_dots' && (
              <g fill="#fb7185" opacity="0.75">
                <ellipse cx="64" cy="120" rx="9" ry="6" />
                <ellipse cx="136" cy="120" rx="9" ry="6" />
              </g>
            )}

            {config.cheekType === 'freckles' && (
              <g fill="#9f1239" opacity="0.7">
                <circle cx="60" cy="118" r="2" />
                <circle cx="65" cy="116" r="2.2" />
                <circle cx="63" cy="122" r="2" />
                <circle cx="140" cy="118" r="2" />
                <circle cx="135" cy="116" r="2.2" />
                <circle cx="137" cy="122" r="2" />
              </g>
            )}

            {config.cheekType === 'spiral' && (
              <g stroke="#f43f5e" strokeWidth="2" fill="none" opacity="0.8">
                <path d="M 64 120 C 60 116 66 114 67 118 C 68 123 60 124 59 119" />
                <path d="M 136 120 C 132 116 138 114 139 118 C 140 123 132 124 131 119" />
              </g>
            )}

            {config.cheekType === 'stars' && (
              <g fill="#f59e0b" opacity="0.9">
                <path d="M 64 114 L 66 119 L 71 119 L 67 122 L 69 127 L 64 124 L 59 127 L 61 122 L 57 119 L 62 119 Z" />
                <path d="M 136 114 L 138 119 L 143 119 L 139 122 L 141 127 L 136 124 L 131 127 L 133 122 L 129 119 L 134 119 Z" />
              </g>
            )}

            {/* 9. Eyes Layer */}
            {config.eyeType === 'anime' && (
              <g>
                <ellipse cx="76" cy="100" rx="14" ry="18" fill="#0f172a" />
                <circle cx="72" cy="94" r="5.5" fill="#ffffff" />
                <circle cx="80" cy="106" r="2.5" fill="#ffffff" />
                <ellipse cx="124" cy="100" rx="14" ry="18" fill="#0f172a" />
                <circle cx="120" cy="94" r="5.5" fill="#ffffff" />
                <circle cx="128" cy="106" r="2.5" fill="#ffffff" />
              </g>
            )}

            {config.eyeType === 'cyclops' && (
              <g>
                <ellipse cx="100" cy="95" rx="22" ry="24" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
                <circle cx="100" cy="96" r="13" fill="#0284c7" />
                <circle cx="100" cy="96" r="8" fill="#0f172a" />
                <circle cx="95" cy="90" r="4.5" fill="#ffffff" />
                <circle cx="104" cy="101" r="2" fill="#ffffff" />
              </g>
            )}

            {config.eyeType === 'sleepy' && (
              <g stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" fill="none">
                <path d="M 64 100 Q 76 112 88 100" />
                <path d="M 112 100 Q 124 112 136 100" />
              </g>
            )}

            {config.eyeType === 'wink' && (
              <g>
                <path d="M 64 102 Q 76 114 88 102" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" fill="none" />
                <ellipse cx="124" cy="100" rx="14" ry="18" fill="#0f172a" />
                <circle cx="120" cy="94" r="5.5" fill="#ffffff" />
                <circle cx="128" cy="106" r="2.5" fill="#ffffff" />
              </g>
            )}

            {config.eyeType === 'three_eyes' && (
              <g>
                <ellipse cx="70" cy="104" rx="10" ry="13" fill="#0f172a" />
                <circle cx="67" cy="100" r="3.5" fill="#ffffff" />
                <ellipse cx="100" cy="84" rx="12" ry="15" fill="#0f172a" />
                <circle cx="97" cy="80" r="4" fill="#ffffff" />
                <ellipse cx="130" cy="104" rx="10" ry="13" fill="#0f172a" />
                <circle cx="127" cy="100" r="3.5" fill="#ffffff" />
              </g>
            )}

            {config.eyeType === 'googly' && (
              <g>
                <circle cx="75" cy="98" r="15" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
                <circle cx="73" cy="96" r="7" fill="#0f172a" />
                <circle cx="71" cy="94" r="2.5" fill="#ffffff" />
                <circle cx="125" cy="98" r="15" fill="#ffffff" stroke="#0f172a" strokeWidth="3" />
                <circle cx="128" cy="102" r="7" fill="#0f172a" />
                <circle cx="126" cy="100" r="2.5" fill="#ffffff" />
              </g>
            )}

            {/* 10. Mouth Layer */}
            {config.mouthType === 'smile' && (
              <path d="M 88 126 Q 100 138 112 126" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            )}

            {config.mouthType === 'fang_grin' && (
              <g>
                <path
                  d="M 84 125 Q 100 144 116 125 Z"
                  fill="#0f172a"
                  stroke="#0f172a"
                  strokeWidth="2"
                />
                <polygon points="88,125 93,125 90.5,131" fill="#ffffff" />
                <polygon points="107,125 112,125 109.5,131" fill="#ffffff" />
              </g>
            )}

            {config.mouthType === 'laughing' && (
              <g>
                <path
                  d="M 82 124 Q 100 152 118 124 Z"
                  fill="#881337"
                  stroke="#0f172a"
                  strokeWidth="3"
                />
                <path d="M 90 142 Q 100 134 110 142 Q 100 150 90 142" fill="#fb7185" />
              </g>
            )}

            {config.mouthType === 'goofy_teeth' && (
              <g>
                <path d="M 86 126 Q 100 140 114 126" stroke="#0f172a" strokeWidth="3.5" strokeLinecap="round" fill="none" />
                <rect x="94" y="127" width="5" height="6" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" rx="1" />
                <rect x="101" y="127" width="5" height="6" fill="#ffffff" stroke="#0f172a" strokeWidth="1.5" rx="1" />
              </g>
            )}

            {config.mouthType === 'cat_mouth' && (
              <path
                d="M 86 126 Q 93 134 100 128 Q 107 134 114 126"
                stroke="#0f172a"
                strokeWidth="3.5"
                strokeLinecap="round"
                fill="none"
              />
            )}

            {config.mouthType === 'whistle' && (
              <circle cx="100" cy="128" r="5" fill="#0f172a" />
            )}

            {/* 11. ACCESSORY CLOTHING FRONT LAYER (With Body Socket Transform) */}
            {accessories.clothing && (
              <g transform={getSocketTransform(config.bodyShape, 'clothing')}>
                {accessories.clothing === 'cloth_scarf' && <WinterExpeditionScarf uniqueId={gradientId} />}
                {accessories.clothing === 'cloth_bowtie' && <DapperBowtie uniqueId={gradientId} />}
                {accessories.clothing === 'cloth_hero_cape' && <ArcadeChampionCape uniqueId={gradientId} />}
                {accessories.clothing === 'cloth_hoodie_urban' && <StreetwearPastelHoodie uniqueId={gradientId} />}
                {accessories.clothing === 'cloth_hawaiian_shirt' && <TropicalAlohaShirt uniqueId={gradientId} />}
                {accessories.clothing === 'cloth_varsity_jacket' && <CollegiateLettermanJacket uniqueId={gradientId} />}
                {accessories.clothing === 'cloth_winter_sweater' && <FestiveReindeerSweater uniqueId={gradientId} />}
                {accessories.clothing === 'cloth_tactical_vest' && <AdventureUtilityVest uniqueId={gradientId} />}
                {accessories.clothing === 'cloth_ninja_gi' && <ShadowShinobiWrap uniqueId={gradientId} />}
                {accessories.clothing === 'cloth_royal_mantle' && <SovereignErmineMantle uniqueId={gradientId} />}
                {accessories.clothing === 'cloth_astronaut_suit' && <OdysseySpaceSuitRig uniqueId={gradientId} />}
              </g>
            )}

            {/* 12. ACCESSORY GLASSES LAYER (With Body Socket Transform) */}
            {accessories.glasses && (
              <g transform={getSocketTransform(config.bodyShape, 'glasses')}>
                {accessories.glasses === 'glasses_star' && <CyberStarShades uniqueId={gradientId} />}
                {accessories.glasses === 'glasses_round' && <StudySpectacles uniqueId={gradientId} />}
                {accessories.glasses === 'glasses_heart' && <RetroHeartShades uniqueId={gradientId} />}
                {accessories.glasses === 'glasses_nerd_tape' && <ClassicNerdFrames uniqueId={gradientId} />}
                {accessories.glasses === 'glasses_pixel_deal_with_it' && <PixelBossShades uniqueId={gradientId} />}
                {accessories.glasses === 'glasses_aviator' && <MaverickGoldAviators uniqueId={gradientId} />}
                {accessories.glasses === 'glasses_monocle_fancy' && <AristocratGoldenMonocle uniqueId={gradientId} />}
                {accessories.glasses === 'glasses_steampunk_goggles' && <SteampunkClockworkGoggles uniqueId={gradientId} />}
                {accessories.glasses === 'glasses_vr_visor' && <HoloGridCyberVisor uniqueId={gradientId} />}
                {accessories.glasses === 'glasses_snorkel_mask' && <AquaExplorerSnorkelMask uniqueId={gradientId} />}
              </g>
            )}

            {/* 13. ACCESSORY HAT LAYER (With Body Socket Transform) */}
            {accessories.hat && (
              <g transform={getSocketTransform(config.bodyShape, 'hat')}>
                {accessories.hat === 'hat_monster_crown' && <ImperialRoyalCrown uniqueId={crownGradId} />}
                {accessories.hat === 'hat_party' && <PartyConeHat uniqueId={crownGradId} />}
                {accessories.hat === 'hat_crown_bronze' && <StarlightTiara uniqueId={crownGradId} />}
                {accessories.hat === 'hat_wizard' && <SorcererHat uniqueId={crownGradId} />}
                {accessories.hat === 'hat_celestial_crown' && <CelestialArchonDiadem uniqueId={crownGradId} />}
                {accessories.hat === 'hat_beanie_cozy' && <CozyWinterBeanie uniqueId={crownGradId} />}
                {accessories.hat === 'hat_baseball_cap' && <StreetRebelSnapback uniqueId={crownGradId} />}
                {accessories.hat === 'hat_chef_toque' && <MasterChefToque uniqueId={crownGradId} />}
                {accessories.hat === 'hat_gamer_headset' && <ProGamerHeadset uniqueId={crownGradId} />}
                {accessories.hat === 'hat_flower_crown' && <SpringBlossomWreath uniqueId={crownGradId} />}
                {accessories.hat === 'hat_detective_fedora' && <SleuthDetectiveFedora uniqueId={crownGradId} />}
                {accessories.hat === 'hat_viking_helm' && <WarlordHornedHelm uniqueId={crownGradId} />}
                {accessories.hat === 'hat_pirate_tricorne' && <CorsairCaptainTricorne uniqueId={crownGradId} />}
              </g>
            )}

            {/* LAYER 6: CLASSROOM REWARD & EXPANDED FRAMES (Surrounding Profile / Avatar) */}
            {(accessories.frame || activeFrame) && (
              <g className="silver-star-frame-layer select-none pointer-events-none">
                {(accessories.frame === 'frame_silver_star' || activeFrame === 'frame_silver_star') && (
                  <SilverStarFrame uniqueId={silverFrameMainId} />
                )}
                {(accessories.frame === 'frame_gold_laurel' || activeFrame === 'frame_gold_laurel') && (
                  <ImperialGoldenLaurelFrame uniqueId={silverFrameMainId} />
                )}
                {(accessories.frame === 'frame_woodland_vine' || activeFrame === 'frame_woodland_vine') && (
                  <EnchantedBrambleVineFrame uniqueId={silverFrameMainId} />
                )}
                {(accessories.frame === 'frame_neon_cyber' || activeFrame === 'frame_neon_cyber') && (
                  <HexagonalCyberpunkNeonBorder uniqueId={silverFrameMainId} />
                )}
                {(accessories.frame === 'frame_steampunk_brass' || activeFrame === 'frame_steampunk_brass') && (
                  <ClockworkGearworkBrassFrame uniqueId={silverFrameMainId} />
                )}
                {(accessories.frame === 'frame_glacier_frost' || activeFrame === 'frame_glacier_frost') && (
                  <GlacialIceCrystalBorder uniqueId={silverFrameMainId} />
                )}
                {(accessories.frame === 'frame_arcade_retro' || activeFrame === 'frame_arcade_retro') && (
                  <SynthwaveRetroSunsetFrame uniqueId={silverFrameMainId} />
                )}
                {(accessories.frame === 'frame_galaxy_portal' || activeFrame === 'frame_galaxy_portal') && (
                  <EventHorizonCosmicPortal uniqueId={silverFrameMainId} />
                )}
                {(accessories.frame === 'frame_royal_baroque' || activeFrame === 'frame_royal_baroque') && (
                  <SovereignGildedBaroqueFrame uniqueId={silverFrameMainId} />
                )}
              </g>
            )}
          </g>
        )}
      </svg>
    </div>
  );
};
