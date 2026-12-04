import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ArrowLeft,
  Shuffle,
  Save,
  Coins,
  CheckCircle2,
  Lock,
  Palette,
  Eye,
  Smile,
  Crown,
  Shirt,
  AlertCircle,
  Check,
  ChevronRight,
  RotateCcw,
  X,
  BookOpen,
} from 'lucide-react';
import { useArcade } from '../../context/ArcadeContext';
import { useAuth } from '../../context/AuthContext';
import { useGamification } from '../../context/GamificationContext';
import { MonsterAvatar } from './MonsterAvatar';
import { AccessoryThumbnail } from './accessories/AccessoryThumbnail';
import { LookbookPanel } from './LookbookPanel';
import { MonsterpediaScreen } from './MonsterpediaScreen';
import { MonsterService, MONSTER_OPTIONS } from '../../services/monsterService';
import { CoinService } from '../../services/coinService';
import { sounds } from '../../services/soundEffects';
import {
  FUTURE_SHOP_CATALOG,
  MAX_LOOKBOOK_PRESETS,
  MONSTER_MILESTONES,
  getMonsterMilestoneInfo,
  type MonsterConfig,
  type MonsterBodyShape,
  type MonsterBodyColor,
  type MonsterEyeType,
  type MonsterMouthType,
  type MonsterHornType,
  type MonsterCheekType,
  type MonsterPattern,
  type ShopAccessoryItem,
  type MonsterAccessories,
  type MonsterAccessorySlot,
  type MonsterOutfitPreset,
} from '../../types/monster';

type MonsterWorldView = 'hub' | 'studio' | 'shop' | 'evolution' | 'monsterpedia';
type StudioTab = 'color' | 'shape' | 'eyes' | 'mouth' | 'features' | 'patterns';
type ShopCategoryFilter = 'all' | 'hat' | 'glasses' | 'clothing' | 'wings' | 'aura' | 'frame' | 'rewards';

