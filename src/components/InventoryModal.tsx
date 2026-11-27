import React, { useMemo, useState } from 'react';
import {
  ACCESSORY_SPECS,
  GRENADE_SPECS,
  MAX_CARRY_WEIGHT,
  WEAPONS,
  calcInventoryWeight,
  canEquipAccessory,
  getEffectiveMagSize,
  isAccessoryEquippedOn,
} from '../data/gameData';
import {
  AccessoryId,
  GrenadeId,
  InventoryItem,
  WeaponAttachments,
  WeaponId,
} from '../types/game';
import { Archive, ArrowLeftRight, Backpack, PackageCheck, Scale, X } from 'lucide-react';

type InvFilter = 'all' | 'med' | 'food' | 'artifact' | 'gear';

interface InventoryModalProps {
  inventory: InventoryItem[];
  money: number;
  hp: number;
  armor: number;
  radiation: number;
  hunger: number;
  thirst: number;
  warmth?: number;
  fatigue?: number;
  grenades?: Record<GrenadeId, number>;
  primaryWeapon: WeaponId;
  attachments: WeaponAttachments;
  ownedAccessories: Record<AccessoryId, boolean>;
  onUseItem: (itemId: string) => void;
  onToggleAccessory: (accessoryId: AccessoryId) => void;
  onClose: () => void;
}

