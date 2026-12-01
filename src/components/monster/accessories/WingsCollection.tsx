/**
 * UNIT REVIEW ARCADE — PREMIUM WINGS COLLECTION
 * 
 * Contains all 11 illustrated wings accessories:
 * 1. Ethereal Fairy Wings (wings_magic) [Flagship / Classroom Reward 100 pts]
 * 2. Glimmer Wings (wings_fairy) [Upgraded]
 * 3. Cosmic Phoenix Wings (wings_cosmic_phoenix) [Upgraded]
 * 4. Monarch Stained Butterfly Wings (wings_monarch_butterfly) [New]
 * 5. Nocturnal Vampire Bat Wings (wings_bat_vampire) [New]
 * 6. Clockwork Brass Glider Wings (wings_steampunk_glider) [New]
 * 7. Infernal Crimson Drake Wings (wings_dragon_infernal) [New]
 * 8. Seraphim Golden Angel Wings (wings_angel_holy) [New]
 * 9. Mecha Jet Thruster Wings (wings_cyber_mecha) [New]
 * 10. Glacial Crystal Prism Wings (wings_crystal_prism) [New]
 * 11. Sylvan Forest Sprite Wings (wings_leaf_nature) [New]
 */

import React from 'react';
import { EtherealFairyWings } from './PremiumAccessories';

export { EtherealFairyWings };

interface WingsProps {
  uniqueId?: string;
}

