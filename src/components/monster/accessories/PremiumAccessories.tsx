/**
 * UNIT REVIEW ARCADE — PREMIUM ILLUSTRATED ACCESSORIES
 * 
 * High-quality 2D illustrated character cosmetics:
 * 1. Imperial Royal Crown (hat_monster_crown)
 * 2. Cyber Star Shades (glasses_star)
 * 3. Winter Expedition Scarf (cloth_scarf)
 * 4. Ethereal Fairy Wings (wings_magic / wings_fairy)
 * 5. Radiant Solar Flare Aura (aura_legendary)
 * 
 * Each accessory provides:
 * - Full-fidelity in-game SVG elements positioned on the monster's 200x200 canvas
 * - Standalone thumbnail component for clear, beautiful display in wardrobe catalog cards
 */

import React from 'react';

// ============================================================================
// 1. IMPERIAL ROYAL CROWN (hat_monster_crown)
// ============================================================================

export const ImperialRoyalCrown: React.FC<{ uniqueId?: string }> = ({ uniqueId = 'crown' }) => {
  const goldGrad = `crown_gold_grad_${uniqueId}`;
  const goldDarkGrad = `crown_gold_dark_${uniqueId}`;
  const velvetGrad = `crown_velvet_${uniqueId}`;
  const rubyGrad = `crown_ruby_${uniqueId}`;
  const sapphireGrad = `crown_sapphire_${uniqueId}`;
  const pearlGrad = `crown_pearl_${uniqueId}`;

  return (
    <g id="accessory-imperial-royal-crown" className="accessory-layer">
      <defs>
        {/* Rich burnished gold */}
        <linearGradient id={goldGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="25%" stopColor="#facc15" />
          <stop offset="55%" stopColor="#eab308" />
          <stop offset="85%" stopColor="#ca8a04" />
          <stop offset="100%" stopColor="#854d0e" />
        </linearGradient>
        <linearGradient id={goldDarkGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ca8a04" />
          <stop offset="100%" stopColor="#713f12" />
        </linearGradient>

        {/* Royal crimson velvet */}
        <radialGradient id={velvetGrad} cx="50%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="45%" stopColor="#be123c" />
          <stop offset="80%" stopColor="#881337" />
          <stop offset="100%" stopColor="#4c0519" />
        </radialGradient>

        {/* Faceted ruby */}
        <linearGradient id={rubyGrad} x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#fecdd3" />
          <stop offset="30%" stopColor="#f43f5e" />
          <stop offset="70%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#881337" />
        </linearGradient>

        {/* Sapphire cabochon */}
        <radialGradient id={sapphireGrad} cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#93c5fd" />
          <stop offset="40%" stopColor="#3b82f6" />
          <stop offset="75%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#1e3a8a" />
        </radialGradient>

        {/* Luminous Pearl */}
        <radialGradient id={pearlGrad} cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="50%" stopColor="#fef9c3" />
          <stop offset="85%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#ca8a04" />
        </radialGradient>
      </defs>

      {/* Velvet Cushion Dome (Underneath Gold Spires) */}
      <path
        d="M 68 55 C 68 28 132 28 132 55 Z"
        fill={`url(#${velvetGrad})`}
        stroke="#4c0519"
        strokeWidth="1.8"
      />
      {/* Velvet crease folds */}
      <path d="M 85 40 Q 100 48 115 40" stroke="#4c0519" strokeWidth="1.2" fill="none" opacity="0.6" />
      <path d="M 92 34 Q 100 40 108 34" stroke="#4c0519" strokeWidth="1" fill="none" opacity="0.5" />

      {/* Drop shadow underneath gold band */}
      <ellipse cx="100" cy="59" rx="38" ry="8" fill="#0f172a" opacity="0.3" filter="url(#shadow-blur)" />

      {/* Embossed Base Rim */}
      <ellipse cx="100" cy="58" rx="37" ry="8.5" fill={`url(#${goldDarkGrad})`} stroke="#713f12" strokeWidth="2" />
      <ellipse cx="100" cy="56" rx="36" ry="7.5" fill={`url(#${goldGrad})`} stroke="#a16207" strokeWidth="1.5" />

      {/* Rim Gem Beads */}
      <circle cx="75" cy="57" r="2.2" fill={`url(#${rubyGrad})`} stroke="#881337" strokeWidth="0.8" />
      <circle cx="87" cy="59" r="2.2" fill={`url(#${sapphireGrad})`} stroke="#1e3a8a" strokeWidth="0.8" />
      <circle cx="100" cy="60" r="2.5" fill={`url(#${rubyGrad})`} stroke="#881337" strokeWidth="0.8" />
      <circle cx="113" cy="59" r="2.2" fill={`url(#${sapphireGrad})`} stroke="#1e3a8a" strokeWidth="0.8" />
      <circle cx="125" cy="57" r="2.2" fill={`url(#${rubyGrad})`} stroke="#881337" strokeWidth="0.8" />

      {/* Main Imperial Spikes Silhouette */}
      <path
        d="M 64 56 
           L 68 28 Q 74 38 80 42 
           L 86 20 Q 93 34 94 38 
           L 100 12 
           L 106 38 Q 107 34 114 20 
           L 120 42 Q 126 38 132 28 
           L 136 56 Z"
        fill={`url(#${goldGrad})`}
        stroke="#713f12"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Interior Filigree Highlight Ridges */}
      <path d="M 69 32 Q 74 41 78 44" stroke="#fef08a" strokeWidth="1.2" fill="none" />
      <path d="M 87 24 Q 93 36 94 40" stroke="#fef08a" strokeWidth="1.2" fill="none" />
      <path d="M 100 16 L 100 48" stroke="#fef08a" strokeWidth="1.8" fill="none" />
      <path d="M 113 24 Q 107 36 106 40" stroke="#fef08a" strokeWidth="1.2" fill="none" />
      <path d="M 131 32 Q 126 41 122 44" stroke="#fef08a" strokeWidth="1.2" fill="none" />

      {/* Centerpiece Royal Cushion Ruby */}
      <polygon
        points="100,28 107,37 100,47 93,37"
        fill={`url(#${rubyGrad})`}
        stroke="#7f1d1d"
        strokeWidth="1.8"
      />
      {/* Ruby Facet Highlights */}
      <polygon points="100,31 104,37 100,43 96,37" fill="#fda4af" opacity="0.6" />
      <polygon points="100,29 106,37 100,33 94,37" fill="#ffffff" opacity="0.85" />

      {/* Flanking Sapphire Jewels */}
      <ellipse cx="82" cy="40" rx="4" ry="4.8" fill={`url(#${sapphireGrad})`} stroke="#172554" strokeWidth="1.2" />
      <ellipse cx="81" cy="38.5" rx="1.5" ry="2" fill="#ffffff" opacity="0.8" />

      <ellipse cx="118" cy="40" rx="4" ry="4.8" fill={`url(#${sapphireGrad})`} stroke="#172554" strokeWidth="1.2" />
      <ellipse cx="117" cy="38.5" rx="1.5" ry="2" fill="#ffffff" opacity="0.8" />

      {/* Pearl Finials on Spike Tips */}
      <circle cx="68" cy="27" r="4.2" fill={`url(#${pearlGrad})`} stroke="#854d0e" strokeWidth="1.2" />
      <circle cx="67" cy="25.5" r="1.3" fill="#ffffff" />

      <circle cx="86" cy="19" r="4.6" fill={`url(#${pearlGrad})`} stroke="#854d0e" strokeWidth="1.2" />
      <circle cx="85" cy="17.5" r="1.5" fill="#ffffff" />

      {/* Apex Pearl */}
      <circle cx="100" cy="11" r="5.8" fill={`url(#${pearlGrad})`} stroke="#854d0e" strokeWidth="1.5" />
      <circle cx="98.5" cy="9" r="2" fill="#ffffff" />

      <circle cx="114" cy="19" r="4.6" fill={`url(#${pearlGrad})`} stroke="#854d0e" strokeWidth="1.2" />
      <circle cx="113" cy="17.5" r="1.5" fill="#ffffff" />

      <circle cx="132" cy="27" r="4.2" fill={`url(#${pearlGrad})`} stroke="#854d0e" strokeWidth="1.2" />
      <circle cx="131" cy="25.5" r="1.3" fill="#ffffff" />
    </g>
  );
};

// ============================================================================
// 2. CYBER STAR SHADES (glasses_star)
// ============================================================================

export const CyberStarShades: React.FC<{ uniqueId?: string }> = ({ uniqueId = 'shades' }) => {
  const starGradL = `star_lens_l_${uniqueId}`;
  const starGradR = `star_lens_r_${uniqueId}`;
  const frameGrad = `star_frame_${uniqueId}`;

  return (
    <g id="accessory-cyber-star-shades" className="accessory-layer">
      <defs>
        {/* Neon sunset star lens gradient */}
        <linearGradient id={starGradL} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="40%" stopColor="#f97316" />
          <stop offset="80%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>
        <linearGradient id={starGradR} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="40%" stopColor="#f97316" />
          <stop offset="80%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#8b5cf6" />
        </linearGradient>

        {/* Polished cyber gold-titanium frame */}
        <linearGradient id={frameGrad} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#ca8a04" />
          <stop offset="100%" stopColor="#713f12" />
        </linearGradient>
      </defs>

      {/* Frame Temple Arms wrapping around sides */}
      <path d="M 52 94 Q 45 90 38 86" stroke={`url(#${frameGrad})`} strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M 148 94 Q 155 90 162 86" stroke={`url(#${frameGrad})`} strokeWidth="3.5" strokeLinecap="round" fill="none" />

      {/* Central Cyber Bridge */}
      <path
        d="M 91 97 Q 100 93 109 97"
        stroke={`url(#${frameGrad})`}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      {/* Bridge Glowing Energy Core */}
      <circle cx="100" cy="95" r="3.2" fill="#38bdf8" stroke="#0284c7" strokeWidth="1" />
      <circle cx="100" cy="95" r="1.2" fill="#ffffff" />

      {/* LEFT STAR LENS & RIM */}
      <g>
        {/* Frame Outer Rim (for depth) */}
        <polygon
          points="76,81 82,93 95,93 85,101 89,114 76,106 63,114 67,101 57,93 70,93"
          fill="#713f12"
          stroke="#451a03"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Gold Bezel */}
        <polygon
          points="76,82 81.5,93 94,93 84.5,101 88,113 76,105.5 64,113 67.5,101 58,93 70.5,93"
          fill={`url(#${frameGrad})`}
          stroke="#a16207"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Neon Gradient Star Glass */}
        <polygon
          points="76,84 81,94 92,94 83,101 86.5,111 76,104.5 65.5,111 69,101 60,94 71,94"
          fill={`url(#${starGradL})`}
          opacity="0.88"
        />
        {/* Diagonal High-Gloss Specular Shine Streaks */}
        <path d="M 68 88 L 78 108" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.75" />
        <path d="M 74 86 L 82 102" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
      </g>

      {/* RIGHT STAR LENS & RIM */}
      <g>
        {/* Frame Outer Rim (for depth) */}
        <polygon
          points="124,81 130,93 143,93 133,101 137,114 124,106 111,114 115,101 105,93 118,93"
          fill="#713f12"
          stroke="#451a03"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        {/* Gold Bezel */}
        <polygon
          points="124,82 129.5,93 142,93 132.5,101 136,113 124,105.5 112,113 115.5,101 106,93 118.5,93"
          fill={`url(#${frameGrad})`}
          stroke="#a16207"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Neon Gradient Star Glass */}
        <polygon
          points="124,84 129,94 140,94 131,101 134.5,111 124,104.5 113.5,111 117,101 108,94 119,94"
          fill={`url(#${starGradR})`}
          opacity="0.88"
        />
        {/* Diagonal High-Gloss Specular Shine Streaks */}
        <path d="M 116 88 L 126 108" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.75" />
        <path d="M 122 86 L 130 102" stroke="#ffffff" strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
      </g>
    </g>
  );
};

