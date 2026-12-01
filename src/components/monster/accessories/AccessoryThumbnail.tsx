/**
 * UNIT REVIEW ARCADE — ACCESSORY THUMBNAIL COMPONENT
 * 
 * Renders high-quality standalone item thumbnail illustrations for wardrobe cards.
 * Replaces generic category emojis with actual visual artwork before the student clicks!
 * Supports all 63 premium accessories across 6 categories.
 */

import React from 'react';
import type { ShopAccessoryItem } from '../../../types/monster';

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
} from './HeadwearCollection';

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
} from './EyewearCollection';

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
} from './OutfitsCollection';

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
} from './WingsCollection';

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
} from './AurasCollection';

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
} from './FramesCollection';

interface AccessoryThumbnailProps {
  item: ShopAccessoryItem;
  size?: number;
  className?: string;
}

export const AccessoryThumbnail: React.FC<AccessoryThumbnailProps> = ({
  item,
  size = 80,
  className = '',
}) => {
  const itemId = item.id;
  const uniqueGrad = `thumb_${itemId}_${Math.random().toString(36).substring(2, 6)}`;

  // Wrapper helper
  const renderSvg = (viewBox: string, content: React.ReactNode) => (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg viewBox={viewBox} className="w-full h-full drop-shadow-md select-none overflow-visible">
        <defs>
          <filter id="soft-glow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {content}
      </svg>
    </div>
  );

  // =========================================================================
  // 1. HEADWEAR CATEGORY (13 Items)
  // =========================================================================
  if (itemId === 'hat_monster_crown') {
    return renderSvg('55 5 90 65', <ImperialRoyalCrown uniqueId={uniqueGrad} />);
  }
  if (itemId === 'hat_party') {
    return renderSvg('65 10 70 60', <PartyConeHat uniqueId={uniqueGrad} />);
  }
  if (itemId === 'hat_crown_bronze') {
    return renderSvg('55 20 90 50', <StarlightTiara uniqueId={uniqueGrad} />);
  }
  if (itemId === 'hat_wizard') {
    return renderSvg('50 5 100 65', <SorcererHat uniqueId={uniqueGrad} />);
  }
  if (itemId === 'hat_celestial_crown') {
    return renderSvg('55 5 90 50', <CelestialArchonDiadem uniqueId={uniqueGrad} />);
  }
  if (itemId === 'hat_beanie_cozy') {
    return renderSvg('55 8 90 60', <CozyWinterBeanie uniqueId={uniqueGrad} />);
  }
  if (itemId === 'hat_baseball_cap') {
    return renderSvg('50 15 100 60', <StreetRebelSnapback uniqueId={uniqueGrad} />);
  }
  if (itemId === 'hat_chef_toque') {
    return renderSvg('55 5 90 60', <MasterChefToque uniqueId={uniqueGrad} />);
  }
  if (itemId === 'hat_gamer_headset') {
    return renderSvg('38 24 124 96', <ProGamerHeadset uniqueId={uniqueGrad} />);
  }
  if (itemId === 'hat_flower_crown') {
    return renderSvg('55 35 90 40', <SpringBlossomWreath uniqueId={uniqueGrad} />);
  }
  if (itemId === 'hat_detective_fedora') {
    return renderSvg('50 15 100 55', <SleuthDetectiveFedora uniqueId={uniqueGrad} />);
  }
  if (itemId === 'hat_viking_helm') {
    return renderSvg('30 5 140 65', <WarlordHornedHelm uniqueId={uniqueGrad} />);
  }
  if (itemId === 'hat_pirate_tricorne') {
    return renderSvg('45 10 110 60', <CorsairCaptainTricorne uniqueId={uniqueGrad} />);
  }

  // =========================================================================
  // 2. EYEWEAR CATEGORY (10 Items)
  // =========================================================================
  if (itemId === 'glasses_star') {
    return renderSvg('36 78 128 42', <CyberStarShades uniqueId={uniqueGrad} />);
  }
  if (itemId === 'glasses_round') {
    return renderSvg('45 80 110 45', <StudySpectacles uniqueId={uniqueGrad} />);
  }
  if (itemId === 'glasses_heart') {
    return renderSvg('45 75 110 48', <RetroHeartShades uniqueId={uniqueGrad} />);
  }
  if (itemId === 'glasses_nerd_tape') {
    return renderSvg('45 80 110 40', <ClassicNerdFrames uniqueId={uniqueGrad} />);
  }
  if (itemId === 'glasses_pixel_deal_with_it') {
    return renderSvg('45 82 110 32', <PixelBossShades uniqueId={uniqueGrad} />);
  }
  if (itemId === 'glasses_aviator') {
    return renderSvg('45 80 110 45', <MaverickGoldAviators uniqueId={uniqueGrad} />);
  }
  if (itemId === 'glasses_monocle_fancy') {
    return renderSvg('92 76 64 102', <AristocratGoldenMonocle uniqueId={uniqueGrad} />);
  }
  if (itemId === 'glasses_steampunk_goggles') {
    return renderSvg('40 80 120 45', <SteampunkClockworkGoggles uniqueId={uniqueGrad} />);
  }
  if (itemId === 'glasses_vr_visor') {
    return renderSvg('45 78 110 40', <HoloGridCyberVisor uniqueId={uniqueGrad} />);
  }
  if (itemId === 'glasses_snorkel_mask') {
    return renderSvg('30 30 130 95', <AquaExplorerSnorkelMask uniqueId={uniqueGrad} />);
  }

  // =========================================================================
  // 3. CLOTHING CATEGORY (11 Items)
  // =========================================================================
  if (itemId === 'cloth_scarf') {
    return renderSvg('60 118 80 65', <WinterExpeditionScarf uniqueId={uniqueGrad} />);
  }
  if (itemId === 'cloth_bowtie') {
    return renderSvg('65 122 70 40', <DapperBowtie uniqueId={uniqueGrad} />);
  }
  if (itemId === 'cloth_hero_cape') {
    return renderSvg('35 120 130 80', <ArcadeChampionCape uniqueId={uniqueGrad} />);
  }
  if (itemId === 'cloth_hoodie_urban') {
    return renderSvg('55 120 90 55', <StreetwearPastelHoodie uniqueId={uniqueGrad} />);
  }
  if (itemId === 'cloth_hawaiian_shirt') {
    return renderSvg('50 125 100 55', <TropicalAlohaShirt uniqueId={uniqueGrad} />);
  }
  if (itemId === 'cloth_varsity_jacket') {
    return renderSvg('55 125 90 55', <CollegiateLettermanJacket uniqueId={uniqueGrad} />);
  }
  if (itemId === 'cloth_winter_sweater') {
    return renderSvg('55 125 90 55', <FestiveReindeerSweater uniqueId={uniqueGrad} />);
  }
  if (itemId === 'cloth_tactical_vest') {
    return renderSvg('55 125 90 55', <AdventureUtilityVest uniqueId={uniqueGrad} />);
  }
  if (itemId === 'cloth_ninja_gi') {
    return renderSvg('55 125 90 55', <ShadowShinobiWrap uniqueId={uniqueGrad} />);
  }
  if (itemId === 'cloth_royal_mantle') {
    return renderSvg('45 120 110 75', <SovereignErmineMantle uniqueId={uniqueGrad} />);
  }
  if (itemId === 'cloth_astronaut_suit') {
    return renderSvg('55 120 90 60', <OdysseySpaceSuitRig uniqueId={uniqueGrad} />);
  }

  // =========================================================================
  // 4. WINGS CATEGORY (11 Items)
  // =========================================================================
  if (itemId === 'wings_magic') {
    return renderSvg('0 5 200 160', <EtherealFairyWings uniqueId={uniqueGrad} />);
  }
  if (itemId === 'wings_fairy') {
    return renderSvg('0 5 200 160', <GlimmerWings uniqueId={uniqueGrad} />);
  }
  if (itemId === 'wings_cosmic_phoenix') {
    return renderSvg('0 5 200 170', <CosmicPhoenixWings uniqueId={uniqueGrad} />);
  }
  if (itemId === 'wings_monarch_butterfly') {
    return renderSvg('0 5 200 165', <MonarchButterflyWings uniqueId={uniqueGrad} />);
  }
  if (itemId === 'wings_bat_vampire') {
    return renderSvg('0 40 200 125', <VampireBatWings uniqueId={uniqueGrad} />);
  }
  if (itemId === 'wings_steampunk_glider') {
    return renderSvg('0 40 200 125', <ClockworkGliderWings uniqueId={uniqueGrad} />);
  }
  if (itemId === 'wings_dragon_infernal') {
    return renderSvg('0 25 200 145', <InfernalDrakeWings uniqueId={uniqueGrad} />);
  }
  if (itemId === 'wings_angel_holy') {
    return renderSvg('0 10 200 145', <SeraphimAngelWings uniqueId={uniqueGrad} />);
  }
  if (itemId === 'wings_cyber_mecha') {
    return renderSvg('0 55 200 85', <MechaJetThrusterWings uniqueId={uniqueGrad} />);
  }
  if (itemId === 'wings_crystal_prism') {
    return renderSvg('0 30 200 125', <GlacialCrystalWings uniqueId={uniqueGrad} />);
  }
  if (itemId === 'wings_leaf_nature') {
    return renderSvg('0 15 200 125', <SylvanSpriteLeafWings uniqueId={uniqueGrad} />);
  }

  // =========================================================================
  // 5. AURAS CATEGORY (9 Items)
  // =========================================================================
  if (itemId === 'aura_legendary') {
    return renderSvg('10 15 180 185', <RadiantSolarFlare uniqueId={uniqueGrad} />);
  }
  if (itemId === 'aura_lightning_storm') {
    return renderSvg('15 20 170 180', <PlasmaThunderstormAura uniqueId={uniqueGrad} />);
  }
  if (itemId === 'aura_cherry_blossom') {
    return renderSvg('15 20 170 180', <SakuraBlossomWhirlwind uniqueId={uniqueGrad} />);
  }
  if (itemId === 'aura_heart_love') {
    return renderSvg('15 20 170 180', <SweetValentineHeartsAura uniqueId={uniqueGrad} />);
  }
  if (itemId === 'aura_fire_inferno') {
    return renderSvg('15 15 170 180', <BlazingPyroclasticInferno uniqueId={uniqueGrad} />);
  }
  if (itemId === 'aura_bubble_splash') {
    return renderSvg('15 20 170 180', <OceanicCoralBubbleAura uniqueId={uniqueGrad} />);
  }
  if (itemId === 'aura_cosmic_nebula') {
    return renderSvg('15 20 170 180', <DeepSpaceGalaxyNebula uniqueId={uniqueGrad} />);
  }
  if (itemId === 'aura_golden_runes') {
    return renderSvg('15 15 170 190', <ArchaicRunicSigilCircle uniqueId={uniqueGrad} />);
  }
  if (itemId === 'aura_glitch_matrix') {
    return renderSvg('15 20 170 180', <CyberpunkDigitalGlitchStream uniqueId={uniqueGrad} />);
  }

  // =========================================================================
  // 6. FRAMES CATEGORY (9 Items)
  // =========================================================================
  if (itemId === 'frame_silver_star') {
    return renderSvg('0 0 200 200', <SilverStarFrame uniqueId={uniqueGrad} />);
  }
  if (itemId === 'frame_gold_laurel') {
    return renderSvg('0 0 200 200', <ImperialGoldenLaurelFrame uniqueId={uniqueGrad} />);
  }
  if (itemId === 'frame_woodland_vine') {
    return renderSvg('0 0 200 200', <EnchantedBrambleVineFrame uniqueId={uniqueGrad} />);
  }
  if (itemId === 'frame_neon_cyber') {
    return renderSvg('0 0 200 200', <HexagonalCyberpunkNeonBorder uniqueId={uniqueGrad} />);
  }
  if (itemId === 'frame_steampunk_brass') {
    return renderSvg('0 0 200 200', <ClockworkGearworkBrassFrame uniqueId={uniqueGrad} />);
  }
  if (itemId === 'frame_glacier_frost') {
    return renderSvg('0 0 200 200', <GlacialIceCrystalBorder uniqueId={uniqueGrad} />);
  }
  if (itemId === 'frame_arcade_retro') {
    return renderSvg('0 0 200 200', <SynthwaveRetroSunsetFrame uniqueId={uniqueGrad} />);
  }
  if (itemId === 'frame_galaxy_portal') {
    return renderSvg('0 0 200 200', <EventHorizonCosmicPortal uniqueId={uniqueGrad} />);
  }
  if (itemId === 'frame_royal_baroque') {
    return renderSvg('0 0 200 200', <SovereignGildedBaroqueFrame uniqueId={uniqueGrad} />);
  }

  // Fallback (Generic clean illustration box)
  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 200 200" className="w-full h-full drop-shadow-sm select-none">
        <circle cx="100" cy="100" r="70" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="3" />
        <polygon points="100,80 106,94 121,94 109,103 113,117 100,108 87,117 91,103 79,94 94,94" fill="#94a3b8" />
      </svg>
    </div>
  );
};
