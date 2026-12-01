/**
 * UNIT REVIEW ARCADE — PREMIUM HEADWEAR COLLECTION
 * 
 * Contains all 13 illustrated headwear accessories:
 * 1. Imperial Royal Crown (hat_monster_crown) [Classroom Reward 50 pts]
 * 2. Party Cone Hat (hat_party) [Upgraded]
 * 3. Starlight Tiara (hat_crown_bronze) [Upgraded]
 * 4. Sorcerer Hat (hat_wizard) [Upgraded]
 * 5. Celestial Archon Diadem (hat_celestial_crown) [Upgraded]
 * 6. Cozy Winter Beanie (hat_beanie_cozy) [New]
 * 7. Street Rebel Snapback (hat_baseball_cap) [New]
 * 8. Master Chef Toque (hat_chef_toque) [New]
 * 9. Pro RGB Gaming Headset (hat_gamer_headset) [New]
 * 10. Spring Blossom Flora Wreath (hat_flower_crown) [New]
 * 11. Sleuth Detective Fedora (hat_detective_fedora) [New]
 * 12. Warlord Horned Helm (hat_viking_helm) [New]
 * 13. Corsair Captain Tricorne (hat_pirate_tricorne) [New]
 */

import React from 'react';
import { ImperialRoyalCrown } from './PremiumAccessories';

export { ImperialRoyalCrown };

interface HeadwearProps {
  uniqueId?: string;
}

