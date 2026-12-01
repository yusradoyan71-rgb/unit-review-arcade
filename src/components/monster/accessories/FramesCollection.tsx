/**
 * UNIT REVIEW ARCADE — PREMIUM FRAMES COLLECTION
 * 
 * Contains all 9 illustrated avatar border & frame accessories:
 * 1. Silver Star Frame (frame_silver_star) [Flagship / Classroom Reward 25 pts]
 * 2. Imperial Golden Laurel Frame (frame_gold_laurel) [New]
 * 3. Enchanted Bramble Blossom Frame (frame_woodland_vine) [New]
 * 4. Hexagonal Cyberpunk Neon Border (frame_neon_cyber) [New]
 * 5. Clockwork Gearwork Brass Frame (frame_steampunk_brass) [New]
 * 6. Glacial Ice Crystal Border (frame_glacier_frost) [New]
 * 7. Synthwave Retro Sunset Frame (frame_arcade_retro) [New]
 * 8. Event Horizon Cosmic Portal (frame_galaxy_portal) [New]
 * 9. Sovereign Gilded Baroque Frame (frame_royal_baroque) [New]
 */

import React from 'react';

interface FrameProps {
  uniqueId?: string;
}

// ---------------------------------------------------------------------------
// 1. SILVER STAR FRAME (frame_silver_star) — Flagship Classroom Reward Frame
// ---------------------------------------------------------------------------
export const SilverStarFrame: React.FC<FrameProps> = ({ uniqueId = 'silver' }) => {
  const silverGrad = `silver_frame_${uniqueId}`;

  return (
    <g id="accessory-frame-silver-star" className="accessory-layer select-none pointer-events-none">
      <defs>
        <linearGradient id={silverGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="30%" stopColor="#cbd5e1" />
          <stop offset="65%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>

      {/* Main Polished Silver Outer Ring */}
      <circle cx="100" cy="100" r="95" fill="none" stroke={`url(#${silverGrad})`} strokeWidth="4.5" />
      <circle cx="100" cy="100" r="91" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.85" />
      <circle cx="100" cy="100" r="87" fill="none" stroke="#94a3b8" strokeWidth="1.5" strokeDasharray="4 6" opacity="0.75" />

      {/* 4 Cardinal Diamond Star Jewels */}
      {/* Top Star */}
      <polygon points="100,0 103,7 110,10 103,13 100,20 97,13 90,10 97,7" fill="#ffffff" stroke="#94a3b8" strokeWidth="1" />
      <circle cx="100" cy="10" r="2.2" fill="#38bdf8" />
      {/* Bottom Star */}
      <polygon points="100,180 103,187 110,190 103,193 100,200 97,193 90,190 97,187" fill="#ffffff" stroke="#94a3b8" strokeWidth="1" />
      <circle cx="100" cy="190" r="2.2" fill="#38bdf8" />
      {/* Left Star */}
      <polygon points="0,100 7,103 10,110 13,103 20,100 13,97 10,90 7,97" fill="#ffffff" stroke="#94a3b8" strokeWidth="1" />
      <circle cx="10" cy="100" r="2.2" fill="#38bdf8" />
      {/* Right Star */}
      <polygon points="180,100 187,103 190,110 193,103 200,100 193,97 190,90 187,97" fill="#ffffff" stroke="#94a3b8" strokeWidth="1" />
      <circle cx="190" cy="100" r="2.2" fill="#38bdf8" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 2. IMPERIAL GOLDEN LAUREL FRAME (frame_gold_laurel) — [NEW] Laurel Wreath
// ---------------------------------------------------------------------------
export const ImperialGoldenLaurelFrame: React.FC<any> = ({ uniqueId: _uniqueId = 'laurel' }) => {
  return (
    <g id="accessory-frame-gold-laurel" className="accessory-layer select-none pointer-events-none">
      {/* Outer Golden Border */}
      <circle cx="100" cy="100" r="95" fill="none" stroke="#eab308" strokeWidth="3.5" />

      {/* Laurel Leaves Arching Around Left Rim */}
      <g fill="#facc15" stroke="#713f12" strokeWidth="1">
        <path d="M 12,90 Q 6,95 12,100 Q 18,95 12,90 Z" />
        <path d="M 16,70 Q 10,75 16,80 Q 22,75 16,70 Z" />
        <path d="M 28,50 Q 22,55 28,60 Q 34,55 28,50 Z" />
        <path d="M 46,30 Q 40,35 46,40 Q 52,35 46,30 Z" />
        <path d="M 70,16 Q 65,22 70,28 Q 75,22 70,16 Z" />
      </g>

      {/* Laurel Leaves Arching Around Right Rim */}
      <g fill="#facc15" stroke="#713f12" strokeWidth="1">
        <path d="M 188,90 Q 194,95 188,100 Q 182,95 188,90 Z" />
        <path d="M 184,70 Q 190,75 184,80 Q 178,75 184,70 Z" />
        <path d="M 172,50 Q 178,55 172,60 Q 166,55 172,50 Z" />
        <path d="M 154,30 Q 160,35 154,40 Q 148,35 154,30 Z" />
        <path d="M 130,16 Q 135,22 130,28 Q 125,22 130,16 Z" />
      </g>

      {/* Crimson Ribbon Bow Knot at Bottom */}
      <g transform="translate(100, 192)">
        <polygon points="-8,-4 0,0 -8,4" fill="#ef4444" stroke="#991b1b" strokeWidth="1" />
        <polygon points="8,-4 0,0 8,4" fill="#ef4444" stroke="#991b1b" strokeWidth="1" />
        <circle cx="0" cy="0" r="3" fill="#facc15" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. ENCHANTED BRAMBLE BLOSSOM FRAME (frame_woodland_vine) — [NEW] Vine Frame
// ---------------------------------------------------------------------------
export const EnchantedBrambleVineFrame: React.FC<any> = ({ uniqueId: _uniqueId = 'vine' }) => {
  return (
    <g id="accessory-frame-woodland-vine" className="accessory-layer select-none pointer-events-none">
      {/* Living Wood Circular Vine */}
      <circle cx="100" cy="100" r="95" fill="none" stroke="#15803d" strokeWidth="4.5" />
      <circle cx="100" cy="100" r="92" fill="none" stroke="#86efac" strokeWidth="1.5" strokeDasharray="12 6" />

      {/* Wild Pink Roses on Corners */}
      <g transform="translate(30, 30)">
        <circle cx="0" cy="0" r="6" fill="#f43f5e" stroke="#9f1239" strokeWidth="1" />
        <circle cx="0" cy="0" r="2.5" fill="#fef08a" />
      </g>
      <g transform="translate(170, 30)">
        <circle cx="0" cy="0" r="6" fill="#f43f5e" stroke="#9f1239" strokeWidth="1" />
        <circle cx="0" cy="0" r="2.5" fill="#fef08a" />
      </g>
      <g transform="translate(100, 194)">
        <circle cx="0" cy="0" r="6" fill="#ec4899" stroke="#9d174d" strokeWidth="1" />
        <circle cx="0" cy="0" r="2.5" fill="#fef08a" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4. HEXAGONAL CYBERPUNK NEON BORDER (frame_neon_cyber) — [NEW] Cyber Border
// ---------------------------------------------------------------------------
export const HexagonalCyberpunkNeonBorder: React.FC<any> = ({ uniqueId: _uniqueId = 'cyber' }) => {
  return (
    <g id="accessory-frame-neon-cyber" className="accessory-layer select-none pointer-events-none">
      {/* Dual Neon Tube Glow */}
      <circle cx="100" cy="100" r="95" fill="none" stroke="#06b6d4" strokeWidth="3.5" filter="url(#soft-glow)" />
      <circle cx="100" cy="100" r="91" fill="none" stroke="#ec4899" strokeWidth="2.2" />

      {/* Cyber Circuitry Corner Brackets */}
      <g stroke="#ffffff" strokeWidth="2" fill="none">
        <path d="M 20,40 L 10,50 L 10,70" />
        <path d="M 180,40 L 190,50 L 190,70" />
        <path d="M 20,160 L 10,150 L 10,130" />
        <path d="M 180,160 L 190,150 L 190,130" />
      </g>
      <circle cx="10" cy="50" r="2.5" fill="#38bdf8" />
      <circle cx="190" cy="50" r="2.5" fill="#ec4899" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. CLOCKWORK GEARWORK BRASS FRAME (frame_steampunk_brass) — [NEW] Steampunk
// ---------------------------------------------------------------------------
export const ClockworkGearworkBrassFrame: React.FC<any> = ({ uniqueId: _uniqueId = 'gear' }) => {
  return (
    <g id="accessory-frame-steampunk-brass" className="accessory-layer select-none pointer-events-none">
      {/* Heavy Brass Industrial Bezel */}
      <circle cx="100" cy="100" r="95" fill="none" stroke="#ca8a04" strokeWidth="5.5" />
      <circle cx="100" cy="100" r="90" fill="none" stroke="#713f12" strokeWidth="2" strokeDasharray="4 4" />

      {/* Corner Interlocking Gears */}
      {/* Top Left Cog */}
      <g transform="translate(25, 25)">
        <circle cx="0" cy="0" r="8" fill="#eab308" stroke="#713f12" strokeWidth="1.5" />
        <circle cx="0" cy="0" r="3" fill="#713f12" />
      </g>
      {/* Top Right Cog */}
      <g transform="translate(175, 25)">
        <circle cx="0" cy="0" r="8" fill="#eab308" stroke="#713f12" strokeWidth="1.5" />
        <circle cx="0" cy="0" r="3" fill="#713f12" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 6. GLACIAL ICE CRYSTAL BORDER (frame_glacier_frost) — [NEW] Ice Frame
// ---------------------------------------------------------------------------
export const GlacialIceCrystalBorder: React.FC<any> = ({ uniqueId: _uniqueId = 'frost' }) => {
  return (
    <g id="accessory-frame-glacier-frost" className="accessory-layer select-none pointer-events-none">
      {/* Shimmering Ice Ring */}
      <circle cx="100" cy="100" r="95" fill="none" stroke="#38bdf8" strokeWidth="4" />
      <circle cx="100" cy="100" r="92" fill="none" stroke="#ffffff" strokeWidth="1.5" opacity="0.8" />

      {/* Jagged Ice Crystals on Cardinal Points */}
      <polygon points="100,0 104,10 100,16 96,10" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1" />
      <polygon points="100,200 104,190 100,184 96,190" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1" />
      <polygon points="0,100 10,104 16,100 10,96" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1" />
      <polygon points="200,100 190,104 184,100 190,96" fill="#e0f2fe" stroke="#0284c7" strokeWidth="1" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 7. SYNTHWAVE RETRO SUNSET FRAME (frame_arcade_retro) — [NEW] Synthwave Frame
// ---------------------------------------------------------------------------
export const SynthwaveRetroSunsetFrame: React.FC<any> = ({ uniqueId: _uniqueId = 'retro' }) => {
  return (
    <g id="accessory-frame-arcade-retro" className="accessory-layer select-none pointer-events-none">
      {/* Neon Gradient Outer Rim */}
      <circle cx="100" cy="100" r="95" fill="none" stroke="#f43f5e" strokeWidth="4" filter="url(#soft-glow)" />

      {/* Retro Horizontal Horizon Lines at Bottom */}
      <g stroke="#facc15" strokeWidth="1.5" opacity="0.85">
        <line x1="40" y1="175" x2="160" y2="175" />
        <line x1="50" y1="182" x2="150" y2="182" />
        <line x1="65" y1="188" x2="135" y2="188" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 8. EVENT HORIZON COSMIC PORTAL (frame_galaxy_portal) — [NEW] Galaxy Portal
// ---------------------------------------------------------------------------
export const EventHorizonCosmicPortal: React.FC<any> = ({ uniqueId: _uniqueId = 'portal' }) => {
  return (
    <g id="accessory-frame-galaxy-portal" className="accessory-layer select-none pointer-events-none">
      {/* Swirling Deep Space Vortex Ring */}
      <circle cx="100" cy="100" r="95" fill="none" stroke="#7c3aed" strokeWidth="5.5" />
      <circle cx="100" cy="100" r="91" fill="none" stroke="#c084fc" strokeWidth="2.5" strokeDasharray="18 10" />

      {/* Orbiting Starlight Sparkles */}
      <polygon points="100,3 102,7 106,8 102,9 100,13 98,9 94,8 98,7" fill="#ffffff" />
      <polygon points="192,100 194,104 198,105 194,106 192,110 190,106 186,105 190,104" fill="#ffffff" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 9. SOVEREIGN GILDED BAROQUE FRAME (frame_royal_baroque) — [NEW] Baroque Crest
// ---------------------------------------------------------------------------
export const SovereignGildedBaroqueFrame: React.FC<FrameProps> = ({ uniqueId: _uniqueId = 'baroque' }) => {
  return (
    <g id="accessory-frame-royal-baroque" className="accessory-layer select-none pointer-events-none">
      {/* Heavy Gold Gilded Museum Ring */}
      <circle cx="100" cy="100" r="95" fill="none" stroke="#eab308" strokeWidth="6" />
      <circle cx="100" cy="100" r="90" fill="none" stroke="#ca8a04" strokeWidth="2" strokeDasharray="6 4" />

      {/* Four Baroque Filigree Corner Medallions */}
      <circle cx="28" cy="28" r="6" fill="#facc15" stroke="#713f12" strokeWidth="1.5" />
      <circle cx="172" cy="28" r="6" fill="#facc15" stroke="#713f12" strokeWidth="1.5" />
      <circle cx="28" cy="172" r="6" fill="#facc15" stroke="#713f12" strokeWidth="1.5" />
      <circle cx="172" cy="172" r="6" fill="#facc15" stroke="#713f12" strokeWidth="1.5" />
    </g>
  );
};
