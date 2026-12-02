/**
 * UNIT REVIEW ARCADE — BODY-ADAPTED MONSTER EVOLUTION VISUALS (PHASE 2)
 *
 * Renders distinct visual evolution tiers (Tier 1–4) tailored to each of the 6
 * monster body shapes while preserving student color palettes, patterns, face
 * customizations, and equipped wardrobe accessories without overlap or clipping.
 */

import React from 'react';
import type { MonsterBodyShape } from '../../types/monster';

export interface EvolutionShapeAnchor {
  /** Center X offset (usually 100) and body center Y for orbital backdrops */
  centerY: number;
  /** Top head curve Y for subtle brow gleams */
  browY: number;
  /** Side flank/fin anchor (offset from x=100, and y position) */
  finOffsetX: number;
  finY: number;
  finScale: number;
  /** Shoulder pauldron anchor (offset from x=100, y position, rotation angle, scale) */
  shoulderOffsetX: number;
  shoulderY: number;
  shoulderAngle: number;
  shoulderScale: number;
  /** Lower chest/belly emblem Y (kept below all mouth variants y=124..150) */
  chestY: number;
  chestScale: number;
  /** Hip/lower rim accent offset from x=100 and y */
  hipOffsetX: number;
  hipY: number;
  /** Overhead halo crown anchor Y */
  haloY: number;
  haloRx: number;
  /** Back crest / crystal mantle scale */
  backdropScale: number;
  backdropY: number;
}

/**
 * Per-shape anchors calibrated inside the shared 200x200 MonsterAvatar viewBox.
 * Notice:
 * - `sprout` is taller & narrower (`finOffsetX: 46`, `shoulderScale: 0.88`).
 * - `slime` sits lower & wider (`browY: 74`, `finY: 142`, `haloY: 38`).
 * - `chubby` leaves clearance around side arms (`shoulderOffsetX: 54`, `hipOffsetX: 56`).
 * - `star` hugs star points (`shoulderOffsetX: 48`, `haloY: 20`).
 */
export const EVOLUTION_SHAPE_ANCHORS: Record<MonsterBodyShape, EvolutionShapeAnchor> = {
  blob: {
    centerY: 114,
    browY: 60,
    finOffsetX: 61,
    finY: 124,
    finScale: 1.0,
    shoulderOffsetX: 50,
    shoulderY: 88,
    shoulderAngle: -24,
    shoulderScale: 1.0,
    chestY: 158,
    chestScale: 1.0,
    hipOffsetX: 54,
    hipY: 148,
    haloY: 24,
    haloRx: 34,
    backdropScale: 1.0,
    backdropY: 112,
  },
  fuzzy: {
    centerY: 112,
    browY: 59,
    finOffsetX: 65,
    finY: 120,
    finScale: 1.04,
    shoulderOffsetX: 53,
    shoulderY: 86,
    shoulderAngle: -22,
    shoulderScale: 1.05,
    chestY: 156,
    chestScale: 1.0,
    hipOffsetX: 56,
    hipY: 146,
    haloY: 22,
    haloRx: 36,
    backdropScale: 1.05,
    backdropY: 110,
  },
  sprout: {
    centerY: 112,
    browY: 54,
    finOffsetX: 46,
    finY: 126,
    finScale: 0.92,
    shoulderOffsetX: 40,
    shoulderY: 86,
    shoulderAngle: -16,
    shoulderScale: 0.86,
    chestY: 158,
    chestScale: 0.9,
    hipOffsetX: 41,
    hipY: 148,
    haloY: 20,
    haloRx: 29,
    backdropScale: 0.92,
    backdropY: 110,
  },
  slime: {
    centerY: 128,
    browY: 74,
    finOffsetX: 67,
    finY: 144,
    finScale: 1.02,
    shoulderOffsetX: 53,
    shoulderY: 108,
    shoulderAngle: -32,
    shoulderScale: 1.02,
    chestY: 162,
    chestScale: 0.94,
    hipOffsetX: 62,
    hipY: 158,
    haloY: 36,
    haloRx: 33,
    backdropScale: 1.0,
    backdropY: 124,
  },
  chubby: {
    centerY: 116,
    browY: 62,
    finOffsetX: 64,
    finY: 128,
    finScale: 1.05,
    shoulderOffsetX: 54,
    shoulderY: 88,
    shoulderAngle: -24,
    shoulderScale: 1.08,
    chestY: 158,
    chestScale: 1.06,
    hipOffsetX: 56,
    hipY: 152,
    haloY: 24,
    haloRx: 36,
    backdropScale: 1.06,
    backdropY: 114,
  },
  star: {
    centerY: 112,
    browY: 58,
    finOffsetX: 64,
    finY: 114,
    finScale: 0.96,
    shoulderOffsetX: 48,
    shoulderY: 82,
    shoulderAngle: -28,
    shoulderScale: 0.94,
    chestY: 156,
    chestScale: 0.94,
    hipOffsetX: 49,
    hipY: 146,
    haloY: 18,
    haloRx: 32,
    backdropScale: 1.0,
    backdropY: 112,
  },
};

