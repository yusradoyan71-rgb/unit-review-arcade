import React, { useState } from 'react';
import {
  Bookmark,
  Check,
  Eye,
  Plus,
  Sparkles,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { MonsterAvatar } from './MonsterAvatar';
import {
  FUTURE_SHOP_CATALOG,
  MAX_LOOKBOOK_PRESETS,
  MONSTER_ACCESSORY_SLOTS,
  type MonsterAccessories,
  type MonsterConfig,
  type MonsterLifecycleStage,
  type MonsterOutfitPreset,
} from '../../types/monster';

interface LookbookPanelProps {
  monster: MonsterConfig;
  stage?: MonsterLifecycleStage;
  evolutionTier: number;
  previewAccessories: MonsterAccessories;
  busyPresetId?: string | null;
  isSavingPreset?: boolean;
  statusMessage?: { type: 'success' | 'error'; text: string } | null;
  onSavePreset: (name: string, presetId?: string) => Promise<void> | void;
  onPreviewPreset: (preset: MonsterOutfitPreset) => void;
  onEquipPreset: (presetId: string) => Promise<void> | void;
  onDeletePreset: (presetId: string) => Promise<void> | void;
}

const CATALOG_MAP = new Map(FUTURE_SHOP_CATALOG.map((item) => [item.id, item]));

export const LookbookPanel: React.FC<LookbookPanelProps> = ({
  monster,
  stage,
  evolutionTier,
  previewAccessories,
  busyPresetId,
  isSavingPreset = false,
  statusMessage,
  onSavePreset,
  onPreviewPreset,
  onEquipPreset,
  onDeletePreset,
}) => {
  const [presetNameInput, setPresetNameInput] = useState('');
  const [editingPresetId, setEditingPresetId] = useState<string | null>(null);

  const ownedSet = new Set(monster.accessories?.owned || []);
  const lookbooks = monster.accessories?.lookbooks || [];
  const fittedSlotCount = MONSTER_ACCESSORY_SLOTS.filter((slot) => Boolean(previewAccessories[slot])).length;
  const unownedPreviewItems = MONSTER_ACCESSORY_SLOTS.filter(
    (slot) => Boolean(previewAccessories[slot]) && !ownedSet.has(String(previewAccessories[slot]))
  );

  const isPresetMatchingEquipped = (preset: MonsterOutfitPreset): boolean => {
    const equipped = monster.accessories || {};
    return MONSTER_ACCESSORY_SLOTS.every((slot) => (preset.accessories[slot] || null) === (equipped[slot] || null));
  };

  const isPresetOwned = (preset: MonsterOutfitPreset): boolean => {
    return MONSTER_ACCESSORY_SLOTS.every((slot) => {
      const val = preset.accessories[slot];
      return !val || ownedSet.has(val);
    });
  };

  const handleSubmitSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetName = presetNameInput.trim() || `Look ${lookbooks.length + 1}`;
    await onSavePreset(targetName, editingPresetId || undefined);
    setPresetNameInput('');
    setEditingPresetId(null);
  };

  return (
    <div className="card-island p-4 sm:p-5 bg-white border-2 border-indigo-200 shadow-lg space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0">
            <Bookmark className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base font-black font-display text-slate-900">
              Companion Lookbook
            </h3>
            <p className="text-[11px] text-slate-500 font-medium">
              Save, preview, and quick-equip up to {MAX_LOOKBOOK_PRESETS} favorite owned outfits.
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-800 text-[11px] font-black font-mono">
          {lookbooks.length} / {MAX_LOOKBOOK_PRESETS} Saved
        </span>
      </div>

      {statusMessage && (
        <div
          className={`p-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Save Current / Fitted Look Form */}
      <form onSubmit={handleSubmitSave} className="p-3.5 rounded-2xl bg-gradient-to-r from-indigo-50/80 to-purple-50/70 border border-indigo-200/80 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-black text-indigo-950 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            {editingPresetId ? 'Update Lookbook Slot' : 'Save Fitted Look as Preset'}
          </span>
          <span className="text-[11px] font-bold text-slate-600">
            {fittedSlotCount} {fittedSlotCount === 1 ? 'accessory' : 'accessories'} fitted on stage
          </span>
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            value={presetNameInput}
            onChange={(e) => setPresetNameInput(e.target.value)}
            maxLength={24}
            placeholder="Name preset (e.g. Cyber Hero)"
            className="flex-1 px-3.5 py-2 rounded-xl bg-white border-2 border-indigo-200 focus:border-indigo-500 focus:outline-none text-xs font-bold text-slate-900"
          />
          <button
            type="submit"
            disabled={
              isSavingPreset ||
              fittedSlotCount === 0 ||
              unownedPreviewItems.length > 0 ||
              (!editingPresetId && lookbooks.length >= MAX_LOOKBOOK_PRESETS)
            }
            className={`px-4 py-2 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 transition whitespace-nowrap ${
              isSavingPreset ||
              fittedSlotCount === 0 ||
              unownedPreviewItems.length > 0 ||
              (!editingPresetId && lookbooks.length >= MAX_LOOKBOOK_PRESETS)
                ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                : 'btn-game-primary'
            }`}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>
              {isSavingPreset
                ? 'Saving...'
                : editingPresetId
                  ? 'Save Overwrite'
                  : 'Save Look'}
            </span>
          </button>
          {editingPresetId && (
            <button
              type="button"
              onClick={() => {
                setEditingPresetId(null);
                setPresetNameInput('');
              }}
              className="px-3 py-2 rounded-xl bg-white border border-slate-300 text-xs font-bold text-slate-600 hover:bg-slate-50"
            >
              Cancel
            </button>
          )}
        </div>

        {unownedPreviewItems.length > 0 && (
          <p className="text-[11px] font-bold text-amber-800 flex items-center gap-1">
            <Lock className="w-3 h-3 shrink-0 text-amber-600" />
            <span>Remove locked preview items before saving to Lookbook. Only owned items can be saved.</span>
          </p>
        )}
        {!editingPresetId && lookbooks.length >= MAX_LOOKBOOK_PRESETS && unownedPreviewItems.length === 0 && (
          <p className="text-[11px] font-bold text-indigo-800">
            All {MAX_LOOKBOOK_PRESETS} slots are full — click &quot;Overwrite&quot; or delete a Lookbook card below to save a new combo.
          </p>
        )}
      </form>

      {/* 3 Lookbook Preset Slots Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {Array.from({ length: MAX_LOOKBOOK_PRESETS }).map((_, idx) => {
          const preset = lookbooks[idx];

          if (!preset) {
            return (
              <div
                key={`empty-slot-${idx}`}
                className="rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-4 flex flex-col items-center justify-center text-center min-h-[200px] gap-2"
              >
                <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400">
                  <Bookmark className="w-4 h-4" />
                </div>
                <div className="text-xs font-black text-slate-600">Empty Slot #{idx + 1}</div>
                <p className="text-[11px] text-slate-400 font-medium leading-snug max-w-[180px]">
                  Fit owned items on your companion above and save your look here.
                </p>
              </div>
            );
          }

          const presetIsActive = isPresetMatchingEquipped(preset);
          const presetValidOwnership = isPresetOwned(preset);
          const isBusy = busyPresetId === preset.id;
          const activeSlotItems = MONSTER_ACCESSORY_SLOTS
            .map((slot) => {
              const id = preset.accessories[slot];
              if (!id) return null;
              return CATALOG_MAP.get(id)?.name || id;
            })
            .filter(Boolean) as string[];

          return (
            <div
              key={preset.id}
              className={`rounded-2xl border-2 p-3.5 flex flex-col justify-between gap-3 transition-all ${
                presetIsActive
                  ? 'border-emerald-400 bg-emerald-50/25 ring-2 ring-emerald-200 shadow-sm'
                  : 'border-slate-200 bg-white hover:border-indigo-300 shadow-xs'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono font-black uppercase text-indigo-600">
                      Slot #{idx + 1}
                    </div>
                    <h4 className="text-sm font-black text-slate-900 truncate" title={preset.name}>
                      {preset.name}
                    </h4>
                  </div>
                  {presetIsActive && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-black shrink-0 inline-flex items-center gap-0.5">
                      <Check className="w-3 h-3" /> Worn
                    </span>
                  )}
                </div>

                {/* Live Mini Monster Render */}
                <div className="h-28 rounded-xl bg-gradient-to-tr from-sky-50 via-purple-50/60 to-amber-50 border border-slate-200/80 flex items-center justify-center p-2 overflow-visible">
                  <MonsterAvatar
                    config={monster}
                    size={96}
                    stage={stage}
                    evolutionTier={evolutionTier}
                    equippedAccessories={preset.accessories}
                    frame={preset.accessories.frame}
                    animate={false}
                  />
                </div>

                <div className="flex flex-wrap gap-1">
                  {activeSlotItems.slice(0, 3).map((label) => (
                    <span
                      key={label}
                      className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold truncate max-w-[130px]"
                    >
                      {label}
                    </span>
                  ))}
                  {activeSlotItems.length > 3 && (
                    <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-black">
                      +{activeSlotItems.length - 3} more
                    </span>
                  )}
                </div>

                {!presetValidOwnership && (
                  <p className="text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2 py-1">
                    Contains unowned item — cannot equip.
                  </p>
                )}
              </div>

              <div className="space-y-1.5 pt-2 border-t border-slate-100">
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => onPreviewPreset(preset)}
                    className="py-1.5 px-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-[11px] font-bold flex items-center justify-center gap-1 transition"
                  >
                    <Eye className="w-3 h-3" />
                    <span>Preview</span>
                  </button>
                  <button
                    type="button"
                    disabled={isBusy || presetIsActive || !presetValidOwnership}
                    onClick={() => onEquipPreset(preset.id)}
                    className={`py-1.5 px-2 rounded-xl text-[11px] font-black flex items-center justify-center gap-1 transition ${
                      presetIsActive
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 cursor-default'
                        : !presetValidOwnership
                          ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          : 'btn-game-primary'
                    }`}
                  >
                    <Check className="w-3 h-3" />
                    <span>{isBusy ? 'Applying...' : presetIsActive ? 'Equipped' : 'Equip'}</span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <button
                    type="button"
                    disabled={fittedSlotCount === 0 || unownedPreviewItems.length > 0}
                    onClick={() => {
                      setEditingPresetId(preset.id);
                      setPresetNameInput(preset.name);
                    }}
                    className={`text-[10px] font-bold transition ${
                      fittedSlotCount === 0 || unownedPreviewItems.length > 0
                        ? 'text-slate-300 cursor-not-allowed'
                        : 'text-indigo-700 hover:text-indigo-900 underline'
                    }`}
                  >
                    Overwrite w/ Stage
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => onDeletePreset(preset.id)}
                    className="text-[10px] font-bold text-slate-400 hover:text-rose-600 inline-flex items-center gap-0.5 transition"
                    title={`Delete ${preset.name}`}
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
