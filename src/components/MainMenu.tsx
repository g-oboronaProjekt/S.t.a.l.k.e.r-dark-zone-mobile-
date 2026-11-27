import React, { useState } from 'react';
import {
  DIFFICULTIES,
  MELEE_WEAPONS,
  SEASON_START_OPTIONS,
  STARTER_WEAPONS,
  WEAPONS,
} from '../data/gameData';
import {
  DifficultyId,
  DogNameId,
  MeleeId,
  SaveSlotData,
  SeasonId,
  WeaponId,
} from '../types/game';
import {
  Shield,
  Crosshair,
  Swords,
  Dog,
  Play,
  FolderOpen,
  HeartHandshake,
  Snowflake,
} from 'lucide-react';

interface MainMenuProps {
  saves: SaveSlotData[];
  onStartNewGame: (config: {
    difficulty: DifficultyId;
    primaryWeapon: WeaponId;
    meleeWeapon: MeleeId;
    dogName: DogNameId;
    baseDateMs: number;
  }) => void;
  onLoadSave: (save: SaveSlotData) => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  saves,
  onStartNewGame,
  onLoadSave,
}) => {
  const [difficulty, setDifficulty] = useState<DifficultyId>('stalker');
  const [primaryWeapon, setPrimaryWeapon] = useState<WeaponId>('pm');
  const [meleeWeapon, setMeleeWeapon] = useState<MeleeId>('machete');
  const [dogName, setDogName] = useState<DogNameId>('Піксель');
  const [seasonId, setSeasonId] = useState<SeasonId>('summer');
  const [showLoadPanel, setShowLoadPanel] = useState(false);

  const selectedSeason =
    SEASON_START_OPTIONS.find((s) => s.id === seasonId) ?? SEASON_START_OPTIONS[0];

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[radial-gradient(circle_at_25%_20%,rgba(54,68,48,0.38),rgba(11,13,12,0.96)_65%)] p-4 sm:p-8">
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between border-b border-white/10 pb-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-wide text-[#e8ece2] sm:text-5xl">
            ТЕМНА ЗОНА
          </h1>
          <p className="mt-1 text-xs text-[#9aa396] sm:text-sm">
            Чорнобильська Зона Відчуження · 50 км² · Доба = 10 хв · Рюкзак 50 кг · Виживання від першої особи
          </p>
        </div>
        <div className="hidden text-right text-xs text-[#8f998a] sm:block">
          <div>ПК: WASD + Миша · [R] Перезарядка · [P] КПК</div>
          <div className="mt-0.5">Сенсор: Джойстик ліворуч + Огляд праворуч</div>
        </div>
      </div>

      {/* Main Content */}
      <div className="mx-auto my-6 grid w-full max-w-6xl grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Loadout & Difficulty Configuration */}
        <div className="space-y-5 rounded-lg border border-white/10 bg-[#121614]/95 p-5 lg:col-span-8">
          {/* Difficulty */}
          <div>
            <div className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-[#c9d3be]">
              <Shield className="h-4 w-4 text-[#a3b18a]" />
              <span>Рівень складності</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {(Object.keys(DIFFICULTIES) as DifficultyId[]).map((id) => {
                const d = DIFFICULTIES[id];
                const active = difficulty === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setDifficulty(id)}
                    className={`rounded-md border p-2.5 text-left transition-colors ${
                      active
                        ? 'border-[#84a96c] bg-[#222d20] text-[#f1f5ec]'
                        : 'border-white/10 bg-[#181c1a] text-[#a7b0a4] hover:border-white/25'
                    }`}
                  >
                    <div className="text-sm font-semibold">{d.name}</div>
                    <div className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#8b9487]">
                      {d.subtitle}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Firearm (PM or Obrez, 114 rounds) */}
          <div>
            <div className="mb-2.5 flex items-center justify-between text-sm font-semibold text-[#c9d3be]">
              <div className="flex items-center gap-2">
                <Crosshair className="h-4 w-4 text-[#a3b18a]" />
                <span>Початкова зброя: ПМ або Обріз</span>
              </div>
              <span className="font-mono-tech text-xs font-normal text-[#d4a359]">
                Боєкомплект: 114 патронів
              </span>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {STARTER_WEAPONS.map((id) => {
                const w = WEAPONS[id];
                const active = primaryWeapon === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPrimaryWeapon(id)}
                    className={`rounded-md border p-3.5 text-left transition-colors ${
                      active
                        ? 'border-[#84a96c] bg-[#222d20] text-[#f1f5ec]'
                        : 'border-white/10 bg-[#181c1a] text-[#a7b0a4] hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold">{w.name}</span>
                      <span className="font-mono-tech text-[11px] text-[#94a38d]">{w.caliber}</span>
                    </div>
                    <p className="mt-1 text-xs leading-snug text-[#8c9688]">{w.description}</p>
                    <div className="mt-2 font-mono-tech text-[11px] text-[#c2b280]">
                      {w.magSize} у обоймі/стволах + {w.startTotalAmmo - w.magSize} у запасі (114)
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[11px] text-[#8d9689]">
              Ще 17 видів нової зброї (автомати, ПП, дробовики та снайперки) доступні у КПК → Арсенал та у схованках Зони.
            </p>
          </div>

          {/* Melee & Bunker Puppy */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#c9d3be]">
                <Swords className="h-4 w-4 text-[#a3b18a]" />
                <span>Холодна зброя</span>
              </div>
              <div className="space-y-2">
                {(Object.keys(MELEE_WEAPONS) as MeleeId[]).map((id) => {
                  const m = MELEE_WEAPONS[id];
                  const active = meleeWeapon === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setMeleeWeapon(id)}
                      className={`flex w-full items-center justify-between rounded-md border px-3 py-2 text-left transition-colors ${
                        active
                          ? 'border-[#84a96c] bg-[#222d20] text-[#f1f5ec]'
                          : 'border-white/10 bg-[#181c1a] text-[#a7b0a4] hover:border-white/25'
                      }`}
                    >
                      <span className="text-sm font-medium">{m.name}</span>
                      <span className="font-mono-tech text-xs text-[#95a38e]">
                        Шкода {m.damage}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#c9d3be]">
                <Dog className="h-4 w-4 text-[#a3b18a]" />
                <span>Цуценя у бункері (норвіч-йорк тер’єр, 6 міс.)</span>
              </div>
              <p className="mb-2.5 text-xs leading-relaxed text-[#8d9689]">
                Чорний окрас, білі лапи. Чекає на тебе в безпечному початковому бункері перед виходом у Зону.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {(['Піксель', 'Тузік'] as DogNameId[]).map((name) => {
                  const active = dogName === name;
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setDogName(name)}
                      className={`rounded-md border px-3 py-2.5 text-sm font-semibold transition-colors ${
                        active
                          ? 'border-[#84a96c] bg-[#222d20] text-[#f1f5ec]'
                          : 'border-white/10 bg-[#181c1a] text-[#a7b0a4] hover:border-white/25'
                      }`}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          {/* Season selector */}
          <div>
            <div className="mb-2.5 flex items-center justify-between text-sm font-semibold text-[#c9d3be]">
              <div className="flex items-center gap-2">
                <Snowflake className="h-4 w-4 text-[#7dd3fc]" />
                <span>Пора року старту</span>
              </div>
              <span className="font-mono-tech text-[11px] font-normal text-[#9aa495]">
                1 доба = 10 хв реального часу
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {SEASON_START_OPTIONS.map((opt) => {
                const active = seasonId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSeasonId(opt.id)}
                    className={`rounded-md border p-2.5 text-left transition-colors ${
                      active
                        ? opt.id === 'winter'
                          ? 'border-[#38bdf8] bg-[#162732] text-[#f0f9ff]'
                          : 'border-[#84a96c] bg-[#222d20] text-[#f1f5ec]'
                        : 'border-white/10 bg-[#181c1a] text-[#a7b0a4] hover:border-white/25'
                    }`}
                  >
                    <div className="text-sm font-semibold">{opt.label}</div>
                    <div className="mt-0.5 font-mono-tech text-[10px] text-[#d4a359]">
                      {opt.dateStr}
                    </div>
                    <div className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#8b9487]">
                      {opt.note}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Actions + Credits */}
        <div className="flex flex-col justify-between gap-5 lg:col-span-4">
          <div className="space-y-3 rounded-lg border border-white/10 bg-[#121614]/95 p-5">
            <h2 className="font-display text-xl font-semibold text-[#e6ebe0]">
              Вихід у Темну Зону
            </h2>
            <p className="text-xs leading-relaxed text-[#959e91]">
              Ти починаєш у захищеному бункері. Досліджуй Зону площею 50 км² від Кордону й Бази «Волі» до ЗГРЛС «Дуга», міста Прип’ять та ЧАЕС, стеж за сезонною погодою та перевантажем до 50 кг.
            </p>

            <button
              type="button"
              onClick={() =>
                onStartNewGame({
                  difficulty,
                  primaryWeapon,
                  meleeWeapon,
                  dogName,
                  baseDateMs: selectedSeason.baseDateMs,
                })
              }
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-md bg-[#5e7c4c] px-4 py-3 text-sm font-bold text-[#f7faf4] transition-colors hover:bg-[#6e9159]"
            >
              <Play className="h-4 w-4" />
              <span>Почати нову гру</span>
            </button>

            <button
              type="button"
              onClick={() => setShowLoadPanel((v) => !v)}
              disabled={saves.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-md border border-white/15 bg-[#1a1f1c] px-4 py-2.5 text-sm font-medium text-[#d4dbd0] transition-colors hover:bg-[#222825] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <FolderOpen className="h-4 w-4" />
              <span>
                {saves.length > 0
                  ? `Завантажити збереження (${saves.length})`
                  : 'Немає збережень'}
              </span>
            </button>

            {showLoadPanel && saves.length > 0 && (
              <div className="mt-2 max-h-48 space-y-2 overflow-y-auto border-t border-white/10 pt-2">
                {saves.map((s) => (
                  <button
                    key={s.slotId}
                    type="button"
                    onClick={() => onLoadSave(s)}
                    className="w-full rounded border border-white/10 bg-[#171b19] p-2.5 text-left text-xs hover:border-[#84a96c]"
                  >
                    <div className="flex justify-between font-semibold text-[#e3e9de]">
                      <span>{s.locationName}</span>
                      <span className="font-mono-tech text-[#a3b18a]">{s.pdaDateTimeStr}</span>
                    </div>
                    <div className="mt-1 text-[11px] text-[#8d9689]">
                      {WEAPONS[s.primaryWeapon]?.name} · {DIFFICULTIES[s.difficulty]?.name} · HP {Math.round(s.hp)}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Credits / Подяка за допомогу в розробці */}
          <div className="rounded-lg border border-white/10 bg-[#121614]/95 p-5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#d4a359]">
              <HeartHandshake className="h-4 w-4" />
              <span>Подяка за допомогу в розробці</span>
            </div>
            <div className="mt-2.5 text-xs text-[#9aa396]">Тестери та ідеї:</div>
            <ul className="mt-1.5 space-y-1 text-sm font-semibold text-[#e6ebe0]">
              <li>Данило</li>
              <li>Андрій</li>
              <li>ВОЛОДИМИР</li>
            </ul>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl border-t border-white/10 pt-3 text-center text-xs text-[#737c6f]">
        Темна Зона · Локальні збереження та налаштування зберігаються у браузері
      </div>
    </div>
  );
};
