import React from 'react';
import {
  ACCESSORY_LIST,
  EMPTY_ATTACHMENTS,
  TRADER_ITEMS,
  TraderItemOffer,
  WEAPONS,
  canEquipAccessory,
} from '../data/gameData';
import { AccessoryId, InventoryItem, WeaponId } from '../types/game';
import { Coins, Crosshair, Package, ShieldCheck, ShoppingBag, Sparkles, X } from 'lucide-react';

interface TraderModalProps {
  money: number;
  primaryWeapon: WeaponId;
  ownedAccessories: Record<AccessoryId, boolean>;
  inventory: InventoryItem[];
  onBuyAccessory: (accessoryId: AccessoryId) => void;
  onBuyItem: (offer: TraderItemOffer) => void;
  onSellItem: (itemId: string) => void;
  onClose: () => void;
}

export const TraderModal: React.FC<TraderModalProps> = ({
  money,
  primaryWeapon,
  ownedAccessories,
  inventory,
  onBuyAccessory,
  onBuyItem,
  onSellItem,
  onClose,
}) => {
  const sellableItems = inventory.filter(
    (item) =>
      item.count > 0 &&
      (item.category === 'artifact' ||
        item.category === 'document' ||
        item.id === 'mutant_tentacles') &&
      !item.id.startsWith('strange_')
  );

  const curSpec = WEAPONS[primaryWeapon];

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-2 sm:p-6">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border-2 border-[#6e8f59] bg-[#101412] shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#161b18] px-4 py-3">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#d4a359]" />
            <div>
              <h3 className="font-display text-lg font-bold text-[#eef2ea]">
                Лавка торговця · Скряга-молодший («Воля»)
              </h3>
              <p className="text-[11px] text-[#8f998a]">
                АС «Вал», СВУ, ПНБ, ОКП-7, гранати Ф-1/РГД-5/РГН-6, термос із чаєм та хімічні грілки
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 rounded border border-[#d4a359]/50 bg-[#231d12] px-3 py-1 font-mono-tech text-xs font-bold text-[#f3cb7d]">
              <Coins className="h-3.5 w-3.5" />
              <span>{money} RU</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-white/15 bg-[#1e2420] p-1.5 text-[#cbd3c6] hover:bg-[#2a312c]"
              aria-label="Закрити торгівлю"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="pda-scroll flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">
          {/* 1. Weapon Accessories */}
          <div>
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-sm font-bold text-[#d5decb]">
              <div className="flex items-center gap-2">
                <Crosshair className="h-4 w-4 text-[#84a96c]" />
                <span>Модульні обвіси та аксесуари</span>
              </div>
              <span className="text-[11px] font-normal text-[#94a08e]">
                Поточна зброя: <strong className="text-[#e6ece0]">{curSpec.name}</strong>
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {ACCESSORY_LIST.map((acc) => {
                const owned = ownedAccessories[acc.id];
                const canAfford = money >= acc.price;
                const directCheck = canEquipAccessory(primaryWeapon, acc.id, EMPTY_ATTACHMENTS);
                const needsDovetailOnCur =
                  curSpec.railType === 'dovetail' &&
                  (acc.id === 'optic_acog' || acc.id === 'optic_kobra');
                const compatBadge = directCheck.ok
                  ? 'Підходить до поточної зброї'
                  : needsDovetailOnCur
                    ? 'Через «Ластівчин хвіст»'
                    : null;

                return (
                  <div
                    key={acc.id}
                    className={`flex flex-col justify-between rounded border p-3 ${
                      owned
                        ? 'border-[#84a96c]/60 bg-[#1a2418]'
                        : 'border-white/10 bg-[#161b18]'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-bold text-[#eef2ea]">{acc.name}</div>
                      <p className="mt-1 text-[11px] leading-snug text-[#949e8f]">
                        {acc.description}
                      </p>
                      <div className="mt-1.5 text-[10px] leading-snug text-[#b4bfb0]">
                        Сумісність: {acc.compatibilityNote}
                      </div>
                      {compatBadge && (
                        <div className="mt-1 text-[10px] font-semibold text-[#84a96c]">
                          ✓ {compatBadge}
                        </div>
                      )}
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2">
                      <span className="font-mono-tech text-xs font-semibold text-[#d4a359]">
                        {owned ? 'У РЮКЗАКУ' : `${acc.price} RU`}
                      </span>
                      <button
                        type="button"
                        disabled={owned || !canAfford}
                        onClick={() => onBuyAccessory(acc.id)}
                        className={`rounded px-2.5 py-1 text-xs font-semibold transition-colors ${
                          owned
                            ? 'border border-[#84a96c]/40 bg-[#233220] text-[#b9d9a7]'
                            : canAfford
                              ? 'bg-[#4f6a40] text-white hover:bg-[#5f804e]'
                              : 'cursor-not-allowed border border-white/10 bg-[#1c211e] text-[#6d7669]'
                        }`}
                      >
                        {owned ? 'Придбано' : 'Купити'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Rare Items, Weapons & Supplies */}
          <div>
            <div className="mb-2.5 flex items-center gap-2 text-sm font-bold text-[#d5decb]">
              <Sparkles className="h-4 w-4 text-[#d4a359]" />
              <span>Рідкісні предмети, зброя та спорядження</span>
            </div>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {TRADER_ITEMS.map((offer) => {
                const canAfford = money >= offer.price;
                return (
                  <div
                    key={offer.id}
                    className={`flex flex-col justify-between rounded border p-3 ${
                      offer.rare
                        ? 'border-[#d4a359]/35 bg-[#181b16]'
                        : 'border-white/10 bg-[#161b18]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#eef2ea]">
                          <span>{offer.name}</span>
                          {offer.rare && (
                            <span className="rounded border border-[#d4a359]/50 bg-[#2a2214] px-1.5 py-0.5 font-mono-tech text-[9px] text-[#f3cb7d]">
                              РІДКІСНЕ
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-[#949e8f]">
                          {offer.description}
                        </p>
                      </div>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2">
                      <span className="font-mono-tech text-xs font-semibold text-[#d4a359]">
                        {offer.price} RU
                      </span>
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onBuyItem(offer)}
                        className={`rounded px-3 py-1 text-xs font-semibold transition-colors ${
                          canAfford
                            ? 'bg-[#4f6a40] text-white hover:bg-[#5f804e]'
                            : 'cursor-not-allowed border border-white/10 bg-[#1c211e] text-[#6d7669]'
                        }`}
                      >
                        Купити
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3. Sell Artifacts & Documents */}
          <div>
            <div className="mb-2.5 flex items-center gap-2 text-sm font-bold text-[#d5decb]">
              <Package className="h-4 w-4 text-[#38bdf8]" />
              <span>Скупка артефактів, документів і трофеїв</span>
            </div>
            {sellableItems.length === 0 ? (
              <div className="rounded border border-white/10 bg-[#151917] p-3 text-xs text-[#889184]">
                У рюкзаку немає вільних артефактів чи документів на продаж (дивний квестовий хабар Сивого не продається).
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {sellableItems.map((item) => {
                  const sellPrice = Math.max(150, Math.round(item.value * 0.75));
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded border border-white/10 bg-[#161b18] px-3 py-2"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-[#e6ece0]">
                          {item.name} <span className="text-[#d4a359]">×{item.count}</span>
                        </div>
                        <div className="text-[11px] text-[#8f998a]">Ціна скупки: +{sellPrice} RU</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSellItem(item.id)}
                        className="flex shrink-0 items-center gap-1 rounded border border-[#d4a359]/60 bg-[#292214] px-2.5 py-1 text-xs font-semibold text-[#f3cb7d] hover:bg-[#3a2f1b]"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        <span>Продати</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
