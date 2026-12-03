import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  Coins,
  Crown,
  Eye,
  Lock,
  RotateCcw,
  Search,
  Sparkles,
  Trophy,
  ChevronRight,
} from 'lucide-react';
import { MonsterAvatar } from './MonsterAvatar';
import { AccessoryThumbnail } from './accessories/AccessoryThumbnail';
import { LookbookPanel } from './LookbookPanel';
import {
  CLASSROOM_REWARD_CATALOG,
  FUTURE_SHOP_CATALOG,
  MONSTER_MILESTONES,
  type MonsterAccessories,
  type MonsterAccessorySlot,
  type MonsterConfig,
  type MonsterMilestoneInfo,
  type MonsterOutfitPreset,
  type ShopAccessoryItem,
  type ShopItemCategory,
  type ShopItemRarity,
} from '../../types/monster';

type OwnershipFilter = 'all' | 'owned' | 'locked';
type RarityFilter = 'all' | ShopItemRarity;
type CategoryFilter = 'all' | 'rewards' | ShopItemCategory;

interface MonsterpediaScreenProps {
  monster: MonsterConfig;
  milestone: MonsterMilestoneInfo;
  studentXp: number;
  previewAccessories: MonsterAccessories;
  busyPresetId: string | null;
  isSavingPreset: boolean;
  lookbookStatus: { type: 'success' | 'error'; text: string } | null;
  onSetPreviewAccessories: React.Dispatch<React.SetStateAction<MonsterAccessories>>;
  onEquipItem: (item: ShopAccessoryItem) => Promise<void> | void;
  onSavePreset: (name: string, presetId?: string) => Promise<void> | void;
  onPreviewPreset: (preset: MonsterOutfitPreset) => void;
  onEquipPreset: (presetId: string) => Promise<void> | void;
  onDeletePreset: (presetId: string) => Promise<void> | void;
  onOpenShop: () => void;
}

const RARITY_STYLES: Record<ShopItemRarity, string> = {
  common: 'bg-slate-100 text-slate-700 border-slate-300',
  rare: 'bg-sky-100 text-sky-800 border-sky-300',
  epic: 'bg-purple-100 text-purple-800 border-purple-300',
  legendary: 'bg-rose-100 text-rose-800 border-rose-300',
};

const CATEGORY_LABELS: Record<ShopItemCategory, string> = {
  hat: 'Headwear',
  glasses: 'Eyewear',
  clothing: 'Outfits',
  wings: 'Wings',
  aura: 'Auras',
  frame: 'Frames',
};

