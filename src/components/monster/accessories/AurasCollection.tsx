/**
 * UNIT REVIEW ARCADE — PREMIUM AURAS COLLECTION
 * 
 * Contains all 9 illustrated aura accessories:
 * 1. Radiant Solar Flare (aura_legendary) [Flagship / Classroom Reward 250 pts]
 * 2. Plasma Thunderstorm Aura (aura_lightning_storm) [New]
 * 3. Sakura Blossom Whirlwind (aura_cherry_blossom) [New]
 * 4. Sweet Valentine Hearts Aura (aura_heart_love) [New]
 * 5. Blazing Pyroclastic Inferno (aura_fire_inferno) [New]
 * 6. Oceanic Coral Bubble Aura (aura_bubble_splash) [New]
 * 7. Deep Space Galaxy Nebula (aura_cosmic_nebula) [New]
 * 8. Archaic Runic Sigil Circle (aura_golden_runes) [New]
 * 9. Cyberpunk Digital Glitch Stream (aura_glitch_matrix) [New]
 */

import React from 'react';
import { RadiantSolarFlare } from './PremiumAccessories';

export { RadiantSolarFlare };

interface AuraProps {
  uniqueId?: string;
}

// ---------------------------------------------------------------------------
// 2. PLASMA THUNDERSTORM AURA (aura_lightning_storm) — [NEW] Electric Arcs
// ---------------------------------------------------------------------------
export const PlasmaThunderstormAura: React.FC<any> = ({ uniqueId: _uniqueId = 'storm' }) => {
  return (
    <g id="accessory-aura-lightning-storm" className="accessory-layer pointer-events-none select-none">
      {/* Electric Plasma Cyan Halo Glow */}
      <ellipse cx="100" cy="115" rx="82" ry="72" fill="#0284c7" opacity="0.25" filter="url(#shadow-blur)" />
      <ellipse cx="100" cy="115" rx="72" ry="62" fill="none" stroke="#38bdf8" strokeWidth="2" strokeDasharray="8 6" opacity="0.8" />

      {/* Orbiting Zig-Zag Lightning Bolts */}
      <g stroke="#ffffff" strokeWidth="2.5" strokeLinejoin="miter" fill="none" filter="url(#soft-glow)">
        {/* Top Left Bolt */}
        <polyline points="48,46 36,68 44,70 30,94" stroke="#7dd3fc" />
        <polyline points="48,46 36,68 44,70 30,94" strokeWidth="1.2" stroke="#ffffff" />

        {/* Top Right Bolt */}
        <polyline points="152,46 164,68 156,70 170,94" stroke="#7dd3fc" />
        <polyline points="152,46 164,68 156,70 170,94" strokeWidth="1.2" stroke="#ffffff" />

        {/* Bottom Arc */}
        <polyline points="68,172 80,188 74,190 92,204" stroke="#facc15" strokeWidth="2" />
        <polyline points="132,172 120,188 126,190 108,204" stroke="#facc15" strokeWidth="2" />
      </g>

      {/* Ion Spark Bursts */}
      <circle cx="34" cy="62" r="2.5" fill="#ffffff" />
      <circle cx="166" cy="62" r="2.5" fill="#ffffff" />
      <polygon points="100,16 102,22 108,24 102,26 100,32 98,26 92,24 98,22" fill="#38bdf8" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. SAKURA BLOSSOM WHIRLWIND (aura_cherry_blossom) — [NEW] Cherry Petals
// ---------------------------------------------------------------------------
export const SakuraBlossomWhirlwind: React.FC<any> = ({ uniqueId: _uniqueId = 'sakura' }) => {
  return (
    <g id="accessory-aura-cherry-blossom" className="accessory-layer pointer-events-none select-none">
      {/* Soft Pink Aura Ring */}
      <ellipse cx="100" cy="115" rx="80" ry="70" fill="#f472b6" opacity="0.2" filter="url(#shadow-blur)" />
      <ellipse cx="100" cy="115" rx="76" ry="66" fill="none" stroke="#fbcfe8" strokeWidth="2" strokeDasharray="5 7" opacity="0.75" />

      {/* Swirling Pink Cherry Blossom Petals */}
      <g fill="#f43f5e" opacity="0.85">
        <path d="M 28,68 C 24,60 32,54 38,62 C 34,70 28,72 28,68 Z" />
        <path d="M 168,60 C 162,54 172,48 176,56 C 174,64 168,66 168,60 Z" />
        <path d="M 44,142 C 40,136 48,130 52,138 C 50,144 44,146 44,142 Z" />
        <path d="M 152,148 C 146,142 154,136 158,144 C 156,150 152,152 152,148 Z" />
        <path d="M 100,28 C 96,22 104,18 108,24 C 106,30 100,32 100,28 Z" />
      </g>
      {/* Pollen Starlight Glints */}
      <circle cx="36" cy="60" r="1.5" fill="#fef08a" />
      <circle cx="170" cy="56" r="1.5" fill="#fef08a" />
      <circle cx="100" cy="24" r="1.5" fill="#fef08a" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4. SWEET VALENTINE HEARTS AURA (aura_heart_love) — [NEW] Floating Hearts
// ---------------------------------------------------------------------------
export const SweetValentineHeartsAura: React.FC<any> = ({ uniqueId: _uniqueId = 'love' }) => {
  return (
    <g id="accessory-aura-heart-love" className="accessory-layer pointer-events-none select-none">
      {/* Magenta/Rose Warm Pulse */}
      <ellipse cx="100" cy="115" rx="82" ry="72" fill="#ec4899" opacity="0.22" filter="url(#shadow-blur)" />

      {/* Floating Pastel Hearts */}
      <g stroke="#9d174d" strokeWidth="1.2">
        {/* Top Left Heart */}
        <path
          d="M 36,65 C 36,61 30,58 26,63 C 22,68 28,76 36,82 C 44,76 50,68 46,63 C 42,58 36,61 36,65 Z"
          fill="#f43f5e"
        />
        {/* Top Right Heart */}
        <path
          d="M 164,65 C 164,61 158,58 154,63 C 150,68 156,76 164,82 C 172,76 178,68 174,63 C 170,58 164,61 164,65 Z"
          fill="#f43f5e"
        />
        {/* Apex Center Small Heart */}
        <path
          d="M 100,24 C 100,21 96,19 93,22 C 90,26 94,32 100,36 C 106,32 110,26 107,22 C 104,19 100,21 100,24 Z"
          fill="#fda4af"
        />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. BLAZING PYROCLASTIC INFERNO (aura_fire_inferno) — [NEW] Flame Corona
// ---------------------------------------------------------------------------
export const BlazingPyroclasticInferno: React.FC<any> = ({ uniqueId: _uniqueId = 'fire' }) => {
  return (
    <g id="accessory-aura-fire-inferno" className="accessory-layer pointer-events-none select-none">
      {/* Thermal Orange Ambient Glow */}
      <ellipse cx="100" cy="115" rx="86" ry="76" fill="#ea580c" opacity="0.3" filter="url(#shadow-blur)" />

      {/* Swirling Flame Crests */}
      <g stroke="#991b1b" strokeWidth="1.5">
        <path d="M 28,88 Q 18,65 32,54 Q 38,72 36,88 Z" fill="#f97316" />
        <path d="M 172,88 Q 182,65 168,54 Q 162,72 164,88 Z" fill="#f97316" />
        <path d="M 100,32 Q 92,16 100,8 Q 108,16 100,32 Z" fill="#facc15" />
      </g>
      {/* Floating Embers */}
      <circle cx="34" cy="50" r="2.5" fill="#fef08a" />
      <circle cx="166" cy="50" r="2.5" fill="#fef08a" />
      <circle cx="100" cy="12" r="2" fill="#ffffff" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 6. OCEANIC CORAL BUBBLE AURA (aura_bubble_splash) — [NEW] Soap Bubbles
// ---------------------------------------------------------------------------
export const OceanicCoralBubbleAura: React.FC<any> = ({ uniqueId: _uniqueId = 'bubble' }) => {
  return (
    <g id="accessory-aura-bubble-splash" className="accessory-layer pointer-events-none select-none">
      {/* Water Ripple Halo */}
      <ellipse cx="100" cy="115" rx="82" ry="72" fill="#0284c7" opacity="0.22" filter="url(#shadow-blur)" />
      <ellipse cx="100" cy="115" rx="74" ry="64" fill="none" stroke="#7dd3fc" strokeWidth="2" opacity="0.75" />

      {/* Iridescent Soap Bubbles with Reflections */}
      <g stroke="#38bdf8" strokeWidth="1.2">
        {/* Left Bubble Cluster */}
        <circle cx="30" cy="80" r="8" fill="rgba(224, 242, 254, 0.45)" />
        <path d="M 26,76 Q 30,74 34,76" stroke="#ffffff" strokeWidth="1.5" fill="none" strokeLinecap="round" />

        {/* Right Bubble Cluster */}
        <circle cx="170" cy="80" r="8" fill="rgba(224, 242, 254, 0.45)" />
        <path d="M 166,76 Q 170,74 174,76" stroke="#ffffff" strokeWidth="1.5" fill="none" strokeLinecap="round" />

        {/* Top Bubbles */}
        <circle cx="100" cy="24" r="7" fill="rgba(224, 242, 254, 0.45)" />
        <path d="M 97,20 Q 100,18 103,20" stroke="#ffffff" strokeWidth="1.5" fill="none" strokeLinecap="round" />
        <circle cx="82" cy="34" r="4.5" fill="rgba(224, 242, 254, 0.4)" />
        <circle cx="118" cy="34" r="4.5" fill="rgba(224, 242, 254, 0.4)" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 7. DEEP SPACE GALAXY NEBULA (aura_cosmic_nebula) — [NEW] Space Dust & Stars
// ---------------------------------------------------------------------------
export const DeepSpaceGalaxyNebula: React.FC<any> = ({ uniqueId: _uniqueId = 'nebula' }) => {
  return (
    <g id="accessory-aura-cosmic-nebula" className="accessory-layer pointer-events-none select-none">
      {/* Deep Violet Cosmic Glow */}
      <ellipse cx="100" cy="115" rx="86" ry="76" fill="#7c3aed" opacity="0.32" filter="url(#shadow-blur)" />

      {/* Orbiting Ringed Planet */}
      <g transform="translate(32, 60)">
        <circle cx="0" cy="0" r="6" fill="#38bdf8" stroke="#0284c7" strokeWidth="1" />
        <ellipse cx="0" cy="0" rx="10" ry="3" fill="none" stroke="#facc15" strokeWidth="1.5" transform="rotate(-20)" />
      </g>

      {/* Orbiting Moon */}
      <circle cx="168" cy="60" r="4.5" fill="#fde047" stroke="#ca8a04" strokeWidth="1" />

      {/* Distant 4-Point Starlight Clusters */}
      <g fill="#ffffff">
        <polygon points="100,18 102,23 107,25 102,27 100,32 98,27 93,25 98,23" />
        <circle cx="48" cy="148" r="2" />
        <circle cx="152" cy="148" r="2" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 8. ARCHAIC RUNIC SIGIL CIRCLE (aura_golden_runes) — [NEW] Arcane Runes
// ---------------------------------------------------------------------------
export const ArchaicRunicSigilCircle: React.FC<any> = ({ uniqueId: _uniqueId = 'runes' }) => {
  return (
    <g id="accessory-aura-golden-runes" className="accessory-layer pointer-events-none select-none">
      {/* Sacred Geometry Arcane Ring */}
      <ellipse cx="100" cy="115" rx="82" ry="72" fill="none" stroke="#facc15" strokeWidth="2.5" strokeDasharray="10 8" opacity="0.85" />
      <ellipse cx="100" cy="115" rx="74" ry="64" fill="none" stroke="#fef08a" strokeWidth="1.2" opacity="0.75" />

      {/* Arcane Rune Glyphs */}
      <g stroke="#ca8a04" strokeWidth="1.8" strokeLinecap="round" fill="none">
        {/* Rune North */}
        <path d="M 100,20 L 100,32 M 96,24 L 104,24" />
        {/* Rune West */}
        <path d="M 24,115 L 36,115 M 30,110 L 30,120" />
        {/* Rune East */}
        <path d="M 164,115 L 176,115 M 170,110 L 170,120" />
        {/* Rune South */}
        <path d="M 100,198 L 100,210 M 96,204 L 104,204" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 9. CYBERPUNK DIGITAL GLITCH STREAM (aura_glitch_matrix) — [NEW] Matrix Glitch
// ---------------------------------------------------------------------------
export const CyberpunkDigitalGlitchStream: React.FC<AuraProps> = ({ uniqueId: _uniqueId = 'glitch' }) => {
  return (
    <g id="accessory-aura-glitch-matrix" className="accessory-layer pointer-events-none select-none">
      {/* Neon Matrix Cyan/Green Glow */}
      <ellipse cx="100" cy="115" rx="82" ry="72" fill="#10b981" opacity="0.22" filter="url(#shadow-blur)" />

      {/* Digital Binary Matrix Rain & Glitch Bars */}
      <g fill="#34d399">
        {/* Left Binary Stream */}
        <rect x="26" y="55" width="4" height="12" />
        <rect x="26" y="72" width="4" height="6" />
        <rect x="26" y="82" width="4" height="16" />

        {/* Right Binary Stream */}
        <rect x="170" y="55" width="4" height="8" />
        <rect x="170" y="68" width="4" height="14" />
        <rect x="170" y="86" width="4" height="10" />

        {/* Top Glitch Slices */}
        <rect x="85" y="24" width="30" height="2.5" fill="#38bdf8" />
        <rect x="70" y="30" width="18" height="2.5" fill="#a855f7" />
        <rect x="112" y="30" width="18" height="2.5" fill="#a855f7" />
      </g>
    </g>
  );
};
