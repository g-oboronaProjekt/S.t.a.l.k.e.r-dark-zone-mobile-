import React, { useState } from 'react';
import {
  ACCESSORY_LIST,
  ACCESSORY_SPECS,
  FACTION_DIRECTORY,
  GRENADE_SPECS,
  RADIO_TRACKS,
  WEAPONS,
  WEAPON_CATEGORY_LABELS,
  WORLD_HALF_SIZE,
  WORLD_LOCATIONS,
  ZONE_COORDS,
  canEquipAccessory,
  isAccessoryEquippedOn,
} from '../data/gameData';
import {
  AccessoryId,
  AccessorySlot,
  EmissionPhase,
  GraphicsQuality,
  GrenadeId,
  InventoryItem,
  LoreEntry,
  Quest,
  SaveSlotData,
  SeasonId,
  WeaponAttachments,
  WeaponCategory,
  WeaponId,
} from '../types/game';
import {
  Map,
  BookOpen,
  Backpack,
  Radio,
  Save,
  X,
  Volume2,
  Play,
  Square,
  CheckCircle2,
  Circle,
  Crosshair,
  Swords,
  Lock,
  Compass,
  Shield,
  Video,
  SlidersHorizontal,
} from 'lucide-react';

interface PDAModalProps {
  pdaTimeFormatted: string;
  season: SeasonId;
  seasonLabel: string;
  isWinter: boolean;
  currentLocation: string;
  playerX: number;
  playerZ: number;
  hp: number;
  hunger: number;
  thirst: number;
  radiation: number;
  warmth: number;
  fatigue: number;
  money: number;
  bodycamEnabled: boolean;
  graphicsQuality: GraphicsQuality;
  grenades: Record<GrenadeId, number>;
  activeGrenadeType: GrenadeId;
  primaryWeapon: WeaponId;
  attachments: WeaponAttachments;
  ownedAccessories: Record<AccessoryId, boolean>;
  emissionPhase: EmissionPhase;
  emissionCount: number;
  stashesFound: number;
  stashesTotal: number;
  discoveredStashes: { id: string; label: string; x: number; z: number; collected: boolean }[];
  inventory: InventoryItem[];
  quests: Quest[];
  lore: LoreEntry[];
  activeRadioTrack: string | null;
  radioVolume: number;
  saves: SaveSlotData[];
  onToggleBodycam: () => void;
  onChangeGraphicsQuality: (q: GraphicsQuality) => void;
  onSelectGrenade: (id: GrenadeId) => void;
  onToggleAccessory: (accessoryId: AccessoryId) => void;
  onSelectWeapon: (weaponId: WeaponId) => void;
  onUseItem: (itemId: string) => void;
  onSkipTime: (hours: number) => void;
  onSelectRadioTrack: (trackId: string | null) => void;
  onRadioVolumeChange: (vol: number) => void;
  onSaveToSlot: (slotId: string) => void;
  onLoadFromSlot: (save: SaveSlotData) => void;
  onReturnToMenu: () => void;
  onClose: () => void;
}

type PdaTab = 'map' | 'quests' | 'factions' | 'inventory' | 'arsenal' | 'radio' | 'saves';
type InvFilter = 'all' | 'accessory' | 'med' | 'supply' | 'artifact' | 'document';