// ============================================================================
// 3. WINTER EXPEDITION SCARF (cloth_scarf)
// ============================================================================

export const WinterExpeditionScarf: React.FC<{ uniqueId?: string }> = ({ uniqueId = 'scarf' }) => {
  const knitGrad = `scarf_knit_${uniqueId}`;
  const foldGrad = `scarf_fold_${uniqueId}`;
  const goldPinGrad = `scarf_gold_pin_${uniqueId}`;

  return (
    <g id="accessory-winter-expedition-scarf" className="accessory-layer">
      <defs>
        {/* Cozy cable-knit cyan-to-azure gradient */}
        <linearGradient id={knitGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#bae6fd" />
          <stop offset="35%" stopColor="#38bdf8" />
          <stop offset="75%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>

        {/* Deep fabric shadow for folds */}
        <linearGradient id={foldGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#075985" />
        </linearGradient>

        {/* Golden brooch pin */}
        <linearGradient id={goldPinGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#a16207" />
        </linearGradient>
      </defs>

      {/* Ambient shadow beneath the scarf wrap on monster chest */}
      <path
        d="M 64 128 Q 100 144 136 128 Q 140 144 130 152 Q 100 162 68 152 Z"
        fill="#0f172a"
        opacity="0.25"
        filter="url(#shadow-blur)"
      />

      {/* Main Neck Wrap (Back Layer) */}
      <path
        d="M 66 124 
           C 66 124 90 134 100 134 
           C 110 134 134 124 134 124 
           C 137 136 132 147 125 151 
           C 100 158 75 151 75 151 
           C 68 147 63 136 66 124 Z"
        fill={`url(#${knitGrad})`}
        stroke="#075985"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Cable-knit ribbed stitch texture on the neck collar */}
      <path d="M 78 128 Q 80 142 82 148" stroke="#bae6fd" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.8" />
      <path d="M 90 132 Q 92 146 93 151" stroke="#bae6fd" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.8" />
      <path d="M 100 133 Q 100 147 100 152" stroke="#bae6fd" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.8" />
      <path d="M 110 132 Q 108 146 107 151" stroke="#bae6fd" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.8" />
      <path d="M 122 128 Q 120 142 118 148" stroke="#bae6fd" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.8" />

      {/* Hanging Tail (Draped across left torso) */}
      <path
        d="M 76 138 
           L 73 170 
           Q 84 172 95 170 
           L 96 142 Z"
        fill={`url(#${foldGrad})`}
        stroke="#075985"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Knitted vertical ribs on hanging tail */}
      <path d="M 79 142 L 78 168" stroke="#38bdf8" strokeWidth="1.5" fill="none" opacity="0.85" />
      <path d="M 85 142 L 85 169" stroke="#38bdf8" strokeWidth="1.5" fill="none" opacity="0.85" />
      <path d="M 91 142 L 92 168" stroke="#38bdf8" strokeWidth="1.5" fill="none" opacity="0.85" />

      {/* Bottom Hem & Fringed Tassels */}
      <line x1="72" y1="170" x2="96" y2="170" stroke="#075985" strokeWidth="2.5" />
      <g stroke="#0284c7" strokeWidth="2" strokeLinecap="round">
        <line x1="75" y1="170" x2="74" y2="177" />
        <line x1="79" y1="170" x2="79" y2="178" />
        <line x1="84" y1="170" x2="84" y2="178" />
        <line x1="89" y1="170" x2="89" y2="178" />
        <line x1="93" y1="170" x2="94" y2="177" />
      </g>

      {/* Golden Star Pin Clasp */}
      <g>
        <circle cx="86" cy="140" r="7.5" fill={`url(#${goldPinGrad})`} stroke="#713f12" strokeWidth="1.5" />
        {/* Star relief */}
        <polygon
          points="86,134 87.5,138 92,138 88.5,141 90,145 86,142.5 82,145 83.5,141 80,138 84.5,138"
          fill="#fef08a"
          stroke="#a16207"
          strokeWidth="0.8"
        />
        <circle cx="85" cy="138" r="1.2" fill="#ffffff" />
      </g>
    </g>
  );
};

// ============================================================================
// 4. ETHEREAL FAIRY WINGS (wings_magic / wings_fairy)
// ============================================================================

export const EtherealFairyWings: React.FC<{ uniqueId?: string }> = ({ uniqueId = 'wings' }) => {
  const wingGradL = `fairy_wing_l_${uniqueId}`;
  const wingGradR = `fairy_wing_r_${uniqueId}`;

  return (
    <g id="accessory-ethereal-fairy-wings" className="accessory-layer">
      <defs>
        {/* Iridescent celestial wing gradient */}
        <linearGradient id={wingGradL} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.9" />
          <stop offset="35%" stopColor="#c084fc" stopOpacity="0.85" />
          <stop offset="70%" stopColor="#f472b6" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#fef08a" stopOpacity="0.9" />
        </linearGradient>

        <linearGradient id={wingGradR} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.9" />
          <stop offset="35%" stopColor="#c084fc" stopOpacity="0.85" />
          <stop offset="70%" stopColor="#f472b6" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#fef08a" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* LEFT WING COMPLEX */}
      <g stroke="#6b21a8" strokeWidth="2.2" strokeLinejoin="round">
        {/* Upper Major Wing Membrane */}
        <path
          d="M 50 102 
             C 10 50 -12 25 10 12 
             C 32 -1 52 42 54 96 Z"
          fill={`url(#${wingGradL})`}
        />
        {/* Lower Minor Wing Membrane */}
        <path
          d="M 48 106 
             C 15 112 0 138 18 152 
             C 36 164 52 136 50 115 Z"
          fill={`url(#${wingGradL})`}
        />

        {/* Intricate Golden Filigree Veins */}
        <path d="M 50 96 Q 22 45 14 18" stroke="#ffffff" strokeWidth="1.8" fill="none" opacity="0.9" />
        <path d="M 36 58 Q 18 42 8 36" stroke="#fde047" strokeWidth="1.2" fill="none" opacity="0.8" />
        <path d="M 42 78 Q 28 70 16 68" stroke="#fde047" strokeWidth="1.2" fill="none" opacity="0.8" />
        <path d="M 46 112 Q 22 132 18 144" stroke="#ffffff" strokeWidth="1.5" fill="none" opacity="0.85" />

        {/* Wing Tip Starlight Gems */}
        <circle cx="11" cy="14" r="3.5" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.2" />
        <circle cx="10" cy="13" r="1.2" fill="#ffffff" />
        <circle cx="18" cy="151" r="2.8" fill="#fef08a" stroke="#ca8a04" strokeWidth="1" />
      </g>

      {/* RIGHT WING COMPLEX */}
      <g stroke="#6b21a8" strokeWidth="2.2" strokeLinejoin="round">
        {/* Upper Major Wing Membrane */}
        <path
          d="M 150 102 
             C 190 50 212 25 190 12 
             C 168 -1 148 42 146 96 Z"
          fill={`url(#${wingGradR})`}
        />
        {/* Lower Minor Wing Membrane */}
        <path
          d="M 152 106 
             C 185 112 200 138 182 152 
             C 164 164 148 136 150 115 Z"
          fill={`url(#${wingGradR})`}
        />

        {/* Intricate Golden Filigree Veins */}
        <path d="M 150 96 Q 178 45 186 18" stroke="#ffffff" strokeWidth="1.8" fill="none" opacity="0.9" />
        <path d="M 164 58 Q 182 42 192 36" stroke="#fde047" strokeWidth="1.2" fill="none" opacity="0.8" />
        <path d="M 158 78 Q 172 70 184 68" stroke="#fde047" strokeWidth="1.2" fill="none" opacity="0.8" />
        <path d="M 154 112 Q 178 132 182 144" stroke="#ffffff" strokeWidth="1.5" fill="none" opacity="0.85" />

        {/* Wing Tip Starlight Gems */}
        <circle cx="189" cy="14" r="3.5" fill="#fef08a" stroke="#ca8a04" strokeWidth="1.2" />
        <circle cx="188" cy="13" r="1.2" fill="#ffffff" />
        <circle cx="182" cy="151" r="2.8" fill="#fef08a" stroke="#ca8a04" strokeWidth="1" />
      </g>

      {/* Floating Magic Stardust Particles */}
      <g fill="#ffffff" opacity="0.85">
        <circle cx="6" cy="45" r="2" fill="#fde047" />
        <circle cx="14" cy="70" r="1.8" fill="#38bdf8" />
        <circle cx="194" cy="45" r="2" fill="#fde047" />
        <circle cx="186" cy="70" r="1.8" fill="#38bdf8" />
        <polygon points="12,98 13.5,102 18,103.5 13.5,105 12,109 10.5,105 6,103.5 10.5,102" fill="#fef08a" />
        <polygon points="188,98 189.5,102 194,103.5 189.5,105 188,109 186.5,105 182,103.5 186.5,102" fill="#fef08a" />
      </g>
    </g>
  );
};

// ============================================================================
// 5. RADIANT SOLAR FLARE AURA (aura_legendary)
// ============================================================================

export const RadiantSolarFlare: React.FC<{ uniqueId?: string }> = ({ uniqueId = 'aura' }) => {
  const outerAuraGrad = `solar_outer_${uniqueId}`;
  const coreAuraGrad = `solar_core_${uniqueId}`;

  return (
    <g id="accessory-radiant-solar-flare" className="accessory-layer pointer-events-none select-none">
      <defs>
        {/* Soft radial golden outer corona */}
        <radialGradient id={outerAuraGrad} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="35%" stopColor="#fde047" stopOpacity="0.75" />
          <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.45" />
          <stop offset="90%" stopColor="#d97706" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#b45309" stopOpacity="0" />
        </radialGradient>

        <radialGradient id={coreAuraGrad} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#fef08a" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Outer Shimmering Halo */}
      <ellipse cx="100" cy="115" rx="88" ry="78" fill={`url(#${outerAuraGrad})`} filter="url(#shadow-blur)" />

      {/* Secondary Warm Golden Pulse */}
      <ellipse cx="100" cy="115" rx="74" ry="66" fill={`url(#${coreAuraGrad})`} />

      {/* Sacred Geometry Energy Rings */}
      <ellipse
        cx="100"
        cy="115"
        rx="82"
        ry="72"
        stroke="#fde047"
        strokeWidth="2"
        strokeDasharray="6 8"
        fill="none"
        opacity="0.85"
      />
      <ellipse
        cx="100"
        cy="115"
        rx="68"
        ry="60"
        stroke="#fef08a"
        strokeWidth="1.5"
        strokeDasharray="3 5"
        fill="none"
        opacity="0.9"
      />

      {/* 8 Radiating Solar Flare Crests */}
      <g stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" opacity="0.8">
        <line x1="100" y1="32" x2="100" y2="20" stroke="#fde047" strokeWidth="3" />
        <line x1="100" y1="198" x2="100" y2="208" stroke="#fde047" strokeWidth="2.5" />
        <line x1="15" y1="115" x2="5" y2="115" stroke="#fde047" strokeWidth="2.5" />
        <line x1="185" y1="115" x2="195" y2="115" stroke="#fde047" strokeWidth="2.5" />
        <line x1="38" y1="52" x2="30" y2="44" />
        <line x1="162" y1="52" x2="170" y2="44" />
        <line x1="38" y1="178" x2="30" y2="186" />
        <line x1="162" y1="178" x2="170" y2="186" />
      </g>

      {/* 4-Point Diamond Sparkle Stars */}
      <g fill="#ffffff">
        {/* Top North Star */}
        <polygon points="100,12 103,22 113,25 103,28 100,38 97,28 87,25 97,22" />
        <circle cx="100" cy="25" r="2.5" fill="#fde047" />

        {/* Left West Star */}
        <polygon points="20,78 23,85 30,87.5 23,90 20,97 17,90 10,87.5 17,85" />
        <circle cx="20" cy="87.5" r="2" fill="#fde047" />

        {/* Right East Star */}
        <polygon points="180,78 183,85 190,87.5 183,90 180,97 177,90 170,87.5 177,85" />
        <circle cx="180" cy="87.5" r="2" fill="#fde047" />

        {/* Lower Energy Motes */}
        <circle cx="34" cy="154" r="3.5" fill="#fef08a" />
        <circle cx="166" cy="154" r="3.5" fill="#fef08a" />
        <circle cx="52" cy="42" r="2.5" fill="#ffffff" />
        <circle cx="148" cy="42" r="2.5" fill="#ffffff" />
      </g>
    </g>
  );
};