export interface EvolutionPaletteAccent {
  light: string;
  dark: string;
  shadow: string;
  belly: string;
}

interface EvolutionLayerProps {
  tier: number;
  bodyShape: MonsterBodyShape;
  palette: EvolutionPaletteAccent;
  uniqueId: string;
  hasWings?: boolean;
  hasAura?: boolean;
  hasClothing?: boolean;
  hasHat?: boolean;
}

/**
 * Layer 2 (Behind Body, Wings, and Hats):
 * Renders tier-specific ambient glows, body-adapted kinetic side fins / cape silhouettes,
 * native Tier 3/4 evolution wings (when no wardrobe wings override), and the Tier 4
 * cosmic constellation ring + overhead crystalline halo.
 */
export const EvolutionBackdropLayer: React.FC<EvolutionLayerProps> = ({
  tier,
  bodyShape,
  palette,
  uniqueId,
  hasWings = false,
  hasAura = false,
  hasHat = false,
}) => {
  if (tier < 2) return null;

  const a = EVOLUTION_SHAPE_ANCHORS[bodyShape] || EVOLUTION_SHAPE_ANCHORS.blob;
  const goldGrad = `evo_gold_${uniqueId}`;
  const prismGrad = `evo_prism_${uniqueId}`;
  const titanWingGrad = `evo_titan_wing_${uniqueId}`;
  const auraGlowGrad = `evo_aura_${uniqueId}`;

  return (
    <g className="monster-evolution-backdrop select-none pointer-events-none">
      <defs>
        <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="45%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <linearGradient id={prismGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="50%" stopColor="#c084fc" />
          <stop offset="100%" stopColor="#fde047" />
        </linearGradient>
        <linearGradient id={titanWingGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="55%" stopColor="#f97316" />
          <stop offset="100%" stopColor="#be123c" />
        </linearGradient>
        <radialGradient id={auraGlowGrad} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={tier >= 4 ? '#a855f7' : '#f59e0b'} stopOpacity={hasAura ? 0.14 : 0.36} />
          <stop offset="60%" stopColor={tier >= 4 ? '#38bdf8' : palette.light} stopOpacity={hasAura ? 0.06 : 0.16} />
          <stop offset="100%" stopColor={palette.dark} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ambient Aura Glow (kept gentle when custom wardrobe aura is equipped) */}
      <circle
        cx={100}
        cy={a.backdropY}
        r={tier >= 4 ? 82 : tier === 3 ? 74 : 66}
        fill={`url(#${auraGlowGrad})`}
        className={tier >= 3 ? 'evo-titan-pulse' : 'evo-tier2-shimmer'}
      />

      {/* TIER 2: ADVENTURER — Aerodynamic Side Wind-Fins / Speed Streamers */}
      {tier === 2 && (
        <g className="evo-tier2-shimmer">
          {/* Left Fin */}
          <g transform={`translate(${100 - a.finOffsetX}, ${a.finY}) scale(${a.finScale})`}>
            <path
              d="M 4 -6 C -10 -14 -20 -10 -22 -2 C -14 2 -8 6 2 8 Z"
              fill={palette.light}
              stroke={palette.shadow}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M -2 -2 C -10 -5 -16 -3 -18 1"
              stroke="#fde047"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </g>
          {/* Right Fin */}
          <g transform={`translate(${100 + a.finOffsetX}, ${a.finY}) scale(${-a.finScale}, ${a.finScale})`}>
            <path
              d="M 4 -6 C -10 -14 -20 -10 -22 -2 C -14 2 -8 6 2 8 Z"
              fill={palette.light}
              stroke={palette.shadow}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M -2 -2 C -10 -5 -16 -3 -18 1"
              stroke="#fde047"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        </g>
      )}

      {/* TIER 3: CHAMPION TITAN — Heroic Mantle & Native Feathered Energy Wings */}
      {tier === 3 && (
        <g className="evo-titan-pulse">
          {/* Outer Heroic Crest Shield Ring */}
          <circle
            cx={100}
            cy={a.backdropY}
            r={68 * a.backdropScale}
            fill="none"
            stroke={`url(#${goldGrad})`}
            strokeWidth="2"
            strokeDasharray="10 6"
            opacity="0.55"
          />

          {/* Native Titan Armored Pinions (only when no wardrobe wings are equipped) */}
          {!hasWings && (
            <g className="monster-evolution-native-wings" transform={`translate(0, ${a.shoulderY - 88})`}>
              {/* Left Pinion */}
              <path
                d="M 52 104 C 24 72 6 62 2 76 C 6 94 20 106 36 112 C 18 112 10 120 14 130 C 24 136 42 132 54 124 Z"
                fill={`url(#${titanWingGrad})`}
                stroke="#78350f"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path
                d="M 46 106 C 28 84 16 78 10 82"
                stroke="#fef08a"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
              {/* Right Pinion */}
              <path
                d="M 148 104 C 176 72 194 62 198 76 C 194 94 180 106 164 112 C 182 112 190 120 186 130 C 176 136 158 132 146 124 Z"
                fill={`url(#${titanWingGrad})`}
                stroke="#78350f"
                strokeWidth="2.4"
                strokeLinejoin="round"
              />
              <path
                d="M 154 106 C 172 84 184 78 190 82"
                stroke="#fef08a"
                strokeWidth="2"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          )}
        </g>
      )}

      {/* TIER 4: COSMIC APEX — Constellation Orbit, Crystalline Halo & Prismatic Wings */}
      {tier >= 4 && (
        <g>
          {/* Orbiting Constellation Ring & Diamond Shards */}
          <g className="evo-apex-orbit">
            <circle
              cx={100}
              cy={a.backdropY}
              r={76 * a.backdropScale}
              fill="none"
              stroke={`url(#${prismGrad})`}
              strokeWidth="2"
              strokeDasharray="4 6"
              opacity="0.7"
            />
            <polygon points="100,26 104,33 100,40 96,33" fill="#fde047" stroke="#ffffff" strokeWidth="1" />
            <polygon points="172,110 165,114 158,110 165,106" fill="#67e8f9" stroke="#ffffff" strokeWidth="1" />
            <polygon points="28,110 35,106 42,110 35,114" fill="#c084fc" stroke="#ffffff" strokeWidth="1" />
          </g>

          {/* Native Cosmic Crystalline Wings (only when no wardrobe wings are equipped) */}
          {!hasWings && (
            <g className="monster-evolution-native-wings evo-apex-twinkle" transform={`translate(0, ${a.shoulderY - 88})`}>
              {/* Left Crystal Wing */}
              <path
                d="M 52 106 L 14 60 L 6 88 L 28 106 L 10 124 L 38 134 L 54 126 Z"
                fill={`url(#${prismGrad})`}
                stroke="#312e81"
                strokeWidth="2.4"
                strokeLinejoin="round"
                opacity="0.95"
              />
              <path d="M 48 112 L 18 76 M 44 120 L 20 122" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
              {/* Right Crystal Wing */}
              <path
                d="M 148 106 L 186 60 L 194 88 L 172 106 L 190 124 L 162 134 L 146 126 Z"
                fill={`url(#${prismGrad})`}
                stroke="#312e81"
                strokeWidth="2.4"
                strokeLinejoin="round"
                opacity="0.95"
              />
              <path d="M 152 112 L 182 76 M 156 120 L 180 122" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
            </g>
          )}

          {/* Overhead Crystalline Halo (shifts cleanly above/behind hats when hat is equipped) */}
          <g className="evo-apex-twinkle" transform={`translate(0, ${hasHat ? a.haloY - 12 : a.haloY})`}>
            <ellipse
              cx={100}
              cy={0}
              rx={a.haloRx}
              ry={8}
              fill="none"
              stroke="#fde047"
              strokeWidth="4.5"
              opacity="0.85"
            />
            <ellipse
              cx={100}
              cy={0}
              rx={a.haloRx}
              ry={8}
              fill="none"
              stroke="#ffffff"
              strokeWidth="1.8"
              opacity="0.95"
            />
            <polygon points="100,-12 104,-4 100,3 96,-4" fill="#67e8f9" stroke="#ffffff" strokeWidth="1.2" />
            <circle cx={100 - a.haloRx + 4} cy={1} r={2.5} fill="#fde047" />
            <circle cx={100 + a.haloRx - 4} cy={1} r={2.5} fill="#fde047" />
          </g>
        </g>
      )}
    </g>
  );
};