function getBearingLabel(dx: number, dz: number): string {
  const angle = Math.atan2(dx, -dz); // 0 = North (-Z), PI/2 = East (+X)
  const dirs = ['Пн', 'ПнСх', 'Сх', 'ПдСх', 'Пд', 'ПдЗх', 'Зх', 'ПнЗх'];
  const idx = Math.round(((angle + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8;
  return dirs[idx];
}

export const PDAModal: React.FC<PDAModalProps> = ({
  pdaTimeFormatted,
  seasonLabel,
  isWinter,
  currentLocation,
  playerX,
  playerZ,
  hp,
  hunger,
  thirst,
  radiation,
  warmth,
  fatigue,
  money,
  bodycamEnabled,
  graphicsQuality,
  grenades,
  activeGrenadeType,
  primaryWeapon,
  attachments,
  ownedAccessories,
  emissionPhase,
  emissionCount,
  stashesFound,
  stashesTotal,
  discoveredStashes,
  inventory,
  quests,
  lore,
  activeRadioTrack,
  radioVolume,
  saves,
  onToggleBodycam,
  onChangeGraphicsQuality,
  onSelectGrenade,
  onToggleAccessory,
  onSelectWeapon,
  onUseItem,
  onSkipTime,
  onSelectRadioTrack,
  onRadioVolumeChange,
  onSaveToSlot,
  onLoadFromSlot,
  onReturnToMenu,
  onClose,
}) => {
  const [tab, setTab] = useState<PdaTab>('map');
  const [weaponFilter, setWeaponFilter] = useState<'all' | WeaponCategory>('all');
  const [invFilter, setInvFilter] = useState<InvFilter>('all');

  const activeQuest = quests.find((q) => q.status === 'active');

  // Map coordinates (-WORLD_HALF_SIZE..+WORLD_HALF_SIZE, 50 km²) -> SVG (0..400)
  const worldSpan = WORLD_HALF_SIZE * 2;
  const toMapX = (wx: number) => ((wx + WORLD_HALF_SIZE) / worldSpan) * 400;
  const toMapY = (wz: number) => ((wz + WORLD_HALF_SIZE) / worldSpan) * 400;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-2 sm:p-6">
      <div className="flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-lg border-2 border-[#4f5d47] bg-[#101412] shadow-2xl">
        {/* PDA Top Frame */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#161b18] px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="font-display text-lg font-bold tracking-wider text-[#b6c9a5]">
              КПК СТАЛКЕРА
            </span>
            <span className="text-xs text-[#8f998a]">·</span>
            <span className="font-mono-tech text-xs font-semibold text-[#d4a359]">
              {pdaTimeFormatted}
            </span>
            <span className="hidden text-xs text-[#8f998a] sm:inline">·</span>
            <span className="hidden text-xs text-[#b7c2b0] sm:inline">
              {currentLocation}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onReturnToMenu}
              className="rounded border border-white/15 bg-[#1e2420] px-3 py-1 text-xs text-[#cbd3c6] hover:bg-[#2a312c]"
            >
              Головне меню
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-white/15 bg-[#1e2420] p-1.5 text-[#cbd3c6] hover:bg-[#2a312c]"
              aria-label="Закрити КПК"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* PDA Tabs */}
        <div className="flex gap-1 overflow-x-auto border-b border-white/10 bg-[#131815] px-3 py-2">
          {[
            { id: 'quests' as const, label: 'Журнал і Квести', icon: BookOpen },
            { id: 'map' as const, label: 'Мапа Зони', icon: Map },
            { id: 'factions' as const, label: 'Фракції (9)', icon: Shield },
            { id: 'inventory' as const, label: 'Інвентар і Моди', icon: Backpack },
            { id: 'arsenal' as const, label: 'Арсенал', icon: Swords },
            { id: 'radio' as const, label: 'Радіо', icon: Radio },
            { id: 'saves' as const, label: 'Збереження', icon: Save },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'bg-[#3e5235] text-[#f3f7ef]'
                    : 'text-[#9aa495] hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* PDA Content */}
        <div className="pda-scroll flex-1 overflow-y-auto p-4 sm:p-5">
          {tab === 'map' && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="relative aspect-square w-full overflow-hidden rounded border border-white/15 bg-[#161c17]">
                  <svg viewBox="0 0 400 400" className="h-full w-full">
                    {/* Grid */}
                    {[80, 160, 240, 320].map((v) => (
                      <g key={v}>
                        <line x1={v} y1={0} x2={v} y2={400} stroke="rgba(255,255,255,0.06)" />
                        <line x1={0} y1={v} x2={400} y2={v} stroke="rgba(255,255,255,0.06)" />
                      </g>
                    ))}
                    {/* Roads across 50 km² Zone */}
                    <line
                      x1={toMapX(ZONE_COORDS.startSurface.x)}
                      y1={toMapY(ZONE_COORDS.startSurface.z)}
                      x2={toMapX(ZONE_COORDS.village.x)}
                      y2={toMapY(ZONE_COORDS.village.z)}
                      stroke="rgba(165,165,155,0.45)"
                      strokeWidth="4"
                    />
                    <line
                      x1={toMapX(ZONE_COORDS.village.x)}
                      y1={toMapY(ZONE_COORDS.village.z)}
                      x2={toMapX(ZONE_COORDS.factory.x)}
                      y2={toMapY(ZONE_COORDS.factory.z)}
                      stroke="rgba(165,165,155,0.45)"
                      strokeWidth="4"
                    />
                    <line
                      x1={toMapX(ZONE_COORDS.factory.x)}
                      y1={toMapY(ZONE_COORDS.factory.z)}
                      x2={toMapX(ZONE_COORDS.chnpp.x)}
                      y2={toMapY(ZONE_COORDS.chnpp.z)}
                      stroke="rgba(165,165,155,0.45)"
                      strokeWidth="4"
                    />
                    <line
                      x1={toMapX(ZONE_COORDS.freedom.x)}
                      y1={toMapY(ZONE_COORDS.freedom.z)}
                      x2={toMapX(0)}
                      y2={toMapY(1210)}
                      stroke="rgba(165,165,155,0.4)"
                      strokeWidth="3.5"
                    />
                    <line
                      x1={toMapX(0)}
                      y1={toMapY(1210)}
                      x2={toMapX(ZONE_COORDS.duty.x)}
                      y2={toMapY(ZONE_COORDS.duty.z)}
                      stroke="rgba(165,165,155,0.4)"
                      strokeWidth="3.5"
                    />
                    <line
                      x1={toMapX(ZONE_COORDS.village.x)}
                      y1={toMapY(ZONE_COORDS.village.z)}
                      x2={toMapX(ZONE_COORDS.checkpoint.x)}
                      y2={toMapY(ZONE_COORDS.checkpoint.z)}
                      stroke="rgba(145,130,105,0.4)"
                      strokeWidth="2.8"
                    />
                    <line
                      x1={toMapX(ZONE_COORDS.checkpoint.x)}
                      y1={toMapY(ZONE_COORDS.checkpoint.z)}
                      x2={toMapX(ZONE_COORDS.duty.x)}
                      y2={toMapY(ZONE_COORDS.duty.z)}
                      stroke="rgba(145,130,105,0.4)"
                      strokeWidth="2.8"
                    />
                    <line
                      x1={toMapX(ZONE_COORDS.village.x)}
                      y1={toMapY(ZONE_COORDS.village.z)}
                      x2={toMapX(ZONE_COORDS.siviyCamp.x)}
                      y2={toMapY(ZONE_COORDS.siviyCamp.z)}
                      stroke="rgba(145,130,105,0.38)"
                      strokeWidth="2.5"
                    />
                    <line
                      x1={toMapX(ZONE_COORDS.siviyCamp.x)}
                      y1={toMapY(ZONE_COORDS.siviyCamp.z)}
                      x2={toMapX(ZONE_COORDS.swamp.x)}
                      y2={toMapY(ZONE_COORDS.swamp.z)}
                      stroke="rgba(145,130,105,0.38)"
                      strokeWidth="2.5"
                    />
                    <line
                      x1={toMapX(ZONE_COORDS.swamp.x)}
                      y1={toMapY(ZONE_COORDS.swamp.z)}
                      x2={toMapX(ZONE_COORDS.radarDuga.x)}
                      y2={toMapY(ZONE_COORDS.radarDuga.z)}
                      stroke="rgba(145,130,105,0.38)"
                      strokeWidth="2.5"
                    />
                    <line
                      x1={toMapX(ZONE_COORDS.factory.x)}
                      y1={toMapY(ZONE_COORDS.factory.z)}
                      x2={toMapX(ZONE_COORDS.tunnels.x)}
                      y2={toMapY(ZONE_COORDS.tunnels.z)}
                      stroke="rgba(145,130,105,0.38)"
                      strokeWidth="2.5"
                    />
                    <line
                      x1={toMapX(ZONE_COORDS.tunnels.x)}
                      y1={toMapY(ZONE_COORDS.tunnels.z)}
                      x2={toMapX(ZONE_COORDS.radarDuga.x)}
                      y2={toMapY(ZONE_COORDS.radarDuga.z)}
                      stroke="rgba(145,130,105,0.38)"
                      strokeWidth="2.5"
                    />
                    <line
                      x1={toMapX(ZONE_COORDS.tunnels.x)}
                      y1={toMapY(ZONE_COORDS.tunnels.z)}
                      x2={toMapX(ZONE_COORDS.chnpp.x)}
                      y2={toMapY(ZONE_COORDS.chnpp.z)}
                      stroke="rgba(145,130,105,0.38)"
                      strokeWidth="2.5"
                    />
                    <line
                      x1={toMapX(ZONE_COORDS.factory.x)}
                      y1={toMapY(ZONE_COORDS.factory.z)}
                      x2={toMapX(ZONE_COORDS.pripyat.x)}
                      y2={toMapY(ZONE_COORDS.pripyat.z)}
                      stroke="rgba(165,165,155,0.45)"
                      strokeWidth="3.8"
                    />
                    <line
                      x1={toMapX(ZONE_COORDS.pripyat.x)}
                      y1={toMapY(ZONE_COORDS.pripyat.z)}
                      x2={toMapX(ZONE_COORDS.chnpp.x)}
                      y2={toMapY(ZONE_COORDS.chnpp.z)}
                      stroke="rgba(165,165,155,0.45)"
                      strokeWidth="4"
                    />
                    <line
                      x1={toMapX(ZONE_COORDS.checkpoint.x)}
                      y1={toMapY(ZONE_COORDS.checkpoint.z)}
                      x2={toMapX(1360)}
                      y2={toMapY(-450)}
                      stroke="rgba(165,165,155,0.38)"
                      strokeWidth="3"
                    />
                    <line
                      x1={toMapX(1360)}
                      y1={toMapY(-450)}
                      x2={toMapX(1340)}
                      y2={toMapY(-1180)}
                      stroke="rgba(165,165,155,0.38)"
                      strokeWidth="3"
                    />
                    <line
                      x1={toMapX(1340)}
                      y1={toMapY(-1180)}
                      x2={toMapX(ZONE_COORDS.pripyat.x)}
                      y2={toMapY(ZONE_COORDS.pripyat.z)}
                      stroke="rgba(165,165,155,0.38)"
                      strokeWidth="3"
                    />
                    {/* Locations */}
                    {WORLD_LOCATIONS.map((loc) => {
                      const cx = toMapX(loc.x);
                      const cy = toMapY(loc.z);
                      const fill =
                        loc.type === 'freedom'
                          ? '#84a96c'
                          : loc.type === 'duty'
                            ? '#dc5656'
                            : loc.type === 'safe'
                              ? '#60a5fa'
                              : loc.type === 'landmark'
                                ? '#f59e0b'
                                : '#9ca3af';
                      return (
                        <g key={loc.id}>
                          <circle
                            cx={cx}
                            cy={cy}
                            r={Math.max(4.5, (loc.radius / worldSpan) * 400)}
                            fill={fill}
                            fillOpacity={0.16}
                            stroke={fill}
                            strokeWidth="1.2"
                            strokeDasharray="3 3"
                          />
                          <circle cx={cx} cy={cy} r="4.5" fill={fill} />
                          <text
                            x={cx}
                            y={cy - 8}
                            textAnchor="middle"
                            fill="#e4eae0"
                            fontSize="8.5"
                            fontWeight="600"
                          >
                            {loc.name}
                          </text>
                        </g>
                      );
                    })}
                    {/* Discovered Stashes */}
                    {discoveredStashes.map((st) => (
                      <g key={st.id}>
                        <circle
                          cx={toMapX(st.x)}
                          cy={toMapY(st.z)}
                          r="4"
                          fill={st.collected ? '#64748b' : '#22d3ee'}
                          stroke="#0b0e0d"
                          strokeWidth="1"
                        />
                        {!st.collected && (
                          <text
                            x={toMapX(st.x)}
                            y={toMapY(st.z) + 11}
                            textAnchor="middle"
                            fill="#67e8f9"
                            fontSize="7.5"
                            fontWeight="600"
                          >
                            Схрон
                          </text>
                        )}
                      </g>
                    ))}
                    {/* Active Quest Marker */}
                    {activeQuest?.targetLocation && (
                      <g>
                        <circle
                          cx={toMapX(activeQuest.targetLocation.x)}
                          cy={toMapY(activeQuest.targetLocation.z)}
                          r="8"
                          fill="none"
                          stroke="#fbbf24"
                          strokeWidth="2"
                        />
                      </g>
                    )}
                    {/* Player Position */}
                    <circle
                      cx={toMapX(playerX)}
                      cy={toMapY(playerZ)}
                      r="5.5"
                      fill="#f8fafc"
                      stroke="#101412"
                      strokeWidth="1.5"
                    />
                  </svg>
                </div>
              </div>
              <div className="space-y-3 lg:col-span-5">
                {/* Zone Status & Stashes */}
                <div className="rounded border border-white/10 bg-[#151a17] p-3 text-xs">
                  <div className="flex items-center justify-between font-bold text-[#d5decb]">
                    <span>Стан Зони (Викид і схованки)</span>
                    <span className="font-mono-tech text-[#f3cb7d]">{money} RU</span>
                  </div>
                  <div className="mt-1.5 grid grid-cols-2 gap-2 font-mono-tech text-[11px] text-[#aeb8a9]">
                    <div>
                      Фаза:{' '}
                      <span
                        className={
                          emissionPhase === 'active'
                            ? 'text-[#ef4444]'
                            : emissionPhase === 'pre_warning'
                              ? 'text-[#d4a359]'
                              : 'text-[#84a96c]'
                        }
                      >
                        {emissionPhase === 'active'
                          ? 'ВИКИД'
                          : emissionPhase === 'pre_warning'
                            ? 'Тривога'
                            : emissionPhase === 'aftermath'
                              ? 'Після викиду'
                              : 'Спокій'}
                      </span>
                    </div>
                    <div>Пережито викидів: {emissionCount}</div>
                    <div>
                      Сезон:{' '}
                      <span className={isWinter ? 'text-[#7dd3fc]' : 'text-[#84a96c]'}>
                        {seasonLabel}{isWinter ? ' · Сніг ❄' : ''}
                      </span>
                    </div>
                    <div>Площа: 50.0 км² (1 доба = 10 хв)</div>
                    <div>
                      Схрони: <span className="text-[#22d3ee]">{stashesFound}/{stashesTotal}</span>
                    </div>
                    <div>Виявлено на мапі: {discoveredStashes.length}</div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-white/10 pt-2">
                    <button
                      type="button"
                      onClick={() => onSkipTime(6)}
                      className="rounded border border-white/15 bg-[#1c231e] px-2.5 py-1 text-[11px] font-semibold text-[#dce4d7] hover:bg-[#27312a]"
                    >
                      Почекати +6 год
                    </button>
                  </div>
                  {discoveredStashes.length > 0 && (
                    <div className="mt-2 space-y-1 border-t border-white/10 pt-2">
                      {discoveredStashes.map((st) => (
                        <div
                          key={st.id}
                          className="flex items-center justify-between text-[11px]"
                        >
                          <span className={st.collected ? 'text-[#7c8578] line-through' : 'text-[#67e8f9]'}>
                            {st.label}
                          </span>
                          <span className="font-mono-tech text-[10px] text-[#9aa495]">
                            {st.collected
                              ? 'Зібрано'
                              : `${Math.round(Math.hypot(st.x - playerX, st.z - playerZ))} м (${getBearingLabel(st.x - playerX, st.z - playerZ)})`}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between">
                  <h4 className="font-display text-base font-bold text-[#d5decb]">
                    Орієнтири та сектори (пішки)
                  </h4>
                  <span className="text-[11px] text-[#8d9789]">Переходи — через люки</span>
                </div>
                <div className="space-y-2">
                  {WORLD_LOCATIONS.map((loc) => {
                    const dx = loc.x - playerX;
                    const dz = loc.z - playerZ;
                    const dist = Math.round(Math.hypot(dx, dz));
                    const bearing = getBearingLabel(dx, dz);
                    const isHere = currentLocation === loc.name;
                    return (
                      <div
                        key={loc.id}
                        className="flex items-center justify-between gap-2 rounded border border-white/10 bg-[#171c19] px-3 py-2"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 text-xs font-semibold text-[#e6ece0]">
                            <span className="truncate">{loc.name}</span>
                            {isHere && (
                              <span className="text-[10px] font-bold text-[#84a96c]">(Тут)</span>
                            )}
                          </div>
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-[#959f90]">
                            {loc.description}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-1 rounded border border-white/10 bg-[#121614] px-2 py-1 font-mono-tech text-[11px] text-[#d4a359]">
                          <Compass className="h-3 w-3 text-[#84a96c]" />
                          <span>{isHere ? '0 м' : `${dist} м · ${bearing}`}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === 'quests' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="space-y-3">
                <h4 className="font-display text-base font-bold text-[#d5decb]">
                  Активні та виконані завдання
                </h4>
                {quests
                  .filter((q) => q.status !== 'locked')
                  .map((q) => (
                    <div
                      key={q.id}
                      className="rounded border border-white/10 bg-[#171c19] p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-sm font-bold text-[#eef2ea]">{q.title}</div>
                          <div className="text-[11px] text-[#94a08e]">
                            Від: {q.giver}
                          </div>
                        </div>
                        <span
                          className={`text-[11px] font-semibold ${
                            q.status === 'completed' ? 'text-[#84a96c]' : 'text-[#d4a359]'
                          }`}
                        >
                          {q.status === 'completed' ? 'Виконано' : 'Активно'}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#b2bbb0]">
                        {q.description}
                      </p>
                      <div className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2">
                        {q.objectives.map((obj) => (
                          <div
                            key={obj.id}
                            className="flex items-center gap-2 text-xs text-[#cfd7ca]"
                          >
                            {obj.completed ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#84a96c]" />
                            ) : (
                              <Circle className="h-3.5 w-3.5 shrink-0 text-[#7c8678]" />
                            )}
                            <span className={obj.completed ? 'line-through opacity-60' : ''}>
                              {obj.text}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>

              <div className="space-y-3">
                <h4 className="font-display text-base font-bold text-[#d5decb]">
                  Журнал та легенди Зони
                </h4>
                {lore
                  .filter((l) => l.unlocked)
                  .map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded border border-white/10 bg-[#171c19] p-3.5"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#e6ece0]">{entry.title}</span>
                        <span className="font-mono-tech text-[11px] text-[#8d9689]">
                          {entry.date}
                        </span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-[#84a96c]">{entry.author}</div>
                      <p className="mt-2 text-xs leading-relaxed text-[#bcc4b8]">
                        {entry.content}
                      </p>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {tab === 'factions' && (
            <div className="space-y-4">
              <div>
                <h4 className="font-display text-base font-bold text-[#d5decb]">
                  Угруповання Темної Зони ({FACTION_DIRECTORY.length} фракцій)
                </h4>
                <p className="mt-0.5 text-xs text-[#90998c]">
                  Політична карта Зони на 50 км²: мирні та нейтральні сталкери тримають бази, хутори й наукові пости, а бандити, військові та «Моноліт» атакують без попередження.
                </p>
              </div>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {FACTION_DIRECTORY.map((fac) => {
                  const attClass =
                    fac.attitude === 'Дружня'
                      ? 'border-[#84a96c]/50 bg-[#1d2b1c] text-[#9ec982]'
                      : fac.attitude === 'Нейтральна'
                        ? 'border-[#60a5fa]/40 bg-[#18222e] text-[#93c5fd]'
                        : fac.attitude === 'Обережна'
                          ? 'border-[#d4a359]/45 bg-[#292316] text-[#f3cb7d]'
                          : 'border-[#ef4444]/50 bg-[#321618] text-[#fca5a5]';
                  const titleClass =
                    fac.name === 'Воля'
                      ? 'text-[#84a96c]'
                      : fac.name === 'Долг'
                        ? 'text-[#dc5656]'
                        : fac.name === 'Чисте Небо'
                          ? 'text-[#38bdf8]'
                          : fac.name === 'Вчені'
                            ? 'text-[#fb923c]'
                            : fac.name === 'Військові'
                              ? 'text-[#a3b18a]'
                              : fac.name === 'Найманці'
                                ? 'text-[#60a5fa]'
                                : fac.name === 'Бандити'
                                  ? 'text-[#f59e0b]'
                                  : fac.name === 'Моноліт'
                                    ? 'text-[#22d3ee]'
                                    : 'text-[#d4a359]';
                  return (
                    <div
                      key={fac.name}
                      className="flex flex-col justify-between rounded border border-white/10 bg-[#171c19] p-3.5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-display text-base font-bold ${titleClass}`}>
                            «{fac.name}»
                          </span>
                          <span className={`rounded border px-2 py-0.5 text-[10px] font-bold ${attClass}`}>
                            {fac.attitude}
                          </span>
                        </div>
                        <div className="mt-1 text-[11px] text-[#cfd7ca]">
                          <span className="text-[#8d9689]">Сектор: </span>
                          {fac.territory}
                        </div>
                        <div className="mt-0.5 text-[11px] text-[#aeb8a9]">
                          <span className="text-[#8d9689]">Лідер: </span>
                          {fac.leader}
                        </div>
                        <p className="mt-2 text-xs leading-relaxed text-[#b2bbb0]">
                          {fac.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'inventory' && (
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              {/* Weapon Attachments & Vitals */}
              <div className="space-y-4 lg:col-span-5">
                <div className="rounded border border-white/10 bg-[#171c19] p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#e4eae0]">
                    <Crosshair className="h-4 w-4 text-[#a3b18a]" />
                    <span>Тюнінг та обвіс ({WEAPONS[primaryWeapon].name})</span>
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#9fb096]">
                    <span>
                      Планка:{' '}
                      <strong className="text-[#e6ece0]">
                        {WEAPONS[primaryWeapon].railType === 'dovetail'
                          ? '«Ластівчин хвіст» (бокова АК)'
                          : WEAPONS[primaryWeapon].railType === 'picatinny'
                            ? 'Планка Пікатінні (штатно)'
                            : 'Без верхньої планки'}
                      </strong>
                    </span>
                    <span>
                      ГП-25:{' '}
                      <strong
                        className={
                          WEAPONS[primaryWeapon].supportsGp25 ? 'text-[#84a96c]' : 'text-[#8f998a]'
                        }
                      >
                        {WEAPONS[primaryWeapon].supportsGp25 ? 'Підтримується' : 'Не підтримується'}
                      </strong>
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-[#8f998a]">
                    Обирайте модулі внизу або прямо з вкладки «Аксесуари» в рюкзаку. Нові обвіси продає Скряга-молодший на Базі «Волі».
                  </p>

                  <div className="mt-3 space-y-3">
                    {(
                      [
                        { slot: 'mount' as AccessorySlot, title: 'Кріплення під оптику' },
                        { slot: 'optic' as AccessorySlot, title: 'Приціл' },
                        { slot: 'muzzle' as AccessorySlot, title: 'Дульний пристрій' },
                        { slot: 'underbarrel' as AccessorySlot, title: 'Підствол і тактика' },
                        { slot: 'mag' as AccessorySlot, title: 'Магазин' },
                      ] as const
                    ).map((group) => {
                      const list = ACCESSORY_LIST.filter((a) => a.slot === group.slot);
                      return (
                        <div key={group.slot} className="space-y-1.5">
                          <div className="font-mono-tech text-[10px] font-bold tracking-wider text-[#909c8a] uppercase">
                            {group.title}
                          </div>
                          {list.map((acc) => {
                            const owned = ownedAccessories[acc.id];
                            const active = isAccessoryEquippedOn(attachments, acc.id);
                            const check = canEquipAccessory(primaryWeapon, acc.id, attachments);
                            return (
                              <button
                                key={acc.id}
                                type="button"
                                onClick={() => onToggleAccessory(acc.id)}
                                className={`flex w-full items-center justify-between gap-2 rounded border px-3 py-2 text-left transition-colors ${
                                  active
                                    ? 'border-[#84a96c] bg-[#222d20] text-[#f1f5ec]'
                                    : owned && check.ok
                                      ? 'border-white/10 bg-[#141916] text-[#b4bfb0] hover:border-white/25'
                                      : owned
                                        ? 'border-[#d4a359]/25 bg-[#161613] text-[#8d8879]'
                                        : 'border-white/5 bg-[#121614] text-[#6d7669]'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                                    {!owned && <Lock className="h-3 w-3 shrink-0 text-[#d4a359]" />}
                                    <span className="truncate">{acc.name}</span>
                                  </div>
                                  <div className="text-[10px] leading-snug text-[#8d9689]">
                                    {!owned
                                      ? acc.compatibilityNote
                                      : !check.ok && !active
                                        ? check.reason
                                        : acc.description}
                                  </div>
                                </div>
                                <span
                                  className={`shrink-0 font-mono-tech text-[10px] font-bold ${
                                    active
                                      ? 'text-[#84a96c]'
                                      : !owned
                                        ? 'text-[#d4a359]'
                                        : check.ok
                                          ? 'text-[#aeb8a9]'
                                          : 'text-[#8c7858]'
                                  }`}
                                >
                                  {!owned
                                    ? 'ТОРГОВЕЦЬ'
                                    : active
                                      ? 'ВСТАН.'
                                      : check.ok
                                        ? 'ЗНЯТО'
                                        : 'БЛОК'}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="rounded border border-white/10 bg-[#171c19] p-4 text-xs">
                  <div className="mb-2 flex items-center justify-between font-bold text-[#e4eae0]">
                    <span>Показники виживання</span>
                    <span className="font-mono-tech text-[#f3cb7d]">{money} RU</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 font-mono-tech text-[#b8c2b2]">
                    <div>Здоров’я: {Math.round(hp)}%</div>
                    <div>Ситість: {Math.round(hunger)}%</div>
                    <div>Спрага: {Math.round(thirst)}%</div>
                    <div>Радіація: {Math.round(radiation)} мЗв</div>
                    <div className={warmth <= 25 ? 'text-[#38bdf8]' : ''}>
                      Тепло: {Math.round(warmth)}°
                    </div>
                    <div className={fatigue >= 80 ? 'text-[#ef4444]' : ''}>
                      Втома: {Math.round(fatigue)}%
                    </div>
                  </div>
                  <div className="mt-3 border-t border-white/10 pt-2.5">
                    <div className="mb-1.5 font-mono-tech text-[10px] font-bold text-[#909c8a] uppercase">
                      Гранати в розвантаженні (кидок [T])
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['f1', 'rgd5', 'rgn6'] as GrenadeId[]).map((gId) => {
                        const active = activeGrenadeType === gId;
                        const cnt = grenades[gId] ?? 0;
                        return (
                          <button
                            key={gId}
                            type="button"
                            onClick={() => onSelectGrenade(gId)}
                            className={`rounded border px-2 py-1 text-center font-mono-tech text-[11px] transition-colors ${
                              active
                                ? 'border-[#d4a359] bg-[#2a2213] text-[#fde68a]'
                                : 'border-white/10 bg-[#141816] text-[#aeb8a9] hover:border-white/25'
                            }`}
                          >
                            {GRENADE_SPECS[gId].shortName} ×{cnt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Backpack Items with Category Filters */}
              <div className="lg:col-span-7">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display text-base font-bold text-[#d5decb]">
                    Розширений інвентар
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {(
                      [
                        { id: 'all', label: 'Усі' },
                        { id: 'accessory', label: 'Аксесуари' },
                        { id: 'med', label: 'Медицина' },
                        { id: 'supply', label: 'Припаси' },
                        { id: 'artifact', label: 'Артефакти' },
                        { id: 'document', label: 'Документи' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setInvFilter(f.id)}
                        className={`rounded border px-2 py-1 text-[11px] font-semibold transition-colors ${
                          invFilter === f.id
                            ? 'border-[#84a96c] bg-[#2a3826] text-[#f1f5ec]'
                            : 'border-white/10 bg-[#161b18] text-[#9aa495] hover:border-white/25'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {inventory
                    .filter((item) => {
                      if (item.count <= 0) return false;
                      if (invFilter === 'all') return true;
                      if (invFilter === 'accessory') return item.category === 'accessory';
                      if (invFilter === 'med') return item.category === 'med' || item.category === 'rad';
                      if (invFilter === 'supply')
                        return (
                          item.category === 'food' ||
                          item.category === 'water' ||
                          item.category === 'battery'
                        );
                      if (invFilter === 'artifact') return item.category === 'artifact';
                      if (invFilter === 'document')
                        return item.category === 'document' || item.category === 'quest';
                      return true;
                    })
                    .map((item) => {
                      const isAccessory =
                        item.category === 'accessory' && item.id in ACCESSORY_SPECS;
                      const accId = item.id as AccessoryId;
                      const accEquipped = isAccessory
                        ? isAccessoryEquippedOn(attachments, accId)
                        : false;
                      const accCheck = isAccessory
                        ? canEquipAccessory(primaryWeapon, accId, attachments)
                        : null;

                      return (
                        <div
                          key={item.id}
                          className={`flex flex-col justify-between rounded border p-3 ${
                            accEquipped
                              ? 'border-[#84a96c] bg-[#1e271c]'
                              : 'border-white/10 bg-[#171c19]'
                          }`}
                        >
                          <div>
                            <div className="flex items-baseline justify-between gap-2">
                              <span className="text-xs font-bold text-[#eaece6]">
                                {item.name}
                              </span>
                              <span className="font-mono-tech text-xs text-[#d4a359]">
                                ×{item.count}
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] text-[#90998c]">
                              {item.description}
                            </p>
                            {isAccessory && accCheck && !accCheck.ok && !accEquipped && (
                              <p className="mt-1 text-[10px] text-[#d4a359]">
                                {accCheck.reason}
                              </p>
                            )}
                          </div>
                          {item.effect && (
                            <button
                              type="button"
                              onClick={() => onUseItem(item.id)}
                              className="mt-2.5 rounded border border-[#6e8f59] bg-[#253221] px-2.5 py-1.5 text-xs font-semibold text-[#e8f0e2] hover:bg-[#31422c]"
                            >
                              Використати
                            </button>
                          )}
                          {isAccessory && (
                            <button
                              type="button"
                              onClick={() => onToggleAccessory(accId)}
                              className={`mt-2.5 rounded border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                                accEquipped
                                  ? 'border-[#84a96c] bg-[#2f422a] text-[#f1f5ec] hover:bg-[#3b5234]'
                                  : accCheck?.ok
                                    ? 'border-[#6e8f59] bg-[#253221] text-[#e8f0e2] hover:bg-[#31422c]'
                                    : 'border-white/10 bg-[#141816] text-[#8d8879]'
                              }`}
                            >
                              {accEquipped
                                ? 'Зняти зі зброї'
                                : accCheck?.ok
                                  ? 'Встановити на зброю'
                                  : 'Несумісно з поточною зброєю'}
                            </button>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}

          {tab === 'arsenal' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h4 className="font-display text-base font-bold text-[#d5decb]">
                    Арсенал Зони ({Object.keys(WEAPONS).length} моделі зброї)
                  </h4>
                  <p className="text-xs text-[#8f998a]">
                    Оберіть автомат, пістолет-кулемет, дробовик або снайперську гвинтівку — 3D-модель, планки та балістика оновляться миттєво.
                  </p>
                </div>
                <div className="font-mono-tech text-xs text-[#d4a359]">
                  В руках: {WEAPONS[primaryWeapon].name}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setWeaponFilter('all')}
                  className={`rounded border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    weaponFilter === 'all'
                      ? 'border-[#84a96c] bg-[#2a3826] text-[#f1f5ec]'
                      : 'border-white/10 bg-[#161b18] text-[#9aa495] hover:border-white/25'
                  }`}
                >
                  Усі ({Object.keys(WEAPONS).length})
                </button>
                {(Object.keys(WEAPON_CATEGORY_LABELS) as WeaponCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setWeaponFilter(cat)}
                    className={`rounded border px-2.5 py-1 text-xs font-semibold transition-colors ${
                      weaponFilter === cat
                        ? 'border-[#84a96c] bg-[#2a3826] text-[#f1f5ec]'
                        : 'border-white/10 bg-[#161b18] text-[#9aa495] hover:border-white/25'
                    }`}
                  >
                    {WEAPON_CATEGORY_LABELS[cat]}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {Object.values(WEAPONS)
                  .filter((w) => weaponFilter === 'all' || w.category === weaponFilter)
                  .map((w) => {
                    const equipped = primaryWeapon === w.id;
                    return (
                      <div
                        key={w.id}
                        className={`flex flex-col justify-between rounded border p-3.5 transition-colors ${
                          equipped
                            ? 'border-[#84a96c] bg-[#1e271c]'
                            : 'border-white/10 bg-[#171c19]'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-sm font-bold text-[#eef2ea]">{w.name}</div>
                              <div className="text-[11px] text-[#84a96c]">
                                {WEAPON_CATEGORY_LABELS[w.category]} · {w.caliber}
                              </div>
                            </div>
                            <span className="font-mono-tech shrink-0 text-xs text-[#d4a359]">
                              {w.magSize} / {w.startTotalAmmo - w.magSize}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs leading-snug text-[#9ba497]">
                            {w.description}
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-x-2.5 gap-y-0.5 text-[10px] text-[#8f998a]">
                            <span>
                              Планка:{' '}
                              <span className="text-[#c5d1be]">
                                {w.railType === 'dovetail'
                                  ? 'Ластівчин хвіст (СПЦУ / перехідник ACOG)'
                                  : w.railType === 'picatinny'
                                    ? 'Пікатінні (ACOG / Коліматор)'
                                    : 'Без планки'}
                              </span>
                            </span>
                            {w.supportsGp25 && (
                              <span className="text-[#84a96c]">· Підтримує ГП-25</span>
                            )}
                          </div>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                          <div className="flex gap-3 font-mono-tech text-[11px] text-[#aeb8a8]">
                            <span>
                              Шкода: {w.damage}
                              {w.pellets > 1 ? `×${w.pellets}` : ''}
                            </span>
                            <span>Дальн.: {w.range} м</span>
                            <span>Темп: {Math.round(60000 / w.fireRateMs)}/хв</span>
                          </div>
                          <button
                            type="button"
                            disabled={equipped}
                            onClick={() => onSelectWeapon(w.id)}
                            className={`rounded px-3 py-1 text-xs font-semibold transition-colors ${
                              equipped
                                ? 'border border-[#84a96c]/60 bg-[#2b3b26] text-[#cfe4c0]'
                                : 'bg-[#4f6a40] text-white hover:bg-[#60804e]'
                            }`}
                          >
                            {equipped ? 'В руках' : 'Екіпірувати'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {tab === 'radio' && (
            <div className="mx-auto max-w-2xl space-y-4">
              <div className="flex items-center justify-between rounded border border-white/10 bg-[#171c19] p-4">
                <div>
                  <h4 className="font-display text-base font-bold text-[#e6ece0]">
                    Радіоприймач «Сталкер-FM»
                  </h4>
                  <p className="text-xs text-[#8f998a]">
                    Хвиля 104.2 МГц · Улюблені треки біля багаття та в рейді
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Volume2 className="h-4 w-4 text-[#a3b18a]" />
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={radioVolume}
                    onChange={(e) => onRadioVolumeChange(parseFloat(e.target.value))}
                    className="w-24 accent-[#84a96c]"
                  />
                </div>
              </div>

              <div className="space-y-2.5">
                {RADIO_TRACKS.map((track) => {
                  const playing = activeRadioTrack === track.id;
                  return (
                    <div
                      key={track.id}
                      className={`flex items-center justify-between rounded border p-3.5 transition-colors ${
                        playing
                          ? 'border-[#84a96c] bg-[#202a1e]'
                          : 'border-white/10 bg-[#171c19]'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-bold text-[#eef2ea]">
                          {track.artist} — {track.title}
                        </div>
                        <div className="mt-0.5 text-xs text-[#919b8d]">
                          {track.mood} · {track.durationLabel}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectRadioTrack(playing ? null : track.id)}
                        className="flex items-center gap-1.5 rounded bg-[#4f6a40] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#5e7f4d]"
                      >
                        {playing ? (
                          <>
                            <Square className="h-3.5 w-3.5" />
                            <span>Стоп</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-3.5 w-3.5" />
                            <span>Грати</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'saves' && (
            <div className="mx-auto max-w-2xl space-y-5">
              {/* Graphics & Camera Settings */}
              <div className="rounded border border-white/10 bg-[#171c19] p-4">
                <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#e4eae0]">
                  <SlidersHorizontal className="h-4 w-4 text-[#d4a359]" />
                  <span>Графіка та Камера (S.T.A.L.K.E.R. 2)</span>
                </div>
                <div className="space-y-3">
                  <div>
                    <div className="mb-1.5 text-xs text-[#aab4a5]">Якість рендеру й тіней</div>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          { id: 'low', label: 'Низька', desc: 'Без тіней / +FPS' },
                          { id: 'medium', label: 'Середня', desc: 'Тіні 1024px' },
                          { id: 'ultra', label: 'Сталкер 2', desc: 'Bloom + 2K тіні' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => onChangeGraphicsQuality(opt.id)}
                          className={`rounded border px-3 py-2 text-left transition-colors ${
                            graphicsQuality === opt.id
                              ? 'border-[#84a96c] bg-[#243220] text-[#f1f5ec]'
                              : 'border-white/10 bg-[#131815] text-[#9aa495] hover:border-white/25'
                          }`}
                        >
                          <div className="text-xs font-bold">{opt.label}</div>
                          <div className="text-[10px] opacity-80">{opt.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                    <div className="flex items-start gap-2">
                      <Video className="mt-0.5 h-4 w-4 shrink-0 text-[#84a96c]" />
                      <div>
                        <div className="text-xs font-bold text-[#e6ece0]">Ефект бодікамери</div>
                        <div className="text-[11px] text-[#8f998a]">
                          Зброя реагує на рух першою, а камера плавно наздоганяє поворот із реалістичним нахилом.
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onToggleBodycam}
                      className={`shrink-0 rounded border px-3 py-1.5 text-xs font-bold transition-colors ${
                        bodycamEnabled
                          ? 'border-[#84a96c] bg-[#293a24] text-[#e6f5de]'
                          : 'border-white/15 bg-[#1c211e] text-[#9aa495]'
                      }`}
                    >
                      {bodycamEnabled ? 'Увімкнено' : 'Вимкнено'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="font-display text-base font-bold text-[#d5decb]">
                  Слоти збереження прогресу
                </h4>
                {['slot_1', 'slot_2', 'slot_3'].map((slotId, idx) => {
                const existing = saves.find((s) => s.slotId === slotId);
                return (
                  <div
                    key={slotId}
                    className="flex flex-wrap items-center justify-between gap-3 rounded border border-white/10 bg-[#171c19] p-3.5"
                  >
                    <div>
                      <div className="text-sm font-bold text-[#eef2ea]">
                        Слот {idx + 1}{' '}
                        {existing ? `· ${existing.locationName}` : '· Порожній'}
                      </div>
                      <div className="mt-0.5 font-mono-tech text-xs text-[#8f998a]">
                        {existing
                          ? `КПК: ${existing.pdaDateTimeStr} · Збережено: ${existing.savedAtReal} · HP ${Math.round(existing.hp)}`
                          : 'Немає збережених даних'}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => onSaveToSlot(slotId)}
                        className="rounded bg-[#4f6a40] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#60804e]"
                      >
                        Зберегти
                      </button>
                      {existing && (
                        <button
                          type="button"
                          onClick={() => onLoadFromSlot(existing)}
                          className="rounded border border-white/15 bg-[#232925] px-3 py-1.5 text-xs font-semibold text-[#e3e9de] hover:bg-[#2d352f]"
                        >
                          Завантажити
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