export const MonsterWorldScreen: React.FC = () => {
  const { navigateTo } = useArcade();
  const { student, sessionToken, updateStudentMonster, updateStudent } = useAuth();
  const { profile: gamificationProfile, updateProfileMonster } = useGamification();
  const studentNumber = student?.studentNumber || '';

  // Calculate current XP & Lifecycle milestone
  const studentXp = gamificationProfile?.totalXp ?? 0;
  const milestone = getMonsterMilestoneInfo(studentXp);

  // Screen View State
  const [currentView, setCurrentView] = useState<MonsterWorldView>('hub');
  const [activeStudioTab, setActiveStudioTab] = useState<StudioTab>('color');
  const [shopCategory, setShopCategory] = useState<ShopCategoryFilter>('all');
  const [selectedEvoTier, setSelectedEvoTier] = useState<number>(() => Math.max(1, milestone.evolutionTier || 1));
  const [evoShowAccessories, setEvoShowAccessories] = useState<boolean>(true);

  // Egg interaction wiggle & playful tap counter state
  const [eggWiggle, setEggWiggle] = useState(false);
  const [eggTapCount, setEggTapCount] = useState(0);

  // Monster state
  const [monster, setMonster] = useState<MonsterConfig>(() => {
    return MonsterService.resolveMonster(student?.monster, studentNumber);
  });

  // Shop Mirror Preview accessories
  const [previewAccessories, setPreviewAccessories] = useState<MonsterAccessories>(() => {
    return monster.accessories || {};
  });

  // Save / Action feedback states
  const [isSaving, setIsSaving] = useState(false);
  const [isApplyingLook, setIsApplyingLook] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [shopActionError, setShopActionError] = useState<string | null>(null);
  const [shopActionSuccess, setShopActionSuccess] = useState<string | null>(null);
  const [busyPresetId, setBusyPresetId] = useState<string | null>(null);
  const [isSavingPreset, setIsSavingPreset] = useState(false);
  const [lookbookStatus, setLookbookStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Celebration modals
  const [showHatchingModal, setShowHatchingModal] = useState<boolean>(false);
  const [showEvolutionModal, setShowEvolutionModal] = useState<boolean>(false);

  // Coins balance (reacts immediately to AuthContext updates + CoinService updates)
  const coinSummary = CoinService.getSummary(studentNumber);
  const coinBalance = student?.totalCoins ?? coinSummary.balance;

  // On mount / session verify, fetch cloud monster and check celebrations
  useEffect(() => {
    let isCancelled = false;

    if (studentNumber && sessionToken) {
      MonsterService.fetchMonster(studentNumber, sessionToken)
        .then((res) => {
          if (!isCancelled && res.success && res.monster) {
            setMonster(res.monster);
            setPreviewAccessories(res.monster.accessories || {});
            updateStudentMonster?.(res.monster);
            updateProfileMonster?.(res.monster);
            if (typeof res.totalCoins === 'number') {
              CoinService.setBalance(studentNumber, res.totalCoins);
              updateStudent?.({ totalCoins: res.totalCoins });
            }
          }
        })
        .catch((err) => {
          console.warn('[MonsterWorldScreen] Background monster fetch deferred:', err);
        });
    } else if (studentNumber) {
      const resolved = MonsterService.resolveMonster(student?.monster, studentNumber);
      setMonster(resolved);
      setPreviewAccessories(resolved.accessories || {});
    }

    // Check Hatching celebration (if student is 500+ XP but hasn't seen celebration yet)
    if (studentNumber && milestone.isHatched && !MonsterService.hasSeenHatching(studentNumber)) {
      setShowHatchingModal(true);
      sounds.playSuccess();
    } else if (
      studentNumber &&
      milestone.evolutionTier >= 2 &&
      !MonsterService.hasSeenEvolution(studentNumber, milestone.evolutionTier)
    ) {
      setShowEvolutionModal(true);
      sounds.playSuccess();
    }

    return () => {
      isCancelled = true;
    };
  }, [studentNumber, sessionToken, milestone.isHatched, milestone.evolutionTier, updateStudentMonster, updateProfileMonster, updateStudent]);

  useEffect(() => {
    if (milestone.evolutionTier >= 1) {
      setSelectedEvoTier(milestone.evolutionTier);
    }
  }, [milestone.evolutionTier]);

  // Handle Egg Tap
  const handleEggTap = () => {
    sounds.playTap();
    setEggTapCount((c) => c + 1);
    setEggWiggle(true);
    setTimeout(() => setEggWiggle(false), 600);
  };

  // Studio tab stepper helper
  const STUDIO_TAB_ORDER: StudioTab[] = ['color', 'shape', 'eyes', 'mouth', 'features', 'patterns'];
  const studioColorSwatches: Record<MonsterBodyColor, { hex: string; ring: string }> = {
    cyan: { hex: 'linear-gradient(135deg, #38bdf8, #0284c7)', ring: '#0284c7' },
    purple: { hex: 'linear-gradient(135deg, #c084fc, #7e22ce)', ring: '#7e22ce' },
    pink: { hex: 'linear-gradient(135deg, #f472b6, #db2777)', ring: '#db2777' },
    lime: { hex: 'linear-gradient(135deg, #a3e635, #65a30d)', ring: '#65a30d' },
    orange: { hex: 'linear-gradient(135deg, #fb923c, #ea580c)', ring: '#ea580c' },
    amber: { hex: 'linear-gradient(135deg, #fbbf24, #d97706)', ring: '#d97706' },
    emerald: { hex: 'linear-gradient(135deg, #34d399, #059669)', ring: '#059669' },
    indigo: { hex: 'linear-gradient(135deg, #818cf8, #4338ca)', ring: '#4338ca' },
  };

  const handleRevertStudioUnsaved = () => {
    sounds.playTap();
    const saved = MonsterService.resolveMonster(student?.monster, studentNumber);
    setMonster(saved);
    setSavedNotice(false);
    setSaveError(null);
  };

  // Studio handlers
  const handleStudioUpdate = <K extends keyof MonsterConfig>(key: K, value: MonsterConfig[K]) => {
    setMonster((prev) => ({
      ...prev,
      [key]: value,
    }));
    setSavedNotice(false);
    setSaveError(null);
  };

  const handleSurpriseMe = () => {
    sounds.playTap();
    const randomMonster = MonsterService.generateRandomMonster(monster.name);
    // Preserve accessories if already owned
    randomMonster.accessories = monster.accessories;
    setMonster(randomMonster);
    setSavedNotice(false);
    setSaveError(null);
  };

  const handleSaveMonster = async () => {
    if (!studentNumber) return;
    sounds.playTap();
    setIsSaving(true);
    setSaveError(null);

    const token = sessionToken || '';
    const result = await MonsterService.saveMonster(studentNumber, token, monster);

    if (result.success && result.monster) {
      sounds.playSuccess();
      setMonster(result.monster);
      setPreviewAccessories(result.monster.accessories || {});
      updateStudentMonster?.(result.monster);
      updateProfileMonster?.(result.monster);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } else {
      sounds.playError();
      setSavedNotice(false);
      setSaveError(result.error || 'Could not save monster to server. Please try again.');
    }
    setIsSaving(false);
  };

  // Shop handlers
  const handleTryOnAccessory = (item: ShopAccessoryItem) => {
    sounds.playTap();
    setShopActionError(null);
    setShopActionSuccess(null);
    setPreviewAccessories((prev) => {
      const isCurrentlyPreviewing = prev[item.category] === item.id;
      return {
        ...prev,
        [item.category]: isCurrentlyPreviewing ? null : item.id,
      };
    });
  };

  const handleRemovePreviewSlot = (category: keyof MonsterAccessories) => {
    sounds.playTap();
    setPreviewAccessories((prev) => ({
      ...prev,
      [category]: null,
    }));
  };

  const OUTFIT_SLOTS: Array<'hat' | 'glasses' | 'clothing' | 'wings' | 'aura' | 'frame'> = [
    'hat', 'glasses', 'clothing', 'wings', 'aura', 'frame',
  ];

  const handleResetPreview = () => {
    sounds.playTap();
    setShopActionError(null);
    setShopActionSuccess(null);
    setPreviewAccessories(monster.accessories || {});
  };

  const handleApplyPreviewLook = async () => {
    if (!studentNumber) return;
    sounds.playTap();
    setShopActionError(null);
    setShopActionSuccess(null);

    const owned = monster.accessories?.owned || [];
    const unownedFitted: string[] = [];
    const targetSlots: Partial<Record<'hat' | 'glasses' | 'clothing' | 'wings' | 'aura' | 'frame', string | null>> = {};

    for (const slotKey of OUTFIT_SLOTS) {
      const fittedId = previewAccessories[slotKey] ? String(previewAccessories[slotKey]).trim() : null;
      if (fittedId && !owned.includes(fittedId)) {
        const itemObj = FUTURE_SHOP_CATALOG.find((it) => it.id === fittedId);
        unownedFitted.push(itemObj?.name || fittedId);
      }
      targetSlots[slotKey] = fittedId || null;
    }

    if (unownedFitted.length > 0) {
      sounds.playError();
      setShopActionError(`Buy or remove unowned preview items before saving look: ${unownedFitted.join(', ')}`);
      setTimeout(() => setShopActionError(null), 5000);
      return;
    }

    setIsApplyingLook(true);
    const result = await MonsterService.equipLook(studentNumber, sessionToken || undefined, targetSlots);
    setIsApplyingLook(false);

    if (result.success && result.monster) {
      sounds.playSuccess();
      setMonster(result.monster);
      setPreviewAccessories(result.monster.accessories || {});
      updateStudentMonster?.(result.monster);
      updateProfileMonster?.(result.monster);
      if (typeof result.totalCoins === 'number') {
        updateStudent?.({ totalCoins: result.totalCoins });
      }
      setShopActionSuccess('Saved your complete previewed outfit!');
      setTimeout(() => setShopActionSuccess(null), 3500);
    } else {
      sounds.playError();
      setShopActionError(result.error || 'Could not equip previewed outfit.');
      setTimeout(() => setShopActionError(null), 4500);
    }
  };

  const handleBuyAccessory = async (item: ShopAccessoryItem) => {
    if (!studentNumber) return;
    sounds.playTap();
    setShopActionError(null);
    setShopActionSuccess(null);

    if (item.isClassroomReward) {
      sounds.playError();
      setShopActionError('Classroom rewards are earned through classroom behavior points and cannot be bought with coins!');
      setTimeout(() => setShopActionError(null), 4000);
      return;
    }

    const studentClass = student?.class || '';
    const result = await MonsterService.purchaseAccessory(
      studentNumber,
      sessionToken || undefined,
      studentClass,
      item.id
    );

    if (result.success && result.monster) {
      sounds.playSuccess();
      setMonster(result.monster);
      setPreviewAccessories((prev) => ({
        ...prev,
        [item.category]: item.id,
        owned: result.monster.accessories?.owned,
      }));
      updateStudentMonster?.(result.monster);
      updateProfileMonster?.(result.monster);
      if (typeof result.totalCoins === 'number') {
        CoinService.setBalance(studentNumber, result.totalCoins);
        updateStudent?.({ totalCoins: result.totalCoins });
      }
      setShopActionSuccess(`Purchased ${item.name}! Click "Equip Previewed Look" or "Equip" to save.`);
      setTimeout(() => setShopActionSuccess(null), 4000);
    } else {
      sounds.playError();
      setShopActionError(result.error || 'Purchase failed.');
      setTimeout(() => setShopActionError(null), 4000);
    }
  };

  const handleEquipToggle = async (item: ShopAccessoryItem) => {
    if (!studentNumber) return;
    sounds.playTap();
    setShopActionError(null);
    setShopActionSuccess(null);

    const currentSlot = monster.accessories?.[item.category as keyof MonsterAccessories] as string | undefined;
    const newId = currentSlot === item.id ? null : item.id;

    const result = await MonsterService.equipAccessory(
      studentNumber,
      sessionToken || undefined,
      item.category as 'hat' | 'glasses' | 'clothing' | 'wings' | 'aura' | 'frame',
      newId
    );

    if (result.success && result.monster) {
      sounds.playSuccess();
      setMonster(result.monster);
      setPreviewAccessories((prev) => ({
        ...prev,
        [item.category]: newId,
        owned: result.monster.accessories?.owned,
      }));
      updateStudentMonster?.(result.monster);
      updateProfileMonster?.(result.monster);
      setShopActionSuccess(newId ? `Equipped ${item.name}!` : `Unequipped ${item.name}.`);
      setTimeout(() => setShopActionSuccess(null), 2500);
    } else {
      sounds.playError();
      setShopActionError(result.error || 'Equip failed.');
      setTimeout(() => setShopActionError(null), 4000);
    }
  };

  // Lookbook preset handlers (Phase 3)
  const syncMonsterWithLookbookResult = (updatedMonster: MonsterConfig, totalCoins?: number, syncPreview = false) => {
    setMonster(updatedMonster);
    if (syncPreview) {
      setPreviewAccessories(updatedMonster.accessories || {});
    }
    updateStudentMonster?.(updatedMonster);
    updateProfileMonster?.(updatedMonster);
    if (typeof totalCoins === 'number') {
      updateStudent?.({ totalCoins });
    }
  };

  const handleSaveLookbookPreset = async (name: string, presetId?: string) => {
    if (!studentNumber) return;
    sounds.playTap();
    setLookbookStatus(null);
    setIsSavingPreset(true);

    const slotsToSave: Partial<Record<MonsterAccessorySlot, string | null>> = {};
    for (const slot of OUTFIT_SLOTS) {
      if (previewAccessories[slot]) {
        slotsToSave[slot] = previewAccessories[slot];
      }
    }

    const result = await MonsterService.saveLookbookPreset(studentNumber, sessionToken || undefined, {
      presetId,
      name,
      slots: slotsToSave,
    });
    setIsSavingPreset(false);

    if (result.success && result.monster) {
      sounds.playSuccess();
      syncMonsterWithLookbookResult(result.monster, result.totalCoins);
      setLookbookStatus({ type: 'success', text: `Saved Lookbook preset "${name}"!` });
      setTimeout(() => setLookbookStatus(null), 3500);
    } else {
      sounds.playError();
      setLookbookStatus({ type: 'error', text: result.error || 'Could not save Lookbook preset.' });
      setTimeout(() => setLookbookStatus(null), 4500);
    }
  };

  const handlePreviewLookbookPreset = (preset: MonsterOutfitPreset) => {
    sounds.playTap();
    setLookbookStatus(null);
    setPreviewAccessories({
      ...preset.accessories,
      owned: monster.accessories?.owned,
      lookbooks: monster.accessories?.lookbooks,
    });
  };

  const handleEquipLookbookPreset = async (presetId: string) => {
    if (!studentNumber) return;
    sounds.playTap();
    setLookbookStatus(null);
    setBusyPresetId(presetId);

    const result = await MonsterService.equipLookbookPreset(studentNumber, sessionToken || undefined, presetId);
    setBusyPresetId(null);

    if (result.success && result.monster) {
      sounds.playSuccess();
      syncMonsterWithLookbookResult(result.monster, result.totalCoins, true);
      setLookbookStatus({ type: 'success', text: 'Equipped Lookbook outfit preset!' });
      setTimeout(() => setLookbookStatus(null), 3000);
    } else {
      sounds.playError();
      setLookbookStatus({ type: 'error', text: result.error || 'Could not equip Lookbook preset.' });
      setTimeout(() => setLookbookStatus(null), 4500);
    }
  };

  const handleDeleteLookbookPreset = async (presetId: string) => {
    if (!studentNumber) return;
    sounds.playTap();
    setLookbookStatus(null);
    setBusyPresetId(presetId);

    const result = await MonsterService.deleteLookbookPreset(studentNumber, sessionToken || undefined, presetId);
    setBusyPresetId(null);

    if (result.success && result.monster) {
      syncMonsterWithLookbookResult(result.monster, result.totalCoins);
      setLookbookStatus({ type: 'success', text: 'Deleted Lookbook preset.' });
      setTimeout(() => setLookbookStatus(null), 2500);
    } else {
      sounds.playError();
      setLookbookStatus({ type: 'error', text: result.error || 'Could not delete Lookbook preset.' });
      setTimeout(() => setLookbookStatus(null), 4500);
    }
  };

  // Celebration confirm handlers
  const handleConfirmHatching = () => {
    sounds.playTap();
    if (studentNumber) {
      MonsterService.markHatchingSeen(studentNumber);
    }
    setShowHatchingModal(false);
    setCurrentView('studio');
  };

  const handleConfirmEvolution = () => {
    sounds.playTap();
    if (studentNumber) {
      MonsterService.markEvolutionSeen(studentNumber, milestone.evolutionTier);
    }
    setShowEvolutionModal(false);
  };

  // Accessory Owned Check
  const isAccessoryOwned = (itemId: string) => {
    return (monster.accessories?.owned || []).includes(itemId);
  };

  // Accessory Equipped Check
  const isAccessoryEquipped = (item: ShopAccessoryItem) => {
    return monster.accessories?.[item.category as keyof MonsterAccessories] === item.id;
  };

  // Filter Catalog
  const filteredShopItems = FUTURE_SHOP_CATALOG.filter((item) => {
    if (shopCategory === 'all') return true;
    if (shopCategory === 'rewards') return Boolean(item.isClassroomReward);
    return item.category === shopCategory;
  });

  // Label dictionaries for Studio
  const colorLabels: Record<MonsterBodyColor, string> = {
    cyan: 'Sky Cyan',
    purple: 'Mystic Purple',
    pink: 'Bubblegum Pink',
    lime: 'Lime Sprout',
    orange: 'Sunset Orange',
    amber: 'Amber Gold',
    emerald: 'Mint Emerald',
    indigo: 'Deep Indigo',
  };

  const shapeLabels: Record<MonsterBodyShape, string> = {
    blob: 'Happy Blob',
    fuzzy: 'Fuzzy Pal',
    sprout: 'Tall Sprout',
    slime: 'Bouncy Slime',
    chubby: 'Gentle Chubby',
    star: 'Starlight Star',
  };

  const eyeLabels: Record<MonsterEyeType, string> = {
    anime: 'Anime Sparkle',
    cyclops: 'Cosmic Cyclops',
    sleepy: 'Relaxed Peepers',
    wink: 'Playful Wink',
    three_eyes: 'Triple Alien',
    googly: 'Googly Fun',
  };

  const mouthLabels: Record<MonsterMouthType, string> = {
    smile: 'Warm Smile',
    fang_grin: 'Cute Fangs',
    laughing: 'Joyful Laugh',
    goofy_teeth: 'Buck Teeth',
    cat_mouth: 'Cat Mouth',
    whistle: 'Sweet Whistle',
  };

  const hornLabels: Record<MonsterHornType, string> = {
    none: 'Smooth Head',
    single_horn: 'Unicorn Horn',
    twin_horns: 'Twin Horns',
    antennae: 'Bouncy Antennae',
    leaves: 'Sprout Leaves',
    cat_ears: 'Cat Ears',
  };

  const cheekLabels: Record<MonsterCheekType, string> = {
    none: 'Clear Cheeks',
    blush_dots: 'Rosy Blush',
    freckles: 'Cute Freckles',
    spiral: 'Spiral Swirls',
    stars: 'Star Freckles',
  };

  const patternLabels: Record<MonsterPattern, string> = {
    none: 'Solid Body',
    belly_patch: 'Pastel Belly',
    spots: 'Confetti Spots',
    stripes: 'Tiger Stripes',
    heart: 'Heart Patch',
  };

  return (
    <div className="relative min-h-[calc(100vh-4.5rem)] py-6 px-4 md:px-8 max-w-7xl mx-auto w-full flex flex-col space-y-6 selection:bg-cyan-500 selection:text-white min-w-0 max-w-full overflow-x-hidden sm:overflow-x-visible">

      {/* Background Decor: Floating Clouds */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-10 right-14 opacity-70 anim-cloud">
          <svg width="220" height="110" viewBox="0 0 220 110" fill="#ffffff">
            <path d="M 30 75 A 30 30 0 0 1 85 60 A 45 45 0 0 1 160 55 A 30 30 0 0 1 200 75 A 20 20 0 0 1 180 100 L 45 100 A 20 20 0 0 1 30 75 Z" filter="drop-shadow(0 10px 20px rgba(14,165,233,0.08))" />
          </svg>
        </div>
        <div className="absolute top-48 left-10 opacity-60 anim-cloud" style={{ animationDelay: '4.5s' }}>
          <svg width="170" height="85" viewBox="0 0 170 85" fill="#ffffff">
            <path d="M 22 60 A 24 24 0 0 1 65 50 A 35 35 0 0 1 125 45 A 24 24 0 0 1 158 60 A 16 16 0 0 1 142 80 L 32 80 A 16 16 0 0 1 22 60 Z" filter="drop-shadow(0 8px 16px rgba(14,165,233,0.06))" />
          </svg>
        </div>
      </div>

      {/* ================================================================= */}
      {/* TOP HEADER & BAR                                                  */}
      {/* ================================================================= */}
      <div className="card-island p-4 sm:p-6 flex flex-wrap items-center justify-between gap-3 sm:gap-4 relative z-10 bg-white min-w-0 max-w-full">

        {/* Left: Back & Mode Indicator */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 min-w-0">
          <button
            onClick={() => {
              sounds.playBack();
              if (currentView !== 'hub') {
                setCurrentView('hub');
              } else {
                navigateTo({ view: 'home' });
              }
            }}
            className="p-3 rounded-2xl bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 hover:text-slate-900 transition-all flex items-center gap-1.5 shadow-sm font-bold text-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{currentView === 'hub' ? 'Back to Island Home' : 'Back to Sanctuary'}</span>
          </button>

          {currentView !== 'hub' && (
            <span className="text-xs uppercase font-mono font-black px-3 py-1.5 rounded-xl bg-purple-100 text-purple-800 border border-purple-300 shadow-sm">
              {currentView === 'studio' && '🎨 Monster Studio'}
              {currentView === 'shop' && '🛍️ Monster Wardrobe'}
              {currentView === 'evolution' && '🌟 Evolution Chamber'}
              {currentView === 'monsterpedia' && '📖 Monsterpedia & Lookbook'}
            </span>
          )}
          {currentView === 'shop' && (
            <button
              type="button"
              onClick={() => {
                sounds.playNavigate();
                setCurrentView('monsterpedia');
              }}
              className="text-xs font-black px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 transition inline-flex items-center gap-1.5"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Monsterpedia ({(monster.accessories?.owned || []).length}/{FUTURE_SHOP_CATALOG.length})</span>
            </button>
          )}
          {currentView === 'monsterpedia' && milestone.isShopUnlocked && (
            <button
              type="button"
              onClick={() => {
                sounds.playNavigate();
                setCurrentView('shop');
              }}
              className="text-xs font-black px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 transition inline-flex items-center gap-1.5"
            >
              <span>🛍️ Enter Wardrobe</span>
            </button>
          )}
        </div>

        {/* Right: Coins Balance Pill */}
        <div className="flex items-center gap-2.5 px-4 py-2 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-900 shadow-sm">
          <Coins className="w-5 h-5 text-amber-500 animate-pulse" />
          <div className="flex flex-col text-left">
            <span className="text-[10px] uppercase font-black tracking-wider text-amber-800">Monster Coins</span>
            <span className="text-lg font-black font-mono leading-none">{coinBalance}</span>
          </div>
        </div>

      </div>

      {/* ================================================================= */}
      {/* VIEW 1: HUB OVERVIEW                                              */}
      {/* ================================================================= */}
      {currentView === 'hub' && (
        <div className="space-y-6 relative z-10">

          {/* STAGE A: EGG & CRACKING EGG STAGES (0 - 499 XP) */}
          {milestone.isEgg ? (
            <div className="card-island p-6 sm:p-8 bg-white border-2 border-purple-200 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center relative overflow-hidden">
              {/* Left: Illuminated Incubation Pedestal */}
              <div className="lg:col-span-5 flex flex-col items-center text-center space-y-3">
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-100 border border-purple-300 text-purple-800 text-xs font-black">
                  <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                  <span>
                    {milestone.stage === 'egg' ? 'Incubating Mystery Egg' : 'Magical Fissures Forming!'}
                  </span>
                </div>

                <div
                  onClick={handleEggTap}
                  className={`relative w-60 h-60 sm:w-64 sm:h-64 rounded-3xl bg-gradient-to-tr from-amber-50 via-sky-50 to-purple-100/70 border-4 border-white shadow-2xl flex items-center justify-center p-4 overflow-visible cursor-pointer select-none transition-transform duration-300 ${eggWiggle ? 'scale-105 rotate-2' : ''
                    }`}
                  title="Tap to cheer on your egg!"
                >
                  <div className="absolute inset-4 rounded-full bg-amber-300/30 blur-2xl pointer-events-none egg-warm-glow" />
                  <div className="absolute inset-x-10 bottom-4 h-5 bg-purple-950/15 rounded-full blur-md pointer-events-none" />
                  <MonsterAvatar
                    config={monster}
                    size={210}
                    stage={milestone.stage}
                    animate
                    interactive
                    className="relative z-10"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <span className="px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-xs font-black">
                    👆 Tap egg to warm it up!
                  </span>
                  {eggTapCount > 0 && (
                    <span className="px-2.5 py-1 rounded-full bg-purple-100 border border-purple-200 text-purple-800 text-[11px] font-black font-mono">
                      ✨ {eggTapCount} {eggTapCount === 1 ? 'Cheer' : 'Cheers'}
                    </span>
                  )}
                </div>
              </div>

              {/* Right: Incubation Roadmap & Unlock Goals */}
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-black font-display text-slate-900">
                    {milestone.stage === 'egg'
                      ? 'Your Companion Egg is Warming Up!'
                      : 'Get Ready — Cracks Are Spreading!'}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
                    {milestone.stage === 'egg'
                      ? 'Complete English quests and unit reviews to incubate your egg toward Hatching Day.'
                      : `Only ${Math.max(0, MONSTER_MILESTONES.HATCHING_XP - studentXp)} XP remaining until your custom monster companion hatches!`}
                  </p>
                </div>

                {/* 3-Step Egg Stepper */}
                <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
                  {[
                    { xp: '0 XP', title: 'Mystery Egg', active: studentXp >= 0 },
                    { xp: '250 XP', title: 'Cracking Egg', active: studentXp >= MONSTER_MILESTONES.EGG_CRACKING_XP },
                    { xp: '500 XP', title: 'Hatching Day!', active: studentXp >= MONSTER_MILESTONES.HATCHING_XP },
                  ].map((step) => (
                    <div
                      key={step.title}
                      className={`p-2.5 rounded-2xl border-2 font-bold ${step.active
                          ? 'bg-purple-50 border-purple-300 text-purple-900'
                          : 'bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                    >
                      <div className="text-[10px] font-mono font-black uppercase">{step.xp}</div>
                      <div className="font-black mt-0.5">{step.title}</div>
                    </div>
                  ))}
                </div>

                {/* Incubation Progress Bar */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex justify-between items-center text-xs font-black text-slate-800">
                    <span>Hatching Progress</span>
                    <span className="text-purple-700 font-mono">
                      {studentXp} / {MONSTER_MILESTONES.HATCHING_XP} XP ({milestone.progressPercent}%)
                    </span>
                  </div>
                  <div className="h-3.5 w-full rounded-full bg-slate-200 overflow-hidden p-0.5">
                    <div
                      className="h-full bg-gradient-to-r from-amber-400 via-pink-400 to-purple-500 rounded-full transition-all duration-500"
                      style={{ width: `${milestone.progressPercent}%` }}
                    />
                  </div>
                </div>

                {/* Feature Locks & Monsterpedia Action */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left">
                  <div className="p-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 flex items-center gap-3">
                    <Lock className="w-5 h-5 text-slate-400 shrink-0" />
                    <div className="text-xs">
                      <strong className="block text-slate-900 font-black">Monster Studio</strong>
                      <span className="text-slate-500">Unlocks at 500 XP on Hatching Day!</span>
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-slate-50 border-2 border-slate-200 flex items-center gap-3">
                    <Lock className="w-5 h-5 text-slate-400 shrink-0" />
                    <div className="text-xs">
                      <strong className="block text-slate-900 font-black">Monster Wardrobe</strong>
                      <span className="text-slate-500">Boutique shop unlocks at 750 XP!</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sounds.playNavigate();
                    setCurrentView('monsterpedia');
                  }}
                  className="px-5 py-2.5 rounded-2xl bg-indigo-50 hover:bg-indigo-100 border-2 border-indigo-200 text-indigo-800 font-black text-xs inline-flex items-center gap-2 transition shadow-xs"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>Browse Monsterpedia ({(monster.accessories?.owned || []).length}/{FUTURE_SHOP_CATALOG.length} Accessories)</span>
                </button>
              </div>
            </div>
          ) : (
            /* STAGE B: HATCHED MONSTER HOME (500+ XP) */
            <div className="space-y-6">

              {/* Monster Hero Showcase */}
              <div className="card-island p-6 sm:p-8 bg-white border-2 border-purple-200 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6 relative overflow-hidden">
                <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left min-w-0">

                  {/* Illuminated Companion Sanctuary Pedestal */}
                  <div className="flex flex-col items-center gap-2 shrink-0">
                    <div className="relative w-52 h-52 rounded-3xl bg-gradient-to-tr from-emerald-50 via-sky-50 to-purple-100/70 border-4 border-white shadow-2xl flex items-center justify-center p-3 overflow-visible">
                      <div className="absolute inset-0 bg-radial from-white/75 via-transparent to-transparent pointer-events-none rounded-3xl" />
                      <div className="absolute inset-x-8 bottom-3 h-5 bg-purple-950/15 rounded-full blur-md pointer-events-none" />
                      <MonsterAvatar
                        config={monster}
                        size={184}
                        animate
                        interactive
                        onTap={() => sounds.playTap()}
                        stage={milestone.stage}
                        evolutionTier={milestone.evolutionTier}
                        className="relative z-10"
                      />
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Tap {monster.name} to say hi
                    </span>
                  </div>

                  <div className="space-y-2.5 min-w-0">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 border border-purple-300 text-purple-800 text-xs font-black">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>{milestone.stageName} • Tier {milestone.evolutionTier}</span>
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-black font-display text-slate-900 truncate">{monster.name}</h2>
                    <p className="text-xs sm:text-sm text-slate-600 font-medium max-w-md">
                      Your loyal learning companion ({shapeLabels[monster.bodyShape]}). Practice daily to grow stronger and unlock new styles!
                    </p>

                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1 text-xs">
                      <span className="px-3 py-1 rounded-xl bg-slate-100 border border-slate-200 text-slate-800 font-mono font-bold">
                        Lifetime XP: <strong className="text-sky-700">{studentXp.toLocaleString()}</strong>
                      </span>
                      <span className="px-3 py-1 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 font-black inline-flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5 text-amber-500" />
                        <span>{coinBalance} Coins</span>
                      </span>
                      <span className="px-3 py-1 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-800 font-black font-mono">
                        Collection: {(monster.accessories?.owned || []).length}/{FUTURE_SHOP_CATALOG.length}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Evolution Milestone Progress (or Max Tier Badge) */}
                {milestone.nextMilestoneXp ? (
                  <div className="w-full lg:w-72 bg-gradient-to-b from-purple-50/90 to-indigo-50/60 border-2 border-purple-200 rounded-3xl p-4 text-left space-y-2.5 shrink-0">
                    <div className="flex justify-between items-center text-xs font-black text-purple-950">
                      <span>Next Evolution</span>
                      <span className="text-purple-700 font-mono">{milestone.progressPercent}%</span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-purple-200/60 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full transition-all duration-500"
                        style={{ width: `${milestone.progressPercent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] font-bold text-slate-500">
                      <span>{studentXp.toLocaleString()} XP</span>
                      <span>Goal: {milestone.nextMilestoneXp.toLocaleString()} XP</span>
                    </div>
                  </div>
                ) : (
                  <div className="w-full lg:w-72 bg-gradient-to-tr from-amber-50 via-yellow-50 to-purple-50 border-2 border-amber-300 rounded-3xl p-4 text-left space-y-1.5 shrink-0">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[10px] font-black uppercase">
                      <Crown className="w-3 h-3 text-amber-600" /> Max Evolution Reached
                    </div>
                    <div className="text-sm font-black text-slate-900">Cosmic Apex Legend</div>
                    <p className="text-[11px] text-slate-600 font-medium">
                      Your companion shines in full Cosmic Apex form!
                    </p>
                  </div>
                )}
              </div>

              {/* 4 Main Action Portals */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">

                {/* 1. Monster Studio Portal */}
                <div
                  onClick={() => {
                    sounds.playNavigate();
                    setCurrentView('studio');
                  }}
                  className="card-island p-6 bg-white border-2 border-sky-300 hover:border-sky-500 cursor-pointer flex flex-col justify-between shadow-md group transition-all"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition">
                      🎨
                    </div>
                    <h3 className="text-lg font-black font-display text-slate-900 group-hover:text-sky-700">
                      Monster Studio
                    </h3>
                    <p className="text-xs text-slate-600 font-medium mt-1">
                      Customize body shape, colors, eyes, smiles, horns, and companion name.
                    </p>
                  </div>
                  <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-black text-sky-700">
                    <span>Open Studio</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                  </div>
                </div>

                {/* 2. Wardrobe & Shop Portal */}
                {milestone.isShopUnlocked ? (
                  <div
                    onClick={() => {
                      sounds.playNavigate();
                      setCurrentView('shop');
                    }}
                    className="card-island p-6 bg-white border-2 border-amber-300 hover:border-amber-500 cursor-pointer flex flex-col justify-between shadow-md group transition-all"
                  >
                    <div>
                      <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition">
                        🛍️
                      </div>
                      <h3 className="text-lg font-black font-display text-slate-900 group-hover:text-amber-700">
                        Monster Wardrobe
                      </h3>
                      <p className="text-xs text-slate-600 font-medium mt-1">
                        Dress up in crowns, glasses, scarves, capes, and wings using Monster Coins.
                      </p>
                    </div>
                    <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-black text-amber-700">
                      <span>Enter Wardrobe</span>
                      <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                    </div>
                  </div>
                ) : (
                  <div className="card-island p-6 bg-slate-50 border-2 border-slate-200 flex flex-col justify-between opacity-80">
                    <div>
                      <div className="w-12 h-12 rounded-2xl bg-slate-200 text-slate-500 flex items-center justify-center text-2xl mb-4">
                        🔒
                      </div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-black font-display text-slate-700">Monster Wardrobe</h3>
                        <span className="text-[10px] font-mono font-black uppercase px-2 py-0.5 rounded bg-slate-200 text-slate-600">
                          Locked
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 font-medium mt-1">
                        Unlocks at <strong className="text-amber-700">750 XP</strong>. Earn{' '}
                        {Math.max(0, MONSTER_MILESTONES.SHOP_UNLOCK_XP - studentXp)} more XP to start shopping!
                      </p>
                    </div>
                    <div className="mt-6 pt-3 border-t border-slate-200 text-xs font-bold text-slate-400">
                      Practice curriculum quests to unlock
                    </div>
                  </div>
                )}

                {/* 3. Evolution Chamber Portal */}
                <div
                  onClick={() => {
                    sounds.playNavigate();
                    setCurrentView('evolution');
                  }}
                  className="card-island p-6 bg-white border-2 border-purple-300 hover:border-purple-500 cursor-pointer flex flex-col justify-between shadow-md group transition-all"
                >
                  <div>
                    <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center text-2xl mb-4 group-hover:scale-110 transition">
                      🌟
                    </div>
                    <h3 className="text-lg font-black font-display text-slate-900 group-hover:text-purple-700">
                      Evolution Chamber
                    </h3>
                    <p className="text-xs text-slate-600 font-medium mt-1">
                      Preview all 4 evolutionary forms and unlock powerful companion traits.
                    </p>
                  </div>
                  <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-black text-purple-700">
                    <span>View Roadmap</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                  </div>
                </div>

                {/* 4. Monsterpedia & Lookbook Portal */}
                <div
                  onClick={() => {
                    sounds.playNavigate();
                    setCurrentView('monsterpedia');
                  }}
                  className="card-island p-6 bg-white border-2 border-indigo-300 hover:border-indigo-500 cursor-pointer flex flex-col justify-between shadow-md group transition-all"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-4">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-700 flex items-center justify-center text-2xl group-hover:scale-110 transition">
                        📖
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-[10px] font-black font-mono">
                        {FUTURE_SHOP_CATALOG.filter((it) => (monster.accessories?.owned || []).includes(it.id)).length}/{FUTURE_SHOP_CATALOG.length}
                      </span>
                    </div>
                    <h3 className="text-lg font-black font-display text-slate-900 group-hover:text-indigo-700">
                      Monsterpedia
                    </h3>
                    <p className="text-xs text-slate-600 font-medium mt-1">
                      Track all 63 accessories, rarity tiers, unlock paths, and up to {MAX_LOOKBOOK_PRESETS} saved Lookbook outfits.
                    </p>
                  </div>
                  <div className="mt-6 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-black text-indigo-700">
                    <span>Open Collection ({(monster.accessories?.lookbooks || []).length}/{MAX_LOOKBOOK_PRESETS} Looks)</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" />
                  </div>
                </div>

              </div>

            </div>
          )}

        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW 2: MONSTER STUDIO (XP >= 500)                                */}
      {/* ================================================================= */}
      {currentView === 'studio' && (
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start relative z-10 min-w-0">

          {/* Left Column: Illuminated Companion Stage & Actions */}
          <div className="lg:col-span-5 flex flex-col gap-4 min-w-0 max-w-full">
            <div className="card-island p-5 sm:p-6 bg-white border-2 border-purple-200 shadow-xl flex flex-col items-center text-center relative overflow-hidden">

              <div className="flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-100 border border-purple-300 text-purple-800 text-xs font-black mb-3">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                <span>Customization Studio Stage</span>
              </div>

              {/* Large Illuminated Pedestal Matching Wardrobe & Evolution Chamber */}
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center my-3 rounded-3xl bg-gradient-to-tr from-sky-50 via-purple-50 to-emerald-50 border-4 border-white shadow-2xl p-4 overflow-visible">
                <div className="absolute inset-0 bg-radial from-white/75 via-transparent to-transparent pointer-events-none rounded-3xl" />
                <div className="absolute inset-x-8 bottom-4 h-6 bg-purple-950/15 rounded-full blur-md pointer-events-none" />
                <MonsterAvatar
                  config={monster}
                  size={220}
                  animate
                  interactive
                  onTap={() => sounds.playTap()}
                  stage={milestone.stage}
                  evolutionTier={milestone.evolutionTier}
                  className="relative z-10"
                />
              </div>

              {/* Active Trait Readout Chips */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 mb-3">
                <span className="px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-200 text-sky-900 text-[11px] font-bold">
                  {shapeLabels[monster.bodyShape]}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-purple-50 border border-purple-200 text-purple-900 text-[11px] font-bold">
                  {colorLabels[monster.bodyColor]}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-bold">
                  Tier {milestone.evolutionTier}
                </span>
              </div>

              {/* Monster Name */}
              <div className="w-full">
                <div className="flex items-center justify-between text-xs uppercase tracking-wider font-black text-slate-700 mb-1 px-1">
                  <label htmlFor="monster-name-input">Companion Name</label>
                  <span className="font-mono text-[10px] text-slate-400">{monster.name.length}/20</span>
                </div>
                <input
                  id="monster-name-input"
                  type="text"
                  value={monster.name}
                  maxLength={20}
                  onChange={(e) => handleStudioUpdate('name', e.target.value)}
                  placeholder="Name your monster..."
                  className="w-full text-center text-xl font-black px-4 py-2.5 rounded-2xl bg-slate-50 border-2 border-slate-200 focus:border-purple-500 focus:outline-none text-slate-900 shadow-sm"
                />
              </div>

              {/* Quick Actions */}
              <div className="w-full grid grid-cols-2 gap-3 mt-4">
                <button
                  onClick={handleSurpriseMe}
                  type="button"
                  className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold border border-slate-300 transition active:scale-95 text-xs shadow-sm"
                >
                  <Shuffle className="w-4 h-4 text-purple-600" />
                  <span>Surprise Me!</span>
                </button>

                <button
                  onClick={handleSaveMonster}
                  disabled={isSaving}
                  type="button"
                  className="btn-game-primary flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-black text-xs transition active:scale-95 disabled:opacity-50"
                >
                  {savedNotice ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-200" />
                      <span>Saved!</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>{isSaving ? 'Saving...' : 'Save Monster'}</span>
                    </>
                  )}
                </button>
              </div>

              <button
                type="button"
                onClick={handleRevertStudioUnsaved}
                className="mt-2.5 text-xs font-bold text-slate-500 hover:text-purple-700 inline-flex items-center gap-1 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Last Saved Look</span>
              </button>

              {/* Error Notice */}
              {saveError && (
                <div className="w-full mt-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs text-center flex items-center justify-center gap-2 font-bold">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                  <span>{saveError}</span>
                </div>
              )}

            </div>
          </div>

          {/* Right Column: Polished Customization Controls */}
          <div className="lg:col-span-7 card-island p-5 sm:p-6 bg-white border-2 border-slate-200 shadow-xl flex flex-col justify-between min-w-0 max-w-full space-y-6">
            <div>
              {/* Tabs */}
              <div className="flex items-center gap-1.5 p-1.5 bg-slate-100 rounded-2xl border border-slate-200 overflow-x-auto mb-6">
                <button
                  type="button"
                  onClick={() => setActiveStudioTab('color')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition whitespace-nowrap ${activeStudioTab === 'color'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  <Palette className="w-3.5 h-3.5" />
                  <span>Color</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveStudioTab('shape')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition whitespace-nowrap ${activeStudioTab === 'shape'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Shape</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveStudioTab('eyes')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition whitespace-nowrap ${activeStudioTab === 'eyes'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Eyes</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveStudioTab('mouth')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition whitespace-nowrap ${activeStudioTab === 'mouth'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  <Smile className="w-3.5 h-3.5" />
                  <span>Mouth</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveStudioTab('features')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition whitespace-nowrap ${activeStudioTab === 'features'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  <Crown className="w-3.5 h-3.5" />
                  <span>Features</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveStudioTab('patterns')}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-black transition whitespace-nowrap ${activeStudioTab === 'patterns'
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                    }`}
                >
                  <Shirt className="w-3.5 h-3.5" />
                  <span>Patterns</span>
                </button>
              </div>

              {/* TAB: COLORS (Clear Swatches + Companion Preview) */}
              {activeStudioTab === 'color' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">Choose Body Color</h3>
                    <span className="text-[11px] font-bold text-slate-500">8 Palettes</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {MONSTER_OPTIONS.colors.map((color) => {
                      const isSelected = monster.bodyColor === color;
                      const swatch = studioColorSwatches[color];
                      return (
                        <button
                          key={color}
                          type="button"
                          onClick={() => handleStudioUpdate('bodyColor', color)}
                          className={`relative flex flex-col items-center gap-2 p-3.5 rounded-2xl border-2 transition text-center ${isSelected
                            ? 'bg-purple-50 border-purple-500 ring-2 ring-purple-200 shadow-sm'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                            }`}
                        >
                          {isSelected && (
                            <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center">
                              <Check className="w-2.5 h-2.5" />
                            </span>
                          )}
                          <div className="flex items-center gap-2">
                            <span
                              className="w-5 h-5 rounded-full border-2 border-white shadow-sm shrink-0"
                              style={{ background: swatch.hex }}
                            />
                            <div className="w-10 h-10 rounded-xl bg-white border border-slate-200/80 flex items-center justify-center overflow-visible">
                              <MonsterAvatar config={{ ...monster, bodyColor: color, accessories: {} }} size={36} />
                            </div>
                          </div>
                          <span className={`text-xs font-black ${isSelected ? 'text-purple-900' : 'text-slate-700'}`}>
                            {colorLabels[color]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB: SHAPES */}
              {activeStudioTab === 'shape' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">Choose Body Shape</h3>
                    <span className="text-[11px] font-bold text-slate-500">6 Silhouettes</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {MONSTER_OPTIONS.shapes.map((shape) => {
                      const isSelected = monster.bodyShape === shape;
                      return (
                        <button
                          key={shape}
                          type="button"
                          onClick={() => handleStudioUpdate('bodyShape', shape)}
                          className={`relative flex flex-col items-center gap-2 p-3.5 rounded-2xl border-2 transition text-center ${isSelected
                            ? 'bg-purple-50 border-purple-500 ring-2 ring-purple-200 shadow-sm'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                            }`}
                        >
                          {isSelected && (
                            <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center">
                              <Check className="w-2.5 h-2.5" />
                            </span>
                          )}
                          <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center overflow-visible">
                            <MonsterAvatar config={{ ...monster, bodyShape: shape, accessories: {} }} size={56} />
                          </div>
                          <span className={`text-xs font-black ${isSelected ? 'text-purple-900' : 'text-slate-700'}`}>
                            {shapeLabels[shape]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB: EYES */}
              {activeStudioTab === 'eyes' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">Choose Eye Style</h3>
                    <span className="text-[11px] font-bold text-slate-500">6 Styles</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {MONSTER_OPTIONS.eyes.map((eyeType) => {
                      const isSelected = monster.eyeType === eyeType;
                      return (
                        <button
                          key={eyeType}
                          type="button"
                          onClick={() => handleStudioUpdate('eyeType', eyeType)}
                          className={`relative flex flex-col items-center gap-2 p-3.5 rounded-2xl border-2 transition text-center ${isSelected
                            ? 'bg-purple-50 border-purple-500 ring-2 ring-purple-200 shadow-sm'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                            }`}
                        >
                          {isSelected && (
                            <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center">
                              <Check className="w-2.5 h-2.5" />
                            </span>
                          )}
                          <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center overflow-visible">
                            <MonsterAvatar config={{ ...monster, eyeType, accessories: {} }} size={56} />
                          </div>
                          <span className={`text-xs font-black ${isSelected ? 'text-purple-900' : 'text-slate-700'}`}>
                            {eyeLabels[eyeType]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB: MOUTH */}
              {activeStudioTab === 'mouth' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">Choose Mouth Style</h3>
                    <span className="text-[11px] font-bold text-slate-500">6 Expressions</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {MONSTER_OPTIONS.mouths.map((mouthType) => {
                      const isSelected = monster.mouthType === mouthType;
                      return (
                        <button
                          key={mouthType}
                          type="button"
                          onClick={() => handleStudioUpdate('mouthType', mouthType)}
                          className={`relative flex flex-col items-center gap-2 p-3.5 rounded-2xl border-2 transition text-center ${isSelected
                            ? 'bg-purple-50 border-purple-500 ring-2 ring-purple-200 shadow-sm'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                            }`}
                        >
                          {isSelected && (
                            <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center">
                              <Check className="w-2.5 h-2.5" />
                            </span>
                          )}
                          <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center overflow-visible">
                            <MonsterAvatar config={{ ...monster, mouthType, accessories: {} }} size={56} />
                          </div>
                          <span className={`text-xs font-black ${isSelected ? 'text-purple-900' : 'text-slate-700'}`}>
                            {mouthLabels[mouthType]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TAB: FEATURES (HORNS & CHEEKS) */}
              {activeStudioTab === 'features' && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider mb-3">Head Features</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {MONSTER_OPTIONS.horns.map((hornType) => {
                        const isSelected = monster.hornType === hornType;
                        return (
                          <button
                            key={hornType}
                            type="button"
                            onClick={() => handleStudioUpdate('hornType', hornType)}
                            className={`relative flex flex-col items-center gap-2 p-3.5 rounded-2xl border-2 transition text-center ${isSelected
                              ? 'bg-purple-50 border-purple-500 ring-2 ring-purple-200 shadow-sm'
                              : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                              }`}
                          >
                            {isSelected && (
                              <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center">
                                <Check className="w-2.5 h-2.5" />
                              </span>
                            )}
                            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center overflow-visible">
                              <MonsterAvatar config={{ ...monster, hornType, accessories: {} }} size={50} />
                            </div>
                            <span className={`text-xs font-black ${isSelected ? 'text-purple-900' : 'text-slate-700'}`}>
                              {hornLabels[hornType]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider mb-3">Cheek Details</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {MONSTER_OPTIONS.cheeks.map((cheekType) => {
                        const isSelected = monster.cheekType === cheekType;
                        return (
                          <button
                            key={cheekType}
                            type="button"
                            onClick={() => handleStudioUpdate('cheekType', cheekType)}
                            className={`relative flex flex-col items-center gap-2 p-3.5 rounded-2xl border-2 transition text-center ${isSelected
                              ? 'bg-purple-50 border-purple-500 ring-2 ring-purple-200 shadow-sm'
                              : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                              }`}
                          >
                            {isSelected && (
                              <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center">
                                <Check className="w-2.5 h-2.5" />
                              </span>
                            )}
                            <div className="w-14 h-14 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center overflow-visible">
                              <MonsterAvatar config={{ ...monster, cheekType, accessories: {} }} size={50} />
                            </div>
                            <span className={`text-xs font-black ${isSelected ? 'text-purple-900' : 'text-slate-700'}`}>
                              {cheekLabels[cheekType]}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB: PATTERNS */}
              {activeStudioTab === 'patterns' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider">Choose Body Pattern</h3>
                    <span className="text-[11px] font-bold text-slate-500">5 Styles</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {MONSTER_OPTIONS.patterns.map((pattern) => {
                      const isSelected = monster.pattern === pattern;
                      return (
                        <button
                          key={pattern}
                          type="button"
                          onClick={() => handleStudioUpdate('pattern', pattern)}
                          className={`relative flex flex-col items-center gap-2 p-3.5 rounded-2xl border-2 transition text-center ${isSelected
                            ? 'bg-purple-50 border-purple-500 ring-2 ring-purple-200 shadow-sm'
                            : 'bg-slate-50 border-slate-200 hover:bg-slate-100 hover:border-slate-300'
                            }`}
                        >
                          {isSelected && (
                            <span className="absolute top-2 right-2 w-4 h-4 rounded-full bg-purple-600 text-white flex items-center justify-center">
                              <Check className="w-2.5 h-2.5" />
                            </span>
                          )}
                          <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200/80 flex items-center justify-center overflow-visible">
                            <MonsterAvatar config={{ ...monster, pattern, accessories: {} }} size={56} />
                          </div>
                          <span className={`text-xs font-black ${isSelected ? 'text-purple-900' : 'text-slate-700'}`}>
                            {patternLabels[pattern]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Step Navigation Bar */}
            {(() => {
              const curIdx = STUDIO_TAB_ORDER.indexOf(activeStudioTab);
              const prevTab = curIdx > 0 ? STUDIO_TAB_ORDER[curIdx - 1] : null;
              const nextTab = curIdx < STUDIO_TAB_ORDER.length - 1 ? STUDIO_TAB_ORDER[curIdx + 1] : null;
              return (
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={!prevTab}
                    onClick={() => {
                      if (prevTab) {
                        sounds.playTap();
                        setActiveStudioTab(prevTab);
                      }
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize border transition ${prevTab
                        ? 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                        : 'bg-slate-50/50 text-slate-300 border-slate-100 cursor-not-allowed'
                      }`}
                  >
                    ← {prevTab ? prevTab : 'Start'}
                  </button>
                  <span className="text-[11px] font-mono font-bold text-slate-400">
                    Step {curIdx + 1} / {STUDIO_TAB_ORDER.length}
                  </span>
                  <button
                    type="button"
                    disabled={!nextTab}
                    onClick={() => {
                      if (nextTab) {
                        sounds.playTap();
                        setActiveStudioTab(nextTab);
                      }
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold capitalize border transition ${nextTab
                        ? 'bg-sky-50 hover:bg-sky-100 text-sky-800 border-sky-200 font-black'
                        : 'bg-slate-50/50 text-slate-300 border-slate-100 cursor-not-allowed'
                      }`}
                  >
                    {nextTab ? `${nextTab} →` : 'All Set ✓'}
                  </button>
                </div>
              );
            })()}

          </div>

        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW 3: WARDROBE SHOP & FITTING MIRROR (XP >= 750)                 */}
      {/* ================================================================= */}
      {currentView === 'shop' && (
        <div className="space-y-6 relative z-10">

          {/* Shop Header Notice & Feedback */}
          {shopActionSuccess && (
            <div className="p-3.5 rounded-2xl bg-emerald-50 border-2 border-emerald-300 text-emerald-900 text-xs text-center flex items-center justify-center gap-2 font-bold shadow-sm">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              <span>{shopActionSuccess}</span>
            </div>
          )}
          {shopActionError && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border-2 border-rose-300 text-rose-900 text-xs text-center flex items-center justify-center gap-2 font-bold shadow-sm">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{shopActionError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start w-full min-w-0">

            {/* Left: Premium Hero Dressing Stage */}
            <div className="lg:col-span-5 card-island p-4 sm:p-6 bg-white border-2 border-purple-200 shadow-xl flex flex-col items-center text-center relative overflow-hidden min-w-0 max-w-full">
              <div className="flex items-center gap-2 px-3.5 py-1 rounded-full bg-purple-100 border border-purple-300 text-purple-800 text-xs font-black mb-3">
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                <span>Monster Wardrobe Stage</span>
              </div>

              {/* Large Illuminated Stage Pedestal */}
              <div className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center my-3 rounded-3xl bg-gradient-to-tr from-purple-100/70 via-sky-50 to-amber-100/60 border-4 border-white shadow-2xl p-4 overflow-visible">
                {/* Stage Lighting Spotlight Glow */}
                <div className="absolute inset-0 bg-radial from-white/70 via-transparent to-transparent pointer-events-none rounded-3xl" />
                {/* Pedestal Shadow Floor */}
                <div className="absolute inset-x-8 bottom-4 h-6 bg-purple-950/15 rounded-full blur-md pointer-events-none" />

                <MonsterAvatar
                  config={monster}
                  size={230}
                  animate
                  equippedAccessories={previewAccessories}
                  frame={previewAccessories.frame}
                  stage={milestone.stage}
                  evolutionTier={milestone.evolutionTier}
                  className="relative z-10 transition-transform duration-300"
                />
              </div>

              <h4 className="text-lg font-black font-display text-slate-900 mt-2">{monster.name}</h4>
              <p className="text-xs text-purple-700 font-bold font-mono">
                {milestone.stageName} • Tier {milestone.evolutionTier}
              </p>

              {/* Active Fitting Room Slots */}
              <div className="w-full mt-4 pt-3 border-t border-slate-100 space-y-2">
                {/* Hidden accessible mirror text for accessibility & regression contracts */}
                <div className="sr-only" aria-hidden="true">
                  <div>Aura: {previewAccessories.aura || 'None'}</div>
                  <div>Frame: {previewAccessories.frame || 'None'}</div>
                </div>
                <div className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                  Currently Fitted on Stage:
                </div>
                <div className="flex flex-wrap items-center justify-center gap-1.5 min-h-[32px]">
                  {Object.entries(previewAccessories).filter(([k, v]) => v && k !== 'owned').length === 0 ? (
                    <span className="text-xs text-slate-400 italic">No accessories equipped</span>
                  ) : (
                    Object.entries(previewAccessories).map(([slotKey, itemId]) => {
                      if (!itemId || slotKey === 'owned') return null;
                      const catalogItem = FUTURE_SHOP_CATALOG.find((i) => i.id === itemId);
                      const displayName = catalogItem?.name || itemId;
                      return (
                        <div
                          key={slotKey}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs font-bold shadow-2xs"
                        >
                          <span className="capitalize text-purple-600 font-mono text-[10px]">{slotKey}:</span>
                          <span>{displayName}</span>
                          <button
                            type="button"
                            onClick={() => handleRemovePreviewSlot(slotKey as keyof MonsterAccessories)}
                            className="p-0.5 rounded-md hover:bg-rose-100 text-slate-400 hover:text-rose-600 transition"
                            title={`Remove ${displayName}`}
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Equip Previewed Look & Revert Look Actions */}
                <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-2">
                  {(() => {
                    const savedAcc = monster.accessories || {};
                    const hasPreviewChanges = OUTFIT_SLOTS.some(
                      (s) => (previewAccessories[s] || null) !== (savedAcc[s] || null)
                    );
                    const ownedSet = new Set(savedAcc.owned || []);
                    const hasUnownedFitted = OUTFIT_SLOTS.some(
                      (s) => Boolean(previewAccessories[s]) && !ownedSet.has(String(previewAccessories[s]))
                    );

                    return (
                      <>
                        <button
                          type="button"
                          onClick={handleApplyPreviewLook}
                          disabled={isApplyingLook || !hasPreviewChanges}
                          className={`w-full sm:w-auto px-4 py-2 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 ${!hasPreviewChanges
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            : hasUnownedFitted
                              ? 'bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300'
                              : 'btn-game-emerald shadow-sm'
                            }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{isApplyingLook ? 'Saving Look...' : 'Equip Previewed Look'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleResetPreview}
                          disabled={!hasPreviewChanges}
                          className={`w-full sm:w-auto text-xs font-bold flex items-center justify-center gap-1.5 transition px-3 py-2 rounded-xl ${hasPreviewChanges
                            ? 'text-slate-600 hover:text-rose-600 hover:bg-slate-100'
                            : 'text-slate-400 cursor-not-allowed'
                            }`}
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Revert to Saved Look</span>
                        </button>
                      </>
                    );
                  })()}
                </div>
              </div>

            </div>

            {/* Right: Accessory Catalog with Actual Illustrated Thumbnails */}
            <div className="lg:col-span-7 card-island p-4 sm:p-6 bg-white border-2 border-slate-200 shadow-xl space-y-4 min-w-0 max-w-full">

              {/* Category Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200 max-w-full">
                <button
                  type="button"
                  onClick={() => setShopCategory('all')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition whitespace-nowrap ${shopCategory === 'all'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                >
                  All Items ({FUTURE_SHOP_CATALOG.length})
                </button>
                <button
                  type="button"
                  onClick={() => setShopCategory('rewards')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition whitespace-nowrap ${shopCategory === 'rewards'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                >
                  🏆 Classroom Rewards
                </button>
                <button
                  type="button"
                  onClick={() => setShopCategory('hat')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition whitespace-nowrap ${shopCategory === 'hat'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                >
                  👑 Headwear
                </button>
                <button
                  type="button"
                  onClick={() => setShopCategory('glasses')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition whitespace-nowrap ${shopCategory === 'glasses'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                >
                  👓 Eyewear
                </button>
                <button
                  type="button"
                  onClick={() => setShopCategory('clothing')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition whitespace-nowrap ${shopCategory === 'clothing'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                >
                  👔 Outfits
                </button>
                <button
                  type="button"
                  onClick={() => setShopCategory('wings')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition whitespace-nowrap ${shopCategory === 'wings'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                >
                  🪽 Wings
                </button>
                <button
                  type="button"
                  onClick={() => setShopCategory('aura')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition whitespace-nowrap ${shopCategory === 'aura'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                >
                  ✨ Auras
                </button>
                <button
                  type="button"
                  onClick={() => setShopCategory('frame')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition whitespace-nowrap ${shopCategory === 'frame'
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                >
                  🖼️ Frames
                </button>
              </div>

              {/* Items Grid with Actual Illustrated Thumbnails */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredShopItems.map((item) => {
                  const owned = isAccessoryOwned(item.id);
                  const equipped = isAccessoryEquipped(item);
                  const isPreviewed = previewAccessories[item.category as keyof MonsterAccessories] === item.id;
                  const canAfford = coinBalance >= item.price;

                  // Rarity styling
                  const rarityBadge = item.isClassroomReward
                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                    : item.rarity === 'legendary'
                      ? 'bg-rose-100 text-rose-800 border-rose-300'
                      : item.rarity === 'epic'
                        ? 'bg-purple-100 text-purple-800 border-purple-300'
                        : item.rarity === 'rare'
                          ? 'bg-sky-100 text-sky-800 border-sky-300'
                          : 'bg-slate-100 text-slate-700 border-slate-300';

                  const cardHighlight = isPreviewed
                    ? 'border-sky-400 ring-2 ring-sky-300 bg-sky-50/20 shadow-md'
                    : equipped
                      ? 'border-emerald-400 ring-2 ring-emerald-200 bg-emerald-50/15 shadow-sm'
                      : 'border-slate-200 hover:border-purple-300 shadow-xs';

                  return (
                    <div
                      key={item.id}
                      className={`card-island p-4 bg-white border-2 flex flex-col justify-between transition-all group ${cardHighlight}`}
                    >
                      <div>
                        {/* Top Badges */}
                        <div className="flex items-center justify-between mb-2">
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase border ${rarityBadge}`}>
                            {item.isClassroomReward ? '🏆 Classroom Reward' : item.rarity}
                          </span>
                          <span className="text-xs font-mono font-black text-amber-900 flex items-center gap-1">
                            {item.isClassroomReward ? (
                              <span className="text-[10px] text-amber-700 font-bold">Classroom Point Grant</span>
                            ) : (
                              <>
                                <Coins className="w-3.5 h-3.5 text-amber-500" />
                                {item.price}
                              </>
                            )}
                          </span>
                        </div>

                        {/* Actual Illustrated Artwork Thumbnail (NO EMOJIS!) */}
                        <div className="w-full h-28 rounded-2xl bg-gradient-to-b from-slate-50 to-slate-100 border border-slate-200/90 flex items-center justify-center p-2 mb-2.5 relative overflow-hidden group-hover:scale-[1.02] transition-transform">
                          <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:12px_12px] opacity-35 pointer-events-none" />
                          <AccessoryThumbnail item={item} size={92} className="relative z-10" />
                        </div>

                        <h4 className="font-black text-sm text-slate-900">{item.name}</h4>
                        <p className="text-[11px] text-slate-500 font-medium line-clamp-2 mt-0.5 mb-3 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="space-y-1.5 pt-2 border-t border-slate-100">
                        {/* Try On Toggle Button */}
                        <button
                          type="button"
                          onClick={() => handleTryOnAccessory(item)}
                          className={`w-full py-1.5 rounded-xl font-bold text-xs transition flex items-center justify-center gap-1.5 ${isPreviewed
                            ? 'bg-sky-100 hover:bg-sky-200 text-sky-800 border border-sky-300 font-black'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                            }`}
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>{isPreviewed ? 'Fitted on Stage ✓' : 'Try On 🪞'}</span>
                        </button>

                        {/* Purchase / Equip Button */}
                        {owned ? (
                          <button
                            type="button"
                            onClick={() => handleEquipToggle(item)}
                            className={`w-full py-2 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 ${equipped
                              ? 'btn-game-emerald'
                              : 'btn-game-primary'
                              }`}
                          >
                            {equipped ? (
                              <>
                                <Check className="w-3.5 h-3.5" />
                                <span>Equipped</span>
                              </>
                            ) : (
                              <span>Equip</span>
                            )}
                          </button>
                        ) : item.isClassroomReward ? (
                          <div className="w-full py-2 px-1 rounded-xl bg-slate-100 border border-slate-200 text-slate-500 font-bold text-[11px] text-center flex items-center justify-center gap-1">
                            <Lock className="w-3 h-3 text-slate-400" />
                            <span>Locked • {item.requiredPoints} pts in My Classroom</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleBuyAccessory(item)}
                            disabled={!canAfford}
                            className={`w-full py-2 rounded-xl text-xs font-black transition flex items-center justify-center gap-1 ${canAfford
                              ? 'btn-game-amber'
                              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                              }`}
                          >
                            <Coins className="w-3.5 h-3.5" />
                            <span>Buy for {item.price}</span>
                          </button>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>

            </div>

          </div>

          {/* Lookbook Preset Manager (Save, Name, Preview & Equip up to 3 Outfits) */}
          <LookbookPanel
            monster={monster}
            stage={milestone.stage}
            evolutionTier={milestone.evolutionTier}
            previewAccessories={previewAccessories}
            busyPresetId={busyPresetId}
            isSavingPreset={isSavingPreset}
            statusMessage={lookbookStatus}
            onSavePreset={handleSaveLookbookPreset}
            onPreviewPreset={handlePreviewLookbookPreset}
            onEquipPreset={handleEquipLookbookPreset}
            onDeletePreset={handleDeleteLookbookPreset}
          />

        </div>
      )}

      {/* ================================================================= */}
      {/* VIEW 4: EVOLUTION CHAMBER (ALL TIERS ROADMAP)                      */}
      {/* ================================================================= */}
      {currentView === 'evolution' && (() => {
        const EVOLUTION_STAGES = [
          {
            tier: 1,
            name: 'Hatchling Pal',
            xpReq: MONSTER_MILESTONES.HATCHING_XP,
            rangeLabel: '500–1,499 XP',
            traitLabel: 'Starter Form',
            traitValue: 'Cute Companion',
            description: 'Original cute hatched form—compact, expressive, and ready to grow with every English lesson.',
            stageBg: 'from-sky-50 via-cyan-50/70 to-indigo-50',
            cardBorderActive: 'border-sky-400 ring-4 ring-sky-100',
            badgeBg: 'bg-sky-100 text-sky-800 border-sky-300',
            accentText: 'text-sky-700',
            barGrad: 'from-sky-400 to-cyan-500',
          },
          {
            tier: 2,
            name: 'Adventurer Form',
            xpReq: MONSTER_MILESTONES.EVOLUTION_1_XP,
            rangeLabel: '1,500+ XP',
            traitLabel: 'Kinetic Upgrade',
            traitValue: 'Wind Fins & Energy Marks',
            description: 'Sculpted aerodynamic side fins, glowing flank energy chevrons, and radiant top brow highlights.',
            stageBg: 'from-purple-50 via-indigo-50/70 to-sky-50',
            cardBorderActive: 'border-purple-400 ring-4 ring-purple-100',
            badgeBg: 'bg-purple-100 text-purple-800 border-purple-300',
            accentText: 'text-purple-700',
            barGrad: 'from-purple-500 to-indigo-500',
          },
          {
            tier: 3,
            name: 'Champion Titan',
            xpReq: MONSTER_MILESTONES.EVOLUTION_2_XP,
            rangeLabel: '3,000+ XP',
            traitLabel: 'Armor Upgrade',
            traitValue: 'Shoulder Pauldrons & Pinions',
            description: 'Body-fitted armored shoulder shields, heroic gold crest, and fiery native energy pinions.',
            stageBg: 'from-pink-50 via-rose-50/70 to-amber-50',
            cardBorderActive: 'border-pink-400 ring-4 ring-pink-100',
            badgeBg: 'bg-pink-100 text-pink-800 border-pink-300',
            accentText: 'text-pink-700',
            barGrad: 'from-pink-500 to-amber-500',
          },
          {
            tier: 4,
            name: 'Cosmic Apex Legend',
            xpReq: MONSTER_MILESTONES.EVOLUTION_3_XP,
            rangeLabel: '6,000+ XP',
            traitLabel: 'Mythic Upgrade',
            traitValue: 'Crystal Armor & Star Halo',
            description: 'Orbiting constellation ring, overhead crystalline halo, prismatic crystal shoulders, and star core.',
            stageBg: 'from-indigo-50 via-amber-50/70 to-purple-100/70',
            cardBorderActive: 'border-amber-400 ring-4 ring-amber-100',
            badgeBg: 'bg-amber-100 text-amber-900 border-amber-300',
            accentText: 'text-amber-700',
            barGrad: 'from-amber-400 via-pink-500 to-purple-600',
          },
        ];

        const activeStageMeta = EVOLUTION_STAGES.find((t) => t.tier === selectedEvoTier) || EVOLUTION_STAGES[0];
        const isStageUnlocked = (xpReq: number) => studentXp >= xpReq;
        const previewAccessoriesForEvo = evoShowAccessories ? (monster.accessories || {}) : {};
        const previewFrameForEvo = evoShowAccessories ? monster.accessories?.frame : null;
        const spotlightPercent = Math.min(100, Math.max(0, Math.round((studentXp / activeStageMeta.xpReq) * 100)));
        const spotlightUnlocked = isStageUnlocked(activeStageMeta.xpReq);

        return (
          <div className="space-y-6 relative z-10 max-w-6xl mx-auto">

            {/* Spotlight Showcase Stage */}
            <div className="card-island p-5 sm:p-7 bg-white border-2 border-purple-200 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              {/* Left: Illuminated Stage Pedestal */}
              <div className="lg:col-span-5 flex flex-col items-center">
                <div
                  key={`evo-stage-${selectedEvoTier}-${evoShowAccessories ? 'acc' : 'base'}`}
                  className={`evo-preview-reveal relative w-64 h-64 sm:w-72 sm:h-72 rounded-3xl bg-gradient-to-tr ${activeStageMeta.stageBg} border-4 border-white shadow-2xl flex items-center justify-center p-4 overflow-visible`}
                >
                  <div className="absolute inset-x-8 bottom-4 h-6 bg-slate-900/12 rounded-full blur-md pointer-events-none" />
                  <MonsterAvatar
                    config={monster}
                    size={215}
                    animate
                    evolutionTier={selectedEvoTier}
                    equippedAccessories={previewAccessoriesForEvo}
                    frame={previewFrameForEvo}
                    className="relative z-10"
                  />
                </div>

                {/* Toggle Equipped Accessories vs Base Evolution Silhouette */}
                <button
                  type="button"
                  onClick={() => {
                    sounds.playTap();
                    setEvoShowAccessories((prev) => !prev);
                  }}
                  className="mt-3 px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 border border-slate-200 text-xs font-bold text-slate-700 flex items-center gap-1.5 transition"
                >
                  <Eye className="w-3.5 h-3.5 text-purple-600" />
                  <span>{evoShowAccessories ? 'Outfit Preview: Equipped Look' : 'Outfit Preview: Base Form Only'}</span>
                </button>
              </div>

              {/* Right: Interactive Stage Switcher & Lifetime XP Progress */}
              <div className="lg:col-span-7 space-y-4 text-center lg:text-left">
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-black uppercase border ${activeStageMeta.badgeBg}`}>
                    Tier {activeStageMeta.tier} • {activeStageMeta.rangeLabel}
                  </span>
                  {milestone.evolutionTier === activeStageMeta.tier ? (
                    <span className="px-3 py-1 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-black">
                      ★ Active Companion Form
                    </span>
                  ) : spotlightUnlocked ? (
                    <span className="px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-black">
                      Unlocked ✓
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-600 text-xs font-black flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      <span>Need {(activeStageMeta.xpReq - studentXp).toLocaleString()} more XP</span>
                    </span>
                  )}
                </div>

                <div>
                  <h2 className="text-2xl sm:text-3xl font-black font-display text-slate-900">
                    {activeStageMeta.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1 max-w-xl mx-auto lg:mx-0">
                    {activeStageMeta.description}
                  </p>
                </div>

                {/* Progress Bar toward Inspected Tier */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black text-slate-800">
                    <span>Lifetime XP Milestone Progress</span>
                    <span className={`font-mono ${activeStageMeta.accentText}`}>
                      {studentXp.toLocaleString()} / {activeStageMeta.xpReq.toLocaleString()} XP ({spotlightPercent}%)
                    </span>
                  </div>
                  <div className="h-3 w-full rounded-full bg-slate-200 overflow-hidden">
                    <div
                      className={`h-full rounded-full bg-gradient-to-r ${activeStageMeta.barGrad} transition-all duration-500`}
                      style={{ width: `${spotlightPercent}%` }}
                    />
                  </div>
                  <p className="text-[11px] font-medium text-slate-500">
                    All evolutions unlock permanently from Lifetime XP and keep your customized body shape, colors, and wardrobe items. Season XP tracks seasonal leaderboards separately.
                  </p>
                </div>

                {/* Quick Tier Selector Pills */}
                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1">
                  {EVOLUTION_STAGES.map((stageItem) => {
                    const isSelected = selectedEvoTier === stageItem.tier;
                    const unlocked = isStageUnlocked(stageItem.xpReq);
                    return (
                      <button
                        key={stageItem.tier}
                        type="button"
                        onClick={() => {
                          sounds.playTap();
                          setSelectedEvoTier(stageItem.tier);
                        }}
                        className={`px-3 py-2 rounded-xl text-xs font-black transition flex items-center gap-1.5 border-2 ${isSelected
                          ? 'bg-purple-600 text-white border-purple-700 shadow-sm'
                          : unlocked
                            ? 'bg-white text-slate-800 border-slate-200 hover:border-purple-300'
                            : 'bg-slate-50 text-slate-500 border-slate-200 hover:border-slate-300'
                          }`}
                      >
                        {unlocked ? (
                          <Check className={`w-3.5 h-3.5 ${isSelected ? 'text-emerald-200' : 'text-emerald-600'}`} />
                        ) : (
                          <Lock className="w-3 h-3 opacity-75" />
                        )}
                        <span>Tier {stageItem.tier}: {stageItem.name.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 4-Stage Comparison Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {EVOLUTION_STAGES.map((stageItem) => {
                const isActiveTier = milestone.evolutionTier === stageItem.tier;
                const isSelected = selectedEvoTier === stageItem.tier;
                const unlocked = isStageUnlocked(stageItem.xpReq);
                const cardProgress = Math.min(100, Math.max(0, Math.round((studentXp / stageItem.xpReq) * 100)));

                return (
                  <button
                    key={stageItem.tier}
                    type="button"
                    onClick={() => {
                      sounds.playTap();
                      setSelectedEvoTier(stageItem.tier);
                    }}
                    className={`card-island p-5 bg-white text-left flex flex-col justify-between shadow-lg relative overflow-visible transition-all cursor-pointer ${isSelected || isActiveTier
                      ? `border-2 ${stageItem.cardBorderActive}`
                      : 'border-2 border-slate-200 hover:border-purple-300'
                      }`}
                  >
                    <div className="w-full">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className={`text-[10px] font-black uppercase tracking-wider ${stageItem.accentText}`}>
                          {stageItem.rangeLabel}
                        </span>
                        {isActiveTier ? (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black">
                            Active
                          </span>
                        ) : unlocked ? (
                          <span className="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 text-[10px] font-black">
                            Unlocked ✓
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[10px] font-black inline-flex items-center gap-0.5">
                            <Lock className="w-2.5 h-2.5" /> Locked
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-black font-display text-slate-900">{stageItem.name}</h3>
                      <p className="text-xs text-slate-600 font-medium mt-1 line-clamp-2 min-h-[2rem]">
                        {stageItem.description}
                      </p>

                      <div
                        className={`my-4 flex items-center justify-center h-40 rounded-2xl bg-gradient-to-tr ${stageItem.stageBg} border border-slate-200/80 overflow-visible relative ${!unlocked ? 'opacity-90' : ''
                          }`}
                      >
                        <MonsterAvatar
                          config={monster}
                          size={132 + (stageItem.tier - 1) * 6}
                          evolutionTier={stageItem.tier}
                          equippedAccessories={previewAccessoriesForEvo}
                          frame={previewFrameForEvo}
                          animate
                        />
                      </div>
                    </div>

                    <div className="w-full pt-3 border-t border-slate-200 text-[11px] font-medium text-slate-600 space-y-2">
                      <div className="flex justify-between gap-2">
                        <span>{stageItem.traitLabel}:</span>
                        <span className={`font-black text-right ${stageItem.accentText}`}>{stageItem.traitValue}</span>
                      </div>
                      <div className="space-y-1">
                        <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full bg-gradient-to-r ${stageItem.barGrad}`}
                            style={{ width: `${cardProgress}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] font-bold">
                          <span className="text-slate-400">Progress</span>
                          <span className={unlocked ? 'text-emerald-600 font-black' : 'text-slate-500'}>
                            {unlocked
                              ? 'Unlocked ✓'
                              : `${(stageItem.xpReq - studentXp).toLocaleString()} XP left`}
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

          </div>
        );
      })()}

      {/* ================================================================= */}
      {/* VIEW 5: MONSTERPEDIA COLLECTION & LOOKBOOK                        */}
      {/* ================================================================= */}
      {currentView === 'monsterpedia' && (
        <MonsterpediaScreen
          monster={monster}
          milestone={milestone}
          studentXp={studentXp}
          previewAccessories={previewAccessories}
          busyPresetId={busyPresetId}
          isSavingPreset={isSavingPreset}
          lookbookStatus={lookbookStatus}
          onSetPreviewAccessories={setPreviewAccessories}
          onEquipItem={handleEquipToggle}
          onSavePreset={handleSaveLookbookPreset}
          onPreviewPreset={handlePreviewLookbookPreset}
          onEquipPreset={handleEquipLookbookPreset}
          onDeletePreset={handleDeleteLookbookPreset}
          onOpenShop={() => {
            sounds.playNavigate();
            setCurrentView('shop');
          }}
        />
      )}

      {/* ================================================================= */}
      {/* CELEBRATION MODAL 1: EGG HATCHING DAY (500 XP)                    */}
      {/* ================================================================= */}
      {showHatchingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in selection:bg-cyan-500 selection:text-white">
          <div className="card-island p-8 bg-white border-2 border-amber-300 shadow-2xl max-w-md w-full text-center space-y-4">
            <span className="text-4xl anim-badge block">🎉</span>
            <span className="text-xs font-mono font-black uppercase px-3.5 py-1 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
              500 XP Milestone Achieved!
            </span>
            <h3 className="text-2xl font-black font-display text-slate-900">It's Hatching Day!</h3>
            <p className="text-xs sm:text-sm text-slate-600 font-medium">
              Your mysterious egg has cracked completely open! Say hello to your brand new English companion.
            </p>

            <div className="w-48 h-48 mx-auto flex items-center justify-center my-3 rounded-3xl bg-gradient-to-tr from-amber-50 via-purple-50 to-sky-50 border-2 border-amber-200 p-2 shadow-inner">
              <MonsterAvatar config={monster} size={165} animate evolutionTier={1} />
            </div>

            <button
              type="button"
              onClick={handleConfirmHatching}
              className="w-full py-3.5 rounded-2xl btn-game-coral font-black text-sm shadow-md"
            >
              🎨 Customize &amp; Name My Monster!
            </button>
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* CELEBRATION MODAL 2: EVOLUTION UNLOCKED                           */}
      {/* ================================================================= */}
      {showEvolutionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in selection:bg-cyan-500 selection:text-white">
          <div className="card-island p-8 bg-white border-2 border-purple-300 shadow-2xl max-w-md w-full text-center space-y-4">
            <span className="text-4xl anim-badge block">🌟</span>
            <span className="text-xs font-mono font-black uppercase px-3.5 py-1 rounded-full bg-purple-100 text-purple-800 border border-purple-300">
              New Evolution Unlocked!
            </span>
            <h3 className="text-2xl font-black font-display text-slate-900">{milestone.stageName}</h3>
            <p className="text-xs sm:text-sm text-slate-600 font-medium">
              Your monster has evolved to a new form! Keep completing unit reviews to discover even more power.
            </p>

            <div className="evo-preview-reveal w-48 h-48 mx-auto flex items-center justify-center my-3 rounded-3xl bg-gradient-to-tr from-purple-50 via-pink-50 to-sky-50 border-2 border-purple-200 p-2 shadow-inner overflow-visible">
              <MonsterAvatar
                config={monster}
                size={165}
                animate
                stage={milestone.stage}
                evolutionTier={milestone.evolutionTier}
              />
            </div>

            <button
              type="button"
              onClick={handleConfirmEvolution}
              className="w-full py-3.5 rounded-2xl btn-game-purple font-black text-sm shadow-md"
            >
              Awesome! 🌟
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

export default MonsterWorldScreen;
