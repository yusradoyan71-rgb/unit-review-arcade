/**
 * UNIT REVIEW ARCADE — PREMIUM OUTFITS COLLECTION
 * 
 * Contains all 11 illustrated clothing & outfit accessories:
 * 1. Winter Expedition Scarf (cloth_scarf) [Flagship]
 * 2. Dapper Bowtie (cloth_bowtie) [Upgraded]
 * 3. Arcade Champion Cape (cloth_hero_cape) [Upgraded]
 * 4. Streetwear Pastel Hoodie (cloth_hoodie_urban) [New]
 * 5. Tropical Aloha Shirt (cloth_hawaiian_shirt) [New]
 * 6. Collegiate Letterman Jacket (cloth_varsity_jacket) [New]
 * 7. Festive Reindeer Knit Sweater (cloth_winter_sweater) [New]
 * 8. Adventure Utility Vest (cloth_tactical_vest) [New]
 * 9. Shadow Shinobi Kimono Wrap (cloth_ninja_gi) [New]
 * 10. Sovereign Ermine Mantle (cloth_royal_mantle) [New]
 * 11. Odyssey Space Suit Rig (cloth_astronaut_suit) [New]
 */

import React from 'react';
import { WinterExpeditionScarf } from './PremiumAccessories';

export { WinterExpeditionScarf };

interface OutfitProps {
  uniqueId?: string;
}

