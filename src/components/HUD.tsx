import React, { useEffect, useRef, useState } from 'react';
import {
  ACCESSORY_SPECS,
  GRENADE_SPECS,
  MELEE_WEAPONS,
  RADIO_TRACKS,
  WEAPONS,
  canEquipAccessory,
  getEffectiveMagSize,
  isAccessoryEquippedOn,
} from '../data/gameData';
import {
  AccessoryId,
  CornerNotification,
  EquipSlot,
  GraphicsQuality,
  GrenadeId,
  HudSnapshot,
} from '../types/game';
import {
  Flashlight,
  ShieldAlert,
  Radio,
  Crosshair,
  RotateCw,
  ArrowUp,
  ArrowDown,
  Zap,
  Hand,
  Smartphone,
  Tablet,
  Backpack,
  ChevronsUp,
  Snowflake,
  Thermometer,
  Video,
  SlidersHorizontal,
  Flame,
} from 'lucide-react';

interface HUDProps {
  hud: HudSnapshot;
  notifications: CornerNotification[];
  activeRadioTrack: string | null;
  touchControlsEnabled: boolean;
  onToggleTouchControls: () => void;
  onToggleBodycam: () => void;
  onChangeGraphicsQuality: (q: GraphicsQuality) => void;
  onOpenPDA: () => void;
  onOpenInventory: () => void;
  onEquipSlot: (slot: EquipSlot) => void;
  onToggleFlashlight: () => void;
  onToggleGasMask: () => void;
  onToggleDetector: () => void;
  onToggleAccessory: (accessoryId: AccessoryId) => void;
  onReload: () => void;
  onFireStart: () => void;
  onFireEnd: () => void;
  onFireGrenade: () => void;
  onThrowHandGrenade: () => void;
  onCycleGrenade: () => void;
  onToggleAim: () => void;
  onJump: () => void;
  onToggleCrouch: () => void;
  onToggleSprint: () => void;
  onInteract: () => void;
  onCycleRadio: () => void;
  onJoystickMove: (dx: number, dy: number) => void;
  onTouchLookDelta: (dx: number, dy: number) => void;
  onTouchSprint: (sprinting: boolean) => void;
}