// ---------------------------------------------------------------------------
// 2. PARTY CONE HAT (hat_party) — Upgraded Celebration Hat
// ---------------------------------------------------------------------------
export const PartyConeHat: React.FC<HeadwearProps> = ({ uniqueId = 'party' }) => {
  const coneGrad = `party_cone_grad_${uniqueId}`;
  const pompomGrad = `party_pom_grad_${uniqueId}`;

  return (
    <g id="accessory-hat-party" className="accessory-layer">
      <defs>
        <linearGradient id={coneGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fb7185" />
          <stop offset="45%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#be123c" />
        </linearGradient>
        <radialGradient id={pompomGrad} cx="40%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#fde047" />
          <stop offset="100%" stopColor="#eab308" />
        </radialGradient>
      </defs>

      {/* Drop shadow on monster head */}
      <ellipse cx="100" cy="62" rx="22" ry="5" fill="#0f172a" opacity="0.22" filter="url(#shadow-blur)" />

      {/* Main Party Cone */}
      <polygon
        points="78,60 100,14 122,60"
        fill={`url(#${coneGrad})`}
        stroke="#881337"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Decorative Gold & Cyan Ribbons / Polka Dots */}
      <path d="M 83,50 Q 100,56 117,50" stroke="#fde047" strokeWidth="3" strokeLinecap="round" fill="none" />
      <path d="M 88,38 Q 100,43 112,38" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M 94,26 Q 100,29 106,26" stroke="#facc15" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* Confetti Polka Dots */}
      <circle cx="92" cy="44" r="2.2" fill="#ffffff" />
      <circle cx="108" cy="44" r="2.2" fill="#38bdf8" />
      <circle cx="100" cy="33" r="1.8" fill="#ffffff" />

      {/* Scalloped Gold Ruffle Brim */}
      <path
        d="M 76,60 Q 82,64 88,60 Q 94,64 100,60 Q 106,64 112,60 Q 118,64 124,60"
        stroke="#ca8a04"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />

      {/* Fluffy Sparkle Pompom Topper */}
      <circle cx="100" cy="13" r="6" fill={`url(#${pompomGrad})`} stroke="#ca8a04" strokeWidth="1.2" />
      <circle cx="98" cy="11" r="1.8" fill="#ffffff" />
      <polygon points="100,4 101.5,8 106,9.5 101.5,11 100,15 98.5,11 94,9.5 98.5,8" fill="#ffffff" opacity="0.9" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 3. STARLIGHT TIARA (hat_crown_bronze) — Upgraded Elven Princess Tiara
// ---------------------------------------------------------------------------
export const StarlightTiara: React.FC<HeadwearProps> = ({ uniqueId = 'tiara' }) => {
  const tiaraGold = `tiara_gold_${uniqueId}`;
  const aquaGem = `tiara_aqua_${uniqueId}`;

  return (
    <g id="accessory-hat-crown-bronze" className="accessory-layer">
      <defs>
        <linearGradient id={tiaraGold} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="40%" stopColor="#facc15" />
          <stop offset="80%" stopColor="#ca8a04" />
          <stop offset="100%" stopColor="#854d0e" />
        </linearGradient>
        <radialGradient id={aquaGem} cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#a5f3fc" />
          <stop offset="50%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#0e7490" />
        </radialGradient>
      </defs>

      {/* Curved Base Arch */}
      <path
        d="M 64,56 Q 100,66 136,56 Q 138,52 134,51 Q 100,60 66,51 Z"
        fill={`url(#${tiaraGold})`}
        stroke="#713f12"
        strokeWidth="1.8"
      />

      {/* Delicate Filigree Tiara Peaks */}
      <path
        d="M 66,54 
           Q 74,40 80,48 
           Q 88,32 94,44 
           L 100,26 
           L 106,44 
           Q 112,32 120,48 
           Q 126,40 134,54 Z"
        fill={`url(#${tiaraGold})`}
        stroke="#713f12"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Interior Filigree Ribs */}
      <path d="M 80,48 Q 100,40 120,48" stroke="#fef08a" strokeWidth="1.2" fill="none" />
      <path d="M 94,44 L 100,32 L 106,44" stroke="#fef08a" strokeWidth="1.2" fill="none" />

      {/* Central Glowing Aquamarine Star Gem */}
      <polygon
        points="100,34 104,41 112,41 106,46 108,53 100,48 92,53 94,46 88,41 96,41"
        fill={`url(#${aquaGem})`}
        stroke="#083344"
        strokeWidth="1.2"
      />
      <circle cx="100" cy="43" r="1.5" fill="#ffffff" />

      {/* Side Teardrop Jewels */}
      <circle cx="80" cy="46" r="3" fill={`url(#${aquaGem})`} stroke="#083344" strokeWidth="1" />
      <circle cx="120" cy="46" r="3" fill={`url(#${aquaGem})`} stroke="#083344" strokeWidth="1" />

      {/* Peak Diamond Glint */}
      <polygon points="100,24 102,28 106,29 102,30 100,34 98,30 94,29 98,28" fill="#ffffff" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 4. SORCERER HAT (hat_wizard) — Upgraded Archmage Mystic Hat
// ---------------------------------------------------------------------------
export const SorcererHat: React.FC<HeadwearProps> = ({ uniqueId = 'wizard' }) => {
  const clothGrad = `wiz_cloth_${uniqueId}`;
  const goldRuneGrad = `wiz_gold_${uniqueId}`;

  return (
    <g id="accessory-hat-wizard" className="accessory-layer">
      <defs>
        <linearGradient id={clothGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4338ca" />
          <stop offset="50%" stopColor="#3730a3" />
          <stop offset="100%" stopColor="#1e1b4b" />
        </linearGradient>
        <linearGradient id={goldRuneGrad} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#eab308" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
      </defs>

      {/* Broad Curved Hat Brim */}
      <ellipse
        cx="100"
        cy="62"
        rx="46"
        ry="13"
        fill={`url(#${clothGrad})`}
        stroke="#1e1b4b"
        strokeWidth="2.5"
      />
      {/* Brim Specular Highlight */}
      <path d="M 60,62 Q 100,68 140,62" stroke="#818cf8" strokeWidth="1.5" fill="none" opacity="0.6" />

      {/* Crumpled Archmage Cone Body */}
      <path
        d="M 68,60 
           C 72,40 85,28 92,20 
           C 98,14 116,8 124,14 
           C 114,24 108,36 112,48 
           L 132,60 Z"
        fill={`url(#${clothGrad})`}
        stroke="#1e1b4b"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Fabric Wrinkle Creases */}
      <path d="M 80,48 Q 95,44 112,48" stroke="#1e1b4b" strokeWidth="2" fill="none" opacity="0.7" />
      <path d="M 86,34 Q 102,30 114,36" stroke="#1e1b4b" strokeWidth="2" fill="none" opacity="0.7" />

      {/* Golden Embroidered Hat Band */}
      <path
        d="M 69,57 Q 100,64 131,57 L 132,61 Q 100,68 68,61 Z"
        fill={`url(#${goldRuneGrad})`}
        stroke="#713f12"
        strokeWidth="1.5"
      />

      {/* Celestial Crescent Moon Buckle */}
      <g transform="translate(100, 52)">
        <path
          d="M 0,-8 A 7,7 0 1,1 0,8 A 5.5,5.5 0 0,0 0,-8 Z"
          fill="#fef08a"
          stroke="#ca8a04"
          strokeWidth="1.2"
        />
        <circle cx="2" cy="-2" r="1.5" fill="#ffffff" />
      </g>

      {/* Tip Spark Star */}
      <g transform="translate(124, 14)">
        <circle cx="0" cy="0" r="3.5" fill="#fde047" />
        <polygon points="0,-7 2,-2 7,0 2,2 0,7 -2,2 -7,0 -2,-2" fill="#ffffff" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 5. CELESTIAL ARCHON DIADEM (hat_celestial_crown) — Upgraded Apex Diadem
// ---------------------------------------------------------------------------
export const CelestialArchonDiadem: React.FC<HeadwearProps> = ({ uniqueId = 'archon' }) => {
  const haloGrad = `archon_halo_${uniqueId}`;
  const crystalGrad = `archon_crys_${uniqueId}`;

  return (
    <g id="accessory-hat-celestial-crown" className="accessory-layer">
      <defs>
        <linearGradient id={haloGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="30%" stopColor="#fde047" />
          <stop offset="70%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
        <radialGradient id={crystalGrad} cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="40%" stopColor="#67e8f9" />
          <stop offset="85%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#082f49" />
        </radialGradient>
      </defs>

      {/* Floating Sacred Geometry Halo Ring */}
      <ellipse
        cx="100"
        cy="40"
        rx="38"
        ry="10"
        fill="none"
        stroke={`url(#${haloGrad})`}
        strokeWidth="3.5"
        strokeDasharray="14 6"
        filter="url(#soft-glow)"
      />
      <ellipse
        cx="100"
        cy="40"
        rx="32"
        ry="8"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.2"
        opacity="0.8"
      />

      {/* Floating Golden Spires */}
      <g fill={`url(#${haloGrad})`} stroke="#78350f" strokeWidth="1.5" strokeLinejoin="round">
        {/* Left Spire */}
        <polygon points="72,40 68,26 76,38" />
        {/* Center Main Archon Spire */}
        <polygon points="100,12 105,32 95,32" />
        {/* Right Spire */}
        <polygon points="128,40 132,26 124,38" />
      </g>

      {/* Center Levitating Sapphire Prism */}
      <polygon
        points="100,22 107,33 100,44 93,33"
        fill={`url(#${crystalGrad})`}
        stroke="#0c4a6e"
        strokeWidth="1.5"
      />
      <polygon points="100,25 104,33 100,41 96,33" fill="#bae6fd" opacity="0.6" />
      <polygon points="100,23 105,33 100,28 95,33" fill="#ffffff" opacity="0.85" />

      {/* Orbital Starlight Motes */}
      <circle cx="62" cy="40" r="3.2" fill="#fde047" stroke="#ca8a04" strokeWidth="1" />
      <circle cx="138" cy="40" r="3.2" fill="#fde047" stroke="#ca8a04" strokeWidth="1" />
      <polygon points="100,8 102,12 106,13 102,14 100,18 98,14 94,13 98,12" fill="#ffffff" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 6. COZY WINTER BEANIE (hat_beanie_cozy) — [NEW] Ribbed Knit Slouch Beanie
// ---------------------------------------------------------------------------
export const CozyWinterBeanie: React.FC<HeadwearProps> = ({ uniqueId = 'beanie' }) => {
  const knitGrad = `beanie_knit_${uniqueId}`;
  const cuffGrad = `beanie_cuff_${uniqueId}`;

  return (
    <g id="accessory-hat-beanie-cozy" className="accessory-layer">
      <defs>
        <linearGradient id={knitGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="60%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0369a1" />
        </linearGradient>
        <linearGradient id={cuffGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#facc15" />
          <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
      </defs>

      {/* Slouchy Beanie Dome */}
      <path
        d="M 66,54 
           C 64,30 80,18 100,18 
           C 120,18 136,30 134,54 Z"
        fill={`url(#${knitGrad})`}
        stroke="#075985"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Vertical Ribbed Knit Lines */}
      <g stroke="#7dd3fc" strokeWidth="1.4" strokeLinecap="round" opacity="0.75">
        <path d="M 80,52 Q 82,32 94,22" fill="none" />
        <path d="M 90,52 Q 92,30 98,20" fill="none" />
        <path d="M 100,52 L 100,19" fill="none" />
        <path d="M 110,52 Q 108,30 102,20" fill="none" />
        <path d="M 120,52 Q 118,32 106,22" fill="none" />
      </g>

      {/* Folded Golden Ribbed Cuff Band */}
      <rect
        x="63"
        y="50"
        width="74"
        height="14"
        rx="5"
        fill={`url(#${cuffGrad})`}
        stroke="#713f12"
        strokeWidth="2.2"
      />
      {/* Cuff stitch texture */}
      <g stroke="#ca8a04" strokeWidth="1.2">
        <line x1="72" y1="52" x2="72" y2="62" />
        <line x1="82" y1="52" x2="82" y2="62" />
        <line x1="92" y1="52" x2="92" y2="62" />
        <line x1="100" y1="52" x2="100" y2="62" stroke="#ffffff" strokeWidth="1.5" />
        <line x1="108" y1="52" x2="108" y2="62" />
        <line x1="118" y1="52" x2="118" y2="62" />
        <line x1="128" y1="52" x2="128" y2="62" />
      </g>

      {/* Fluffy Snowball Pompom */}
      <circle cx="100" cy="14" r="7.5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
      <circle cx="98" cy="12" r="2.2" fill="#ffffff" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 7. STREET REBEL SNAPBACK (hat_baseball_cap) — [NEW] Snapback Cap
// ---------------------------------------------------------------------------
export const StreetRebelSnapback: React.FC<HeadwearProps> = ({ uniqueId = 'snapback' }) => {
  const capGrad = `cap_main_${uniqueId}`;
  const visorGrad = `cap_visor_${uniqueId}`;

  return (
    <g id="accessory-hat-baseball-cap" className="accessory-layer">
      <defs>
        <linearGradient id={capGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#818cf8" />
          <stop offset="60%" stopColor="#4f46e5" />
          <stop offset="100%" stopColor="#3730a3" />
        </linearGradient>
        <linearGradient id={visorGrad} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#9f1239" />
        </linearGradient>
      </defs>

      {/* Cap Crown Dome */}
      <path
        d="M 68,54 
           C 68,32 82,24 100,24 
           C 118,24 132,32 132,54 Z"
        fill={`url(#${capGrad})`}
        stroke="#1e1b4b"
        strokeWidth="2.5"
      />

      {/* Panel Stitch Seams */}
      <path d="M 100,24 L 100,54" stroke="#c7d2fe" strokeWidth="1.4" fill="none" />
      <path d="M 100,24 Q 85,38 78,54" stroke="#c7d2fe" strokeWidth="1.2" fill="none" opacity="0.6" />
      <path d="M 100,24 Q 115,38 122,54" stroke="#c7d2fe" strokeWidth="1.2" fill="none" opacity="0.6" />

      {/* Embroidered Star Emblem */}
      <polygon
        points="100,34 102.5,39.5 108,40 104,44 105,49.5 100,46.5 95,49.5 96,44 92,40 97.5,39.5"
        fill="#fde047"
        stroke="#ca8a04"
        strokeWidth="1"
      />

      {/* Flat Streetwear Visor Bill */}
      <path
        d="M 62,54 Q 100,66 142,54 L 146,59 Q 100,72 58,59 Z"
        fill={`url(#${visorGrad})`}
        stroke="#881337"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Shiny Foil Authenticity Sticker */}
      <ellipse cx="126" cy="59" rx="4" ry="2.5" fill="#facc15" stroke="#a16207" strokeWidth="0.8" />

      {/* Top Squatchee Button */}
      <circle cx="100" cy="24" r="3.2" fill="#f43f5e" stroke="#881337" strokeWidth="1.2" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 8. MASTER CHEF TOQUE (hat_chef_toque) — [NEW] Puffed Pastry Hat
// ---------------------------------------------------------------------------
export const MasterChefToque: React.FC<any> = ({ uniqueId: _uniqueId = 'chef' }) => {
  return (
    <g id="accessory-hat-chef-toque" className="accessory-layer">
      {/* Billowy White Cloud Puffs */}
      <path
        d="M 68,52 
           C 56,40 60,20 76,20 
           C 82,10 96,10 100,16 
           C 106,8 120,10 126,20 
           C 142,20 144,40 132,52 Z"
        fill="#f8fafc"
        stroke="#94a3b8"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Vertical Puff Pleats */}
      <g stroke="#cbd5e1" strokeWidth="1.6" strokeLinecap="round">
        <path d="M 80,48 Q 80,26 84,22" />
        <path d="M 92,48 Q 94,22 96,18" />
        <path d="M 108,48 Q 106,22 104,18" />
        <path d="M 120,48 Q 120,26 116,22" />
      </g>

      {/* Chef Headband Base */}
      <rect
        x="66"
        y="48"
        width="68"
        height="12"
        rx="3"
        fill="#ffffff"
        stroke="#64748b"
        strokeWidth="2.2"
      />
      {/* Golden Spoon Crest */}
      <line x1="97" y1="54" x2="103" y2="54" stroke="#eab308" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="96" cy="54" r="2" fill="#eab308" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 9. PRO RGB GAMING HEADSET (hat_gamer_headset) — [NEW] Esports Audio Rig
// ---------------------------------------------------------------------------
export const ProGamerHeadset: React.FC<HeadwearProps> = ({ uniqueId = 'gamer' }) => {
  const neonRgb = `gamer_rgb_${uniqueId}`;

  return (
    <g id="accessory-hat-gamer-headset" className="accessory-layer">
      <defs>
        <linearGradient id={neonRgb} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="35%" stopColor="#a855f7" />
          <stop offset="70%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#facc15" />
        </linearGradient>
      </defs>

      {/* Arching Padded Headband */}
      <path
        d="M 54,82 C 50,30 150,30 146,82"
        fill="none"
        stroke="#0f172a"
        strokeWidth="7"
        strokeLinecap="round"
      />
      {/* RGB Light Strip across arch */}
      <path
        d="M 58,78 C 56,36 144,36 142,78"
        fill="none"
        stroke={`url(#${neonRgb})`}
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Left Earcup Assembly */}
      <g>
        <rect x="46" y="74" width="12" height="26" rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
        <rect x="48" y="78" width="8" height="18" rx="4" fill="#0284c7" />
        {/* Glow Ring */}
        <circle cx="52" cy="87" r="3" fill="#38bdf8" />
      </g>

      {/* Right Earcup Assembly */}
      <g>
        <rect x="142" y="74" width="12" height="26" rx="6" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
        <rect x="144" y="78" width="8" height="18" rx="4" fill="#ec4899" />
        {/* Glow Ring */}
        <circle cx="148" cy="87" r="3" fill="#f472b6" />
      </g>

      {/* Boom Microphone */}
      <path
        d="M 52,94 Q 60,116 78,114"
        fill="none"
        stroke="#334155"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <circle cx="80" cy="114" r="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 10. SPRING BLOSSOM FLORA WREATH (hat_flower_crown) — [NEW] Rose & Daisy Wreath
// ---------------------------------------------------------------------------
export const SpringBlossomWreath: React.FC<any> = ({ uniqueId: _uniqueId = 'flora' }) => {
  return (
    <g id="accessory-hat-flower-crown" className="accessory-layer">
      {/* Twisted Vine Circlet */}
      <path
        d="M 64,56 Q 100,64 136,56"
        stroke="#15803d"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M 66,54 Q 100,60 134,54"
        stroke="#86efac"
        strokeWidth="1.5"
        strokeLinecap="round"
        fill="none"
      />

      {/* Tiny Vine Leaves */}
      <path d="M 74,52 Q 78,46 82,50 Z" fill="#22c55e" />
      <path d="M 94,54 Q 98,48 102,52 Z" fill="#22c55e" />
      <path d="M 118,52 Q 122,46 126,50 Z" fill="#22c55e" />

      {/* Left Pink Blossom Rose */}
      <g transform="translate(76, 52)">
        <circle cx="0" cy="0" r="5" fill="#f43f5e" />
        <circle cx="0" cy="0" r="3" fill="#fb7185" />
        <circle cx="0" cy="0" r="1.5" fill="#fef08a" />
      </g>

      {/* Center White Daisy Blossom */}
      <g transform="translate(100, 56)">
        <circle cx="-4" cy="0" r="3" fill="#ffffff" />
        <circle cx="4" cy="0" r="3" fill="#ffffff" />
        <circle cx="0" cy="-4" r="3" fill="#ffffff" />
        <circle cx="0" cy="4" r="3" fill="#ffffff" />
        <circle cx="0" cy="0" r="3" fill="#fde047" stroke="#ca8a04" strokeWidth="0.8" />
      </g>

      {/* Right Violet Blossom */}
      <g transform="translate(124, 52)">
        <circle cx="0" cy="0" r="5" fill="#a855f7" />
        <circle cx="0" cy="0" r="3" fill="#c084fc" />
        <circle cx="0" cy="0" r="1.5" fill="#fef08a" />
      </g>
    </g>
  );
};

// ---------------------------------------------------------------------------
// 11. SLEUTH DETECTIVE FEDORA (hat_detective_fedora) — [NEW] Sherlock Tweed Hat
// ---------------------------------------------------------------------------
export const SleuthDetectiveFedora: React.FC<HeadwearProps> = ({ uniqueId = 'fedora' }) => {
  const tweedGrad = `fedora_tweed_${uniqueId}`;

  return (
    <g id="accessory-hat-detective-fedora" className="accessory-layer">
      <defs>
        <linearGradient id={tweedGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#d97706" />
          <stop offset="60%" stopColor="#92400e" />
          <stop offset="100%" stopColor="#78350f" />
        </linearGradient>
      </defs>

      {/* Curved Fedora Brim */}
      <ellipse
        cx="100"
        cy="58"
        rx="44"
        ry="10"
        fill={`url(#${tweedGrad})`}
        stroke="#451a03"
        strokeWidth="2.2"
      />

      {/* Pinched Fedora Crown */}
      <path
        d="M 72,56 
           C 72,36 84,26 94,22 
           C 98,24 102,24 106,22 
           C 116,26 128,36 128,56 Z"
        fill={`url(#${tweedGrad})`}
        stroke="#451a03"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Crown Center Pinch Shadow */}
      <path d="M 94,22 Q 100,32 106,22" stroke="#451a03" strokeWidth="2" fill="none" />

      {/* Crimson Grosgrain Band */}
      <path
        d="M 73,53 Q 100,59 127,53 L 128,57 Q 100,63 72,57 Z"
        fill="#991b1b"
        stroke="#450a0a"
        strokeWidth="1.2"
      />

      {/* Feather Plume Accent */}
      <path
        d="M 80,52 Q 74,38 72,30 Q 76,38 80,50"
        fill="#fde047"
        stroke="#a16207"
        strokeWidth="1"
      />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 12. WARLORD HORNED HELM (hat_viking_helm) — [NEW] Viking Iron Helmet
// ---------------------------------------------------------------------------
export const WarlordHornedHelm: React.FC<HeadwearProps> = ({ uniqueId = 'viking' }) => {
  const steelGrad = `viking_steel_${uniqueId}`;
  const hornGrad = `viking_horn_${uniqueId}`;

  return (
    <g id="accessory-hat-viking-helm" className="accessory-layer">
      <defs>
        <linearGradient id={steelGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="50%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#334155" />
        </linearGradient>
        <linearGradient id={hornGrad} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="60%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
      </defs>

      {/* Left Curved Ivory Horn */}
      <path
        d="M 68,52 C 50,42 40,24 38,10 C 44,22 56,36 72,46 Z"
        fill={`url(#${hornGrad})`}
        stroke="#78350f"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Right Curved Ivory Horn */}
      <path
        d="M 132,52 C 150,42 160,24 162,10 C 156,22 144,36 128,46 Z"
        fill={`url(#${hornGrad})`}
        stroke="#78350f"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* Main Steel Helmet Dome */}
      <path
        d="M 66,56 
           C 66,32 80,24 100,24 
           C 120,24 134,32 134,56 Z"
        fill={`url(#${steelGrad})`}
        stroke="#0f172a"
        strokeWidth="2.5"
      />

      {/* Riveted Iron Cross Braces */}
      <path d="M 100,24 L 100,56" stroke="#1e293b" strokeWidth="3.5" fill="none" />
      <path d="M 65,54 Q 100,60 135,54" stroke="#1e293b" strokeWidth="3.5" fill="none" />

      {/* Rivet Studs */}
      <circle cx="76" cy="55" r="1.8" fill="#e2e8f0" stroke="#0f172a" strokeWidth="0.8" />
      <circle cx="100" cy="56" r="2.2" fill="#e2e8f0" stroke="#0f172a" strokeWidth="0.8" />
      <circle cx="100" cy="40" r="1.8" fill="#e2e8f0" stroke="#0f172a" strokeWidth="0.8" />
      <circle cx="124" cy="55" r="1.8" fill="#e2e8f0" stroke="#0f172a" strokeWidth="0.8" />
    </g>
  );
};

// ---------------------------------------------------------------------------
// 13. CORSAIR CAPTAIN TRICORNE (hat_pirate_tricorne) — [NEW] Pirate Captain Hat
// ---------------------------------------------------------------------------
export const CorsairCaptainTricorne: React.FC<HeadwearProps> = ({ uniqueId = 'pirate' }) => {
  const leatherGrad = `pirate_leather_${uniqueId}`;

  return (
    <g id="accessory-hat-pirate-tricorne" className="accessory-layer">
      <defs>
        <linearGradient id={leatherGrad} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="60%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>

      {/* Flamboyant Ostrich Feather Plume */}
      <path
        d="M 80,48 Q 62,32 58,16 Q 72,26 84,40"
        fill="#f43f5e"
        stroke="#9f1239"
        strokeWidth="1.8"
      />

      {/* Folded Tricorne Leather Brim */}
      <path
        d="M 54,48 
           Q 78,54 100,40 
           Q 122,54 146,48 
           L 138,58 
           Q 100,68 62,58 Z"
        fill={`url(#${leatherGrad})`}
        stroke="#0f172a"
        strokeWidth="2.5"
        strokeLinejoin="round"
      />

      {/* Golden Lace Edge Trim */}
      <path
        d="M 54,48 Q 78,54 100,40 Q 122,54 146,48"
        stroke="#facc15"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />

      {/* Crown Top Behind */}
      <path
        d="M 76,46 Q 100,28 124,46"
        fill="#1e293b"
        stroke="#0f172a"
        strokeWidth="2"
      />

      {/* Jolly Roger Skull Medallion */}
      <circle cx="100" cy="50" r="5" fill="#facc15" stroke="#713f12" strokeWidth="1" />
      <circle cx="99" cy="49" r="1.2" fill="#0f172a" />
      <circle cx="101" cy="49" r="1.2" fill="#0f172a" />
    </g>
  );
};
