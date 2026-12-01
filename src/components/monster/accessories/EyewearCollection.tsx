/**
 * UNIT REVIEW ARCADE — PREMIUM EYEWEAR COLLECTION
 * 
 * Contains all 10 illustrated eyewear accessories:
 * 1. Cyber Star Shades (glasses_star) [Flagship]
 * 2. Study Spectacles (glasses_round) [Upgraded]
 * 3. Retro Heart Shades (glasses_heart) [New]
 * 4. Classic Nerd Frames (glasses_nerd_tape) [New]
 * 5. 8-Bit Boss Pixel Shades (glasses_pixel_deal_with_it) [New]
 * 6. Maverick Gold Aviators (glasses_aviator) [New]
 * 7. Aristocrat Golden Monocle (glasses_monocle_fancy) [New]
 * 8. Brass Clockwork Goggles (glasses_steampunk_goggles) [New]
 * 9. Holo-Grid VR Cyber Visor (glasses_vr_visor) [New]
 * 10. Aqua Explorer Snorkel Mask (glasses_snorkel_mask) [New]
 */

import React from 'react';
import { CyberStarShades } from './PremiumAccessories';

export { CyberStarShades };

interface EyewearProps {
  uniqueId?: string;
}

// ---------------------------------------------------------------------------
// 2. STUDY SPECTACLES (glasses_round) — Upgraded Vintage Scholar Glasses
// ---------------------------------------------------------------------------
export const StudySpectacles: React.FC<EyewearProps> = ({ uniqueId = 'round' }) => {
  const goldWire = `round_wire_${uniqueId}`;
  const glassReflect = `round_glass_${uniqueId}`;

  return (
    <g id="accessory-glasses-round" className="accessory-layer">
      <defs>
        <linearGradient id={goldWire} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#a16207" />
        </linearGradient>
        <linearGradient id={glassReflect} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.75" />
          <stop offset="40%" stopColor="#e0f2fe" stopOpacity="0.4" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.15" />
        </linearGradient>
      </defs>

      {/* Left Outer Rim Shadow */}
      <circle cx="76" cy="100" r="18" fill="#713f12" stroke="#451a03" strokeWidth="2.5" />
      {/* Left Gold Wire Rim */}
      <circle cx="76" cy="100" r="17" fill={`url(#${glassReflect})`} stroke={`url(#${goldWire})`} strokeWidth="2.2" />
      {/* Left Specular Glare Arc */}
      <path d="M 66,92 A 13,13 0 0,1 86,92" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.85" />

      {/* Arched Nose Bridge Wire */}
      <path d="M 93,98 Q 100,93 107,98" stroke={`url(#${goldWire})`} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M 94,99 Q 100,94 106,99" stroke="#713f12" strokeWidth="1.2" fill="none" />

      {/* Right Outer Rim Shadow */}
      <circle cx="124" cy="100" r="18" fill="#713f12" stroke="#451a03" strokeWidth="2.5" />
      {/* Right Gold Wire Rim */}
      <circle cx="124" cy="100" r="17" fill={`url(#${glassReflect})`} stroke={`url(#${goldWire})`} strokeWidth="2.2" />
      {/* Right Specular Glare Arc */}
      <path d="M 114,92 A 13,13 0 0,1 134,92" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.85" />

      {/* Temple Hinges */}
      <line x1="59" y1="98" x2="48" y2="94" stroke={`url(#${goldWire})`} strokeWidth="2.5" strokeLinecap="round" />
      <line x1="141" y1="98" x2="152" y2="94" stroke={`url(#${goldWire})`} strokeWidth="2.5" strokeLinecap="round" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. RETRO HEART SHADES (glasses_heart) — [NEW] Gradient Heart Sunglasses
// ---------------------------------------------------------------------------
export const RetroHeartShades: React.FC<EyewearProps> = ({ uniqueId = 'heart' }) => {
  const heartLens = `heart_lens_${uniqueId}`;

  return (
    <g id="accessory-glasses-heart" className="accessory-layer">
      <defs>
        <linearGradient id={heartLens} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fda4af" />
          <stop offset="40%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#be123c" />
        </linearGradient>
      </defs>

      {/* LEFT HEART */}
      <g>
        <path
          d="M 76,88 C 76,82 66,78 60,86 C 54,94 62,106 76,116 C 90,106 98,94 92,86 C 86,78 76,82 76,88 Z"
          fill="#881337"
          stroke="#4c0519"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M 76,89 C 76,84 68,80 62,87 C 56,94 64,104 76,114 C 88,104 96,94 90,87 C 84,80 76,84 76,89 Z"
          fill={`url(#${heartLens})`}
          stroke="#fda4af"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Gloss Streak */}
        <path d="M 64,88 Q 62,94 66,102" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.8" />
      </g>

      {/* Red Center Bridge */}
      <path d="M 88,96 Q 100,92 112,96" stroke="#be123c" strokeWidth="4" strokeLinecap="round" fill="none" />

      {/* RIGHT HEART */}
      <g>
        <path
          d="M 124,88 C 124,82 114,78 108,86 C 102,94 110,106 124,116 C 138,106 146,94 140,86 C 134,78 124,82 124,88 Z"
          fill="#881337"
          stroke="#4c0519"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <path
          d="M 124,89 C 124,84 116,80 110,87 C 104,94 112,104 124,114 C 136,104 144,94 138,87 C 132,80 124,84 124,89 Z"
          fill={`url(#${heartLens})`}
          stroke="#fda4af"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        {/* Gloss Streak */}
        <path d="M 112,88 Q 110,94 114,102" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.8" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4. CLASSIC NERD FRAMES (glasses_nerd_tape) — [NEW] Chunky Taped Horn-Rims
// ---------------------------------------------------------------------------
export const ClassicNerdFrames: React.FC<any> = ({ uniqueId: _uniqueId = 'nerd' }) => {
  return (
    <g id="accessory-glasses-nerd-tape" className="accessory-layer">
      {/* Left Frame Rim */}
      <rect x="56" y="86" width="36" height="26" rx="6" fill="#0f172a" stroke="#020617" strokeWidth="2.5" />
      <rect x="61" y="90" width="26" height="18" rx="3" fill="#e0f2fe" opacity="0.75" />
      <line x1="64" y1="92" x2="72" y2="104" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />

      {/* Right Frame Rim */}
      <rect x="108" y="86" width="36" height="26" rx="6" fill="#0f172a" stroke="#020617" strokeWidth="2.5" />
      <rect x="113" y="90" width="26" height="18" rx="3" fill="#e0f2fe" opacity="0.75" />
      <line x1="116" y1="92" x2="124" y2="104" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />

      {/* Bridge connecting them */}
      <line x1="92" y1="96" x2="108" y2="96" stroke="#0f172a" strokeWidth="5" />

      {/* Iconic White Duct Tape Wrap on Bridge */}
      <rect x="94" y="91" width="12" height="12" rx="1.5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.2" />
      <line x1="94" y1="95" x2="106" y2="95" stroke="#cbd5e1" strokeWidth="1" />
      <line x1="94" y1="99" x2="106" y2="99" stroke="#cbd5e1" strokeWidth="1" />

      {/* Left & Right Wing Studs */}
      <circle cx="59" cy="90" r="1.5" fill="#facc15" />
      <circle cx="141" cy="90" r="1.5" fill="#facc15" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. 8-BIT BOSS PIXEL SHADES (glasses_pixel_deal_with_it) — [NEW] Pixel Sunglasses
// ---------------------------------------------------------------------------
export const PixelBossShades: React.FC<any> = ({ uniqueId: _uniqueId = 'pixel' }) => {
  return (
    <g id="accessory-glasses-pixel-deal-with-it" className="accessory-layer">
      {/* 8-bit Stepped Pixel Silhouette */}
      <path
        d="M 52,90 
           H 148 
           V 97 
           H 142 V 104 
           H 112 V 97 
           H 88 V 104 
           H 58 V 97 
           H 52 Z"
        fill="#000000"
        stroke="#1e293b"
        strokeWidth="1.5"
      />

      {/* Left White Staircase Pixel Glint */}
      <g fill="#ffffff">
        <rect x="62" y="92" width="4" height="4" />
        <rect x="66" y="96" width="4" height="4" />
      </g>

      {/* Right White Staircase Pixel Glint */}
      <g fill="#ffffff">
        <rect x="116" y="92" width="4" height="4" />
        <rect x="120" y="96" width="4" height="4" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 6. MAVERICK GOLD AVIATORS (glasses_aviator) — [NEW] Teardrop Sunglasses
// ---------------------------------------------------------------------------
export const MaverickGoldAviators: React.FC<EyewearProps> = ({ uniqueId = 'aviator' }) => {
  const aviatorGrad = `aviator_tint_${uniqueId}`;

  return (
    <g id="accessory-glasses-aviator" className="accessory-layer">
      <defs>
        <linearGradient id={aviatorGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#1e293b" />
          <stop offset="60%" stopColor="#475569" />
          <stop offset="100%" stopColor="#f59e0b" />
        </linearGradient>
      </defs>

      {/* Double Top Brow Bar */}
      <line x1="60" y1="88" x2="140" y2="88" stroke="#ca8a04" strokeWidth="2.5" strokeLinecap="round" />
      <line x1="68" y1="92" x2="132" y2="92" stroke="#facc15" strokeWidth="1.8" />

      {/* Left Teardrop Rim */}
      <path
        d="M 62,91 
           H 92 
           C 96,102 90,116 77,116 
           C 64,116 58,102 62,91 Z"
        fill={`url(#${aviatorGrad})`}
        stroke="#ca8a04"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Specular Diagonal Reflection */}
      <path d="M 68,96 L 76,112" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.65" />

      {/* Right Teardrop Rim */}
      <path
        d="M 108,91 
           H 138 
           C 142,102 136,116 123,116 
           C 110,116 104,102 108,91 Z"
        fill={`url(#${aviatorGrad})`}
        stroke="#ca8a04"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Specular Diagonal Reflection */}
      <path d="M 114,96 L 122,112" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 7. ARISTOCRAT GOLDEN MONOCLE (glasses_monocle_fancy) — [NEW] Victorian Monocle
// ---------------------------------------------------------------------------
export const AristocratGoldenMonocle: React.FC<any> = ({ uniqueId: _uniqueId = 'monocle' }) => {
  return (
    <g id="accessory-glasses-monocle-fancy" className="accessory-layer">
      {/* Right Eye Polished Brass Monocle Ring */}
      <circle cx="124" cy="100" r="18" fill="rgba(224, 242, 254, 0.4)" stroke="#eab308" strokeWidth="3" />
      <circle cx="124" cy="100" r="16.5" fill="none" stroke="#fef08a" strokeWidth="1" />
      {/* Glare streak */}
      <path d="M 114,93 A 12,12 0 0,1 132,93" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.8" />

      {/* Gallery Top/Bottom Clamps */}
      <rect x="122" y="80" width="4" height="3" fill="#ca8a04" />
      <rect x="122" y="117" width="4" height="3" fill="#ca8a04" />

      {/* Dangling Golden Chain */}
      <path
        d="M 140,106 
           Q 146,128 138,148 
           Q 134,162 138,172"
        fill="none"
        stroke="#facc15"
        strokeWidth="1.8"
        strokeDasharray="3 2"
        strokeLinecap="round"
      />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 8. BRASS CLOCKWORK GOGGLES (glasses_steampunk_goggles) — [NEW] Steampunk Goggles
// ---------------------------------------------------------------------------
export const SteampunkClockworkGoggles: React.FC<EyewearProps> = ({ uniqueId = 'steampunk' }) => {
  const amberLens = `steam_amber_${uniqueId}`;

  return (
    <g id="accessory-glasses-steampunk-goggles" className="accessory-layer">
      <defs>
        <radialGradient id={amberLens} cx="40%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="45%" stopColor="#f59e0b" />
          <stop offset="90%" stopColor="#b45309" />
          <stop offset="100%" stopColor="#78350f" />
        </radialGradient>
      </defs>

      {/* Brown Leather Strap behind eyes */}
      <path d="M 45,98 H 155" stroke="#78350f" strokeWidth="8" strokeLinecap="round" />

      {/* Left Heavy Brass Cog Bezel */}
      <g>
        <circle cx="76" cy="100" r="19" fill="#713f12" stroke="#451a03" strokeWidth="2.5" />
        <circle cx="76" cy="100" r="16.5" fill={`url(#${amberLens})`} stroke="#ca8a04" strokeWidth="2.8" />
        {/* Brass Gear Rivets */}
        <circle cx="63" cy="100" r="1.5" fill="#fde047" />
        <circle cx="89" cy="100" r="1.5" fill="#fde047" />
        <circle cx="76" cy="87" r="1.5" fill="#fde047" />
        <circle cx="76" cy="113" r="1.5" fill="#fde047" />
        <circle cx="73" cy="96" r="3.5" fill="#ffffff" opacity="0.6" />
      </g>

      {/* Center Brass Piston Bridge */}
      <rect x="93" y="96" width="14" height="6" rx="2" fill="#d97706" stroke="#78350f" strokeWidth="1.5" />
      <circle cx="100" cy="99" r="2" fill="#fde047" />

      {/* Right Heavy Brass Cog Bezel */}
      <g>
        <circle cx="124" cy="100" r="19" fill="#713f12" stroke="#451a03" strokeWidth="2.5" />
        <circle cx="124" cy="100" r="16.5" fill={`url(#${amberLens})`} stroke="#ca8a04" strokeWidth="2.8" />
        {/* Brass Gear Rivets */}
        <circle cx="111" cy="100" r="1.5" fill="#fde047" />
        <circle cx="137" cy="100" r="1.5" fill="#fde047" />
        <circle cx="124" cy="87" r="1.5" fill="#fde047" />
        <circle cx="124" cy="113" r="1.5" fill="#fde047" />
        <circle cx="121" cy="96" r="3.5" fill="#ffffff" opacity="0.6" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 9. HOLO-GRID VR CYBER VISOR (glasses_vr_visor) — [NEW] Futuristic Cyber Visor
// ---------------------------------------------------------------------------
export const HoloGridCyberVisor: React.FC<EyewearProps> = ({ uniqueId = 'vr' }) => {
  const visorGlow = `vr_glow_${uniqueId}`;

  return (
    <g id="accessory-glasses-vr-visor" className="accessory-layer">
      <defs>
        <linearGradient id={visorGlow} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="50%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>

      {/* Curved Black Frame Base */}
      <path
        d="M 52,90 Q 100,82 148,90 L 145,108 Q 100,102 55,108 Z"
        fill="#0f172a"
        stroke="#0284c7"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Neon Cyan Glass Face */}
      <path
        d="M 54,92 Q 100,85 146,92 L 143,106 Q 100,100 57,106 Z"
        fill={`url(#${visorGlow})`}
        opacity="0.88"
      />

      {/* Digital HUD Grid Scanning Lines */}
      <path d="M 60,98 H 140" stroke="#ffffff" strokeWidth="1.2" strokeDasharray="6 4" opacity="0.85" />
      <polygon points="68,95 72,95 70,98" fill="#ffffff" />
      <polygon points="128,95 132,95 130,98" fill="#ffffff" />
      <rect x="96" y="95" width="8" height="6" fill="#ffffff" opacity="0.75" />

      {/* Outer Specular Flare */}
      <path d="M 62,94 Q 85,90 105,94" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.9" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 10. AQUA EXPLORER SNORKEL MASK (glasses_snorkel_mask) — [NEW] Scuba Mask
// ---------------------------------------------------------------------------
export const AquaExplorerSnorkelMask: React.FC<any> = ({ uniqueId: _uniqueId = 'snorkel' }) => {
  return (
    <g id="accessory-glasses-snorkel-mask" className="accessory-layer">
      {/* Silicone Head Strap */}
      <path d="M 52,98 Q 100,92 148,98" stroke="#0284c7" strokeWidth="6" strokeLinecap="round" fill="none" />

      {/* Large Single Panoramic Dive Window */}
      <path
        d="M 58,86 
           Q 100,80 142,86 
           Q 146,112 136,116 
           Q 100,110 64,116 
           Q 54,112 58,86 Z"
        fill="rgba(56, 189, 248, 0.45)"
        stroke="#0369a1"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Tempered Glass Reflection */}
      <path d="M 68,90 Q 100,85 132,90" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" fill="none" opacity="0.85" />
      <path d="M 72,94 Q 100,90 128,94" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.6" />

      {/* Yellow Snorkel Breathing Tube on Left */}
      <path
        d="M 54,106 
           Q 46,108 42,90 
           L 42,45 
           Q 42,38 48,38 
           Q 54,38 54,45"
        fill="none"
        stroke="#facc15"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* Snorkel Splash Guard Top (Orange) */}
      <rect x="40" y="36" width="14" height="6" rx="2" fill="#f97316" stroke="#c2410c" strokeWidth="1.2" />
    </g>
  );
};