// ---------------------------------------------------------------------------
// 2. GLIMMER WINGS (wings_fairy) — Upgraded Gossamer Dragonfly Wings
// ---------------------------------------------------------------------------
export const GlimmerWings: React.FC<WingsProps> = ({ uniqueId = 'glimmer' }) => {
  const glimmerGrad = `glimmer_wing_${uniqueId}`;

  return (
    <g id="accessory-wings-fairy" className="accessory-layer">
      <defs>
        <linearGradient id={glimmerGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.9" />
          <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#a855f7" stopOpacity="0.9" />
        </linearGradient>
      </defs>

      {/* LEFT WING COMPLEX */}
      <g stroke="#047857" strokeWidth="2" strokeLinejoin="round">
        {/* Upper Major Dragonfly Wing */}
        <path
          d="M 52,106 
             C 12,58 -8,32 6,18 
             C 24,6 48,46 54,100 Z"
          fill={`url(#${glimmerGrad})`}
        />
        {/* Lower Minor Wing */}
        <path
          d="M 50,110 
             C 18,118 6,144 24,154 
             C 42,162 54,136 52,118 Z"
          fill={`url(#${glimmerGrad})`}
        />
        {/* Cellular Veining */}
        <path d="M 50,98 Q 24,52 14,24" stroke="#ffffff" strokeWidth="1.6" fill="none" opacity="0.9" />
        <path d="M 36,64 Q 22,50 12,44" stroke="#fef08a" strokeWidth="1" fill="none" opacity="0.8" />
        <circle cx="10" cy="20" r="3" fill="#67e8f9" stroke="#0e7490" strokeWidth="1" />
      </g>

      {/* RIGHT WING COMPLEX */}
      <g stroke="#047857" strokeWidth="2" strokeLinejoin="round">
        {/* Upper Major Dragonfly Wing */}
        <path
          d="M 148,106 
             C 188,58 208,32 194,18 
             C 176,6 152,46 146,100 Z"
          fill={`url(#${glimmerGrad})`}
        />
        {/* Lower Minor Wing */}
        <path
          d="M 150,110 
             C 182,118 194,144 176,154 
             C 158,162 146,136 148,118 Z"
          fill={`url(#${glimmerGrad})`}
        />
        {/* Cellular Veining */}
        <path d="M 150,98 Q 176,52 186,24" stroke="#ffffff" strokeWidth="1.6" fill="none" opacity="0.9" />
        <path d="M 164,64 Q 178,50 188,44" stroke="#fef08a" strokeWidth="1" fill="none" opacity="0.8" />
        <circle cx="190" cy="20" r="3" fill="#67e8f9" stroke="#0e7490" strokeWidth="1" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. COSMIC PHOENIX WINGS (wings_cosmic_phoenix) — Upgraded Blazing Solar Wings
// ---------------------------------------------------------------------------
export const CosmicPhoenixWings: React.FC<WingsProps> = ({ uniqueId = 'phoenix' }) => {
  const flameGradL = `phoenix_flame_l_${uniqueId}`;
  const flameGradR = `phoenix_flame_r_${uniqueId}`;

  return (
    <g id="accessory-wings-cosmic-phoenix" className="accessory-layer">
      <defs>
        <linearGradient id={flameGradL} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="25%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#f97316" />
          <stop offset="85%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <linearGradient id={flameGradR} x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="25%" stopColor="#fef08a" />
          <stop offset="55%" stopColor="#f97316" />
          <stop offset="85%" stopColor="#dc2626" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
      </defs>

      {/* LEFT SWEEPING PHOENIX WING */}
      <g stroke="#991b1b" strokeWidth="2.2" strokeLinejoin="round">
        {/* Outer Feather Plume 1 */}
        <path
          d="M 50,110 
             C 15,60 -15,35 -5,15 
             C 10,25 22,45 28,62 
             C 32,38 42,24 50,30 
             C 52,50 54,85 54,106 Z"
          fill={`url(#${flameGradL})`}
        />
        {/* Mid Feather Plume 2 */}
        <path
          d="M 48,116 
             C 25,90 2,82 10,65 
             C 20,70 32,84 36,96 Z"
          fill="#facc15"
          stroke="#b45309"
          strokeWidth="1.5"
        />
        {/* Lower Feather Plume 3 */}
        <path
          d="M 46,125 
             C 20,132 8,154 22,165 
             C 36,172 48,145 48,130 Z"
          fill={`url(#${flameGradL})`}
        />
        {/* Rising Solar Embers */}
        <circle cx="8" cy="22" r="2.5" fill="#fde047" stroke="#ca8a04" strokeWidth="0.8" />
        <circle cx="2" cy="45" r="2" fill="#ffffff" />
      </g>

      {/* RIGHT SWEEPING PHOENIX WING */}
      <g stroke="#991b1b" strokeWidth="2.2" strokeLinejoin="round">
        {/* Outer Feather Plume 1 */}
        <path
          d="M 150,110 
             C 185,60 215,35 205,15 
             C 190,25 178,45 172,62 
             C 168,38 158,24 150,30 
             C 148,50 146,85 146,106 Z"
          fill={`url(#${flameGradR})`}
        />
        {/* Mid Feather Plume 2 */}
        <path
          d="M 152,116 
             C 175,90 198,82 190,65 
             C 180,70 168,84 164,96 Z"
          fill="#facc15"
          stroke="#b45309"
          strokeWidth="1.5"
        />
        {/* Lower Feather Plume 3 */}
        <path
          d="M 154,125 
             C 180,132 192,154 178,165 
             C 164,172 152,145 152,130 Z"
          fill={`url(#${flameGradR})`}
        />
        {/* Rising Solar Embers */}
        <circle cx="192" cy="22" r="2.5" fill="#fde047" stroke="#ca8a04" strokeWidth="0.8" />
        <circle cx="198" cy="45" r="2" fill="#ffffff" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4. MONARCH STAINED BUTTERFLY WINGS (wings_monarch_butterfly) — [NEW]
// ---------------------------------------------------------------------------
export const MonarchButterflyWings: React.FC<WingsProps> = ({ uniqueId = 'monarch' }) => {
  const monarchGrad = `monarch_wing_${uniqueId}`;

  return (
    <g id="accessory-wings-monarch-butterfly" className="accessory-layer">
      <defs>
        <linearGradient id={monarchGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="35%" stopColor="#fb923c" />
          <stop offset="80%" stopColor="#ea580c" />
          <stop offset="100%" stopColor="#9a3412" />
        </linearGradient>
      </defs>

      {/* LEFT BUTTERFLY WING */}
      <g stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round">
        {/* Major Upper Wing */}
        <path
          d="M 52,106 
             C 8,50 -10,18 14,8 
             C 38,-2 52,40 54,98 Z"
          fill={`url(#${monarchGrad})`}
        />
        {/* Vein lines & black borders */}
        <path d="M 52,98 Q 28,45 18,16" stroke="#0f172a" strokeWidth="2" fill="none" />
        <path d="M 38,58 Q 22,46 14,40" stroke="#0f172a" strokeWidth="1.5" fill="none" />
        {/* Lower Wing */}
        <path
          d="M 50,110 
             C 16,118 2,142 20,156 
             C 38,166 52,138 52,118 Z"
          fill={`url(#${monarchGrad})`}
        />
        {/* White Border Polka Dots */}
        <circle cx="12" cy="12" r="1.8" fill="#ffffff" stroke="none" />
        <circle cx="6" cy="24" r="1.5" fill="#ffffff" stroke="none" />
        <circle cx="14" cy="150" r="1.5" fill="#ffffff" stroke="none" />
      </g>

      {/* RIGHT BUTTERFLY WING */}
      <g stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round">
        {/* Major Upper Wing */}
        <path
          d="M 148,106 
             C 192,50 210,18 186,8 
             C 162,-2 148,40 146,98 Z"
          fill={`url(#${monarchGrad})`}
        />
        {/* Vein lines & black borders */}
        <path d="M 148,98 Q 172,45 182,16" stroke="#0f172a" strokeWidth="2" fill="none" />
        <path d="M 162,58 Q 178,46 186,40" stroke="#0f172a" strokeWidth="1.5" fill="none" />
        {/* Lower Wing */}
        <path
          d="M 150,110 
             C 184,118 198,142 180,156 
             C 162,166 148,138 148,118 Z"
          fill={`url(#${monarchGrad})`}
        />
        {/* White Border Polka Dots */}
        <circle cx="188" cy="12" r="1.8" fill="#ffffff" stroke="none" />
        <circle cx="194" cy="24" r="1.5" fill="#ffffff" stroke="none" />
        <circle cx="186" cy="150" r="1.5" fill="#ffffff" stroke="none" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. NOCTURNAL VAMPIRE BAT WINGS (wings_bat_vampire) — [NEW] Vampire Bat Wings
// ---------------------------------------------------------------------------
export const VampireBatWings: React.FC<WingsProps> = ({ uniqueId = 'bat' }) => {
  const batGrad = `bat_leather_${uniqueId}`;

  return (
    <g id="accessory-wings-bat-vampire" className="accessory-layer">
      <defs>
        <linearGradient id={batGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#4c1d95" />
          <stop offset="60%" stopColor="#2e1065" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>

      {/* LEFT BAT WING */}
      <g stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round">
        <path
          d="M 52,106 
             L 12,50 
             L 8,56 
             Q 18,74 24,84 
             Q 34,98 38,114 
             Q 48,124 50,132 Z"
          fill={`url(#${batGrad})`}
        />
        {/* Bone Finger Struts */}
        <path d="M 52,106 L 12,50" stroke="#c084fc" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M 44,92 L 8,56" stroke="#c084fc" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="12" cy="50" r="2.5" fill="#f43f5e" />
      </g>

      {/* RIGHT BAT WING */}
      <g stroke="#0f172a" strokeWidth="2.5" strokeLinejoin="round">
        <path
          d="M 148,106 
             L 188,50 
             L 192,56 
             Q 182,74 176,84 
             Q 166,98 162,114 
             Q 152,124 150,132 Z"
          fill={`url(#${batGrad})`}
        />
        {/* Bone Finger Struts */}
        <path d="M 148,106 L 188,50" stroke="#c084fc" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M 156,92 L 192,56" stroke="#c084fc" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="188" cy="50" r="2.5" fill="#f43f5e" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 6. CLOCKWORK BRASS GLIDER WINGS (wings_steampunk_glider) — [NEW] Steampunk
// ---------------------------------------------------------------------------
export const ClockworkGliderWings: React.FC<any> = ({ uniqueId: _uniqueId = 'glider' }) => {
  return (
    <g id="accessory-wings-steampunk-glider" className="accessory-layer">
      {/* LEFT BRASS FRAME & CANVAS */}
      <g stroke="#713f12" strokeWidth="2" strokeLinejoin="round">
        {/* Canvas Glider Membrane */}
        <polygon points="50,105 10,48 4,82 46,128" fill="#fde68a" opacity="0.85" />
        {/* Brass Struts */}
        <line x1="50" y1="105" x2="10" y2="48" stroke="#ca8a04" strokeWidth="3.5" />
        <line x1="38" y1="92" x2="4" y2="82" stroke="#ca8a04" strokeWidth="2.5" />
        {/* Gear Joint */}
        <circle cx="50" cy="105" r="5" fill="#eab308" stroke="#713f12" strokeWidth="1.5" />
        <circle cx="10" cy="48" r="3" fill="#eab308" />
      </g>

      {/* RIGHT BRASS FRAME & CANVAS */}
      <g stroke="#713f12" strokeWidth="2" strokeLinejoin="round">
        {/* Canvas Glider Membrane */}
        <polygon points="150,105 190,48 196,82 154,128" fill="#fde68a" opacity="0.85" />
        {/* Brass Struts */}
        <line x1="150" y1="105" x2="190" y2="48" stroke="#ca8a04" strokeWidth="3.5" />
        <line x1="162" y1="92" x2="196" y2="82" stroke="#ca8a04" strokeWidth="2.5" />
        {/* Gear Joint */}
        <circle cx="150" cy="105" r="5" fill="#eab308" stroke="#713f12" strokeWidth="1.5" />
        <circle cx="190" cy="48" r="3" fill="#eab308" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 7. INFERNAL CRIMSON DRAKE WINGS (wings_dragon_infernal) — [NEW] Dragon Wings
// ---------------------------------------------------------------------------
export const InfernalDrakeWings: React.FC<WingsProps> = ({ uniqueId = 'drake' }) => {
  const lavaGrad = `drake_lava_${uniqueId}`;

  return (
    <g id="accessory-wings-dragon-infernal" className="accessory-layer">
      <defs>
        <linearGradient id={lavaGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#ef4444" />
          <stop offset="50%" stopColor="#b91c1c" />
          <stop offset="100%" stopColor="#450a0a" />
        </linearGradient>
      </defs>

      {/* LEFT DRAKE WING */}
      <g stroke="#450a0a" strokeWidth="2.5" strokeLinejoin="round">
        {/* Wing Spar Bone */}
        <path
          d="M 52,106 
             L 18,36 
             L 26,44 
             Q 12,68 8,86 
             Q 22,104 28,124 
             L 48,130 Z"
          fill={`url(#${lavaGrad})`}
        />
        {/* Obsidian Bone Spine */}
        <path d="M 52,106 L 18,36" stroke="#1c1917" strokeWidth="4" strokeLinecap="round" />
        {/* Claw Thumb Hook */}
        <polygon points="18,36 12,28 22,34" fill="#facc15" stroke="#713f12" strokeWidth="1" />
      </g>

      {/* RIGHT DRAKE WING */}
      <g stroke="#450a0a" strokeWidth="2.5" strokeLinejoin="round">
        {/* Wing Spar Bone */}
        <path
          d="M 148,106 
             L 182,36 
             L 174,44 
             Q 188,68 192,86 
             Q 178,104 172,124 
             L 152,130 Z"
          fill={`url(#${lavaGrad})`}
        />
        {/* Obsidian Bone Spine */}
        <path d="M 148,106 L 182,36" stroke="#1c1917" strokeWidth="4" strokeLinecap="round" />
        {/* Claw Thumb Hook */}
        <polygon points="182,36 188,28 178,34" fill="#facc15" stroke="#713f12" strokeWidth="1" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 8. SERAPHIM GOLDEN ANGEL WINGS (wings_angel_holy) — [NEW] Angel Feather Wings
// ---------------------------------------------------------------------------
export const SeraphimAngelWings: React.FC<WingsProps> = ({ uniqueId = 'angel' }) => {
  const angelGrad = `angel_gold_${uniqueId}`;

  return (
    <g id="accessory-wings-angel-holy" className="accessory-layer">
      <defs>
        <linearGradient id={angelGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="35%" stopColor="#fef08a" />
          <stop offset="80%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#eab308" />
        </linearGradient>
      </defs>

      {/* LEFT ANGEL WING */}
      <g stroke="#ca8a04" strokeWidth="2" strokeLinejoin="round">
        {/* Primary Feathers Tier */}
        <path
          d="M 52,106 
             C 18,60 -6,38 12,14 
             C 28,26 38,48 42,68 
             C 48,92 52,106 52,106 Z"
          fill={`url(#${angelGrad})`}
        />
        {/* Secondary Feathers */}
        <path
          d="M 44,82 C 14,70 4,96 18,124 C 32,138 46,120 46,120 Z"
          fill="#ffffff"
          opacity="0.9"
        />
        {/* Feather Quill Lines */}
        <path d="M 50,102 Q 26,45 14,20" stroke="#ffffff" strokeWidth="1.8" fill="none" opacity="0.95" />
      </g>

      {/* RIGHT ANGEL WING */}
      <g stroke="#ca8a04" strokeWidth="2" strokeLinejoin="round">
        {/* Primary Feathers Tier */}
        <path
          d="M 148,106 
             C 182,60 206,38 188,14 
             C 172,26 162,48 158,68 
             C 152,92 148,106 148,106 Z"
          fill={`url(#${angelGrad})`}
        />
        {/* Secondary Feathers */}
        <path
          d="M 156,82 C 186,70 196,96 182,124 C 168,138 154,120 154,120 Z"
          fill="#ffffff"
          opacity="0.9"
        />
        {/* Feather Quill Lines */}
        <path d="M 150,102 Q 174,45 186,20" stroke="#ffffff" strokeWidth="1.8" fill="none" opacity="0.95" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 9. MECHA JET THRUSTER WINGS (wings_cyber_mecha) — [NEW] Sci-Fi Thrusters
// ---------------------------------------------------------------------------
export const MechaJetThrusterWings: React.FC<any> = ({ uniqueId: _uniqueId = 'mecha' }) => {
  return (
    <g id="accessory-wings-cyber-mecha" className="accessory-layer">
      {/* LEFT MECHA THRUSTER */}
      <g>
        {/* Main Armor Pylon */}
        <polygon points="50,105 18,65 14,88 48,120" fill="#334155" stroke="#0f172a" strokeWidth="2.5" />
        <polygon points="46,102 20,68 18,85 44,115" fill="#64748b" />
        {/* Cyan Plasma Exhaust Plume */}
        <polygon points="16,88 2,126 18,106" fill="#38bdf8" opacity="0.85" filter="url(#soft-glow)" />
        <polygon points="15,90 6,118 16,102" fill="#ffffff" />
      </g>

      {/* RIGHT MECHA THRUSTER */}
      <g>
        {/* Main Armor Pylon */}
        <polygon points="150,105 182,65 186,88 152,120" fill="#334155" stroke="#0f172a" strokeWidth="2.5" />
        <polygon points="154,102 180,68 182,85 156,115" fill="#64748b" />
        {/* Cyan Plasma Exhaust Plume */}
        <polygon points="184,88 198,126 182,106" fill="#38bdf8" opacity="0.85" filter="url(#soft-glow)" />
        <polygon points="185,90 194,118 184,102" fill="#ffffff" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 10. GLACIAL CRYSTAL PRISM WINGS (wings_crystal_prism) — [NEW] Ice Shards
// ---------------------------------------------------------------------------
export const GlacialCrystalWings: React.FC<any> = ({ uniqueId: _uniqueId = 'crystal' }) => {
  return (
    <g id="accessory-wings-crystal-prism" className="accessory-layer">
      {/* LEFT CRYSTAL CLUSTER */}
      <g stroke="#0284c7" strokeWidth="1.8" strokeLinejoin="round">
        <polygon points="50,105 16,38 32,82" fill="#e0f2fe" opacity="0.9" />
        <polygon points="42,88 8,62 26,108" fill="#bae6fd" opacity="0.85" />
        <polygon points="34,108 14,136 44,128" fill="#7dd3fc" opacity="0.85" />
        <line x1="28" y1="46" x2="38" y2="78" stroke="#ffffff" strokeWidth="1.5" />
      </g>

      {/* RIGHT CRYSTAL CLUSTER */}
      <g stroke="#0284c7" strokeWidth="1.8" strokeLinejoin="round">
        <polygon points="150,105 184,38 168,82" fill="#e0f2fe" opacity="0.9" />
        <polygon points="158,88 192,62 174,108" fill="#bae6fd" opacity="0.85" />
        <polygon points="166,108 186,136 156,128" fill="#7dd3fc" opacity="0.85" />
        <line x1="172" y1="46" x2="162" y2="78" stroke="#ffffff" strokeWidth="1.5" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 11. SYLVAN FOREST SPRITE WINGS (wings_leaf_nature) — [NEW] Leaf Wings
// ---------------------------------------------------------------------------
export const SylvanSpriteLeafWings: React.FC<any> = ({ uniqueId: _uniqueId = 'leaf' }) => {
  return (
    <g id="accessory-wings-leaf-nature" className="accessory-layer">
      {/* LEFT LEAF WING */}
      <g stroke="#15803d" strokeWidth="2" strokeLinejoin="round">
        <path
          d="M 50,105 
             C 15,68 -5,42 12,24 
             C 32,18 45,56 50,105 Z"
          fill="#4ade80"
          opacity="0.9"
        />
        <path d="M 48,100 Q 24,52 14,28" stroke="#166534" strokeWidth="1.5" fill="none" />
      </g>

      {/* RIGHT LEAF WING */}
      <g stroke="#15803d" strokeWidth="2" strokeLinejoin="round">
        <path
          d="M 150,105 
             C 185,68 205,42 188,24 
             C 168,18 155,56 150,105 Z"
          fill="#4ade80"
          opacity="0.9"
        />
        <path d="M 152,100 Q 176,52 186,28" stroke="#166534" strokeWidth="1.5" fill="none" />
      </g>
    </g>
  );
};