export const MonsterpediaScreen: React.FC<MonsterpediaScreenProps> = ({
  monster,
  milestone,
  studentXp,
  previewAccessories,
  busyPresetId,
  isSavingPreset,
  lookbookStatus,
  onSetPreviewAccessories,
  onEquipItem,
  onSavePreset,
  onPreviewPreset,
  onEquipPreset,
  onDeletePreset,
  onOpenShop,
}) => {
  const [ownershipFilter, setOwnershipFilter] = useState<OwnershipFilter>('all');
  const [rarityFilter, setRarityFilter] = useState<RarityFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [previewTier, setPreviewTier] = useState<number>(() => Math.max(1, milestone.evolutionTier || 1));

  const ownedSet = useMemo(() => new Set(monster.accessories?.owned || []), [monster.accessories?.owned]);

  // Collection statistics across all 63 accessories (59 shop + 4 classroom rewards)
  const collectionStats = useMemo(() => {
    const total = FUTURE_SHOP_CATALOG.length;
    const ownedCount = FUTURE_SHOP_CATALOG.filter((it) => ownedSet.has(it.id)).length;
    const rewardTotal = CLASSROOM_REWARD_CATALOG.length;
    const rewardOwned = CLASSROOM_REWARD_CATALOG.filter((it) => ownedSet.has(it.id)).length;
    const shopTotal = total - rewardTotal;
    const shopOwned = ownedCount - rewardOwned;

    const byRarity: Record<ShopItemRarity, { owned: number; total: number }> = {
      common: { owned: 0, total: 0 },
      rare: { owned: 0, total: 0 },
      epic: { owned: 0, total: 0 },
      legendary: { owned: 0, total: 0 },
    };

    FUTURE_SHOP_CATALOG.forEach((item) => {
      byRarity[item.rarity].total += 1;
      if (ownedSet.has(item.id)) {
        byRarity[item.rarity].owned += 1;
      }
    });

    const percent = total > 0 ? Math.round((ownedCount / total) * 100) : 0;

    return { total, ownedCount, lockedCount: total - ownedCount, rewardTotal, rewardOwned, shopTotal, shopOwned, byRarity, percent };
  }, [ownedSet]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FUTURE_SHOP_CATALOG.filter((item) => {
      const owned = ownedSet.has(item.id);
      if (ownershipFilter === 'owned' && !owned) return false;
      if (ownershipFilter === 'locked' && owned) return false;
      if (rarityFilter !== 'all' && item.rarity !== rarityFilter) return false;
      if (categoryFilter === 'rewards' && !item.isClassroomReward) return false;
      if (categoryFilter !== 'all' && categoryFilter !== 'rewards' && item.category !== categoryFilter) return false;
      if (q && !item.name.toLowerCase().includes(q) && !item.description.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [ownedSet, ownershipFilter, rarityFilter, categoryFilter, searchQuery]);

  const handleToggleItemPreview = (item: ShopAccessoryItem) => {
    const slot = item.category as MonsterAccessorySlot;
    onSetPreviewAccessories((prev) => ({
      ...prev,
      [slot]: prev[slot] === item.id ? null : item.id,
    }));
  };

  const handleResetPreviewToSaved = () => {
    onSetPreviewAccessories(monster.accessories || {});
  };

  return (
    <div className="max-w-7xl mx-auto w-full space-y-6 relative z-10 min-w-0">
      {/* ================================================================= */}
      {/* 1. COLLECTION HERO & COMPANION PREVIEW STAGE                      */}
      {/* ================================================================= */}
      <div className="card-island p-5 sm:p-7 bg-white border-2 border-purple-200 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: Live Companion Stage */}
        <div className="lg:col-span-5 flex flex-col items-center text-center space-y-3">
          <div className="relative w-60 h-60 sm:w-64 sm:h-64 rounded-3xl bg-gradient-to-tr from-sky-50 via-purple-50 to-amber-50 border-4 border-white shadow-inner flex items-center justify-center p-4 overflow-visible">
            <MonsterAvatar
              config={monster}
              size={205}
              animate
              stage={milestone.isHatched ? milestone.stage : 'hatchling'}
              evolutionTier={previewTier}
              equippedAccessories={previewAccessories}
              frame={previewAccessories.frame}
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {[1, 2, 3, 4].map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setPreviewTier(t)}
                className={`px-2.5 py-1 rounded-xl text-[11px] font-black border transition ${
                  previewTier === t
                    ? 'bg-purple-600 text-white border-purple-700 shadow-xs'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Tier {t}
              </button>
            ))}
            <button
              type="button"
              onClick={handleResetPreviewToSaved}
              className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 inline-flex items-center gap-1 transition"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset Preview</span>
            </button>
          </div>
          <p className="text-[11px] text-slate-500 font-medium">
            {monster.name} ({monster.bodyShape}) • Compatible with all 63 accessories &amp; 4 tiers
          </p>
        </div>

        {/* Right: Collection Mastery & Rarity Progress */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 border border-purple-300 text-purple-800 text-xs font-black">
              <BookOpen className="w-3.5 h-3.5" />
              <span>MONSTERPEDIA COLLECTION</span>
            </div>
            <span className="text-sm font-black font-mono text-purple-900">
              {collectionStats.ownedCount} / {collectionStats.total} Collected ({collectionStats.percent}%)
            </span>
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-black font-display text-slate-900">
              Official Accessory Encyclopedia
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1">
              Track every cosmetic across the Wardrobe Shop and Classroom Rewards, preview locked styles on{' '}
              <strong className="text-slate-900">{monster.name}</strong>, and organize favorites in your Lookbook.
            </p>
          </div>

          {/* Master Progress Bar */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
            <div className="h-3.5 w-full rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-500 via-purple-500 to-pink-500 transition-all duration-500"
                style={{ width: `${collectionStats.percent}%` }}
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {(['common', 'rare', 'epic', 'legendary'] as ShopItemRarity[]).map((rarity) => (
                <div key={rarity} className="p-2 rounded-xl bg-white border border-slate-200 flex items-center justify-between text-xs">
                  <span className="capitalize font-black text-slate-700">{rarity}</span>
                  <span className="font-mono font-bold text-purple-700">
                    {collectionStats.byRarity[rarity].owned}/{collectionStats.byRarity[rarity].total}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 font-black inline-flex items-center gap-1.5">
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              <span>Shop Items: {collectionStats.shopOwned} / {collectionStats.shopTotal}</span>
            </span>
            <span className="px-3 py-1.5 rounded-xl bg-purple-50 border border-purple-300 text-purple-900 font-black inline-flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-purple-600" />
              <span>Classroom Rewards: {collectionStats.rewardOwned} / {collectionStats.rewardTotal}</span>
            </span>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* 2. LOOKBOOK PRESETS (MAX 3 SAVED COMBINATIONS)                    */}
      {/* ================================================================= */}
      <LookbookPanel
        monster={monster}
        stage={milestone.isHatched ? milestone.stage : 'hatchling'}
        evolutionTier={previewTier}
        previewAccessories={previewAccessories}
        busyPresetId={busyPresetId}
        isSavingPreset={isSavingPreset}
        statusMessage={lookbookStatus}
        onSavePreset={onSavePreset}
        onPreviewPreset={onPreviewPreset}
        onEquipPreset={onEquipPreset}
        onDeletePreset={onDeletePreset}
      />

      {/* ================================================================= */}
      {/* 3. FILTER & 63-ITEM CATALOG GRID                                  */}
      {/* ================================================================= */}
      <div className="card-island p-4 sm:p-6 bg-white border-2 border-slate-200 shadow-xl space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Ownership Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: `All (${collectionStats.total})` },
                { id: 'owned', label: `Owned (${collectionStats.ownedCount})` },
                { id: 'locked', label: `Locked (${collectionStats.lockedCount})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setOwnershipFilter(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition border ${
                  ownershipFilter === tab.id
                    ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search accessories..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border-2 border-slate-200 focus:border-purple-500 focus:outline-none text-xs font-bold text-slate-900"
            />
          </div>
        </div>

        {/* Rarity Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 mr-1">Rarity:</span>
          {(['all', 'common', 'rare', 'epic', 'legendary'] as RarityFilter[]).map((rarity) => (
            <button
              key={rarity}
              type="button"
              onClick={() => setRarityFilter(rarity)}
              className={`px-3 py-1 rounded-xl text-xs font-black capitalize transition border ${
                rarityFilter === rarity
                  ? 'bg-purple-600 text-white border-purple-700 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {rarity === 'all' ? 'All Rarities' : rarity}
            </button>
          ))}
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-200">
          {(
            [
              { id: 'all', label: 'All Categories' },
              { id: 'rewards', label: '🏆 Classroom Rewards (4)' },
              { id: 'hat', label: '👑 Headwear' },
              { id: 'glasses', label: '👓 Eyewear' },
              { id: 'clothing', label: '👔 Outfits' },
              { id: 'wings', label: '🪽 Wings' },
              { id: 'aura', label: '✨ Auras' },
              { id: 'frame', label: '🖼️ Frames' },
            ] as Array<{ id: CategoryFilter; label: string }>
          ).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition ${
                categoryFilter === cat.id
                  ? 'bg-sky-600 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Results Count */}
        <div className="text-xs font-bold text-slate-500">
          Showing {filteredItems.length} of {collectionStats.total} accessories
        </div>

        {/* 63-Item Visual Grid */}
        {filteredItems.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <Sparkles className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-black text-slate-700">No accessories match those filters.</p>
            <button
              type="button"
              onClick={() => {
                setOwnershipFilter('all');
                setRarityFilter('all');
                setCategoryFilter('all');
                setSearchQuery('');
              }}
              className="px-4 py-1.5 rounded-xl bg-purple-100 text-purple-800 text-xs font-black hover:bg-purple-200 transition"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredItems.map((item) => {
              const owned = ownedSet.has(item.id);
              const equipped = monster.accessories?.[item.category as MonsterAccessorySlot] === item.id;
              const isPreviewed = previewAccessories[item.category as MonsterAccessorySlot] === item.id;
              const shopLockedByXp = !item.isClassroomReward && studentXp < MONSTER_MILESTONES.SHOP_UNLOCK_XP;

              return (
                <div
                  key={item.id}
                  className={`card-island p-4 flex flex-col justify-between border-2 transition-all ${
                    isPreviewed
                      ? 'border-sky-400 ring-2 ring-sky-200 bg-sky-50/20 shadow-md'
                      : owned
                        ? 'border-emerald-300 bg-white shadow-sm'
                        : 'border-slate-200 bg-slate-50/60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase border ${RARITY_STYLES[item.rarity]}`}>
                        {item.isClassroomReward ? '🏆 Reward' : item.rarity} • {CATEGORY_LABELS[item.category]}
                      </span>

                      {owned ? (
                        <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-black inline-flex items-center gap-0.5">
                          <Check className="w-3 h-3" /> Owned
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 text-[10px] font-black inline-flex items-center gap-0.5">
                          <Lock className="w-2.5 h-2.5" /> Locked
                        </span>
                      )}
                    </div>

                    <div
                      className={`w-full h-24 rounded-2xl border flex items-center justify-center p-2 mb-2.5 relative overflow-hidden ${
                        owned
                          ? 'bg-gradient-to-b from-slate-50 to-slate-100 border-slate-200'
                          : 'bg-slate-100/80 border-slate-200/80'
                      }`}
                    >
                      <div className={!owned ? 'opacity-80 saturate-75 transition' : ''}>
                        <AccessoryThumbnail item={item} size={84} />
                      </div>
                    </div>

                    <h4 className="text-sm font-black text-slate-900 flex items-center gap-1.5">
                      {item.isClassroomReward && <Crown className="w-3.5 h-3.5 text-amber-500 shrink-0" />}
                      <span className="truncate">{item.name}</span>
                    </h4>
                    <p className="text-[11px] text-slate-500 font-medium mt-0.5 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-slate-200/80 space-y-2">
                    {/* Explicit Unlock Requirement / Source Banner */}
                    <div className="text-[11px] font-bold flex items-center justify-between gap-2">
                      {item.isClassroomReward ? (
                        <span className="text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2 py-1 w-full text-center">
                          Earn {item.requiredPoints} Positive Points in My Classroom • Non-Purchasable
                        </span>
                      ) : owned ? (
                        <span className="text-emerald-700 font-bold">
                          Unlocked • Wardrobe Collection ({item.price} Coins value)
                        </span>
                      ) : shopLockedByXp ? (
                        <span className="text-slate-600 bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 w-full text-center">
                          Requires {MONSTER_MILESTONES.SHOP_UNLOCK_XP} Total XP &amp; {item.price} Coins
                        </span>
                      ) : (
                        <span className="text-amber-900 inline-flex items-center gap-1">
                          <Coins className="w-3.5 h-3.5 text-amber-500" />
                          <span>Unlock in Wardrobe for {item.price} Coins</span>
                        </span>
                      )}
                    </div>

                    {/* Card Controls */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleItemPreview(item)}
                        className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition ${
                          isPreviewed
                            ? 'bg-sky-100 text-sky-900 border border-sky-300 font-black'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{isPreviewed ? 'Previewing ✓' : 'Preview'}</span>
                      </button>

                      {owned ? (
                        <button
                          type="button"
                          onClick={() => onEquipItem(item)}
                          className={`flex-1 py-1.5 px-2.5 rounded-xl text-xs font-black flex items-center justify-center gap-1 transition ${
                            equipped ? 'btn-game-emerald' : 'btn-game-primary'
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
                      ) : !item.isClassroomReward && !shopLockedByXp ? (
                        <button
                          type="button"
                          onClick={onOpenShop}
                          className="flex-1 py-1.5 px-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-black inline-flex items-center justify-center gap-1 transition"
                        >
                          <span>Wardrobe</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
