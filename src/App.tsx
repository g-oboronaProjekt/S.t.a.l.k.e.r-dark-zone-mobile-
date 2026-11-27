import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { DialogueModal } from './components/DialogueModal';
import { GameCanvas, GameEngineHandle } from './components/GameCanvas';
import { HUD } from './components/HUD';
import { BunkerStashModal, InventoryModal } from './components/InventoryModal';
import { MainMenu } from './components/MainMenu';
import { PDAModal } from './components/PDAModal';
import { TraderModal } from './components/TraderModal';
import {
  ACCESSORY_SPECS,
  DEFAULT_OWNED_ACCESSORIES,
  EMPTY_ATTACHMENTS,
  INITIAL_GRENADES,
  INITIAL_INVENTORY,
  INITIAL_LORE,
  INITIAL_QUESTS,
  MAX_CARRY_WEIGHT,
  RADIO_TRACKS,
  SEASON_START_OPTIONS,
  TraderItemOffer,
  WEAPONS,
  calcInventoryWeight,
  canEquipAccessory,
  getSeasonFromDate,
  sanitizeAttachmentsForWeapon,
  toggleAccessoryOnLoadout,
} from './data/gameData';
import { audioEngine } from './engine/audio';
import {
  AccessoryId,
  CornerNotification,
  DialogueOption,
  DifficultyId,
  DogNameId,
  GraphicsQuality,
  HudSnapshot,
  InventoryItem,
  LoreEntry,
  MeleeId,
  Quest,
  SaveSlotData,
  WeaponAttachments,
  WeaponId,
} from './types/game';

const SAVES_STORAGE_KEY = 'temna_zona_saves_v2';

function normalizeAttachments(weaponId: WeaponId, raw: unknown): WeaponAttachments {
  if (!raw || typeof raw !== 'object') return { ...EMPTY_ATTACHMENTS };
  const obj = raw as Record<string, unknown>;
  if ('optic' in obj || 'muzzle' in obj || 'underbarrel' in obj || 'dovetailMount' in obj || 'mag' in obj) {
    return sanitizeAttachmentsForWeapon(weaponId, {
      dovetailMount: Boolean(obj.dovetailMount),
      optic:
        obj.optic === 'spcu' ||
        obj.optic === 'acog' ||
        obj.optic === 'kobra' ||
        obj.optic === 'night' ||
        obj.optic === 'okp7'
          ? obj.optic
          : 'none',
      muzzle:
        obj.muzzle === 'suppressor' ||
        obj.muzzle === 'compensator' ||
        obj.muzzle === 'heavy_supp'
          ? obj.muzzle
          : 'none',
      underbarrel:
        obj.underbarrel === 'gp25' ||
        obj.underbarrel === 'grip' ||
        obj.underbarrel === 'laser' ||
        obj.underbarrel === 'flashlight'
          ? obj.underbarrel
          : 'none',
      mag: obj.mag === 'extended' ? 'extended' : 'none',
    });
  }
  const rail = WEAPONS[weaponId].railType;
  return sanitizeAttachmentsForWeapon(weaponId, {
    dovetailMount: false,
    optic: obj.scope ? (rail === 'picatinny' ? 'acog' : rail === 'dovetail' ? 'spcu' : 'none') : 'none',
    muzzle: obj.suppressor ? 'suppressor' : 'none',
    underbarrel: obj.grenadeLauncher ? 'gp25' : 'none',
    mag: 'none',
  });
}

function normalizeOwnedAccessories(
  save: SaveSlotData
): Record<AccessoryId, boolean> {
  const result: Record<AccessoryId, boolean> = { ...DEFAULT_OWNED_ACCESSORIES };
  if (save.ownedAccessories) {
    for (const key of Object.keys(result) as AccessoryId[]) {
      if (save.ownedAccessories[key]) result[key] = true;
    }
  }
  if (save.inventory) {
    for (const item of save.inventory) {
      if (item.category === 'accessory' && item.count > 0 && item.id in result) {
        result[item.id as AccessoryId] = true;
      }
    }
  }
  const legacyOwned = (save as SaveSlotData & { ownedAttachments?: Record<string, boolean> })
    .ownedAttachments;
  if (legacyOwned) {
    if (legacyOwned.suppressor) result.muzzle_suppressor = true;
    if (legacyOwned.scope) result.optic_spcu = true;
    if (legacyOwned.grenadeLauncher) result.ub_gp25 = true;
  }
  return result;
}

function loadSavesFromStorage(): SaveSlotData[] {
  try {
    const raw = localStorage.getItem(SAVES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (s): s is SaveSlotData =>
        Boolean(s && typeof s.primaryWeapon === 'string' && s.primaryWeapon in WEAPONS)
    );
  } catch {
    return [];
  }
}