/**
 * Layer 7 (Rendered over Body & Pattern, BEFORE Cheeks/Eyes/Mouth/Clothing/Glasses/Hat):
 * Adds shape-matched rim lighting, Adventurer energy markings, Champion Titan shoulder
 * pauldrons + chestplate, and Cosmic Apex crystal core + starlight temple accents.
 */
export const EvolutionBodyDetailsLayer: React.FC<EvolutionLayerProps> = ({
  tier,
  bodyShape,
  palette,
  uniqueId,
  hasClothing = false,
}) => {
  if (tier < 2) return null;

  const a = EVOLUTION_SHAPE_ANCHORS[bodyShape] || EVOLUTION_SHAPE_ANCHORS.blob;
  const goldGrad = `evo_det_gold_${uniqueId}`;
  const crystalGrad = `evo_det_crystal_${uniqueId}`;
  const armorGrad = `evo_det_armor_${uniqueId}`;

  return (
    <g className="monster-evolution-body-details select-none pointer-events-none">
      <defs>
        <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <linearGradient id={armorGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="45%" stopColor={palette.light} />
          <stop offset="100%" stopColor={palette.shadow} />
        </linearGradient>
        <linearGradient id={crystalGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a5f3fc" />
          <stop offset="50%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#7c3aed" />
        </linearGradient>
      </defs>

      {/* Glossy Top Forehead Evolution Sheen (Tier 2+) */}
      <path
        d={`M ${bodyShape === 'sprout' ? 84 : 74} ${a.browY + 6} Q 100 ${a.browY} ${bodyShape === 'sprout' ? 116 : 126} ${a.browY + 6}`}
        stroke="#ffffff"
        strokeWidth={tier >= 4 ? 4 : 3}
        strokeLinecap="round"
        fill="none"
        opacity={tier >= 3 ? 0.55 : 0.42}
      />

      {/* TIER 2: ADVENTURER — Energetic Flank Markings & Hip Speed Chevrons */}
      {tier === 2 && (
        <g>
          {/* Left Flank Energy Mark */}
          <path
            d={`M ${100 - a.hipOffsetX + 4} ${a.hipY - 10} L ${100 - a.hipOffsetX + 14} ${a.hipY - 3} L ${100 - a.hipOffsetX + 6} ${a.hipY + 5}`}
            stroke="#fde047"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Right Flank Energy Mark */}
          <path
            d={`M ${100 + a.hipOffsetX - 4} ${a.hipY - 10} L ${100 + a.hipOffsetX - 14} ${a.hipY - 3} L ${100 + a.hipOffsetX - 6} ${a.hipY + 5}`}
            stroke="#fde047"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {/* Adventurer Starter Collar Pin (only when no clothing covers chest) */}
          {!hasClothing && (
            <polygon
              points={`100,${a.chestY - 7} 107,${a.chestY} 100,${a.chestY + 7} 93,${a.chestY}`}
              fill="#fde047"
              stroke="#ca8a04"
              strokeWidth="1.8"
            />
          )}
        </g>
      )}

      {/* TIER 3: CHAMPION TITAN — Sculpted Armored Shoulder Pauldrons & Champion Crest */}
      {tier === 3 && (
        <g>
          {/* Left Shoulder Pauldron */}
          <g transform={`translate(${100 - a.shoulderOffsetX}, ${a.shoulderY}) rotate(${a.shoulderAngle}) scale(${a.shoulderScale})`}>
            <path
              d="M -14 4 C -14 -8 4 -12 16 -2 C 12 6 0 10 -14 4 Z"
              fill={`url(#${armorGrad})`}
              stroke="#0f172a"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M -10 1 C -6 -5 5 -6 12 -1"
              stroke={`url(#${goldGrad})`}
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="-4" cy="1" r="2" fill="#fef08a" />
          </g>

          {/* Right Shoulder Pauldron */}
          <g transform={`translate(${100 + a.shoulderOffsetX}, ${a.shoulderY}) rotate(${-a.shoulderAngle}) scale(${-a.shoulderScale}, ${a.shoulderScale})`}>
            <path
              d="M -14 4 C -14 -8 4 -12 16 -2 C 12 6 0 10 -14 4 Z"
              fill={`url(#${armorGrad})`}
              stroke="#0f172a"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path
              d="M -10 1 C -6 -5 5 -6 12 -1"
              stroke={`url(#${goldGrad})`}
              strokeWidth="2.4"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="-4" cy="1" r="2" fill="#fef08a" />
          </g>

          {/* Lower Hip Armor Trim */}
          <path
            d={`M ${100 - a.hipOffsetX + 4} ${a.hipY} Q ${100 - a.hipOffsetX + 12} ${a.hipY + 8} ${100 - a.hipOffsetX + 18} ${a.hipY + 6}`}
            stroke={`url(#${goldGrad})`}
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d={`M ${100 + a.hipOffsetX - 4} ${a.hipY} Q ${100 + a.hipOffsetX - 12} ${a.hipY + 8} ${100 + a.hipOffsetX - 18} ${a.hipY + 6}`}
            stroke={`url(#${goldGrad})`}
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />

          {/* Champion Armored Crest Emblem (below mouth line, yielded gracefully if clothing equipped) */}
          {!hasClothing && (
            <g transform={`translate(100, ${a.chestY}) scale(${a.chestScale})`}>
              <polygon
                points="0,-13 13,-2 8,12 -8,12 -13,-2"
                fill={`url(#${goldGrad})`}
                stroke="#78350f"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <polygon points="0,-7 6,-1 0,6 -6,-1" fill="#38bdf8" stroke="#ffffff" strokeWidth="1.2" />
            </g>
          )}
        </g>
      )}

      {/* TIER 4: COSMIC APEX — Crystalline Shoulder Shards, Temple Sparkles & Star Core */}
      {tier >= 4 && (
        <g>
          {/* Left Prismatic Shoulder Crystals */}
          <g transform={`translate(${100 - a.shoulderOffsetX}, ${a.shoulderY}) rotate(${a.shoulderAngle}) scale(${a.shoulderScale})`}>
            <polygon
              points="-14,6 -8,-12 2,-2 14,-6 6,8 -6,10"
              fill={`url(#${crystalGrad})`}
              stroke="#1e1b4b"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon points="-8,-9 -2,-2 -7,4" fill="#e0f2fe" opacity="0.75" />
            <path d="M -8 5 L 10 3" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* Right Prismatic Shoulder Crystals */}
          <g transform={`translate(${100 + a.shoulderOffsetX}, ${a.shoulderY}) rotate(${-a.shoulderAngle}) scale(${-a.shoulderScale}, ${a.shoulderScale})`}>
            <polygon
              points="-14,6 -8,-12 2,-2 14,-6 6,8 -6,10"
              fill={`url(#${crystalGrad})`}
              stroke="#1e1b4b"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polygon points="-8,-9 -2,-2 -7,4" fill="#e0f2fe" opacity="0.75" />
            <path d="M -8 5 L 10 3" stroke="#fde047" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* Celestial Temple Sparkle Marks (safely above eye/glasses band) */}
          <g fill="#fde047" stroke="#ffffff" strokeWidth="0.6" opacity="0.95">
            <polygon points={`${100 - (bodyShape === 'sprout' ? 22 : 30)},${a.browY + 14} ${102 - (bodyShape === 'sprout' ? 22 : 30)},${a.browY + 18} ${106 - (bodyShape === 'sprout' ? 22 : 30)},${a.browY + 19} ${102 - (bodyShape === 'sprout' ? 22 : 30)},${a.browY + 21} ${100 - (bodyShape === 'sprout' ? 22 : 30)},${a.browY + 25} ${98 - (bodyShape === 'sprout' ? 22 : 30)},${a.browY + 21} ${94 - (bodyShape === 'sprout' ? 22 : 30)},${a.browY + 19} ${98 - (bodyShape === 'sprout' ? 22 : 30)},${a.browY + 18}`} />
            <polygon points={`${100 + (bodyShape === 'sprout' ? 22 : 30)},${a.browY + 14} ${102 + (bodyShape === 'sprout' ? 22 : 30)},${a.browY + 18} ${106 + (bodyShape === 'sprout' ? 22 : 30)},${a.browY + 19} ${102 + (bodyShape === 'sprout' ? 22 : 30)},${a.browY + 21} ${100 + (bodyShape === 'sprout' ? 22 : 30)},${a.browY + 25} ${98 + (bodyShape === 'sprout' ? 22 : 30)},${a.browY + 21} ${94 + (bodyShape === 'sprout' ? 22 : 30)},${a.browY + 19} ${98 + (bodyShape === 'sprout' ? 22 : 30)},${a.browY + 18}`} />
          </g>

          {/* Cosmic Apex Star Core Crystal (below mouth line, yielded if wardrobe outfit equipped) */}
          {!hasClothing && (
            <g transform={`translate(100, ${a.chestY}) scale(${a.chestScale})`}>
              <polygon
                points="0,-14 11,-4 11,6 0,14 -11,6 -11,-4"
                fill={`url(#${crystalGrad})`}
                stroke="#ffffff"
                strokeWidth="2"
                strokeLinejoin="round"
              />
              <polygon points="0,-8 6,0 0,8 -6,0" fill="#fde047" />
              <circle cx="0" cy="0" r="2.5" fill="#ffffff" />
            </g>
          )}
        </g>
      )}
    </g>
  );
};