export const HUD: React.FC<HUDProps> = ({
  hud,
  notifications,
  activeRadioTrack,
  touchControlsEnabled,
  onToggleTouchControls,
  onToggleBodycam,
  onChangeGraphicsQuality,
  onOpenPDA,
  onOpenInventory,
  onEquipSlot,
  onToggleFlashlight,
  onToggleGasMask,
  onToggleDetector,
  onToggleAccessory,
  onReload,
  onFireStart,
  onFireEnd,
  onFireGrenade,
  onThrowHandGrenade,
  onCycleGrenade,
  onToggleAim,
  onJump,
  onToggleCrouch,
  onToggleSprint,
  onInteract,
  onCycleRadio,
  onJoystickMove,
  onTouchLookDelta,
  onTouchSprint,
}) => {
  // Independent pointer IDs so left joystick + right camera look NEVER interfere!
  const joyPointerId = useRef<number | null>(null);
  const joyCenter = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const [joyKnob, setJoyKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const lookPointerId = useRef<number | null>(null);
  const lookPrev = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const safeCapture = (el: HTMLElement, pointerId: number) => {
    try {
      el.setPointerCapture(pointerId);
    } catch {
      // Fallback: window-level pointer listeners handle tracking without capture
    }
  };

  const safeRelease = (el: HTMLElement, pointerId: number) => {
    try {
      if (el.hasPointerCapture(pointerId)) {
        el.releasePointerCapture(pointerId);
      }
    } catch {
      // ignore
    }
  };

  const updateJoystick = (cx: number, cy: number) => {
    const maxR = 44;
    let dx = cx - joyCenter.current.x;
    let dy = cy - joyCenter.current.y;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setJoyKnob({ x: dx, y: dy });
    onJoystickMove(dx / maxR, dy / maxR);
    onTouchSprint(dist > maxR * 0.88);
  };

  const handleJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (joyPointerId.current !== null) return;
    joyPointerId.current = e.pointerId;
    safeCapture(e.currentTarget, e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    joyCenter.current = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    safeRelease(e.currentTarget, e.pointerId);
    joyPointerId.current = null;
    setJoyKnob({ x: 0, y: 0 });
    onJoystickMove(0, 0);
    onTouchSprint(false);
  };

  // Right-side independent camera look zone
  const handleLookDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== null) return;
    lookPointerId.current = e.pointerId;
    safeCapture(e.currentTarget, e.pointerId);
    lookPrev.current = { x: e.clientX, y: e.clientY };
  };

  const handleLookMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== e.pointerId) return;
    const dx = e.clientX - lookPrev.current.x;
    const dy = e.clientY - lookPrev.current.y;
    lookPrev.current = { x: e.clientX, y: e.clientY };
    onTouchLookDelta(dx, dy);
  };

  const handleLookUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== e.pointerId) return;
    safeRelease(e.currentTarget, e.pointerId);
    lookPointerId.current = null;
  };

  useEffect(() => {
    const onWinMove = (e: PointerEvent) => {
      if (joyPointerId.current === e.pointerId) {
        updateJoystick(e.clientX, e.clientY);
      } else if (lookPointerId.current === e.pointerId) {
        const dx = e.clientX - lookPrev.current.x;
        const dy = e.clientY - lookPrev.current.y;
        lookPrev.current = { x: e.clientX, y: e.clientY };
        onTouchLookDelta(dx, dy);
      }
    };
    const onWinUp = (e: PointerEvent) => {
      if (joyPointerId.current === e.pointerId) {
        joyPointerId.current = null;
        setJoyKnob({ x: 0, y: 0 });
        onJoystickMove(0, 0);
        onTouchSprint(false);
      }
      if (lookPointerId.current === e.pointerId) {
        lookPointerId.current = null;
      }
    };
    window.addEventListener('pointermove', onWinMove);
    window.addEventListener('pointerup', onWinUp);
    window.addEventListener('pointercancel', onWinUp);
    return () => {
      window.removeEventListener('pointermove', onWinMove);
      window.removeEventListener('pointerup', onWinUp);
      window.removeEventListener('pointercancel', onWinUp);
    };
  });

  const activeSpec = WEAPONS[hud.primaryWeapon];
  const weaponLabel =
    hud.equippedSlot === 'primary'
      ? activeSpec.name
      : hud.equippedSlot === 'melee'
        ? MELEE_WEAPONS[hud.meleeWeapon].name
        : 'Болт';

  const quickAccessoryIds: AccessoryId[] = [];
  if (activeSpec.railType === 'dovetail') {
    quickAccessoryIds.push('dovetail_mount', 'optic_spcu', 'optic_acog');
    if (hud.ownedAccessories.optic_kobra) quickAccessoryIds.push('optic_kobra');
    if (hud.ownedAccessories.optic_okp7) quickAccessoryIds.push('optic_okp7');
    if (hud.ownedAccessories.optic_night) quickAccessoryIds.push('optic_night');
  } else if (activeSpec.railType === 'picatinny') {
    quickAccessoryIds.push('optic_acog', 'optic_kobra');
    if (hud.ownedAccessories.optic_okp7) quickAccessoryIds.push('optic_okp7');
    if (hud.ownedAccessories.optic_night) quickAccessoryIds.push('optic_night');
  }
  if (activeSpec.supportsSuppressor && !activeSpec.integratedSuppressor) {
    quickAccessoryIds.push('muzzle_suppressor');
    if (hud.ownedAccessories.muzzle_heavy) quickAccessoryIds.push('muzzle_heavy');
  }
  if (activeSpec.supportsCompensator && !activeSpec.integratedSuppressor) {
    quickAccessoryIds.push('muzzle_compensator');
  }
  if (activeSpec.supportsGp25) {
    quickAccessoryIds.push('ub_gp25');
  }
  if (activeSpec.supportsGrip && hud.ownedAccessories.ub_grip) {
    quickAccessoryIds.push('ub_grip');
  }
  if (activeSpec.supportsLaser && hud.ownedAccessories.ub_laser) {
    quickAccessoryIds.push('ub_laser');
  }
  if (hud.ownedAccessories.ub_flashlight) {
    quickAccessoryIds.push('ub_flashlight');
  }
  if (activeSpec.supportsMagExtended && hud.ownedAccessories.mag_extended) {
    quickAccessoryIds.push('mag_extended');
  }

  const currentTrack = RADIO_TRACKS.find((t) => t.id === activeRadioTrack);
  const activeGrenadeSpec = GRENADE_SPECS[hud.activeGrenadeType];
  const activeGrenadeCount = hud.grenades[hud.activeGrenadeType] ?? 0;
  const totalGrenades =
    (hud.grenades.f1 ?? 0) + (hud.grenades.rgd5 ?? 0) + (hud.grenades.rgn6 ?? 0);
  const effectiveMag = getEffectiveMagSize(activeSpec, hud.attachments);

  const cycleGraphicsQuality = () => {
    const next: GraphicsQuality =
      hud.graphicsQuality === 'ultra'
        ? 'medium'
        : hud.graphicsQuality === 'medium'
          ? 'low'
          : 'ultra';
    onChangeGraphicsQuality(next);
  };

  const graphicsLabel =
    hud.graphicsQuality === 'ultra'
      ? 'Сталкер 2'
      : hud.graphicsQuality === 'medium'
        ? 'Середня'
        : 'Низька';

  return (
    <div className="pointer-events-none fixed inset-0 z-20 overflow-hidden">
      {/* Subtle Gas Mask Vignette when active */}
      {hud.gasMaskOn && (
        <div
          className="pointer-events-none fixed inset-0 border-[14px] border-[#0c0f0d]/85 shadow-[inset_0_0_90px_rgba(0,0,0,0.75)]"
        />
      )}

      {/* Winter Frost Vignette & Freezing Warning */}
      {hud.isWinter && hud.warmth < 55 && (
        <div
          className={`pointer-events-none fixed inset-0 transition-opacity duration-300 ${
            hud.isFreezing ? 'border-[6px] border-[#38bdf8]/45 animate-pulse' : ''
          }`}
          style={{
            boxShadow: `inset 0 0 ${Math.round(70 + (55 - hud.warmth) * 2.2)}px rgba(125, 211, 252, ${Math.min(
              0.55,
              (55 - hud.warmth) * 0.011
            )})`,
          }}
        />
      )}

      {hud.isFreezing && (
        <div className="pointer-events-none fixed top-16 left-1/2 z-20 -translate-x-1/2 rounded border border-[#38bdf8]/75 bg-[#0a1d2a]/90 px-3.5 py-1 text-center text-[11px] font-bold text-[#bae6fd] shadow-lg">
          ❄ ЗАМЕРЗАННЯ! Зігрійся біля багаття, в будинку, термосом або хім. грілкою
        </div>
      )}

      {/* Blood Splatter Overlay on Player Hit */}
      {hud.bloodSplatterTimer > 0 && (
        <div
          className="pointer-events-none fixed inset-0 z-20"
          style={{
            opacity: Math.min(0.9, hud.bloodSplatterTimer * 0.72),
            boxShadow: 'inset 0 0 130px rgba(153, 27, 27, 0.85)',
            background:
              'radial-gradient(circle at 50% 50%, transparent 48%, rgba(127, 29, 29, 0.52) 100%)',
          }}
        />
      )}

      {/* Damage Flash */}
      {hud.damageFlashTimer > 0 && (
        <div
          className="pointer-events-none fixed inset-0 bg-red-900/35"
          style={{ opacity: Math.min(1, hud.damageFlashTimer * 2.5) }}
        />
      )}

      {/* Sleep Black Fade Transition */}
      {hud.sleepFadeTimer > 0 && (
        <div
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-black"
          style={{ opacity: Math.min(1, hud.sleepFadeTimer * 0.95) }}
        >
          <div className="font-display text-lg font-semibold tracking-wider text-[#d4a359]">
            Сон у спальному місці... (+6 год)
          </div>
        </div>
      )}

      {/* Independent Right-Side Touch Camera Look Surface (behind touch buttons!) */}
      {touchControlsEnabled && (
        <div
          className="pointer-events-auto fixed top-0 right-0 bottom-0 left-[38%] z-10 touch-none"
          onPointerDown={handleLookDown}
          onPointerMove={handleLookMove}
          onPointerUp={handleLookUp}
          onPointerCancel={handleLookUp}
        />
      )}

      {/* TOP-LEFT: Minimap + Location + PDA Clock */}
      <div className="pointer-events-auto fixed top-3 left-3 z-20 flex items-start gap-2.5">
        <div className="relative h-28 w-28 overflow-hidden rounded border border-white/20 bg-[#0d110f]/90 shadow-lg sm:h-32 sm:w-32">
          <svg viewBox="-65 -65 130 130" className="h-full w-full">
            <circle cx="0" cy="0" r="62" fill="none" stroke="rgba(163,177,138,0.18)" />
            <circle cx="0" cy="0" r="32" fill="none" stroke="rgba(163,177,138,0.12)" />
            {/* Rotated world blips relative to player yaw */}
            {hud.minimapBlips.map((b, i) => {
              const dx = b.x - hud.playerX;
              const dz = b.z - hud.playerZ;
              const cos = Math.cos(hud.playerYaw);
              const sin = Math.sin(hud.playerYaw);
              const rx = dx * cos - dz * sin;
              const ry = dx * sin + dz * cos;
              const rawDist = Math.hypot(rx, ry);
              const clampedDist = Math.min(58, (rawDist / 145) * 58);
              const angle = Math.atan2(ry, rx);
              const px = Math.cos(angle) * clampedDist;
              const py = Math.sin(angle) * clampedDist;

              if (b.kind === 'shelter') {
                return (
                  <g key={i} transform={`translate(${px}, ${py})`}>
                    <polygon points="0,-4.5 4,-0.5 2.6,-0.5 2.6,3.5 -2.6,3.5 -2.6,-0.5 -4,-0.5" fill="#4ade80" />
                  </g>
                );
              }

              const color =
                b.kind === 'hostile'
                  ? '#f43f5e'
                  : b.kind === 'mutant'
                    ? '#ef4444'
                    : b.kind === 'npc'
                      ? '#84a96c'
                      : b.kind === 'dog'
                        ? '#60a5fa'
                        : b.kind === 'quest'
                          ? '#fbbf24'
                          : b.kind === 'stash'
                            ? '#22d3ee'
                            : b.kind === 'corpse'
                              ? '#fb923c'
                              : b.kind === 'anomaly'
                                ? '#38bdf8'
                                : '#a3a3a3';
              return (
                <circle
                  key={i}
                  cx={px}
                  cy={py}
                  r={b.kind === 'quest' || b.kind === 'stash' ? 3.5 : 2.3}
                  fill={color}
                />
              );
            })}
            {/* Player triangle */}
            <polygon points="0,-5 -3.5,4 3.5,4" fill="#f8fafc" />
          </svg>
          <div className="absolute right-1 bottom-0.5 font-mono-tech text-[9px] text-[#9aa596]">
            РАДАР
          </div>
        </div>

        <div className="rounded border border-white/15 bg-[#0e1210]/85 px-2.5 py-1.5 text-xs">
          <div className="font-semibold text-[#e6ece0]">{hud.currentLocation}</div>
          <div className="font-mono-tech text-[11px] text-[#d4a359]">
            {hud.pdaTimeFormatted}
          </div>
          <div className="font-mono-tech text-[10px] text-[#a9c0d1]">
            {hud.seasonLabel}{hud.isWinter ? ' · Сніг ❄' : ''}
          </div>
          <div className="mt-0.5 flex items-center gap-2 font-mono-tech text-[10px] text-[#b4bfb0]">
            <span className="text-[#f3cb7d]">{hud.money} RU</span>
            <span>·</span>
            <span className="text-[#22d3ee]">
              Схрони {hud.stashesFound}/{hud.stashesTotal}
            </span>
          </div>
          {hud.isSafeZone && (
            <div className="mt-0.5 text-[10px] font-semibold text-[#60a5fa]">
              Безпечна зона
            </div>
          )}
          {hud.inShelter && hud.shelterName && (
            <div
              className={`mt-0.5 text-[10px] font-semibold ${
                hud.shelterProtection === 'partial'
                  ? 'text-[#fbbf24]'
                  : 'text-[#86efac]'
              }`}
            >
              {hud.shelterProtection === 'partial'
                ? `Навіс: ${hud.shelterName}`
                : `Укриття: ${hud.shelterName}`}
            </div>
          )}
        </div>
      </div>

      {/* TOP-CENTER: Emission Warning / Active Banner */}
      {(hud.emissionPhase === 'pre_warning' || hud.emissionPhase === 'active') && (
        <div className="pointer-events-none fixed top-3 left-1/2 z-20 -translate-x-1/2">
          <div
            className={`rounded border px-4 py-1.5 text-center shadow-xl ${
              hud.emissionPhase === 'active'
                ? 'border-[#ef4444] bg-[#450a0a]/90 text-[#fee2e2]'
                : 'border-[#d4a359] bg-[#2a1d0d]/90 text-[#fef3c7]'
            }`}
          >
            <div className="font-display text-xs font-bold tracking-wider uppercase">
              {hud.emissionPhase === 'active'
                ? `☢ ВИКИД У ЗОНІ · ${Math.ceil(hud.emissionTimeLeft)}с`
                : `⚡ НАСУВАЄТЬСЯ ВИКИД · ${Math.ceil(hud.emissionTimeLeft)}с`}
            </div>
            <div
              className={`text-[11px] font-semibold ${
                hud.inShelter
                  ? hud.shelterProtection === 'partial'
                    ? 'text-[#fde68a]'
                    : 'text-[#86efac]'
                  : 'text-[#fca5a5]'
              }`}
            >
              {hud.inShelter
                ? hud.shelterProtection === 'partial'
                  ? `Часткове укриття: ${hud.shelterName ?? 'Навіс'} — знижений захист`
                  : `Укриття: ${hud.shelterName ?? 'Будівля'} — повний захист`
                : hud.nearestShelter
                  ? `Небезпечно! Найближче укриття: ${hud.nearestShelter.name} · ${Math.round(hud.nearestShelter.distance)} м`
                  : 'Небезпечно! Негайно сховайся в будинку чи бункері'}
            </div>
            {(!hud.inShelter || hud.shelterProtection === 'partial') &&
              hud.nearestShelter &&
              hud.inShelter && (
                <div className="mt-0.5 text-[10px] text-[#e5e7eb]">
                  Повне укриття: {hud.nearestShelter.name} ·{' '}
                  {Math.round(hud.nearestShelter.distance)} м
                </div>
              )}
          </div>
        </div>
      )}

      {/* TOP-RIGHT: Radio/Touch/Camera/Graphics/PDA Controls */}
      <div className="pointer-events-auto fixed top-3 right-3 z-20 flex max-w-[440px] flex-col items-end gap-1.5">
        <div className="flex flex-wrap items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={onToggleBodycam}
            className={`flex items-center gap-1 rounded border px-2 py-1.5 text-[11px] font-medium ${
              hud.bodycamEnabled
                ? 'border-[#84a96c]/70 bg-[#1a2519]/90 text-[#d8ead0]'
                : 'border-white/15 bg-[#121714]/90 text-[#9aa495]'
            }`}
            title="Ефект бодікамери (зброя веде приціл, камера наздоганяє)"
          >
            <Video className="h-3.5 w-3.5" />
            <span>Бодікамера</span>
          </button>
          <button
            type="button"
            onClick={cycleGraphicsQuality}
            className="flex items-center gap-1 rounded border border-white/15 bg-[#121714]/90 px-2 py-1.5 text-[11px] font-medium text-[#cbd3c6] hover:bg-[#1e2621]"
            title="Перемкнути якість графіки"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#d4a359]" />
            <span>{graphicsLabel}</span>
          </button>
          <button
            type="button"
            onClick={onToggleTouchControls}
            className="flex items-center gap-1 rounded border border-white/15 bg-[#121714]/90 px-2 py-1.5 text-[11px] font-medium text-[#cbd3c6] hover:bg-[#1e2621]"
            title="Перемкнути сенсорне керування"
          >
            <Smartphone className="h-3.5 w-3.5" />
            <span>{touchControlsEnabled ? 'Сенсор' : 'ПК'}</span>
          </button>
          <button
            type="button"
            onClick={onCycleRadio}
            className="flex items-center gap-1 rounded border border-white/15 bg-[#121714]/90 px-2 py-1.5 text-[11px] font-medium text-[#cbd3c6] hover:bg-[#1e2621]"
            title="Радіо в ефірі"
          >
            <Radio className="h-3.5 w-3.5 text-[#a3b18a]" />
            <span className="max-w-[75px] truncate">
              {currentTrack ? currentTrack.title : 'Радіо вимк.'}
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenInventory}
            className={`flex items-center gap-1 rounded border px-2 py-1.5 text-[11px] font-bold ${
              hud.isOverweight
                ? 'border-[#ef4444] bg-[#451515]/95 text-[#fee2e2]'
                : 'border-[#d4a359]/70 bg-[#262115]/95 text-[#f7ecd2] hover:bg-[#342d1d]'
            }`}
            title="Відкрити рюкзак [I]"
          >
            <Backpack className="h-3.5 w-3.5" />
            <span>Інвентар</span>
          </button>
          <button
            type="button"
            onClick={onOpenPDA}
            className="flex items-center gap-1 rounded border border-[#6e8f59] bg-[#222d20]/95 px-2.5 py-1.5 text-[11px] font-bold text-[#edf2e8] hover:bg-[#2f3f2c]"
          >
            <Tablet className="h-3.5 w-3.5" />
            <span>КПК</span>
          </button>
        </div>

        {/* Compact Corner Notifications */}
        <div className="flex w-full flex-col gap-1">
          {notifications.slice(-2).map((n) => (
            <div
              key={n.id}
              className="rounded border border-white/15 bg-[#0f1412]/90 px-2.5 py-1.5 text-[11px] leading-snug shadow-md"
            >
              <div className="font-semibold text-[#d4a359]">{n.sender}</div>
              <div className="text-[#d6ddd2]">{n.text}</div>
            </div>
          ))}
        </div>
      </div>

      {/* CENTER CROSSHAIR & INTERACT PROMPT */}
      {!hud.isAiming && (
        <div className="pointer-events-none fixed top-1/2 left-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
          <div className="relative h-5 w-5">
            <span className="absolute top-1/2 left-0 h-[1.5px] w-1.5 -translate-y-1/2 bg-white/75" />
            <span className="absolute top-1/2 right-0 h-[1.5px] w-1.5 -translate-y-1/2 bg-white/75" />
            <span className="absolute top-0 left-1/2 h-1.5 w-[1.5px] -translate-x-1/2 bg-white/75" />
            <span className="absolute bottom-0 left-1/2 h-1.5 w-[1.5px] -translate-x-1/2 bg-white/75" />
            {hud.hitMarkerTimer > 0 && (
              <div className="absolute inset-0 rotate-45 border border-red-400" />
            )}
          </div>
        </div>
      )}

      {/* Scope / Optic Reticle Overlays when ADS with Optic attached */}
      {hud.isAiming && hud.equippedSlot === 'primary' && hud.attachments.optic === 'spcu' && (
        <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
          <div className="relative h-64 w-64 rounded-full border-4 border-black/95 shadow-[0_0_0_9999px_rgba(0,0,0,0.68)] sm:h-80 sm:w-80">
            <svg viewBox="0 0 200 200" className="h-full w-full">
              <line x1="12" y1="100" x2="84" y2="100" stroke="rgba(16,24,18,0.88)" strokeWidth="1.4" />
              <line x1="116" y1="100" x2="188" y2="100" stroke="rgba(16,24,18,0.88)" strokeWidth="1.4" />
              <line x1="100" y1="108" x2="100" y2="184" stroke="rgba(16,24,18,0.88)" strokeWidth="1.3" />
              <polyline
                points="94,105 100,98 106,105"
                fill="none"
                stroke="#4ade80"
                strokeWidth="2"
              />
              <polyline
                points="95,116 100,111 105,116"
                fill="none"
                stroke="rgba(16,24,18,0.85)"
                strokeWidth="1.2"
              />
              <path
                d="M36,148 Q56,128 78,128"
                fill="none"
                stroke="rgba(16,24,18,0.72)"
                strokeWidth="1.1"
              />
              <line x1="36" y1="148" x2="78" y2="148" stroke="rgba(16,24,18,0.72)" strokeWidth="1.1" />
            </svg>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 font-mono-tech text-[9px] text-[#86efac]/75">
              СПЦУ 4×
            </div>
          </div>
        </div>
      )}

      {hud.isAiming && hud.equippedSlot === 'primary' && hud.attachments.optic === 'acog' && (
        <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
          <div className="relative h-64 w-64 rounded-full border-4 border-black/95 shadow-[0_0_0_9999px_rgba(0,0,0,0.65)] sm:h-80 sm:w-80">
            <svg viewBox="0 0 200 200" className="h-full w-full">
              <line x1="12" y1="100" x2="88" y2="100" stroke="rgba(15,15,15,0.88)" strokeWidth="1.5" />
              <line x1="112" y1="100" x2="188" y2="100" stroke="rgba(15,15,15,0.88)" strokeWidth="1.5" />
              <line x1="100" y1="108" x2="100" y2="186" stroke="rgba(15,15,15,0.88)" strokeWidth="1.5" />
              <line x1="94" y1="118" x2="106" y2="118" stroke="rgba(15,15,15,0.85)" strokeWidth="1.2" />
              <line x1="95" y1="132" x2="105" y2="132" stroke="rgba(15,15,15,0.85)" strokeWidth="1.2" />
              <line x1="96" y1="146" x2="104" y2="146" stroke="rgba(15,15,15,0.85)" strokeWidth="1.2" />
              <polyline
                points="94,106 100,98 106,106"
                fill="none"
                stroke="#ef4444"
                strokeWidth="2.2"
              />
            </svg>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 font-mono-tech text-[9px] text-[#fca5a5]/75">
              ACOG 4×32
            </div>
          </div>
        </div>
      )}

      {hud.isAiming && hud.equippedSlot === 'primary' && hud.attachments.optic === 'kobra' && (
        <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
          <div className="relative flex h-36 w-36 items-center justify-center rounded-full border-2 border-[#6e8f59]/45 bg-[#112217]/10">
            <div className="h-2 w-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.95)]" />
            <span className="absolute top-1/2 left-4 h-[1.5px] w-3 -translate-y-1/2 bg-red-500/80" />
            <span className="absolute top-1/2 right-4 h-[1.5px] w-3 -translate-y-1/2 bg-red-500/80" />
            <span className="absolute bottom-4 left-1/2 h-3 w-[1.5px] -translate-x-1/2 bg-red-500/80" />
          </div>
        </div>
      )}

      {hud.isAiming && hud.equippedSlot === 'primary' && hud.attachments.optic === 'okp7' && (
        <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
          <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-[#4ade80]/35 bg-[#0a1a0e]/10">
            <svg viewBox="0 0 100 100" className="h-20 w-20">
              <polyline
                points="42,56 50,48 58,56"
                fill="none"
                stroke="#4ade80"
                strokeWidth="2.4"
              />
              <circle cx="50" cy="48" r="1.8" fill="#86efac" />
              <line x1="28" y1="50" x2="40" y2="50" stroke="#4ade80" strokeWidth="1.4" strokeOpacity="0.7" />
              <line x1="60" y1="50" x2="72" y2="50" stroke="#4ade80" strokeWidth="1.4" strokeOpacity="0.7" />
            </svg>
            <div className="absolute bottom-2 font-mono-tech text-[9px] text-[#86efac]/80">
              ОКП-7
            </div>
          </div>
        </div>
      )}

      {hud.isAiming && hud.equippedSlot === 'primary' && hud.attachments.optic === 'night' && (
        <div className="pointer-events-none fixed inset-0 z-10 flex items-center justify-center">
          <div className="relative h-72 w-72 rounded-full border-4 border-black/95 bg-[#10b981]/10 shadow-[0_0_0_9999px_rgba(0,0,0,0.74)] sm:h-88 sm:w-88">
            <svg viewBox="0 0 200 200" className="h-full w-full">
              <circle cx="100" cy="100" r="88" fill="none" stroke="rgba(74,222,128,0.28)" strokeWidth="1" />
              <line x1="16" y1="100" x2="86" y2="100" stroke="rgba(134,239,172,0.8)" strokeWidth="1.3" />
              <line x1="114" y1="100" x2="184" y2="100" stroke="rgba(134,239,172,0.8)" strokeWidth="1.3" />
              <line x1="100" y1="16" x2="100" y2="86" stroke="rgba(134,239,172,0.55)" strokeWidth="1" />
              <line x1="100" y1="114" x2="100" y2="184" stroke="rgba(134,239,172,0.8)" strokeWidth="1.3" />
              <circle cx="100" cy="100" r="3" fill="none" stroke="#4ade80" strokeWidth="1.8" />
              <circle cx="100" cy="100" r="1" fill="#bbf7d0" />
            </svg>
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 font-mono-tech text-[9px] text-[#86efac]/90">
              НПБ-3 ПНБ · 3×
            </div>
          </div>
        </div>
      )}

      {/* Interact Prompt */}
      {hud.interactPrompt && (
        <div className="pointer-events-auto fixed bottom-40 left-1/2 z-20 -translate-x-1/2 sm:bottom-32">
          <button
            type="button"
            onClick={onInteract}
            className="flex items-center gap-2 rounded border border-[#84a96c] bg-[#141a15]/95 px-3.5 py-2 text-xs font-semibold text-[#eef3ea] shadow-lg hover:bg-[#222c23]"
          >
            <Hand className="h-4 w-4 text-[#a3b18a]" />
            <span>{hud.interactPrompt}</span>
          </button>
        </div>
      )}

      {/* Reload Stage Indicator */}
      {hud.isReloading && (
        <div className="pointer-events-none fixed bottom-28 left-1/2 z-20 -translate-x-1/2 rounded border border-white/15 bg-[#111513]/90 px-3 py-1 font-mono-tech text-xs text-[#d4a359]">
          {hud.reloadStageText}
        </div>
      )}

      {/* BOTTOM-LEFT: Survival Bars (Shifted up slightly on touch devices) */}
      <div
        className={`pointer-events-auto fixed left-3 z-20 w-44 space-y-1.5 rounded border border-white/15 bg-[#0e1210]/90 p-2.5 text-[11px] ${
          touchControlsEnabled ? 'bottom-44 sm:bottom-48' : 'bottom-3'
        }`}
      >
        <div>
          <div className="flex justify-between text-[#d7dfd3]">
            <span>Здоров’я</span>
            <span className="font-mono-tech">{Math.round(hud.hp)}</span>
          </div>
          <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-sm bg-white/10">
            <div
              className="h-full bg-[#b93838]"
              style={{ width: `${Math.max(0, Math.min(100, hud.hp))}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between text-[#c5cfc0]">
            <span className={hud.stamina < 20 ? 'font-bold text-[#fca5a5] animate-pulse' : ''}>
              {hud.stamina < 20 ? 'Витривалість · Задишка' : 'Витривалість'}
            </span>
            <span
              className={`font-mono-tech ${
                hud.stamina < 20 ? 'font-bold text-[#ef4444] animate-pulse' : ''
              }`}
            >
              {Math.round(hud.stamina)}
            </span>
          </div>
          <div
            className={`mt-0.5 h-1.5 w-full overflow-hidden rounded-sm bg-white/10 ${
              hud.stamina < 20 ? 'ring-1 ring-[#ef4444]/85 animate-pulse' : ''
            }`}
          >
            <div
              className={`h-full transition-colors ${
                hud.stamina < 20
                  ? 'bg-[#ef4444]'
                  : hud.isSprinting
                    ? 'bg-[#a3e635]'
                    : 'bg-[#6d9457]'
              }`}
              style={{ width: `${Math.max(0, Math.min(100, hud.stamina))}%` }}
            />
          </div>
        </div>

        {/* Warmth & Fatigue Bars */}
        <div className="grid grid-cols-2 gap-1.5 pt-0.5">
          <div>
            <div className="flex items-center justify-between text-[10px] text-[#bfd8ea]">
              <span className="flex items-center gap-0.5">
                {hud.isWinter ? (
                  <Snowflake className="h-2.5 w-2.5 text-[#7dd3fc]" />
                ) : (
                  <Thermometer className="h-2.5 w-2.5 text-[#fb923c]" />
                )}
                <span>Тепло</span>
              </span>
              <span className={`font-mono-tech ${hud.isFreezing ? 'font-bold text-[#38bdf8] animate-pulse' : ''}`}>
                {Math.round(hud.warmth)}°
              </span>
            </div>
            <div className="mt-0.5 h-1 w-full overflow-hidden rounded-sm bg-white/10">
              <div
                className={`h-full transition-colors ${
                  hud.warmth <= 25
                    ? 'bg-[#38bdf8]'
                    : hud.warmth <= 50
                      ? 'bg-[#f59e0b]'
                      : 'bg-[#fb923c]'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, hud.warmth))}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-[10px] text-[#d5cbb8]">
              <span className={hud.isExhausted ? 'font-bold text-[#fca5a5]' : ''}>
                {hud.isExhausted ? 'Знесил.' : 'Втома'}
              </span>
              <span className={`font-mono-tech ${hud.isExhausted ? 'font-bold text-[#ef4444]' : ''}`}>
                {Math.round(hud.fatigue)}%
              </span>
            </div>
            <div className="mt-0.5 h-1 w-full overflow-hidden rounded-sm bg-white/10">
              <div
                className={`h-full transition-colors ${
                  hud.fatigue >= 80
                    ? 'bg-[#ef4444]'
                    : hud.fatigue >= 50
                      ? 'bg-[#d4a359]'
                      : 'bg-[#9ca3af]'
                }`}
                style={{ width: `${Math.max(0, Math.min(100, hud.fatigue))}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-0.5 font-mono-tech text-[10px] text-[#a9b3a4]">
          <span>Радіація: {Math.round(hud.radiation)}</span>
          <span>Броня: {Math.round(hud.armor)}</span>
        </div>

        <div className="flex items-center justify-between font-mono-tech text-[10px]">
          <span className="text-[#9aa495]">Вага</span>
          <span
            className={
              hud.isOverweight
                ? 'font-bold text-[#ef4444]'
                : hud.carryWeight > hud.maxCarryWeight * 0.85
                  ? 'text-[#d4a359]'
                  : 'text-[#c3cec0]'
            }
          >
            {hud.carryWeight.toFixed(1)}/{hud.maxCarryWeight} кг
          </span>
        </div>

        <div className="flex gap-1 pt-0.5">
          <button
            type="button"
            onClick={onToggleFlashlight}
            className={`flex flex-1 items-center justify-center gap-1 rounded border px-1.5 py-1 text-[10px] font-semibold ${
              hud.flashlightOn
                ? 'border-[#d4a359] bg-[#332917] text-[#fde68a]'
                : 'border-white/10 bg-[#171c19] text-[#98a294]'
            }`}
          >
            <Flashlight className="h-3 w-3" />
            <span>{Math.round(hud.battery)}%</span>
          </button>
          <button
            type="button"
            onClick={onToggleGasMask}
            className={`flex flex-1 items-center justify-center gap-1 rounded border px-1.5 py-1 text-[10px] font-semibold ${
              hud.gasMaskOn
                ? 'border-[#84a96c] bg-[#212c1f] text-[#dcfce7]'
                : 'border-white/10 bg-[#171c19] text-[#98a294]'
            }`}
          >
            <ShieldAlert className="h-3 w-3" />
            <span>Маска</span>
          </button>
          <button
            type="button"
            onClick={onToggleSprint}
            disabled={hud.isOverweight || hud.isExhausted}
            title={
              hud.isOverweight
                ? 'Перевантаження: біг недоступний'
                : hud.isExhausted
                  ? 'Сильна втома: поспи, випий чаю або енергетик'
                  : 'Увімкнути/вимкнути біг [Shift]'
            }
            className={`flex items-center justify-center gap-0.5 rounded border px-1.5 py-1 text-[10px] font-semibold ${
              hud.isOverweight || hud.isExhausted
                ? 'cursor-not-allowed border-[#ef4444]/40 bg-[#2b1414] text-[#fca5a5]'
                : hud.isSprinting
                  ? 'border-[#84a96c] bg-[#2a3b23] text-[#dcfce7]'
                  : 'border-white/10 bg-[#171c19] text-[#98a294] hover:text-white'
            }`}
          >
            <ChevronsUp className="h-3 w-3" />
            <span>Біг</span>
          </button>
          <button
            type="button"
            onClick={onToggleDetector}
            className={`flex items-center justify-center rounded border px-1.5 py-1 text-[10px] font-semibold ${
              hud.detectorActive
                ? 'border-[#38bdf8] bg-[#162a35] text-[#bae6fd]'
                : 'border-white/10 bg-[#171c19] text-[#98a294]'
            }`}
            title="Детектор аномалій"
          >
            <Zap className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* BOTTOM-RIGHT: Weapon, Ammo, Grenades & Quick Attachments */}
      <div
        className={`pointer-events-auto fixed right-3 z-20 w-60 rounded border border-white/15 bg-[#0e1210]/90 p-2.5 text-right ${
          touchControlsEnabled ? 'bottom-44 sm:bottom-48' : 'bottom-3'
        }`}
      >
        <div className="text-xs font-bold text-[#e8ede4]">{weaponLabel}</div>
        {hud.equippedSlot === 'primary' && (
          <div className="font-mono-tech text-base font-bold text-[#d4a359]">
            {hud.magAmmo}{' '}
            <span className="text-xs text-[#9ca698]">
              / {effectiveMag} · {hud.reserveAmmo}
            </span>
            {hud.attachments.underbarrel === 'gp25' && activeSpec.supportsGp25 && (
              <span className="ml-2 text-xs text-[#98b47f]">ВОГ: {hud.vogAmmo}</span>
            )}
          </div>
        )}
        {(hud.equippedSlot === 'melee' || hud.equippedSlot === 'bolt') && (
          <div className="font-mono-tech text-xs text-[#9ca698]">Ближній / Детектор</div>
        )}

        {/* Slot Switch */}
        <div className="mt-1.5 flex justify-end gap-1">
          {(
            [
              {
                slot: 'primary',
                label: `1 ${activeSpec.name.split(' ')[0]}`,
              },
              { slot: 'melee', label: '2 Ніж' },
              { slot: 'bolt', label: '3 Болт' },
            ] as const
          ).map((item) => (
            <button
              key={item.slot}
              type="button"
              onClick={() => onEquipSlot(item.slot)}
              className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${
                hud.equippedSlot === item.slot
                  ? 'border-[#84a96c] bg-[#243021] text-white'
                  : 'border-white/10 bg-[#161b18] text-[#9aa495]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Hand Grenades Row */}
        <div className="mt-1.5 flex items-center justify-end gap-1">
          <button
            type="button"
            onClick={onCycleGrenade}
            title="Змінити тип гранати [4]"
            className="flex items-center gap-1 rounded border border-white/15 bg-[#161b18] px-2 py-0.5 font-mono-tech text-[10px] text-[#d4d9cf] hover:border-[#d4a359]/60"
          >
            <span>4 · {activeGrenadeSpec.shortName}</span>
            <span className={activeGrenadeCount > 0 ? 'text-[#d4a359]' : 'text-[#6e756b]'}>
              ×{activeGrenadeCount}
            </span>
          </button>
          <button
            type="button"
            disabled={activeGrenadeCount <= 0}
            onClick={onThrowHandGrenade}
            title="Кинути гранату [T]"
            className={`flex items-center gap-1 rounded border px-2 py-0.5 text-[10px] font-semibold ${
              activeGrenadeCount > 0
                ? 'border-[#d4a359]/70 bg-[#2b2213] text-[#fde68a] hover:bg-[#3a2d18]'
                : 'cursor-not-allowed border-white/5 bg-[#121513] text-[#5e665c]'
            }`}
          >
            <Flame className="h-3 w-3" />
            <span>Кинути [T] ({totalGrenades})</span>
          </button>
        </div>

        {/* Quick Compatible Accessories on Primary */}
        {hud.equippedSlot === 'primary' && quickAccessoryIds.length > 0 && (
          <div className="mt-1.5 flex flex-wrap justify-end gap-1">
            {quickAccessoryIds.map((accId) => {
              const acc = ACCESSORY_SPECS[accId];
              const owned = hud.ownedAccessories[accId];
              const equipped = isAccessoryEquippedOn(hud.attachments, accId);
              const check = canEquipAccessory(hud.primaryWeapon, accId, hud.attachments);
              return (
                <button
                  key={accId}
                  type="button"
                  onClick={() => onToggleAccessory(accId)}
                  title={
                    !owned
                      ? 'Потрібно придбати у Торговця Скряги на Базі «Волі»'
                      : !check.ok && !equipped
                        ? check.reason
                        : `${acc.name}: встановити/зняти`
                  }
                  className={`rounded border px-1.5 py-0.5 text-[10px] ${
                    equipped
                      ? 'border-[#84a96c] bg-[#222c1f] text-[#e4f2dc]'
                      : owned && check.ok
                        ? 'border-white/15 bg-[#151917] text-[#b4beb0]'
                        : owned
                          ? 'border-[#d4a359]/30 bg-[#191713] text-[#a39478]'
                          : 'border-white/5 bg-[#121513] text-[#5e665c]'
                  }`}
                >
                  {owned ? acc.shortLabel : `🔒 ${acc.shortLabel}`}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* MOBILE MULTI-TOUCH CONTROLS */}
      {touchControlsEnabled && (
        <>
          {/* Left Virtual Joystick */}
          <div
            onPointerDown={handleJoyDown}
            onPointerMove={handleJoyMove}
            onPointerUp={handleJoyUp}
            onPointerCancel={handleJoyUp}
            className="pointer-events-auto fixed bottom-5 left-5 z-20 flex h-32 w-32 touch-none items-center justify-center rounded-full border-2 border-white/20 bg-[#101412]/70"
          >
            <div
              className="h-12 w-12 rounded-full border border-[#a3b18a] bg-[#3f5236]/90 shadow-lg"
              style={{
                transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)`,
              }}
            />
          </div>

          {/* Right Action Cluster */}
          <div className="pointer-events-auto fixed right-4 bottom-5 z-20 flex items-end gap-2.5">
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={onToggleSprint}
                disabled={hud.isOverweight || hud.isExhausted}
                className={`flex h-11 w-11 items-center justify-center rounded-full border text-[10px] font-bold ${
                  hud.isOverweight || hud.isExhausted
                    ? 'border-[#ef4444]/50 bg-[#2d1414]/85 text-[#fca5a5]'
                    : hud.isSprinting
                      ? 'border-[#84a96c] bg-[#2f4528]/95 text-[#dcfce7]'
                      : 'border-white/20 bg-[#141916]/85 text-white'
                }`}
                aria-label="Біг"
              >
                <ChevronsUp className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={onJump}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#141916]/85 text-white active:bg-[#3a4b34]"
                aria-label="Стрибок"
              >
                <ArrowUp className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={onToggleCrouch}
                className={`flex h-11 w-11 items-center justify-center rounded-full border ${
                  hud.isCrouching
                    ? 'border-[#84a96c] bg-[#2e3e28] text-white'
                    : 'border-white/20 bg-[#141916]/85 text-white'
                }`}
                aria-label="Присісти"
              >
                <ArrowDown className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={onToggleAim}
                className={`flex h-11 w-11 items-center justify-center rounded-full border ${
                  hud.isAiming
                    ? 'border-[#d4a359] bg-[#3b3019] text-[#fde68a]'
                    : 'border-white/20 bg-[#141916]/85 text-white'
                }`}
                aria-label="Приціл"
              >
                <Crosshair className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={onReload}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-[#141916]/85 text-white active:bg-[#3a4b34]"
                aria-label="Перезарядка"
              >
                <RotateCw className="h-5 w-5" />
              </button>
            </div>

            <div className="flex flex-col items-center gap-2">
              {activeGrenadeCount > 0 && (
                <button
                  type="button"
                  onClick={onThrowHandGrenade}
                  className="rounded-full border border-[#d4a359] bg-[#362815]/90 px-2.5 py-1 text-[10px] font-bold text-[#fde68a]"
                >
                  {activeGrenadeSpec.shortName}
                </button>
              )}
              {hud.equippedSlot === 'primary' &&
                hud.attachments.underbarrel === 'gp25' &&
                activeSpec.supportsGp25 && (
                  <button
                    type="button"
                    onClick={onFireGrenade}
                    className="rounded-full border border-[#d4a359] bg-[#362815]/90 px-3 py-1.5 text-[11px] font-bold text-[#fde68a]"
                  >
                    ВОГ
                  </button>
                )}
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  onFireStart();
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  onFireEnd();
                }}
                onPointerCancel={onFireEnd}
                className="flex h-16 w-16 touch-none items-center justify-center rounded-full border-2 border-[#b93838] bg-[#6e2121]/90 text-xs font-bold text-white shadow-lg active:scale-95"
              >
                ВОГОНЬ
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