export default function App() {
  const engineRef = useRef<GameEngineHandle | null>(null);

  const [screen, setScreen] = useState<'menu' | 'playing'>('menu');
  const [saves, setSaves] = useState<SaveSlotData[]>(() => loadSavesFromStorage());
  const [activeSave, setActiveSave] = useState<SaveSlotData | null>(null);
  const [gameKey, setGameKey] = useState(1);

  const [difficulty, setDifficulty] = useState<DifficultyId>('stalker');
  const [primaryWeapon, setPrimaryWeapon] = useState<WeaponId>('pm');
  const [meleeWeapon, setMeleeWeapon] = useState<MeleeId>('machete');
  const [dogName, setDogName] = useState<DogNameId>('Піксель');
  const [baseDateMs, setBaseDateMs] = useState<number>(SEASON_START_OPTIONS[0].baseDateMs);

  const [attachments, setAttachments] = useState<WeaponAttachments>({ ...EMPTY_ATTACHMENTS });
  const [weaponLoadouts, setWeaponLoadouts] = useState<Partial<Record<WeaponId, WeaponAttachments>>>({});
  const [ownedAccessories, setOwnedAccessories] = useState<Record<AccessoryId, boolean>>({
    ...DEFAULT_OWNED_ACCESSORIES,
  });
  const [money, setMoney] = useState<number>(3200);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [bunkerStash, setBunkerStash] = useState<InventoryItem[]>([]);
  const [quests, setQuests] = useState<Quest[]>(INITIAL_QUESTS);
  const [lore, setLore] = useState<LoreEntry[]>(INITIAL_LORE);
  const [storyFlags, setStoryFlags] = useState<Record<string, boolean>>({});

  const [loadingVideoVisible, setLoadingVideoVisible] = useState(false);
  const [videoMuted, setVideoMuted] = useState(false);
  const loadingVideoRef = useRef<HTMLVideoElement | null>(null);

  const [pdaOpen, setPdaOpen] = useState(false);
  const [inventoryOpen, setInventoryOpen] = useState(false);
  const [bunkerStashOpen, setBunkerStashOpen] = useState(false);
  const [traderOpen, setTraderOpen] = useState(false);
  const [dialogueNpcId, setDialogueNpcId] = useState<string | null>(null);
  const [isDead, setIsDead] = useState(false);

  const carryWeight = useMemo(() => calcInventoryWeight(inventory), [inventory]);

  const [activeRadioTrack, setActiveRadioTrack] = useState<string | null>(null);
  const [radioVolume, setRadioVolume] = useState(0.35);
  const [bodycamEnabled, setBodycamEnabled] = useState(true);
  const [graphicsQuality, setGraphicsQuality] = useState<GraphicsQuality>('ultra');

  const [touchControlsEnabled, setTouchControlsEnabled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  });

  const [notifications, setNotifications] = useState<CornerNotification[]>([]);

  const [hud, setHud] = useState<HudSnapshot>({
    hp: 100,
    maxHp: 100,
    stamina: 100,
    isSprinting: false,
    carryWeight: calcInventoryWeight(INITIAL_INVENTORY),
    maxCarryWeight: MAX_CARRY_WEIGHT,
    isOverweight: false,
    hunger: 92,
    thirst: 90,
    radiation: 0,
    warmth: 100,
    fatigue: 0,
    isFreezing: false,
    isExhausted: false,
    armor: 85,
    money: 3200,
    battery: 95,
    flashlightOn: true,
    gasMaskOn: false,
    detectorActive: true,
    anomalyDistance: null,
    geigerLevel: 0,
    equippedSlot: 'primary',
    primaryWeapon: 'pm',
    meleeWeapon: 'machete',
    magAmmo: 8,
    reserveAmmo: 106,
    vogAmmo: 3,
    activeGrenadeType: 'rgd5',
    grenades: { ...INITIAL_GRENADES },
    bodycamEnabled: true,
    graphicsQuality: 'ultra',
    attachments: { ...EMPTY_ATTACHMENTS },
    ownedAccessories: { ...DEFAULT_OWNED_ACCESSORIES },
    isReloading: false,
    reloadStageText: '',
    isAiming: false,
    isCrouching: false,
    currentLocation: 'Початковий бункер',
    weather: 'cloudy',
    emissionPhase: 'calm',
    emissionTimeLeft: 75,
    emissionCount: 0,
    inShelter: true,
    shelterName: 'Початковий бункер',
    shelterProtection: 'full',
    nearestShelter: null,
    stashesFound: 0,
    stashesTotal: 8,
    discoveredStashes: [],
    pdaTimeFormatted: '17.07.2024 19:30',
    season: 'summer',
    seasonLabel: 'Літо',
    isWinter: false,
    interactPrompt: null,
    interactTargetType: null,
    playerX: 0,
    playerZ: 2.8,
    playerYaw: 0,
    minimapBlips: [],
    hitMarkerTimer: 0,
    damageFlashTimer: 0,
    bloodSplatterTimer: 0,
    sleepFadeTimer: 0,
    isSafeZone: true,
  });

  const addNotification = useCallback(
    (
      sender: string,
      text: string,
      kind: 'radio' | 'quest' | 'warning' | 'system' = 'system'
    ) => {
      const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      setNotifications((prev) => [...prev.slice(-3), { id, sender, text, kind, createdAt: Date.now() }]);
      window.setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      }, 5500);
    },
    []
  );

  // Auto-play loading video (fallback to muted if browser blocks unmuted autoplay) & safety timeout
  useEffect(() => {
    if (!loadingVideoVisible) return;
    const vid = loadingVideoRef.current;
    if (vid) {
      vid.currentTime = 0;
      const p = vid.play();
      if (p && typeof p.catch === 'function') {
        p.catch(() => {
          setVideoMuted(true);
          vid.muted = true;
          vid.play().catch(() => {
            setLoadingVideoVisible(false);
          });
        });
      }
    }
    const safety = window.setTimeout(() => {
      setLoadingVideoVisible(false);
    }, 22000);
    return () => window.clearTimeout(safety);
  }, [loadingVideoVisible]);

  // Keyboard shortcuts for PDA [P]/[Tab], Inventory [I], and loading screen skip
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (screen !== 'playing' || isDead) return;
      if (loadingVideoVisible) {
        if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
          e.preventDefault();
          setLoadingVideoVisible(false);
        }
        return;
      }
      if (e.code === 'KeyI') {
        e.preventDefault();
        if (bunkerStashOpen) {
          setBunkerStashOpen(false);
        } else if (traderOpen) {
          setTraderOpen(false);
        } else if (dialogueNpcId) {
          setDialogueNpcId(null);
        } else {
          setPdaOpen(false);
          setInventoryOpen((prev) => {
            if (!prev && document.pointerLockElement) {
              document.exitPointerLock?.();
            }
            return !prev;
          });
        }
      } else if (e.code === 'KeyP' || e.code === 'Tab') {
        e.preventDefault();
        if (bunkerStashOpen) {
          setBunkerStashOpen(false);
        } else if (traderOpen) {
          setTraderOpen(false);
        } else if (dialogueNpcId) {
          setDialogueNpcId(null);
        } else {
          setInventoryOpen(false);
          setPdaOpen((prev) => {
            if (!prev && document.pointerLockElement) {
              document.exitPointerLock?.();
            }
            return !prev;
          });
        }
      } else if (e.code === 'Escape') {
        if (bunkerStashOpen) setBunkerStashOpen(false);
        else if (inventoryOpen) setInventoryOpen(false);
        else if (traderOpen) setTraderOpen(false);
        else if (dialogueNpcId) setDialogueNpcId(null);
        else if (pdaOpen) setPdaOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [
    screen,
    isDead,
    loadingVideoVisible,
    dialogueNpcId,
    pdaOpen,
    inventoryOpen,
    bunkerStashOpen,
    traderOpen,
  ]);

  const handleStartNewGame = (cfg: {
    difficulty: DifficultyId;
    primaryWeapon: WeaponId;
    meleeWeapon: MeleeId;
    dogName: DogNameId;
    baseDateMs?: number;
  }) => {
    audioEngine.ensureInit();
    const nextBaseDate = cfg.baseDateMs ?? SEASON_START_OPTIONS[0].baseDateMs;
    const seasonInfo = getSeasonFromDate(new Date(nextBaseDate));
    const dateOpt = SEASON_START_OPTIONS.find((o) => o.baseDateMs === nextBaseDate);
    setDifficulty(cfg.difficulty);
    setPrimaryWeapon(cfg.primaryWeapon);
    setMeleeWeapon(cfg.meleeWeapon);
    setDogName(cfg.dogName);
    setBaseDateMs(nextBaseDate);
    setActiveSave(null);
    setAttachments({ ...EMPTY_ATTACHMENTS });
    setWeaponLoadouts({});
    setOwnedAccessories({ ...DEFAULT_OWNED_ACCESSORIES });
    setMoney(3200);
    setInventory(INITIAL_INVENTORY.map((i) => ({ ...i })));
    setBunkerStash([]);
    setQuests(
      INITIAL_QUESTS.map((q) => ({
        ...q,
        objectives: q.objectives.map((o) => ({ ...o })),
      }))
    );
    setLore(INITIAL_LORE.map((l) => ({ ...l })));
    setStoryFlags({});
    setPdaOpen(false);
    setInventoryOpen(false);
    setBunkerStashOpen(false);
    setTraderOpen(false);
    setDialogueNpcId(null);
    setIsDead(false);
    setGameKey((k) => k + 1);
    setLoadingVideoVisible(true);
    setScreen('playing');

    addNotification(
      `КПК · ${dateOpt?.dateStr ?? seasonInfo.label}`,
      `Ти у безпечному бункері поруч із ${cfg.dogName} та дідом Макаром. Перевір схрон і виходь через люк на поверхню.`,
      'quest'
    );
  };

  const handleLoadSave = (save: SaveSlotData) => {
    audioEngine.ensureInit();
    setDifficulty(save.difficulty);
    setPrimaryWeapon(save.primaryWeapon);
    setMeleeWeapon(save.meleeWeapon);
    setDogName(save.dogName);
    setBaseDateMs(save.baseDateMs ?? SEASON_START_OPTIONS[0].baseDateMs);
    const restoredAtt = normalizeAttachments(save.primaryWeapon, save.attachments);
    const restoredLoadouts: Partial<Record<WeaponId, WeaponAttachments>> = {};
    if (save.weaponLoadouts) {
      for (const [wId, rawAtt] of Object.entries(save.weaponLoadouts)) {
        if (wId in WEAPONS) {
          restoredLoadouts[wId as WeaponId] = normalizeAttachments(wId as WeaponId, rawAtt);
        }
      }
    }
    restoredLoadouts[save.primaryWeapon] = restoredAtt;
    setAttachments(restoredAtt);
    setWeaponLoadouts(restoredLoadouts);
    setOwnedAccessories(normalizeOwnedAccessories(save));
    setMoney(save.money ?? 3200);
    setInventory(save.inventory);
    setBunkerStash(save.bunkerStash ?? []);
    setQuests(save.quests);
    setLore(save.lore);
    setStoryFlags(save.storyFlags);
    if (typeof save.bodycamEnabled === 'boolean') setBodycamEnabled(save.bodycamEnabled);
    if (save.graphicsQuality) setGraphicsQuality(save.graphicsQuality);
    setActiveSave(save);
    setPdaOpen(false);
    setInventoryOpen(false);
    setBunkerStashOpen(false);
    setTraderOpen(false);
    setDialogueNpcId(null);
    setIsDead(false);
    setGameKey((k) => k + 1);
    setLoadingVideoVisible(true);
    setScreen('playing');
    addNotification('КПК', `Завантажено збереження (${save.locationName})`, 'system');
  };

  const handleSaveToSlot = (slotId: string) => {
    const snap = engineRef.current?.getSaveSnapshot();
    if (!snap) return;
    const now = new Date();
    const savedAtReal = `${now.toLocaleDateString('uk-UA')} ${now.toLocaleTimeString('uk-UA', {
      hour: '2-digit',
      minute: '2-digit',
    })}`;
    const newSave: SaveSlotData = {
      slotId,
      savedAtReal,
      pdaDateTimeStr: hud.pdaTimeFormatted,
      locationName: snap.locationName,
      difficulty,
      primaryWeapon: snap.primaryWeapon,
      meleeWeapon,
      dogName,
      playerPos: snap.playerPos,
      playerYaw: snap.playerYaw,
      playerPitch: snap.playerPitch,
      hp: snap.hp,
      stamina: snap.stamina,
      warmth: snap.warmth,
      fatigue: snap.fatigue,
      hunger: snap.hunger,
      thirst: snap.thirst,
      radiation: snap.radiation,
      armor: snap.armor,
      battery: snap.battery,
      gasMaskOn: snap.gasMaskOn,
      flashlightOn: snap.flashlightOn,
      magAmmo: snap.magAmmo,
      reserveAmmo: snap.reserveAmmo,
      vogAmmo: snap.vogAmmo,
      grenades: snap.grenades,
      activeGrenadeType: snap.activeGrenadeType,
      bodycamEnabled,
      graphicsQuality,
      attachments,
      ownedAccessories,
      weaponLoadouts: { ...weaponLoadouts, [snap.primaryWeapon]: attachments },
      money,
      emissionCount: snap.emissionCount,
      revealedStashes: snap.revealedStashes,
      collectedStashes: snap.collectedStashes,
      inventory,
      bunkerStash,
      quests,
      lore,
      storyFlags,
      inGameSeconds: snap.inGameSeconds,
      baseDateMs: snap.baseDateMs,
    };

    setSaves((prev) => {
      const next = [...prev.filter((s) => s.slotId !== slotId), newSave];
      localStorage.setItem(SAVES_STORAGE_KEY, JSON.stringify(next));
      return next;
    });
    addNotification('КПК · Збереження', `Прогрес збережено (${snap.locationName})`, 'system');
  };

  const handleSelectWeapon = useCallback(
    (weaponId: WeaponId, notifyEngine = true) => {
      const nextAtt = sanitizeAttachmentsForWeapon(
        weaponId,
        weaponLoadouts[weaponId] ?? EMPTY_ATTACHMENTS
      );
      setPrimaryWeapon(weaponId);
      setAttachments(nextAtt);
      setWeaponLoadouts((prev) => ({ ...prev, [weaponId]: nextAtt }));
      if (notifyEngine) {
        engineRef.current?.switchWeapon(weaponId);
      }
      engineRef.current?.setAttachments(nextAtt);
    },
    [weaponLoadouts]
  );

  const handleToggleAccessory = (accessoryId: AccessoryId) => {
    if (!ownedAccessories[accessoryId]) {
      addNotification(
        'Торговець Скряга',
        'Спочатку придбай цей обвіс у Торговця на Базі «Волі»!',
        'warning'
      );
      return;
    }
    const res = toggleAccessoryOnLoadout(primaryWeapon, attachments, accessoryId);
    if (!res.changed) {
      addNotification(
        'Сумісність зброї',
        res.error ?? 'Цей аксесуар несумісний із поточною зброєю.',
        'warning'
      );
      return;
    }
    setAttachments(res.next);
    setWeaponLoadouts((prev) => ({ ...prev, [primaryWeapon]: res.next }));
    engineRef.current?.setAttachments(res.next);
    audioEngine.playReloadStage('bolt');
    const spec = ACCESSORY_SPECS[accessoryId];
    addNotification(
      'Обвіс зброї',
      res.equipped ? `Встановлено: ${spec.name}` : `Знято: ${spec.name}`,
      'system'
    );
  };

  const handleUnlockLore = useCallback(
    (loreId: string) => {
      setLore((prev) => {
        const target = prev.find((l) => l.id === loreId);
        if (!target || target.unlocked) return prev;
        addNotification('КПК · Архів Зони', `Новий запис: ${target.title}`, 'quest');
        return prev.map((l) => (l.id === loreId ? { ...l, unlocked: true } : l));
      });
    },
    [addNotification]
  );

  const handleBuyAccessory = (accessoryId: AccessoryId) => {
    const spec = ACCESSORY_SPECS[accessoryId];
    if (!spec || ownedAccessories[accessoryId] || money < spec.price) return;
    setMoney((m) => m - spec.price);
    setOwnedAccessories((prev) => ({ ...prev, [accessoryId]: true }));
    setInventory((prev) => {
      const exists = prev.find((i) => i.id === spec.id);
      if (exists) {
        return prev.map((i) => (i.id === spec.id ? { ...i, count: Math.max(1, i.count) } : i));
      }
      return [
        ...prev,
        {
          id: spec.id,
          name: spec.name,
          category: 'accessory',
          description: `${spec.description} (${spec.compatibilityNote})`,
          count: 1,
          weight: 0.25,
          value: spec.price,
        },
      ];
    });
    audioEngine.playCashRegister();

    const check = canEquipAccessory(primaryWeapon, accessoryId, attachments);
    if (check.ok) {
      const res = toggleAccessoryOnLoadout(primaryWeapon, attachments, accessoryId);
      if (res.changed) {
        setAttachments(res.next);
        setWeaponLoadouts((prev) => ({ ...prev, [primaryWeapon]: res.next }));
        engineRef.current?.setAttachments(res.next);
        addNotification('Скряга-молодший', `Придбано та встановлено: ${spec.name}`, 'quest');
        return;
      }
    }
    addNotification(
      'Скряга-молодший',
      `Придбано в інвентар: ${spec.name} (встановлюється на сумісну зброю в КПК)`,
      'quest'
    );
  };

  const handleBuyTraderItem = (offer: TraderItemOffer) => {
    if (money < offer.price) return;
    setMoney((m) => m - offer.price);
    audioEngine.playCashRegister();

    if (offer.kind === 'weapon' && offer.weaponId) {
      handleSelectWeapon(offer.weaponId, true);
    } else if (offer.kind === 'armor') {
      engineRef.current?.repairArmor();
    } else if (offer.kind === 'ammo') {
      engineRef.current?.giveSupplies({ ammo: offer.count ?? 45 });
    } else if (offer.kind === 'vog') {
      engineRef.current?.giveSupplies({ vogAmmo: offer.count ?? 3 });
    } else if (offer.kind === 'grenade' && offer.grenadeId) {
      engineRef.current?.giveGrenades(offer.grenadeId, offer.count ?? 2);
    } else if (offer.kind === 'item') {
      const qty = offer.count ?? 1;
      setInventory((prev) => {
        const exists = prev.find((i) => i.id === offer.id);
        if (exists) {
          return prev.map((i) => (i.id === offer.id ? { ...i, count: i.count + qty } : i));
        }
        return [
          ...prev,
          {
            id: offer.id,
            name: offer.name,
            category: offer.category ?? 'med',
            description: offer.description,
            count: qty,
            weight: 0.4,
            effect: offer.effect,
            value: offer.price,
          },
        ];
      });
    }
    addNotification('Лавка торговця', `Куплено: ${offer.name}`, 'system');
  };

  const handleSellItem = (itemId: string) => {
    const item = inventory.find((i) => i.id === itemId);
    if (!item || item.count <= 0) return;
    const sellPrice = Math.max(150, Math.round(item.value * 0.75));
    setInventory((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, count: i.count - 1 } : i))
    );
    setMoney((m) => m + sellPrice);
    audioEngine.playCashRegister();
    addNotification('Скупка', `Продано: ${item.name} (+${sellPrice} RU)`, 'system');
  };

  const handleUseItem = (itemId: string) => {
    const item = inventory.find((i) => i.id === itemId);
    if (!item || item.count <= 0 || !item.effect) return;
    engineRef.current?.applyVitalsEffect(item.effect);
    if (itemId === 'thermos_tea' || itemId === 'energy_drink' || itemId === 'water_bottle') {
      audioEngine.playDrinkThermos();
    } else {
      audioEngine.playReloadStage('mag_in');
    }
    setInventory((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, count: i.count - 1 } : i))
    );
    addNotification('Спорядження', `Використано: ${item.name}`, 'system');
  };

  const handleMoveToStash = (itemId: string, amount: number) => {
    const source = inventory.find((i) => i.id === itemId);
    if (!source || source.count <= 0) return;
    const qty = Math.min(amount, source.count);
    audioEngine.playReloadStage('mag_out');
    setInventory((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, count: i.count - qty } : i))
    );
    setBunkerStash((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing) {
        return prev.map((i) =>
          i.id === itemId ? { ...i, count: i.count + qty } : i
        );
      }
      return [...prev, { ...source, count: qty }];
    });
  };

  const handleTakeFromStash = (itemId: string, amount: number) => {
    const source = bunkerStash.find((i) => i.id === itemId);
    if (!source || source.count <= 0) return;
    const qty = Math.min(amount, source.count);
    audioEngine.playReloadStage('mag_in');
    setBunkerStash((prev) =>
      prev
        .map((i) => (i.id === itemId ? { ...i, count: i.count - qty } : i))
        .filter((i) => i.count > 0)
    );
    setInventory((prev) => {
      const existing = prev.find((i) => i.id === itemId);
      if (existing) {
        return prev.map((i) =>
          i.id === itemId ? { ...i, count: i.count + qty } : i
        );
      }
      return [...prev, { ...source, count: qty }];
    });
  };

  const handleLootCollected = useCallback(
    (reward: {
      itemId?: string;
      itemName?: string;
      itemCount?: number;
      itemCategory?: InventoryItem['category'];
      ammo?: number;
      vogAmmo?: number;
      money?: number;
      weaponId?: WeaponId;
      loreUnlock?: string;
    }) => {
      if (reward.weaponId && WEAPONS[reward.weaponId]) {
        handleSelectWeapon(reward.weaponId, false);
      }
      if (reward.money) {
        setMoney((m) => m + reward.money!);
      }
      if (reward.loreUnlock) {
        handleUnlockLore(reward.loreUnlock);
      }
      if (reward.itemId && reward.itemName && reward.itemCount) {
        const resolvedCat: InventoryItem['category'] =
          reward.itemCategory ??
          (reward.itemId.startsWith('doc_') ? 'document' : 'artifact');
        setInventory((prev) => {
          const exists = prev.find((i) => i.id === reward.itemId);
          const nextInv = exists
            ? prev.map((i) =>
                i.id === reward.itemId ? { ...i, count: i.count + reward.itemCount! } : i
              )
            : [
                ...prev,
                {
                  id: reward.itemId!,
                  name: reward.itemName!,
                  category: resolvedCat,
                  description:
                    resolvedCat === 'document'
                      ? 'Секретний документ або архівний запис із Зони.'
                      : 'Рідкісна знахідка із Зони.',
                  count: reward.itemCount!,
                  weight: 0.5,
                  value: 1200,
                },
              ];

          const hasMirror = nextInv.some((i) => i.id === 'strange_mirror' && i.count > 0);
          const hasDrop = nextInv.some((i) => i.id === 'strange_drop' && i.count > 0);
          const hasCandle = nextInv.some((i) => i.id === 'strange_candle' && i.count > 0);
          if (hasMirror && hasDrop && hasCandle) {
            setStoryFlags((f) => {
              if (f.has_3_strange_artifacts) return f;
              addNotification(
                'КПК · Сивий',
                'Усі три дивні артефакти зібрано! Повертайся до Сивого.',
                'quest'
              );
              return { ...f, has_3_strange_artifacts: true };
            });
            setQuests((qPrev) =>
              qPrev.map((q) =>
                q.id === 'q_siviy_artifacts'
                  ? {
                      ...q,
                      objectives: q.objectives.map((o) =>
                        o.id === 'obj_siviy_find3' ? { ...o, completed: true } : o
                      ),
                    }
                  : q
              )
            );
          }

          return nextInv;
        });
      }
    },
    [addNotification, handleSelectWeapon, handleUnlockLore]
  );

  const completeObjective = (questId: string, objId: string, completeWhole = false) => {
    setQuests((prev) =>
      prev.map((q) => {
        if (q.id !== questId) return q;
        const objectives = q.objectives.map((o) =>
          o.id === objId ? { ...o, completed: true } : o
        );
        const allDone = completeWhole || objectives.every((o) => o.completed);
        return {
          ...q,
          objectives,
          status: allDone ? 'completed' : q.status === 'locked' ? 'active' : q.status,
        };
      })
    );
  };

  const unlockQuest = (questId: string) => {
    setQuests((prev) =>
      prev.map((q) => (q.id === questId && q.status === 'locked' ? { ...q, status: 'active' } : q))
    );
  };

  const handleQuestEvent = useCallback(
    (event: 'exit_bunker' | 'reach_freedom' | 'factory_kill' | 'reach_chnpp') => {
      if (event === 'exit_bunker') {
        completeObjective('q_leave_bunker', 'obj_exit');
      } else if (event === 'reach_freedom') {
        completeObjective('q_leave_bunker', 'obj_reach_freedom', true);
      } else if (event === 'factory_kill') {
        setStoryFlags((f) => ({ ...f, factory_kills_done: true }));
        completeObjective('q_factory_cleanse', 'obj_kill_factory');
      } else if (event === 'reach_chnpp') {
        setStoryFlags((f) => ({ ...f, reached_chnpp: true }));
        completeObjective('q_chnpp_signal', 'obj_reach_chnpp');
      }
    },
    []
  );

  const handleDialogueAction = (action: NonNullable<DialogueOption['action']>) => {
    if (action === 'unlock_legends') {
      setStoryFlags((f) => ({ ...f, unlocked_legends: true }));
      setLore((prev) =>
        prev.map((l) => (l.id === 'lore_legends' ? { ...l, unlocked: true } : l))
      );
      completeObjective('q_legends_and_cobra', 'obj_story');
      addNotification(
        'КПК · Журнал',
        'Запис про 4 легенд «Волі» (Гость, Сімпл, Прайм, Кобра) додано.',
        'quest'
      );
    } else if (action === 'meet_cobra') {
      setStoryFlags((f) => ({ ...f, met_cobra: true }));
      completeObjective('q_legends_and_cobra', 'obj_find_cobra');
    } else if (action === 'start_duty_quest') {
      setStoryFlags((f) => ({ ...f, started_duty_quest: true }));
      unlockQuest('q_duty_diplomacy');
      addNotification('Кобра · Воля', 'Нове завдання: Розвідка біля бази «Долгу»', 'quest');
    } else if (action === 'talk_duty_major') {
      setStoryFlags((f) => ({ ...f, talked_duty_major: true }));
      completeObjective('q_duty_diplomacy', 'obj_talk_duty');
      addNotification('КПК · Завдання', 'Повертайся до Кобри з відповіддю Ворона.', 'quest');
    } else if (action === 'complete_duty_quest') {
      setStoryFlags((f) => ({ ...f, completed_duty_quest: true }));
      completeObjective('q_duty_diplomacy', 'obj_report_cobra', true);
      engineRef.current?.giveSupplies({ ammo: 30, hp: 20 });
      addNotification('Нагорода від Кобри', '+30 патронів та відновлення сил', 'quest');
    } else if (action === 'start_factory_quest') {
      setStoryFlags((f) => ({ ...f, started_factory_quest: true }));
      unlockQuest('q_factory_cleanse');
      addNotification('Кобра · Воля', 'Нове завдання: Зачистка Закинутого заводу', 'quest');
    } else if (action === 'complete_factory_quest') {
      setStoryFlags((f) => ({ ...f, completed_factory_quest: true }));
      completeObjective('q_factory_cleanse', 'obj_return_factory', true);
      engineRef.current?.giveSupplies({ ammo: 45, vogAmmo: 2 });
      addNotification('Нагорода від Кобри', '+45 патронів та +2 гранати ВОГ-25', 'quest');
    } else if (action === 'start_chnpp_quest') {
      setStoryFlags((f) => ({ ...f, started_chnpp_quest: true }));
      unlockQuest('q_chnpp_signal');
      addNotification('Кобра · Воля', 'Нове завдання: Сигнал біля ЧАЕС', 'quest');
    } else if (action === 'complete_chnpp_quest') {
      setStoryFlags((f) => ({ ...f, completed_chnpp_quest: true }));
      completeObjective('q_chnpp_signal', 'obj_back_cobra', true);
      engineRef.current?.giveSupplies({ ammo: 60, hp: 100 });
      addNotification('Перемога в Зоні', 'Рейд до ЧАЕС успішно завершено!', 'quest');
    } else if (action === 'heal_free') {
      engineRef.current?.applyVitalsEffect({ hp: 100, radiation: -50, thirst: 40 });
      addNotification('Меддопомога', 'Здоров’я та радіацію нормалізовано.', 'system');
    } else if (action === 'give_supplies') {
      setStoryFlags((f) => ({ ...f, got_leshy_supplies: true }));
      setInventory((prev) =>
        prev.map((i) =>
          i.id === 'bandage' || i.id === 'water_bottle'
            ? { ...i, count: i.count + 1 }
            : i
        )
      );
      addNotification('Леший', 'Отримано: Бинт ×1 та Вода ×1', 'system');
    } else if (action === 'give_antirad') {
      setStoryFlags((f) => ({ ...f, got_mil_antirad: true }));
      setInventory((prev) => {
        const exists = prev.find((i) => i.id === 'antirad');
        if (exists) {
          return prev.map((i) =>
            i.id === 'antirad' ? { ...i, count: i.count + 2 } : i
          );
        }
        return [
          ...prev,
          {
            id: 'antirad',
            name: 'Антирад',
            category: 'rad',
            description: 'Препарат для виведення радіонуклідів (-65 мЗв).',
            count: 2,
            weight: 0.1,
            effect: { radiation: -65 },
            value: 350,
          },
        ];
      });
      addNotification('Капітан Бондар', 'Отримано: Антирад ×2', 'system');
    } else if (action === 'open_trader') {
      setDialogueNpcId(null);
      setTraderOpen(true);
    } else if (action === 'open_bunker_stash') {
      setDialogueNpcId(null);
      setBunkerStashOpen(true);
    } else if (action === 'start_siviy_quest') {
      setStoryFlags((f) => ({ ...f, started_siviy_quest: true }));
      unlockQuest('q_siviy_artifacts');
      const hasMirror = inventory.some((i) => i.id === 'strange_mirror' && i.count > 0);
      const hasDrop = inventory.some((i) => i.id === 'strange_drop' && i.count > 0);
      const hasCandle = inventory.some((i) => i.id === 'strange_candle' && i.count > 0);
      if (hasMirror && hasDrop && hasCandle) {
        setStoryFlags((f) => ({ ...f, has_3_strange_artifacts: true }));
        completeObjective('q_siviy_artifacts', 'obj_siviy_find3');
      }
      addNotification(
        'Сивий · Завдання',
        'Нове завдання: Таємниця Сивого (Три дивні артефакти)',
        'quest'
      );
    } else if (action === 'complete_siviy_quest') {
      setInventory((prev) => {
        const consumed = prev.map((i) =>
          i.id === 'strange_mirror' || i.id === 'strange_drop' || i.id === 'strange_candle'
            ? { ...i, count: Math.max(0, i.count - 1) }
            : i
        );
        const hasSci = consumed.find((i) => i.id === 'medkit_science');
        if (hasSci) {
          return consumed.map((i) =>
            i.id === 'medkit_science' ? { ...i, count: i.count + 1 } : i
          );
        }
        return [
          ...consumed,
          {
            id: 'medkit_science',
            name: 'Наукова аптечка',
            category: 'med',
            description: 'Рідкісний препарат: +85 HP та виводить -35 мЗв радіації.',
            count: 1,
            weight: 0.35,
            effect: { hp: 85, radiation: -35, bleeding: true },
            value: 650,
          },
        ];
      });
      setStoryFlags((f) => ({ ...f, completed_siviy_quest: true }));
      completeObjective('q_siviy_artifacts', 'obj_siviy_return', true);
      setMoney((m) => m + 1500);
      handleUnlockLore('lore_siviy_note');
      addNotification(
        'Записка Сивого',
        '«Ти думаєш, що Зона тебе впустила? Ні. Вона просто ще не вирішила, що з тобою робити.» (+1500 RU)',
        'quest'
      );
    }
  };

  const handleSelectRadioTrack = (trackId: string | null) => {
    setActiveRadioTrack(trackId);
    audioEngine.setRadioTrack(trackId);
    if (trackId) {
      const tr = RADIO_TRACKS.find((t) => t.id === trackId);
      if (tr) {
        addNotification('Радіо Сталкер-FM', `Грає: ${tr.artist} — ${tr.title}`, 'radio');
      }
    }
  };

  const handleCycleRadio = () => {
    audioEngine.ensureInit();
    if (!activeRadioTrack) {
      handleSelectRadioTrack(RADIO_TRACKS[0].id);
    } else {
      const idx = RADIO_TRACKS.findIndex((t) => t.id === activeRadioTrack);
      const next = idx + 1 >= RADIO_TRACKS.length ? null : RADIO_TRACKS[idx + 1].id;
      handleSelectRadioTrack(next);
    }
  };

  const handleOpenNpcDialogue = useCallback((npcId: string) => {
    if (document.pointerLockElement) {
      document.exitPointerLock?.();
    }
    setDialogueNpcId(npcId);
  }, []);

  if (screen === 'menu') {
    return (
      <MainMenu
        saves={saves}
        onStartNewGame={handleStartNewGame}
        onLoadSave={handleLoadSave}
      />
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#0b0d0c]">
      <GameCanvas
        key={gameKey}
        ref={engineRef}
        difficulty={difficulty}
        primaryWeapon={primaryWeapon}
        meleeWeapon={meleeWeapon}
        dogName={dogName}
        baseDateMs={baseDateMs}
        initialSave={activeSave}
        isPaused={
          loadingVideoVisible ||
          pdaOpen ||
          inventoryOpen ||
          bunkerStashOpen ||
          dialogueNpcId !== null ||
          traderOpen ||
          isDead
        }
        bodycamEnabled={bodycamEnabled}
        graphicsQuality={graphicsQuality}
        quests={quests}
        attachments={attachments}
        ownedAccessories={ownedAccessories}
        money={money}
        carryWeight={carryWeight}
        maxCarryWeight={MAX_CARRY_WEIGHT}
        storyFlags={storyFlags}
        onHudUpdate={setHud}
        onOpenNpcDialogue={handleOpenNpcDialogue}
        onOpenBunkerStash={() => {
          if (document.pointerLockElement) document.exitPointerLock?.();
          setBunkerStashOpen(true);
        }}
        onLootCollected={handleLootCollected}
        onUnlockLore={handleUnlockLore}
        onNotify={addNotification}
        onQuestEvent={handleQuestEvent}
        onPlayerDeath={() => {
          if (document.pointerLockElement) document.exitPointerLock?.();
          setIsDead(true);
        }}
      />

      {loadingVideoVisible && (
        <div className="fixed inset-0 z-50 flex flex-col justify-end bg-black">
          <video
            ref={loadingVideoRef}
            src="/assets/aistudio/Turn_this_image_into_a_short_vid_769861_rm9__1__1e247ce9.mp4"
            autoPlay
            playsInline
            muted={videoMuted}
            onEnded={() => setLoadingVideoVisible(false)}
            onError={() => setLoadingVideoVisible(false)}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/40" />
          <div className="relative z-10 flex flex-wrap items-end justify-between gap-4 px-6 pb-6 sm:px-10 sm:pb-8">
            <div>
              <div className="font-display text-2xl font-bold tracking-wider text-[#eef2ea] sm:text-3xl">
                ТЕМНА ЗОНА
              </div>
              <div className="mt-1 font-mono-tech text-xs text-[#c7cfbf]">
                Вхід у сектор · Синхронізація КПК...
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setVideoMuted((m) => !m)}
                className="flex items-center gap-1.5 rounded border border-white/20 bg-black/65 px-3 py-2 text-xs font-semibold text-[#e2e7dd] hover:bg-black/85"
                aria-label={videoMuted ? 'Увімкнути звук' : 'Вимкнути звук'}
              >
                {videoMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                <span>{videoMuted ? 'Без звуку' : 'Звук'}</span>
              </button>
              <button
                type="button"
                onClick={() => setLoadingVideoVisible(false)}
                className="rounded border border-[#84a96c] bg-[#243220]/90 px-4 py-2 text-xs font-bold text-white hover:bg-[#31452b]"
              >
                Пропустити [Space]
              </button>
            </div>
          </div>
        </div>
      )}

      {!loadingVideoVisible &&
        !pdaOpen &&
        !inventoryOpen &&
        !bunkerStashOpen &&
        !dialogueNpcId &&
        !traderOpen &&
        !isDead && (
          <HUD
            hud={hud}
            notifications={notifications}
            activeRadioTrack={activeRadioTrack}
            touchControlsEnabled={touchControlsEnabled}
            onToggleTouchControls={() => setTouchControlsEnabled((v) => !v)}
            onToggleBodycam={() => setBodycamEnabled((v) => !v)}
            onChangeGraphicsQuality={setGraphicsQuality}
            onOpenInventory={() => {
              if (document.pointerLockElement) document.exitPointerLock?.();
              setInventoryOpen(true);
            }}
            onOpenPDA={() => {
              if (document.pointerLockElement) document.exitPointerLock?.();
              setPdaOpen(true);
            }}
            onEquipSlot={(slot) => engineRef.current?.equipSlot(slot)}
            onToggleFlashlight={() => engineRef.current?.toggleFlashlight()}
            onToggleGasMask={() => engineRef.current?.toggleGasMask()}
            onToggleDetector={() => engineRef.current?.toggleDetector()}
            onToggleAccessory={handleToggleAccessory}
            onReload={() => engineRef.current?.triggerReload()}
            onFireStart={() => engineRef.current?.triggerFireStart()}
            onFireEnd={() => engineRef.current?.triggerFireEnd()}
            onFireGrenade={() => engineRef.current?.triggerGrenade()}
            onThrowHandGrenade={() => engineRef.current?.throwHandGrenade()}
            onCycleGrenade={() => engineRef.current?.cycleGrenade()}
            onToggleAim={() => engineRef.current?.toggleAim()}
            onJump={() => engineRef.current?.triggerJump()}
            onToggleCrouch={() => engineRef.current?.toggleCrouch()}
            onToggleSprint={() => engineRef.current?.toggleSprint()}
            onInteract={() => engineRef.current?.triggerInteract()}
            onCycleRadio={handleCycleRadio}
            onJoystickMove={(dx, dy) => engineRef.current?.setJoystick(dx, dy)}
            onTouchLookDelta={(dx, dy) => engineRef.current?.addLookDelta(dx, dy)}
            onTouchSprint={(s) => engineRef.current?.setTouchSprint(s)}
          />
        )}

      {inventoryOpen && (
        <InventoryModal
          inventory={inventory}
          money={money}
          hp={hud.hp}
          armor={hud.armor}
          radiation={hud.radiation}
          hunger={hud.hunger}
          thirst={hud.thirst}
          warmth={hud.warmth}
          fatigue={hud.fatigue}
          grenades={hud.grenades}
          primaryWeapon={primaryWeapon}
          attachments={attachments}
          ownedAccessories={ownedAccessories}
          onUseItem={handleUseItem}
          onToggleAccessory={handleToggleAccessory}
          onClose={() => setInventoryOpen(false)}
        />
      )}

      {bunkerStashOpen && (
        <BunkerStashModal
          inventory={inventory}
          bunkerStash={bunkerStash}
          onMoveToStash={handleMoveToStash}
          onTakeFromStash={handleTakeFromStash}
          onClose={() => setBunkerStashOpen(false)}
        />
      )}

      {pdaOpen && (
        <PDAModal
          pdaTimeFormatted={hud.pdaTimeFormatted}
          season={hud.season}
          seasonLabel={hud.seasonLabel}
          isWinter={hud.isWinter}
          currentLocation={hud.currentLocation}
          playerX={hud.playerX}
          playerZ={hud.playerZ}
          hp={hud.hp}
          hunger={hud.hunger}
          thirst={hud.thirst}
          radiation={hud.radiation}
          warmth={hud.warmth}
          fatigue={hud.fatigue}
          money={money}
          bodycamEnabled={bodycamEnabled}
          graphicsQuality={graphicsQuality}
          grenades={hud.grenades}
          activeGrenadeType={hud.activeGrenadeType}
          primaryWeapon={primaryWeapon}
          attachments={attachments}
          ownedAccessories={ownedAccessories}
          emissionPhase={hud.emissionPhase}
          emissionCount={hud.emissionCount}
          stashesFound={hud.stashesFound}
          stashesTotal={hud.stashesTotal}
          discoveredStashes={hud.discoveredStashes}
          inventory={inventory}
          quests={quests}
          lore={lore}
          activeRadioTrack={activeRadioTrack}
          radioVolume={radioVolume}
          saves={saves}
          onToggleBodycam={() => setBodycamEnabled((v) => !v)}
          onChangeGraphicsQuality={setGraphicsQuality}
          onSelectGrenade={(id) => engineRef.current?.selectGrenade(id)}
          onToggleAccessory={handleToggleAccessory}
          onSelectWeapon={(weaponId) => handleSelectWeapon(weaponId, true)}
          onUseItem={handleUseItem}
          onSkipTime={(hours) => engineRef.current?.skipGameHours(hours)}
          onSelectRadioTrack={handleSelectRadioTrack}
          onRadioVolumeChange={(v) => {
            setRadioVolume(v);
            audioEngine.setRadioVolume(v);
          }}
          onSaveToSlot={handleSaveToSlot}
          onLoadFromSlot={handleLoadSave}
          onReturnToMenu={() => {
            setPdaOpen(false);
            setScreen('menu');
          }}
          onClose={() => setPdaOpen(false)}
        />
      )}

      {dialogueNpcId && (
        <DialogueModal
          npcId={dialogueNpcId}
          storyFlags={storyFlags}
          dogName={dogName}
          onAction={handleDialogueAction}
          onClose={() => setDialogueNpcId(null)}
        />
      )}

      {traderOpen && (
        <TraderModal
          money={money}
          primaryWeapon={primaryWeapon}
          ownedAccessories={ownedAccessories}
          inventory={inventory}
          onBuyAccessory={handleBuyAccessory}
          onBuyItem={handleBuyTraderItem}
          onSellItem={handleSellItem}
          onClose={() => setTraderOpen(false)}
        />
      )}

      {isDead && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-6 text-center">
          <h2 className="font-display text-4xl font-bold text-[#dc4c4c]">
            ВИ ЗАГИНУЛИ В ЗОНІ
          </h2>
          <p className="mt-2 max-w-md text-sm text-[#a8b0a3]">
            Темна Зона не пробачає помилок. Зброя {WEAPONS[primaryWeapon].name} замовкла в тумані.
          </p>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() =>
                handleStartNewGame({
                  difficulty,
                  primaryWeapon,
                  meleeWeapon,
                  dogName,
                  baseDateMs,
                })
              }
              className="rounded bg-[#5e7c4c] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#6f925a]"
            >
              Почати з бункера
            </button>
            <button
              type="button"
              onClick={() => setScreen('menu')}
              className="rounded border border-white/15 bg-[#1b201d] px-5 py-2.5 text-sm font-semibold text-[#e2e7dd] hover:bg-[#252c27]"
            >
              Головне меню
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