export const InventoryModal: React.FC<InventoryModalProps> = ({
  inventory,
  money,
  hp,
  armor,
  radiation,
  hunger,
  thirst,
  warmth = 100,
  fatigue = 0,
  grenades,
  primaryWeapon,
  attachments,
  ownedAccessories,
  onUseItem,
  onToggleAccessory,
  onClose,
}) => {
  const [filter, setFilter] = useState<InvFilter>('all');
  const carryWeight = useMemo(() => calcInventoryWeight(inventory), [inventory]);
  const weightPct = Math.min(100, (carryWeight / MAX_CARRY_WEIGHT) * 100);
  const isOverweight = carryWeight > MAX_CARRY_WEIGHT;

  const visibleItems = useMemo(() => {
    return inventory.filter((item) => {
      if (item.count <= 0) return false;
      if (filter === 'all') return true;
      if (filter === 'med') return item.category === 'med' || item.category === 'rad';
      if (filter === 'food') return item.category === 'food' || item.category === 'water';
      if (filter === 'artifact') return item.category === 'artifact';
      return (
        item.category === 'accessory' ||
        item.category === 'battery' ||
        item.category === 'document' ||
        item.category === 'quest' ||
        item.category === 'ammo'
      );
    });
  }, [inventory, filter]);

  const activeWeapon = WEAPONS[primaryWeapon];
  const accessoryIds = Object.keys(ACCESSORY_SPECS) as AccessoryId[];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-white/15 bg-[#111513] shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#161c18] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Backpack className="h-5 w-5 text-[#d4a359]" />
            <div>
              <h2 className="font-display text-lg font-bold tracking-wide text-[#eef2ea]">
                ІНВЕНТАР СТАЛКЕРА
              </h2>
              <div className="font-mono-tech text-xs text-[#9aa495]">
                <span>Баланс: {money} RU</span>
                <span className="mx-1.5">·</span>
                <span>
                  Зброя: {activeWeapon.name} ({getEffectiveMagSize(activeWeapon, attachments)} патр.)
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="min-w-[190px]">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-1 text-[#c6d0c0]">
                  <Scale className="h-3.5 w-3.5 text-[#d4a359]" />
                  <span>Переносна вага</span>
                </span>
                <span
                  className={`font-mono-tech font-bold ${
                    isOverweight
                      ? 'text-[#ef4444]'
                      : carryWeight > MAX_CARRY_WEIGHT * 0.85
                        ? 'text-[#d4a359]'
                        : 'text-[#86efac]'
                  }`}
                >
                  {carryWeight.toFixed(1)} / {MAX_CARRY_WEIGHT.toFixed(1)} кг
                </span>
              </div>
              <div className="mt-1 h-2 w-full overflow-hidden rounded-sm bg-white/10">
                <div
                  className={`h-full transition-all ${
                    isOverweight
                      ? 'bg-[#dc2626]'
                      : carryWeight > MAX_CARRY_WEIGHT * 0.85
                        ? 'bg-[#d4a359]'
                        : 'bg-[#6d9457]'
                  }`}
                  style={{ width: `${weightPct}%` }}
                />
              </div>
              {isOverweight && (
                <div className="mt-0.5 text-[10px] font-semibold text-[#fca5a5]">
                  Перевантаження! Біг недоступний — склади зайве у схрон бункера
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded p-1.5 text-[#9aa396] hover:bg-white/10 hover:text-white"
              aria-label="Закрити інвентар"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap gap-1.5 border-b border-white/10 bg-[#141916] px-5 py-2.5">
          {(
            [
              { id: 'all', label: 'Усе спорядження' },
              { id: 'med', label: 'Медикаменти' },
              { id: 'food', label: 'Провіант' },
              { id: 'artifact', label: 'Артефакти' },
              { id: 'gear', label: 'Обвіси / Документи' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded border px-3 py-1.5 text-xs font-semibold transition-colors ${
                filter === tab.id
                  ? 'border-[#84a96c] bg-[#243121] text-white'
                  : 'border-white/10 bg-[#1a201c] text-[#9ea899] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-5 lg:grid-cols-3">
          {/* Backpack Items */}
          <div className="space-y-2 lg:col-span-2">
            {visibleItems.length === 0 ? (
              <div className="rounded border border-white/10 bg-[#171c19] p-6 text-center text-sm text-[#8d9689]">
                У цій категорії предметів немає.
              </div>
            ) : (
              visibleItems.map((item) => {
                const isAcc = item.category === 'accessory' && item.id in ACCESSORY_SPECS;
                const accId = item.id as AccessoryId;
                const equipped = isAcc ? isAccessoryEquippedOn(attachments, accId) : false;
                const accCheck = isAcc
                  ? canEquipAccessory(primaryWeapon, accId, attachments)
                  : null;
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-3 rounded border border-white/10 bg-[#171d19] px-3.5 py-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-baseline gap-2">
                        <span className="text-sm font-semibold text-[#eef2ea]">
                          {item.name}
                        </span>
                        <span className="font-mono-tech text-xs text-[#d4a359]">
                          ×{item.count}
                        </span>
                        <span className="font-mono-tech text-xs text-[#9aa495]">
                          · {(item.weight * item.count).toFixed(2)} кг
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#95a091]">{item.description}</p>
                    </div>

                    <div className="shrink-0">
                      {item.effect && (
                        <button
                          type="button"
                          onClick={() => onUseItem(item.id)}
                          className="rounded border border-[#6e8f59] bg-[#243220] px-3 py-1.5 text-xs font-semibold text-[#e6f2df] hover:bg-[#2f4229]"
                        >
                          Використати
                        </button>
                      )}
                      {isAcc && (
                        <button
                          type="button"
                          onClick={() => onToggleAccessory(accId)}
                          disabled={!equipped && Boolean(accCheck && !accCheck.ok)}
                          title={accCheck && !accCheck.ok && !equipped ? accCheck.reason : undefined}
                          className={`rounded border px-3 py-1.5 text-xs font-semibold ${
                            equipped
                              ? 'border-[#84a96c] bg-[#293a24] text-[#e6f5de]'
                              : accCheck?.ok
                                ? 'border-white/20 bg-[#212824] text-[#e2e8dd] hover:border-[#84a96c]'
                                : 'cursor-not-allowed border-white/10 bg-[#151917] text-[#667063]'
                          }`}
                        >
                          {equipped ? 'Зняти' : 'На зброю'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Right Sidebar: Vitals & Active Weapon Attachments */}
          <div className="space-y-4">
            <div className="rounded border border-white/10 bg-[#161b18] p-3.5">
              <div className="text-xs font-bold tracking-wide text-[#d4a359]">
                СТАН СТАЛКЕРА
              </div>
              <div className="mt-2.5 space-y-1.5 font-mono-tech text-xs text-[#c7d1c2]">
                <div className="flex justify-between">
                  <span>Здоров’я</span>
                  <span className="text-[#fca5a5]">{Math.round(hp)} / 100</span>
                </div>
                <div className="flex justify-between">
                  <span>Броня</span>
                  <span>{Math.round(armor)} / 100</span>
                </div>
                <div className="flex justify-between">
                  <span>Радіація</span>
                  <span className={radiation > 40 ? 'text-[#fbbf24]' : ''}>
                    {Math.round(radiation)} мЗв
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Ситість</span>
                  <span>{Math.round(hunger)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Гідратація</span>
                  <span>{Math.round(thirst)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Тепло</span>
                  <span className={warmth <= 25 ? 'text-[#38bdf8]' : ''}>
                    {Math.round(warmth)}°
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Втома</span>
                  <span className={fatigue >= 80 ? 'text-[#ef4444]' : ''}>
                    {Math.round(fatigue)}%
                  </span>
                </div>
              </div>
              {grenades && (
                <div className="mt-3 border-t border-white/10 pt-2 font-mono-tech text-[11px] text-[#aeb8a9]">
                  <div className="mb-1 text-[10px] text-[#8f998a]">ГРАНАТИ</div>
                  <div className="flex justify-between gap-2">
                    {(['f1', 'rgd5', 'rgn6'] as GrenadeId[]).map((gId) => (
                      <span key={gId}>
                        {GRENADE_SPECS[gId].shortName}:{' '}
                        <strong className="text-[#d4a359]">×{grenades[gId] ?? 0}</strong>
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="rounded border border-white/10 bg-[#161b18] p-3.5">
              <div className="text-xs font-bold tracking-wide text-[#a3b18a]">
                ОБВІСИ · {activeWeapon.name}
              </div>
              <div className="mt-2.5 space-y-1.5">
                {accessoryIds.map((accId) => {
                  const spec = ACCESSORY_SPECS[accId];
                  const owned = ownedAccessories[accId];
                  const equipped = isAccessoryEquippedOn(attachments, accId);
                  const check = canEquipAccessory(primaryWeapon, accId, attachments);
                  if (!owned) return null;
                  return (
                    <div
                      key={accId}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="truncate text-[#d5ddd0]">{spec.name}</span>
                      <button
                        type="button"
                        onClick={() => onToggleAccessory(accId)}
                        disabled={!equipped && !check.ok}
                        className={`shrink-0 rounded border px-2 py-1 text-[11px] font-semibold ${
                          equipped
                            ? 'border-[#84a96c] bg-[#24331f] text-[#dcfce7]'
                            : check.ok
                              ? 'border-white/15 bg-[#1d2420] text-[#d0d9cb] hover:border-[#84a96c]'
                              : 'cursor-not-allowed border-white/5 bg-[#141815] text-[#5e685b]'
                        }`}
                      >
                        {equipped ? 'Зняти' : 'Вст.'}
                      </button>
                    </div>
                  );
                })}
                {!accessoryIds.some((id) => ownedAccessories[id]) && (
                  <div className="text-xs text-[#7f897c]">
                    Придбай обвіси у Торговця Скряги на Базі «Волі».
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface BunkerStashModalProps {
  inventory: InventoryItem[];
  bunkerStash: InventoryItem[];
  onMoveToStash: (itemId: string, amount: number) => void;
  onTakeFromStash: (itemId: string, amount: number) => void;
  onClose: () => void;
}

export const BunkerStashModal: React.FC<BunkerStashModalProps> = ({
  inventory,
  bunkerStash,
  onMoveToStash,
  onTakeFromStash,
  onClose,
}) => {
  const backpackWeight = useMemo(() => calcInventoryWeight(inventory), [inventory]);
  const stashWeight = useMemo(() => calcInventoryWeight(bunkerStash), [bunkerStash]);
  const isOverweight = backpackWeight > MAX_CARRY_WEIGHT;

  const activeBackpack = inventory.filter((i) => i.count > 0);
  const activeStash = bunkerStash.filter((i) => i.count > 0);

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border border-[#d4a359]/35 bg-[#111513] shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#171c18] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Archive className="h-5 w-5 text-[#d4a359]" />
            <div>
              <h2 className="font-display text-lg font-bold tracking-wide text-[#eef2ea]">
                ОСОБИСТИЙ СХРОН У БУНКЕРІ
              </h2>
              <div className="font-mono-tech text-xs text-[#9ca797]">
                <span>Рюкзак: </span>
                <span className={isOverweight ? 'font-bold text-[#ef4444]' : 'text-[#86efac]'}>
                  {backpackWeight.toFixed(1)} / {MAX_CARRY_WEIGHT.toFixed(1)} кг
                </span>
                <span className="mx-2">·</span>
                <span>У схроні: {stashWeight.toFixed(1)} кг</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded p-1.5 text-[#9aa396] hover:bg-white/10 hover:text-white"
            aria-label="Закрити схрон"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Two-column Transfer */}
        <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-5 md:grid-cols-2">
          {/* Backpack Column */}
          <div className="flex flex-col rounded border border-white/10 bg-[#151a17] p-3.5">
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#e6ece0]">
                <Backpack className="h-4 w-4 text-[#a3b18a]" />
                <span>Твій рюкзак</span>
              </div>
              <span
                className={`font-mono-tech text-xs font-bold ${
                  isOverweight ? 'text-[#ef4444]' : 'text-[#86efac]'
                }`}
              >
                {backpackWeight.toFixed(1)} / {MAX_CARRY_WEIGHT.toFixed(1)} кг
              </span>
            </div>

            <div className="space-y-2 overflow-y-auto">
              {activeBackpack.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#848f80]">Рюкзак порожній</div>
              ) : (
                activeBackpack.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded border border-white/10 bg-[#1b221d] px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-[#eef2ea]">
                        {item.name}
                      </div>
                      <div className="font-mono-tech text-[11px] text-[#9aa596]">
                        ×{item.count} · {(item.weight * item.count).toFixed(2)} кг
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => onMoveToStash(item.id, 1)}
                        className="rounded border border-[#d4a359]/50 bg-[#2a2315] px-2 py-1 text-[11px] font-semibold text-[#f3deb3] hover:bg-[#3a301d]"
                      >
                        +1 у схрон
                      </button>
                      {item.count > 1 && (
                        <button
                          type="button"
                          onClick={() => onMoveToStash(item.id, item.count)}
                          className="rounded border border-white/15 bg-[#232a25] px-2 py-1 text-[11px] font-semibold text-[#dce4d7] hover:bg-[#2d3630]"
                        >
                          Усе
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Stash Column */}
          <div className="flex flex-col rounded border border-[#d4a359]/25 bg-[#151a17] p-3.5">
            <div className="mb-3 flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-2 text-sm font-bold text-[#f3e1bc]">
                <PackageCheck className="h-4 w-4 text-[#d4a359]" />
                <span>Ящик-схрон у бункері</span>
              </div>
              <span className="font-mono-tech text-xs text-[#c7b99b]">
                Без обмеження ваги
              </span>
            </div>

            <div className="space-y-2 overflow-y-auto">
              {activeStash.length === 0 ? (
                <div className="py-8 text-center text-xs text-[#848f80]">
                  У схроні поки порожньо. Переклади сюди зайве спорядження.
                </div>
              ) : (
                activeStash.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded border border-white/10 bg-[#1b221d] px-3 py-2"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-[#eef2ea]">
                        {item.name}
                      </div>
                      <div className="font-mono-tech text-[11px] text-[#9aa596]">
                        ×{item.count} · {(item.weight * item.count).toFixed(2)} кг
                      </div>
                    </div>
                    <div className="flex shrink-0 gap-1">
                      <button
                        type="button"
                        onClick={() => onTakeFromStash(item.id, 1)}
                        className="flex items-center gap-1 rounded border border-[#84a96c]/60 bg-[#212d1e] px-2 py-1 text-[11px] font-semibold text-[#dcfce7] hover:bg-[#2c3c28]"
                      >
                        <ArrowLeftRight className="h-3 w-3" />
                        <span>Взяти 1</span>
                      </button>
                      {item.count > 1 && (
                        <button
                          type="button"
                          onClick={() => onTakeFromStash(item.id, item.count)}
                          className="rounded border border-white/15 bg-[#232a25] px-2 py-1 text-[11px] font-semibold text-[#dce4d7] hover:bg-[#2d3630]"
                        >
                          Усе
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