// ---------------------------------------------------------------------------
// 2. DAPPER BOWTIE (cloth_bowtie) — Upgraded Pleated Satin Bowtie
// ---------------------------------------------------------------------------
export const DapperBowtie: React.FC<OutfitProps> = ({ uniqueId = 'bowtie' }) => {
  const satinGrad = `bowtie_satin_${uniqueId}`;
  const knotGrad = `bowtie_knot_${uniqueId}`;

  return (
    <g id="accessory-cloth-bowtie" className="accessory-layer">
      <defs>
        <linearGradient id={satinGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="45%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#881337" />
        </linearGradient>
        <radialGradient id={knotGrad} cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#854d0e" />
        </radialGradient>
      </defs>

      {/* Shadow behind bowtie on chest */}
      <ellipse cx="100" cy="142" rx="22" ry="7" fill="#0f172a" opacity="0.25" filter="url(#shadow-blur)" />

      {/* Left Wing Ribbon */}
      <path
        d="M 100,138 L 72,126 C 68,136 68,144 72,154 L 100,142 Z"
        fill={`url(#${satinGrad})`}
        stroke="#881337"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Left Satin Crease Highlight */}
      <path d="M 76,134 Q 88,138 98,139" stroke="#fda4af" strokeWidth="1.2" fill="none" opacity="0.8" />
      <path d="M 76,146 Q 88,142 98,141" stroke="#fda4af" strokeWidth="1.2" fill="none" opacity="0.8" />

      {/* Right Wing Ribbon */}
      <path
        d="M 100,138 L 128,126 C 132,136 132,144 128,154 L 100,142 Z"
        fill={`url(#${satinGrad})`}
        stroke="#881337"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Right Satin Crease Highlight */}
      <path d="M 124,134 Q 112,138 102,139" stroke="#fda4af" strokeWidth="1.2" fill="none" opacity="0.8" />
      <path d="M 124,146 Q 112,142 102,141" stroke="#fda4af" strokeWidth="1.2" fill="none" opacity="0.8" />

      {/* Center Golden Wrapped Knot */}
      <ellipse cx="100" cy="140" rx="5" ry="6" fill={`url(#${knotGrad})`} stroke="#713f12" strokeWidth="1.5" />
      <circle cx="98.5" cy="138" r="1.5" fill="#ffffff" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. ARCADE CHAMPION CAPE (cloth_hero_cape) — Upgraded Heroic Flowing Cape
// ---------------------------------------------------------------------------
export const ArcadeChampionCape: React.FC<OutfitProps> = ({ uniqueId = 'cape' }) => {
  const capeGrad = `cape_silk_${uniqueId}`;
  const crestGrad = `cape_crest_${uniqueId}`;

  return (
    <g id="accessory-cloth-hero-cape" className="accessory-layer">
      <defs>
        <linearGradient id={capeGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#818cf8" />
          <stop offset="40%" stopColor="#6366f1" />
          <stop offset="85%" stopColor="#4338ca" />
          <stop offset="100%" stopColor="#312e81" />
        </linearGradient>
        <radialGradient id={crestGrad} cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#ca8a04" />
        </radialGradient>
      </defs>

      {/* Hero Shoulder Drape & Collar Wrap */}
      <path
        d="M 64,126 
           Q 100,138 136,126 
           L 134,138 
           Q 100,150 66,138 Z"
        fill={`url(#${capeGrad})`}
        stroke="#1e1b4b"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Flowing Back Cape Folds */}
      <path
        d="M 58,132 
           C 42,160 36,182 42,192 
           Q 70,186 100,188 
           Q 130,186 158,192 
           C 164,182 158,160 142,132 
           Q 100,146 58,132 Z"
        fill={`url(#${capeGrad})`}
        stroke="#1e1b4b"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />
      {/* Dynamic Ripple Fold Highlights */}
      <path d="M 62,142 Q 68,172 64,188" stroke="#a5b4fc" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" />
      <path d="M 138,142 Q 132,172 136,188" stroke="#a5b4fc" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" />
      <path d="M 100,148 L 100,188" stroke="#312e81" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.7" />

      {/* Golden Arcade Star Medallion Clasp */}
      <circle cx="100" cy="136" r="7.5" fill={`url(#${crestGrad})`} stroke="#713f12" strokeWidth="1.5" />
      <polygon
        points="100,130 102,134.5 106.5,134.5 103,137 104.5,141.5 100,138.5 95.5,141.5 97,137 93.5,134.5 98,134.5"
        fill="#ffffff"
        stroke="#ca8a04"
        strokeWidth="0.8"
      />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4. STREETWEAR PASTEL HOODIE (cloth_hoodie_urban) — [NEW] Modern Streetwear
// ---------------------------------------------------------------------------
export const StreetwearPastelHoodie: React.FC<OutfitProps> = ({ uniqueId = 'hoodie' }) => {
  const hoodieGrad = `hoodie_main_${uniqueId}`;

  return (
    <g id="accessory-cloth-hoodie-urban" className="accessory-layer">
      <defs>
        <linearGradient id={hoodieGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f472b6" />
          <stop offset="60%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#be185d" />
        </linearGradient>
      </defs>

      {/* Main Hoodie Collar & Upper Chest */}
      <path
        d="M 64,128 
           C 62,144 72,168 100,168 
           C 128,168 138,144 136,128 
           Q 100,140 64,128 Z"
        fill={`url(#${hoodieGrad})`}
        stroke="#831843"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Thick Folded Hoodie Neck Band */}
      <path
        d="M 66,126 Q 100,142 134,126 Q 128,136 100,142 Q 72,136 66,126 Z"
        fill="#fbcfe8"
        stroke="#9d174d"
        strokeWidth="2"
      />

      {/* Dangling White Drawstrings */}
      <path d="M 88,138 L 86,160" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="86" cy="161" r="2" fill="#f43f5e" />

      <path d="M 112,138 L 114,160" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="114" cy="161" r="2" fill="#f43f5e" />

      {/* Kangaroo Pouch Stitch Outline */}
      <path d="M 80,162 Q 100,166 120,162" stroke="#be185d" strokeWidth="2" fill="none" strokeDasharray="3 3" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. TROPICAL ALOHA SHIRT (cloth_hawaiian_shirt) — [NEW] Vacation Camp Shirt
// ---------------------------------------------------------------------------
export const TropicalAlohaShirt: React.FC<any> = ({ uniqueId: _uniqueId = 'aloha' }) => {
  return (
    <g id="accessory-cloth-hawaiian-shirt" className="accessory-layer">
      {/* Shirt Body Panel */}
      <path
        d="M 65,130 
           L 58,164 
           Q 100,172 142,164 
           L 135,130 
           Q 100,136 65,130 Z"
        fill="#06b6d4"
        stroke="#0e7490"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Camp Open Notched Lapels */}
      {/* Left Lapel */}
      <polygon points="76,128 88,144 70,142" fill="#ec4899" stroke="#9d174d" strokeWidth="1.8" />
      {/* Right Lapel */}
      <polygon points="124,128 112,144 130,142" fill="#ec4899" stroke="#9d174d" strokeWidth="1.8" />

      {/* Hibiscus Floral Pattern Accents */}
      <g fill="#fde047" opacity="0.9">
        <circle cx="82" cy="154" r="3.5" />
        <circle cx="118" cy="154" r="3.5" />
        <circle cx="100" cy="160" r="3" />
      </g>
      <circle cx="82" cy="154" r="1.5" fill="#f97316" />
      <circle cx="118" cy="154" r="1.5" fill="#f97316" />

      {/* Center Wood Buttons */}
      <circle cx="100" cy="144" r="2" fill="#ca8a04" stroke="#713f12" strokeWidth="0.8" />
      <circle cx="100" cy="152" r="2" fill="#ca8a04" stroke="#713f12" strokeWidth="0.8" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 6. COLLEGIATE LETTERMAN JACKET (cloth_varsity_jacket) — [NEW] Varsity Jacket
// ---------------------------------------------------------------------------
export const CollegiateLettermanJacket: React.FC<any> = ({ uniqueId: _uniqueId = 'varsity' }) => {
  return (
    <g id="accessory-cloth-varsity-jacket" className="accessory-layer">
      {/* Navy Wool Torso */}
      <path
        d="M 68,132 
           L 64,166 
           Q 100,172 136,166 
           L 132,132 
           Q 100,140 68,132 Z"
        fill="#1e3a8a"
        stroke="#172554"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* White Leather Raglan Shoulders */}
      <path d="M 68,132 L 60,154 L 68,154 Z" fill="#f8fafc" stroke="#172554" strokeWidth="1.8" />
      <path d="M 132,132 L 140,154 L 132,154 Z" fill="#f8fafc" stroke="#172554" strokeWidth="1.8" />

      {/* Striped Ribbed Knit Collar */}
      <path d="M 72,130 Q 100,142 128,130" stroke="#facc15" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M 72,130 Q 100,142 128,130" stroke="#1e3a8a" strokeWidth="1.5" fill="none" strokeLinecap="round" />

      {/* Chenille Letter "A" Badge on Left Chest */}
      <g transform="translate(80, 142)">
        <polygon points="4,0 8,11 6,11 5,8 3,8 2,11 0,11" fill="#facc15" stroke="#ca8a04" strokeWidth="0.8" />
        <polygon points="4,3 4.8,6 3.2,6" fill="#1e3a8a" />
      </g>

      {/* Snap Metal Fasteners */}
      <circle cx="100" cy="144" r="2.2" fill="#ffffff" stroke="#64748b" strokeWidth="1" />
      <circle cx="100" cy="154" r="2.2" fill="#ffffff" stroke="#64748b" strokeWidth="1" />
      <circle cx="100" cy="164" r="2.2" fill="#ffffff" stroke="#64748b" strokeWidth="1" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 7. FESTIVE REINDEER KNIT SWEATER (cloth_winter_sweater) — [NEW] Ugly Sweater
// ---------------------------------------------------------------------------
export const FestiveReindeerSweater: React.FC<any> = ({ uniqueId: _uniqueId = 'sweater' }) => {
  return (
    <g id="accessory-cloth-winter-sweater" className="accessory-layer">
      {/* Cozy Crimson Knit Body */}
      <path
        d="M 66,132 
           L 62,168 
           Q 100,174 138,168 
           L 134,132 
           Q 100,138 66,132 Z"
        fill="#b91c1c"
        stroke="#7f1d1d"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Forest Green Neck Collar */}
      <path d="M 72,130 Q 100,140 128,130" stroke="#15803d" strokeWidth="4" fill="none" strokeLinecap="round" />

      {/* Jacquard Geometric Snowflake Needlework Band */}
      <g stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round">
        <line x1="72" y1="140" x2="128" y2="140" stroke="#facc15" strokeWidth="2" />
        <line x1="72" y1="156" x2="128" y2="156" stroke="#facc15" strokeWidth="2" />
      </g>

      {/* Knitted Reindeer Silhouette */}
      <g transform="translate(100, 148)" fill="#fef08a">
        <circle cx="0" cy="0" r="3.5" />
        {/* Antlers */}
        <line x1="-2" y1="-3" x2="-4" y2="-6" stroke="#fef08a" strokeWidth="1.2" />
        <line x1="2" y1="-3" x2="4" y2="-6" stroke="#fef08a" strokeWidth="1.2" />
        {/* Red Nose */}
        <circle cx="0" cy="1" r="1.5" fill="#f43f5e" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 8. ADVENTURE UTILITY VEST (cloth_tactical_vest) — [NEW] Tactical Safari Vest
// ---------------------------------------------------------------------------
export const AdventureUtilityVest: React.FC<any> = ({ uniqueId: _uniqueId = 'vest' }) => {
  return (
    <g id="accessory-cloth-tactical-vest" className="accessory-layer">
      {/* Khaki Vest Body */}
      <path
        d="M 68,130 
           L 62,166 
           Q 100,172 138,166 
           L 132,130 
           Q 100,136 68,130 Z"
        fill="#d97706"
        stroke="#92400e"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Center Open Zipper Track */}
      <line x1="100" y1="134" x2="100" y2="168" stroke="#78350f" strokeWidth="3" />
      <rect x="98" y="142" width="4" height="6" rx="1" fill="#facc15" />

      {/* Flapped Cargo Pockets */}
      {/* Left Pocket */}
      <rect x="74" y="146" width="16" height="14" rx="2" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
      <polygon points="74,146 82,150 90,146" fill="#f59e0b" />
      <circle cx="82" cy="151" r="1" fill="#ffffff" />

      {/* Right Pocket with Carabiner */}
      <rect x="110" y="146" width="16" height="14" rx="2" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
      <polygon points="110,146 118,150 126,146" fill="#f59e0b" />
      <circle cx="118" cy="151" r="1" fill="#ffffff" />

      {/* Small Carabiner Ring on Pocket */}
      <circle cx="123" cy="162" r="2.5" fill="none" stroke="#facc15" strokeWidth="1" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 9. SHADOW SHINOBI KIMONO WRAP (cloth_ninja_gi) — [NEW] Ninja Martial Arts Gi
// ---------------------------------------------------------------------------
export const ShadowShinobiWrap: React.FC<any> = ({ uniqueId: _uniqueId = 'ninja' }) => {
  return (
    <g id="accessory-cloth-ninja-gi" className="accessory-layer">
      {/* Midnight Charcoal Wrap Tunic */}
      <path
        d="M 68,132 
           L 62,168 
           Q 100,174 138,168 
           L 132,132 
           Q 100,138 68,132 Z"
        fill="#1e293b"
        stroke="#0f172a"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Crossover V-Neck Lapels */}
      <path d="M 72,130 L 104,154" stroke="#e2e8f0" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M 128,130 L 96,154" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />

      {/* Golden Dragon Embroidered Obi Sash */}
      <rect x="68" y="152" width="64" height="10" fill="#ca8a04" stroke="#713f12" strokeWidth="1.8" />
      <path d="M 74,157 H 126" stroke="#fef08a" strokeWidth="1.5" strokeDasharray="4 3" />

      {/* Tied Knot Ribbon on Left Side */}
      <polygon points="76,162 72,174 80,174" fill="#ca8a04" stroke="#713f12" strokeWidth="1" />
      <polygon points="80,162 82,172 86,170" fill="#eab308" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 10. SOVEREIGN ERMINE MANTLE (cloth_royal_mantle) — [NEW] Royal Fur Mantle
// ---------------------------------------------------------------------------
export const SovereignErmineMantle: React.FC<OutfitProps> = ({ uniqueId = 'mantle' }) => {
  const velvetGrad = `mantle_velvet_${uniqueId}`;

  return (
    <g id="accessory-cloth-royal-mantle" className="accessory-layer">
      <defs>
        <linearGradient id={velvetGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#991b1b" />
          <stop offset="60%" stopColor="#7f1d1d" />
          <stop offset="100%" stopColor="#450a0a" />
        </linearGradient>
      </defs>

      {/* Flowing Crimson Velvet Cape */}
      <path
        d="M 64,126 
           C 50,150 48,178 52,188 
           Q 100,180 148,188 
           C 152,178 150,150 136,126 Z"
        fill={`url(#${velvetGrad})`}
        stroke="#450a0a"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* White Ermine Fur Collar Trim */}
      <path
        d="M 66,124 
           Q 100,138 134,124 
           Q 138,142 128,146 
           Q 100,154 72,146 
           Q 62,142 66,124 Z"
        fill="#f8fafc"
        stroke="#cbd5e1"
        strokeWidth="2"
      />

      {/* Ermine Black Tail Flecks */}
      <polygon points="80,138 82,144 84,138" fill="#0f172a" />
      <polygon points="92,142 94,148 96,142" fill="#0f172a" />
      <polygon points="106,142 108,148 110,142" fill="#0f172a" />
      <polygon points="118,138 120,144 122,138" fill="#0f172a" />

      {/* Heavy Gold Chain Brooch */}
      <path d="M 82,132 Q 100,140 118,132" stroke="#facc15" strokeWidth="2.5" fill="none" strokeDasharray="3 2" />
      <circle cx="82" cy="132" r="3" fill="#ca8a04" />
      <circle cx="118" cy="132" r="3" fill="#ca8a04" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 11. ODYSSEY SPACE SUIT RIG (cloth_astronaut_suit) — [NEW] Astronaut Collar Rig
// ---------------------------------------------------------------------------
export const OdysseySpaceSuitRig: React.FC<any> = ({ uniqueId: _uniqueId = 'astro' }) => {
  return (
    <g id="accessory-cloth-astronaut-suit" className="accessory-layer">
      {/* Heavy White EVA Composite Neck Ring */}
      <ellipse cx="100" cy="134" rx="36" ry="12" fill="#f8fafc" stroke="#64748b" strokeWidth="3" />
      <ellipse cx="100" cy="134" rx="30" ry="9" fill="#0f172a" stroke="#0284c7" strokeWidth="1.5" />

      {/* Chest Armor Plate */}
      <path
        d="M 72,142 
           L 68,168 
           Q 100,174 132,168 
           L 128,142 
           Q 100,146 72,142 Z"
        fill="#f1f5f9"
        stroke="#64748b"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Cyan Oxygen Valve Fixture */}
      <circle cx="84" cy="154" r="5" fill="#38bdf8" stroke="#0369a1" strokeWidth="1.5" />
      <circle cx="84" cy="154" r="2" fill="#ffffff" />

      {/* Mission Space Patch on Right */}
      <rect x="110" y="148" width="10" height="8" rx="2" fill="#3b82f6" stroke="#1d4ed8" strokeWidth="1" />
      <polygon points="115,150 118,154 112,154" fill="#fde047" />

      {/* Thermal Piping Stripes */}
      <path d="M 88,164 Q 100,166 112,164" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </g>
  );
};
