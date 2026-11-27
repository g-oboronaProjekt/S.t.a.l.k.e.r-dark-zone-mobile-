import React, { useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import {
  DIFFICULTIES,
  GAME_TIME_SCALE,
  GRENADE_SPECS,
  INITIAL_GRENADES,
  MAX_CARRY_WEIGHT,
  MELEE_WEAPONS,
  SEASON_START_OPTIONS,
  WEAPONS,
  WORLD_HALF_SIZE,
  WORLD_LOCATIONS,
  ZONE_COORDS,
  getEffectiveMagSize,
  getSeasonFromDate,
  sanitizeAttachmentsForWeapon,
} from '../data/gameData';
import { audioEngine } from '../engine/audio';
import {
  buildGrenadeModel,
  buildMeleeWeapon,
  buildViewWeapon,
  ViewWeaponRig,
} from '../engine/models';
import { createZoneTexturePack, ZoneTexturePack } from '../engine/textures';
import {
  ShelterRecognitionResult,
  computePerimeterCornerForShelter,
  doesSegmentCrossShelterBox,
  findNearestShelter,
  isPointInsideShelter,
  recognizeShelterAt,
} from '../engine/shelter';
import {
  BuiltWorld,
  buildZoneWorld,
  getSurfaceAt,
  groundHeightAt,
} from '../engine/world';
import {
  AccessoryId,
  DifficultyId,
  DogNameId,
  EmissionPhase,
  EquipSlot,
  GraphicsQuality,
  GrenadeId,
  HudSnapshot,
  InventoryItem,
  MeleeId,
  MinimapBlip,
  Quest,
  SaveSlotData,
  WeaponAttachments,
  WeaponId,
  WeatherType,
} from '../types/game';

export interface GameEngineHandle {
  setJoystick: (dx: number, dy: number) => void;
  setTouchSprint: (sprinting: boolean) => void;
  toggleSprint: () => void;
  addLookDelta: (dx: number, dy: number) => void;
  triggerFireStart: () => void;
  triggerFireEnd: () => void;
  triggerGrenade: () => void;
  throwHandGrenade: () => void;
  cycleGrenade: () => void;
  selectGrenade: (id: GrenadeId) => void;
  giveGrenades: (kind: GrenadeId, count: number) => void;
  triggerReload: () => void;
  triggerJump: () => void;
  toggleCrouch: () => void;
  toggleAim: () => void;
  toggleFlashlight: () => void;
  toggleGasMask: () => void;
  toggleDetector: () => void;
  triggerInteract: () => void;
  equipSlot: (slot: EquipSlot) => void;
  switchWeapon: (weaponId: WeaponId) => void;
  setAttachments: (att: WeaponAttachments) => void;
  repairArmor: () => void;
  applyVitalsEffect: (eff: {
    hp?: number;
    hunger?: number;
    thirst?: number;
    radiation?: number;
    stamina?: number;
    battery?: number;
    warmth?: number;
    fatigue?: number;
  }) => void;
  getSaveSnapshot: () => {
    primaryWeapon: WeaponId;
    playerPos: { x: number; y: number; z: number };
    playerYaw: number;
    playerPitch: number;
    hp: number;
    stamina: number;
    warmth: number;
    fatigue: number;
    hunger: number;
    thirst: number;
    radiation: number;
    armor: number;
    battery: number;
    gasMaskOn: boolean;
    flashlightOn: boolean;
    magAmmo: number;
    reserveAmmo: number;
    vogAmmo: number;
    grenades: Record<GrenadeId, number>;
    activeGrenadeType: GrenadeId;
    inGameSeconds: number;
    baseDateMs: number;
    locationName: string;
    emissionCount: number;
    revealedStashes: string[];
    collectedStashes: string[];
  };
  giveSupplies: (opts: {
    hp?: number;
    ammo?: number;
    vogAmmo?: number;
  }) => void;
  skipGameHours: (hours: number) => void;
}

interface GameCanvasProps {
  difficulty: DifficultyId;
  primaryWeapon: WeaponId;
  meleeWeapon: MeleeId;
  dogName: DogNameId;
  baseDateMs?: number;
  initialSave: SaveSlotData | null;
  isPaused: boolean;
  bodycamEnabled: boolean;
  graphicsQuality: GraphicsQuality;
  quests: Quest[];
  attachments: WeaponAttachments;
  ownedAccessories: Record<AccessoryId, boolean>;
  money: number;
  carryWeight: number;
  maxCarryWeight?: number;
  storyFlags: Record<string, boolean>;
  onHudUpdate: (hud: HudSnapshot) => void;
  onOpenNpcDialogue: (npcId: string) => void;
  onOpenBunkerStash: () => void;
  onLootCollected: (lootReward: {
    itemId?: string;
    itemName?: string;
    itemCount?: number;
    itemCategory?: InventoryItem['category'];
    ammo?: number;
    vogAmmo?: number;
    money?: number;
    weaponId?: WeaponId;
    loreUnlock?: string;
  }) => void;
  onUnlockLore: (loreId: string) => void;
  onNotify: (
    sender: string,
    text: string,
    kind: 'radio' | 'quest' | 'warning' | 'system'
  ) => void;
  onQuestEvent: (
    event:
      | 'exit_bunker'
      | 'reach_freedom'
      | 'factory_kill'
      | 'reach_chnpp'
  ) => void;
  onPlayerDeath: () => void;
}

const EmissionPostShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uRedTint: { value: 0 },
    uDistortion: { value: 0 },
    uFrost: { value: 0 },
    uBlood: { value: 0 },
    uNightVision: { value: 0 },
    uGrade: { value: 1 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uRedTint;
    uniform float uDistortion;
    uniform float uFrost;
    uniform float uBlood;
    uniform float uNightVision;
    uniform float uGrade;
    varying vec2 vUv;

    void main() {
      vec2 uv = vUv;
      if (uDistortion > 0.001) {
        float dCenter = length(uv - vec2(0.5));
        float waveA = sin(uv.y * 26.0 + uTime * 5.2) * cos(uv.x * 16.0 - uTime * 3.4);
        float waveB = sin(dCenter * 34.0 - uTime * 7.5);
        vec2 offset = vec2(waveA * 0.011 + waveB * 0.006, waveB * 0.009 - waveA * 0.005) * uDistortion;
        uv = clamp(uv + offset, vec2(0.001), vec2(0.999));
      }

      float caShift = uDistortion * 0.0045 + uGrade * 0.00055;
      vec2 uvR = clamp(uv + vec2(caShift, 0.0), vec2(0.001), vec2(0.999));
      vec2 uvB = clamp(uv - vec2(caShift, 0.0), vec2(0.001), vec2(0.999));
      vec4 base = texture2D(tDiffuse, uv);
      float r = texture2D(tDiffuse, uvR).r;
      float b = texture2D(tDiffuse, uvB).b;
      vec3 col = mix(base.rgb, vec3(r, base.g, b), clamp(uDistortion * 1.1 + uGrade * 0.25, 0.0, 1.0));

      // S.T.A.L.K.E.R. 2 atmospheric contrast, crisp shadow depth & subtle vignette
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      vec3 graded = mix(vec3(lum), col, 1.08);
      graded = pow(max(graded, vec3(0.0)), vec3(0.96));
      graded *= vec3(0.98, 1.01, 0.99);
      float distEdge = smoothstep(0.28, 0.88, length(vUv - vec2(0.5)));
      graded *= 1.0 - distEdge * (0.22 * uGrade);
      col = mix(col, graded, uGrade);

      if (uNightVision > 0.01) {
        float nvLum = dot(col, vec3(0.28, 0.62, 0.1));
        vec3 nvg = vec3(nvLum * 0.36, min(1.0, nvLum * 1.85 + 0.07), nvLum * 0.42);
        float scan = 0.94 + 0.06 * sin(vUv.y * 280.0 + uTime * 12.0);
        col = mix(col, nvg * scan, clamp(uNightVision, 0.0, 0.94));
      }

      if (uFrost > 0.001) {
        float frostRing = smoothstep(0.26, 0.82, length(vUv - vec2(0.5)));
        vec3 iceCol = vec3(0.76, 0.90, 1.0);
        col = mix(col, iceCol, clamp(frostRing * uFrost * 0.62, 0.0, 0.72));
      }

      if (uBlood > 0.001) {
        float bloodRing = smoothstep(0.24, 0.85, length(vUv - vec2(0.5)));
        col = mix(col, vec3(0.58, 0.02, 0.03), clamp(bloodRing * uBlood * 0.65, 0.0, 0.78));
      }

      if (uRedTint > 0.001) {
        float pulse = 0.88 + 0.12 * sin(uTime * 3.8);
        vec3 crimson = vec3(min(1.0, col.r * 1.32 + 0.14), col.g * 0.44, col.b * 0.36);
        col = mix(col, crimson, clamp(uRedTint * 0.72 * pulse, 0.0, 0.84));
        col = mix(col, vec3(0.52, 0.04, 0.04), distEdge * uRedTint * 0.36);
      }

      gl_FragColor = vec4(col, base.a);
    }
  `,
};

// Reusable zero-GC math helpers
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _aimEuler = new THREE.Euler(0, 0, 0, 'YXZ');
const _colDay = new THREE.Color();
const _colDusk = new THREE.Color();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _raycaster = new THREE.Raycaster();
const _centerNDC = new THREE.Vector2(0, 0);
const _shelterRec: ShelterRecognitionResult = {
  inShelter: false,
  shelter: null,
  protection: null,
  damageMultiplier: 1,
};

interface ActiveProjectile {
  kind: 'grenade' | 'bolt' | 'hand_grenade';
  grenadeId?: GrenadeId;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  obj: THREE.Object3D;
  life: number;
  fuse?: number;
  impactExplode?: boolean;
  dmg?: number;
  blastRadius?: number;
}

export const GameCanvas = React.forwardRef<GameEngineHandle, GameCanvasProps>(
  (
    {
      difficulty,
      primaryWeapon,
      meleeWeapon,
      dogName,
      baseDateMs,
      initialSave,
      isPaused,
      bodycamEnabled,
      graphicsQuality,
      quests,
      attachments,
      ownedAccessories,
      money,
      carryWeight,
      maxCarryWeight = MAX_CARRY_WEIGHT,
      storyFlags,
      onHudUpdate,
      onOpenNpcDialogue,
      onOpenBunkerStash,
      onLootCollected,
      onUnlockLore,
      onNotify,
      onQuestEvent,
      onPlayerDeath,
    },
    ref
  ) => {
    const mountRef = useRef<HTMLDivElement | null>(null);

    // Live mutable refs so React prop changes never rebuild the WebGL scene
    const pausedRef = useRef(isPaused);
    pausedRef.current = isPaused;

    const bodycamRef = useRef(bodycamEnabled);
    bodycamRef.current = bodycamEnabled;

    const graphicsQualityRef = useRef<GraphicsQuality>(graphicsQuality);
    graphicsQualityRef.current = graphicsQuality;

    const questsRef = useRef(quests);
    questsRef.current = quests;

    const attachmentsRef = useRef(attachments);
    attachmentsRef.current = attachments;

    const ownedAccessoriesRef = useRef(ownedAccessories);
    ownedAccessoriesRef.current = ownedAccessories;

    const moneyRef = useRef(money);
    moneyRef.current = money;

    const weightRef = useRef({ carryWeight, maxCarryWeight });
    weightRef.current = { carryWeight, maxCarryWeight };

    const storyFlagsRef = useRef(storyFlags);
    storyFlagsRef.current = storyFlags;

    const initialWeaponId = initialSave?.primaryWeapon ?? primaryWeapon;
    const activeWeaponRef = useRef<WeaponId>(initialWeaponId);

    const callbacksRef = useRef({
      onHudUpdate,
      onOpenNpcDialogue,
      onOpenBunkerStash,
      onLootCollected,
      onUnlockLore,
      onNotify,
      onQuestEvent,
      onPlayerDeath,
    });
    callbacksRef.current = {
      onHudUpdate,
      onOpenNpcDialogue,
      onOpenBunkerStash,
      onLootCollected,
      onUnlockLore,
      onNotify,
      onQuestEvent,
      onPlayerDeath,
    };

    const graphicsApplyRef = useRef<((q: GraphicsQuality) => void) | null>(null);
    useEffect(() => {
      graphicsApplyRef.current?.(graphicsQuality);
    }, [graphicsQuality]);

    // Mutable simulation state
    const simRef = useRef({
      pos: new THREE.Vector3(
        initialSave?.playerPos.x ?? 0,
        initialSave?.playerPos.y ?? -14,
        initialSave?.playerPos.z ?? 2.8
      ),
      velY: 0,
      yaw: initialSave?.playerYaw ?? 0,
      pitch: initialSave?.playerPitch ?? -0.05,
      camYaw: initialSave?.playerYaw ?? 0,
      camPitch: initialSave?.playerPitch ?? -0.05,
      camRoll: 0,
      grounded: true,
      crouching: false,
      sprinting: false,
      aiming: false,
      firing: false,
      equipped: 'primary' as EquipSlot,
      hp: initialSave?.hp ?? 100,
      stamina: initialSave?.stamina ?? 100,
      warmth: initialSave?.warmth ?? 92,
      fatigue: initialSave?.fatigue ?? 0,
      hunger: initialSave?.hunger ?? 92,
      thirst: initialSave?.thirst ?? 90,
      radiation: initialSave?.radiation ?? 0,
      armor: initialSave?.armor ?? 85,
      battery: initialSave?.battery ?? 95,
      flashlightOn: initialSave?.flashlightOn ?? true,
      gasMaskOn: initialSave?.gasMaskOn ?? false,
      detectorActive: true,
      magAmmo:
        initialSave?.magAmmo ??
        getEffectiveMagSize(WEAPONS[initialWeaponId], sanitizeAttachmentsForWeapon(initialWeaponId, attachments)),
      reserveAmmo:
        initialSave?.reserveAmmo ??
        WEAPONS[initialWeaponId].startTotalAmmo - WEAPONS[initialWeaponId].magSize,
      vogAmmo: initialSave?.vogAmmo ?? 3,
      grenades: { ...INITIAL_GRENADES, ...(initialSave?.grenades ?? {}) } as Record<GrenadeId, number>,
      activeGrenadeType: (initialSave?.activeGrenadeType ?? 'f1') as GrenadeId,
      inGameSeconds: initialSave?.inGameSeconds ?? 0,
      baseDateMs:
        initialSave?.baseDateMs ??
        baseDateMs ??
        SEASON_START_OPTIONS[0].baseDateMs,
      reloading: false,
      reloadTimer: 0,
      reloadStageIdx: 0,
      fireCooldown: 0,
      meleeSwingTimer: 0,
      recoilPitch: 0,
      recoilKickZ: 0,
      muzzleFlashTimer: 0,
      hitMarkerTimer: 0,
      damageFlashTimer: 0,
      bloodSplatterTimer: 0,
      sleepFadeTimer: 0,
      nightVisionLevel: 0,
      geigerTimer: 0,
      detectorTimer: 0,
      footstepTimer: 0,
      weather: 'cloudy' as WeatherType,
      weatherTimer: 45,
      lightningFlash: 0,
      emissionPhase: 'calm' as EmissionPhase,
      emissionTimer: 75,
      emissionCount: initialSave?.emissionCount ?? 0,
      emissionRedTint: 0,
      emissionDistortion: 0,
      breathTimer: 0,
      exhaustWarned: false,
      siviyHiddenHandled: Boolean(initialSave?.storyFlags?.completed_siviy_quest),
      factoryKills: 0,
      exitedBunkerOnce: !!initialSave && initialSave.playerPos.y > -5,
      reachedFreedomOnce: false,
      reachedChnppOnce: false,
      dead: false,
    });

    const inputRef = useRef({
      keys: {} as Record<string, boolean>,
      joyX: 0,
      joyY: 0,
      touchSprint: false,
      buttonSprint: false,
      draggingLook: false,
      freeLookActive: false,
      pointerXNorm: 0,
      lastMouseX: -1,
      lastMouseY: -1,
    });

    const rigRefs = useRef<{
      primaryRig: ViewWeaponRig | null;
      meleeRig: THREE.Group | null;
      boltMesh: THREE.Group | null;
      viewAnchor: THREE.Group | null;
      texPack: ZoneTexturePack | null;
      camera: THREE.PerspectiveCamera | null;
      scene: THREE.Scene | null;
      world: BuiltWorld | null;
      projectiles: ActiveProjectile[];
      interactCandidate: {
        prompt: string;
        type: 'npc' | 'loot' | 'dog' | 'hatch' | 'corpse' | 'stash' | 'bunker_stash' | 'sleep';
        subKind?: 'mutant' | 'hostile';
        id: string;
      } | null;
    }>({
      primaryRig: null,
      meleeRig: null,
      boltMesh: null,
      viewAnchor: null,
      texPack: null,
      camera: null,
      scene: null,
      world: null,
      projectiles: [],
      interactCandidate: null,
    });

    useEffect(() => {
      rigRefs.current.primaryRig?.setAttachments(
        sanitizeAttachmentsForWeapon(activeWeaponRef.current, attachments)
      );
    }, [attachments]);

    const disposeWeaponRig = (rig: ViewWeaponRig) => {
      rig.root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
    };

    const disposeObjectGroup = (obj: THREE.Object3D) => {
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const m = child as THREE.Mesh;
          m.geometry?.dispose();
          if (Array.isArray(m.material)) {
            m.material.forEach((mat) => mat.dispose());
          } else {
            m.material?.dispose();
          }
        }
      });
    };

    const switchWeaponInternal = (weaponId: WeaponId, silent = false) => {
      const spec = WEAPONS[weaponId];
      if (!spec) return;
      activeWeaponRef.current = weaponId;
      const cleanAtt = sanitizeAttachmentsForWeapon(weaponId, attachmentsRef.current);
      const effMag = getEffectiveMagSize(spec, cleanAtt);
      const s = simRef.current;
      s.reloading = false;
      s.reloadTimer = 0;
      s.fireCooldown = 0;
      s.aiming = false;
      s.equipped = 'primary';
      s.magAmmo = effMag;
      s.reserveAmmo = Math.max(spec.startTotalAmmo - effMag, effMag * 3);

      const { viewAnchor, texPack, primaryRig } = rigRefs.current;
      if (viewAnchor && texPack) {
        if (primaryRig) {
          viewAnchor.remove(primaryRig.root);
          disposeWeaponRig(primaryRig);
        }
        const nextRig = buildViewWeapon(weaponId, texPack);
        nextRig.setAttachments(cleanAtt);
        nextRig.root.position.set(0.22, -0.22, -0.34);
        nextRig.root.visible = true;
        viewAnchor.add(nextRig.root);
        rigRefs.current.primaryRig = nextRig;
      }

      audioEngine.ensureInit();
      audioEngine.playReloadStage('bolt');
      if (!silent) {
        callbacksRef.current.onNotify('Арсенал', `Екіпіровано: ${spec.name}`, 'system');
      }
    };

    const startReload = () => {
      const s = simRef.current;
      if (s.reloading || s.equipped !== 'primary') return;
      const spec = WEAPONS[activeWeaponRef.current];
      const cleanAtt = sanitizeAttachmentsForWeapon(activeWeaponRef.current, attachmentsRef.current);
      const effMag = getEffectiveMagSize(spec, cleanAtt);
      if (s.magAmmo >= effMag || s.reserveAmmo <= 0) return;
      s.reloading = true;
      s.reloadTimer = spec.reloadDurationSec;
      s.reloadStageIdx = 0;
      audioEngine.playReloadStage('mag_out');
    };

    const handleInteract = () => {
      const cand = rigRefs.current.interactCandidate;
      const world = rigRefs.current.world;
      if (!cand || !world) return;

      if (cand.type === 'hatch') {
        const hatch = world.hatches.find((h) => h.id === cand.id);
        if (hatch) {
          simRef.current.pos.set(hatch.destX, hatch.destY, hatch.destZ);
          simRef.current.velY = 0;
          audioEngine.playReloadStage('bolt');
          if (hatch.id === 'exit_bunker' && !simRef.current.exitedBunkerOnce) {
            simRef.current.exitedBunkerOnce = true;
            callbacksRef.current.onQuestEvent('exit_bunker');
            callbacksRef.current.onNotify(
              'Рація · Загальний канал',
              'Ти вийшов на поверхню. Прямуй дорогами та дороговказами на південний захід до Бази «Волі».',
              'quest'
            );
          }
        }
      } else if (cand.type === 'dog') {
        const dog = world.dogs.find((d) => d.id === cand.id);
        if (dog) {
          audioEngine.playDogBark(dog.isPuppy);
          callbacksRef.current.onNotify(
            dog.name,
            dog.isPuppy
              ? `${dog.name} радісно виляє хвостом і тикається носом у твою долоню!`
              : 'Барік привітно гавкає й махає білим хвостом біля ніг Кобри.',
            'system'
          );
        }
      } else if (cand.type === 'bunker_stash') {
        if (document.pointerLockElement) {
          document.exitPointerLock?.();
        }
        callbacksRef.current.onOpenBunkerStash();
      } else if (cand.type === 'npc') {
        callbacksRef.current.onOpenNpcDialogue(cand.id);
      } else if (cand.type === 'loot') {
        if (cand.id === 'siviy_note') {
          callbacksRef.current.onUnlockLore('lore_siviy_note');
          audioEngine.playReloadStage('mag_in');
          callbacksRef.current.onNotify(
            'Записка Сивого',
            '«Ти думаєш, що Зона тебе впустила? Ні. Вона просто ще не вирішила, що з тобою робити.»',
            'quest'
          );
          return;
        }
        const loot = world.loots.find((l) => l.id === cand.id);
        if (loot && !loot.collected) {
          loot.collected = true;
          loot.mesh.visible = false;
          if (loot.reward.weaponId && WEAPONS[loot.reward.weaponId]) {
            switchWeaponInternal(loot.reward.weaponId, true);
          }
          if (loot.reward.ammo) simRef.current.reserveAmmo += loot.reward.ammo;
          if (loot.reward.vogAmmo) simRef.current.vogAmmo += loot.reward.vogAmmo;
          if (loot.reward.loreUnlock) {
            callbacksRef.current.onUnlockLore(loot.reward.loreUnlock);
          }
          audioEngine.playReloadStage('mag_in');
          callbacksRef.current.onLootCollected(loot.reward);
          const weaponNotice = loot.reward.weaponId
            ? ` · Отримано зброю: ${WEAPONS[loot.reward.weaponId].name}`
            : '';
          const moneyNotice = loot.reward.money ? ` · +${loot.reward.money} RU` : '';
          callbacksRef.current.onNotify(
            'Знахідка',
            `Обшукано: ${loot.label}${weaponNotice}${moneyNotice}`,
            loot.reward.weaponId || loot.reward.loreUnlock ? 'quest' : 'system'
          );
        }
      } else if (cand.type === 'stash') {
        const st = world.stashes.find((item) => item.id === cand.id);
        if (st && !st.collected) {
          st.collected = true;
          st.revealed = true;
          st.mesh.visible = false;
          if (st.reward.weaponId && WEAPONS[st.reward.weaponId]) {
            switchWeaponInternal(st.reward.weaponId, true);
          }
          if (st.reward.ammo) simRef.current.reserveAmmo += st.reward.ammo;
          if (st.reward.vogAmmo) simRef.current.vogAmmo += st.reward.vogAmmo;
          audioEngine.playCashRegister();
          callbacksRef.current.onLootCollected(st.reward);
          const extras: string[] = [];
          if (st.reward.money) extras.push(`+${st.reward.money} RU`);
          if (st.reward.itemName) extras.push(st.reward.itemName);
          if (st.reward.ammo) extras.push(`+${st.reward.ammo} патр.`);
          if (st.reward.vogAmmo) extras.push(`+${st.reward.vogAmmo} ВОГ`);
          callbacksRef.current.onNotify(
            'Схованку знайдено!',
            `${st.label}: ${extras.join(', ')}`,
            'quest'
          );
        }
      } else if (cand.type === 'sleep') {
        const s = simRef.current;
        s.inGameSeconds += (6 * 3600) / GAME_TIME_SCALE;
        s.fatigue = 0;
        s.exhaustWarned = false;
        s.stamina = 100;
        s.hp = Math.min(100, s.hp + 28);
        s.warmth = Math.min(100, s.warmth + 45);
        s.hunger = Math.max(15, s.hunger - 10);
        s.thirst = Math.max(15, s.thirst - 12);
        s.sleepFadeTimer = 1.65;
        audioEngine.ensureInit();
        audioEngine.playSleepTransition();
        callbacksRef.current.onNotify(
          'Відпочинок (6 год)',
          'Ви міцно виспались. Втому знято, витривалість відновлено на 100%.',
          'system'
        );
      } else if (cand.type === 'corpse') {
        if (cand.subKind === 'hostile') {
          const h = world.hostiles.find((item) => item.id === cand.id);
          if (h && !h.alive && !h.looted) {
            h.looted = true;
            if (h.reward.ammo) simRef.current.reserveAmmo += h.reward.ammo;
            if (h.reward.vogAmmo) simRef.current.vogAmmo += h.reward.vogAmmo;
            audioEngine.playReloadStage('mag_in');
            callbacksRef.current.onLootCollected(h.reward);
            const extras: string[] = [];
            if (h.reward.money) extras.push(`+${h.reward.money} RU`);
            if (h.reward.itemName) extras.push(h.reward.itemName);
            if (h.reward.ammo) extras.push(`+${h.reward.ammo} патр.`);
            if (h.reward.vogAmmo) extras.push(`+${h.reward.vogAmmo} ВОГ`);
            callbacksRef.current.onNotify(
              `Обшук (${h.faction})`,
              `${h.name}: ${extras.join(', ') || 'порожньо'}`,
              'system'
            );
            const nextStash = world.stashes.find((st) => !st.revealed && !st.collected);
            if (nextStash && Math.random() < 0.45) {
              nextStash.revealed = true;
              audioEngine.playStashPing();
              callbacksRef.current.onNotify(
                'КПК противника · Схованка',
                `Розшифровано координати: ${nextStash.label}`,
                'quest'
              );
            }
          }
        } else if (cand.subKind === 'mutant') {
          const mut = world.mutants.find((m) => m.id === cand.id);
          if (mut && !mut.alive && !mut.looted) {
            mut.looted = true;
            const ammoGain =
              mut.type === 'giant' || mut.type === 'chimera'
                ? 16
                : mut.type === 'bloodsucker' || mut.type === 'controller'
                  ? 12
                  : 5;
            simRef.current.reserveAmmo += ammoGain;
            audioEngine.playReloadStage('mag_in');
            const reward =
              mut.type === 'bloodsucker' || mut.type === 'controller' || mut.type === 'chimera'
                ? {
                    itemId: 'mutant_tentacles',
                    itemName: 'Трофей мутанта',
                    itemCount: 1,
                    ammo: ammoGain,
                    money: mut.type === 'chimera' || mut.type === 'controller' ? 280 : 120,
                  }
                : mut.type === 'giant'
                  ? {
                      itemId: 'medkit_army',
                      itemName: 'Армійська аптечка',
                      itemCount: 1,
                      ammo: ammoGain,
                      money: 300,
                    }
                  : {
                      itemId: 'bandage',
                      itemName: 'Бинт стерильний',
                      itemCount: 1,
                      ammo: ammoGain,
                    };
            callbacksRef.current.onLootCollected(reward);
            callbacksRef.current.onNotify(
              'Обшук мутанта',
              `Знайдено: ${reward.itemName} + ${ammoGain} патр.`,
              'system'
            );
          }
        } else {
          const corpse = world.corpses.find((c) => c.id === cand.id);
          if (corpse && !corpse.looted) {
            corpse.looted = true;
            if (corpse.reward.weaponId && WEAPONS[corpse.reward.weaponId]) {
              switchWeaponInternal(corpse.reward.weaponId, true);
            }
            if (corpse.reward.ammo) simRef.current.reserveAmmo += corpse.reward.ammo;
            if (corpse.reward.vogAmmo) simRef.current.vogAmmo += corpse.reward.vogAmmo;
            audioEngine.playReloadStage('mag_in');
            callbacksRef.current.onLootCollected(corpse.reward);
            const extras: string[] = [];
            if (corpse.reward.weaponId) extras.push(WEAPONS[corpse.reward.weaponId].name);
            if (corpse.reward.itemName) extras.push(corpse.reward.itemName);
            if (corpse.reward.ammo) extras.push(`+${corpse.reward.ammo} патр.`);
            if (corpse.reward.vogAmmo) extras.push(`+${corpse.reward.vogAmmo} ВОГ`);
            callbacksRef.current.onNotify(
              'Обшук трупа',
              `${corpse.label}: ${extras.join(', ') || 'порожньо'}`,
              corpse.reward.weaponId ? 'quest' : 'system'
            );

            // Chance to recover stash coordinates from fallen stalker's PDA
            const nextStash = world.stashes.find((st) => !st.revealed && !st.collected);
            if (nextStash) {
              nextStash.revealed = true;
              audioEngine.playStashPing();
              callbacksRef.current.onNotify(
                'КПК загиблого · Схованка',
                `Отримано координати схованки: ${nextStash.label}`,
                'quest'
              );
            }
          }
        }
      }
    };

    const fireGrenade = () => {
      const s = simRef.current;
      const { camera, scene, projectiles } = rigRefs.current;
      const cleanAtt = sanitizeAttachmentsForWeapon(activeWeaponRef.current, attachmentsRef.current);
      if (
        !camera ||
        !scene ||
        s.equipped !== 'primary' ||
        cleanAtt.underbarrel !== 'gp25' ||
        !WEAPONS[activeWeaponRef.current].supportsGp25 ||
        s.vogAmmo <= 0 ||
        s.reloading
      ) {
        return;
      }
      s.vogAmmo -= 1;
      s.recoilPitch += 0.055;
      audioEngine.playGrenadeLaunch();

      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      const startPos = camera.position.clone().addScaledVector(dir, 0.7);
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 8, 8),
        new THREE.MeshStandardMaterial({ color: 0x3f4a3c, metalness: 0.6, roughness: 0.4 })
      );
      mesh.position.copy(startPos);
      scene.add(mesh);

      projectiles.push({
        kind: 'grenade',
        pos: startPos,
        vel: dir.multiplyScalar(28).add(new THREE.Vector3(0, 3.2, 0)),
        obj: mesh,
        life: 5,
        dmg: 185,
        blastRadius: 9.5,
      });
    };

    const throwHandGrenade = () => {
      const s = simRef.current;
      const { camera, scene, projectiles } = rigRefs.current;
      if (!camera || !scene || pausedRef.current || s.dead) return;
      const gId = s.activeGrenadeType;
      if ((s.grenades[gId] ?? 0) <= 0) {
        const alt = (['f1', 'rgd5', 'rgn6'] as GrenadeId[]).find((id) => (s.grenades[id] ?? 0) > 0);
        if (!alt) {
          callbacksRef.current.onNotify('Гранати', 'Немає гранат у підсумку!', 'warning');
          return;
        }
        s.activeGrenadeType = alt;
      }
      const kind = s.activeGrenadeType;
      const spec = GRENADE_SPECS[kind];
      s.grenades[kind] = Math.max(0, (s.grenades[kind] ?? 0) - 1);
      audioEngine.ensureInit();
      audioEngine.playGrenadePinThrow();

      _aimEuler.set(s.pitch, s.yaw, 0, 'YXZ');
      const dir = new THREE.Vector3(0, 0, -1).applyEuler(_aimEuler).normalize();
      const startPos = camera.position.clone().addScaledVector(dir, 0.65);
      const obj = buildGrenadeModel(kind);
      obj.position.copy(startPos);
      obj.scale.setScalar(1.35);
      scene.add(obj);

      projectiles.push({
        kind: 'hand_grenade',
        grenadeId: kind,
        pos: startPos,
        vel: dir.multiplyScalar(spec.throwSpeed).add(new THREE.Vector3(0, 4.1, 0)),
        obj,
        life: spec.fuseSec > 0 ? spec.fuseSec + 0.1 : 6.0,
        fuse: spec.fuseSec,
        impactExplode: spec.impactTrigger,
        dmg: spec.damage,
        blastRadius: spec.radius,
      });
    };

    const cycleGrenade = () => {
      const order: GrenadeId[] = ['f1', 'rgd5', 'rgn6'];
      const curIdx = order.indexOf(simRef.current.activeGrenadeType);
      const next = order[(curIdx + 1) % order.length];
      simRef.current.activeGrenadeType = next;
      audioEngine.ensureInit();
      audioEngine.playReloadStage('mag_in');
      callbacksRef.current.onNotify('Граната', `Обрано: ${GRENADE_SPECS[next].name}`, 'system');
    };

    const throwBolt = () => {
      const { camera, scene, projectiles } = rigRefs.current;
      if (!camera || !scene) return;
      audioEngine.playMeleeSwing();
      const dir = new THREE.Vector3();
      camera.getWorldDirection(dir);
      const startPos = camera.position.clone().addScaledVector(dir, 0.6);
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.09, 6),
        new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.85, roughness: 0.3 })
      );
      mesh.position.copy(startPos);
      scene.add(mesh);
      projectiles.push({
        kind: 'bolt',
        pos: startPos,
        vel: dir.multiplyScalar(17).add(new THREE.Vector3(0, 2.5, 0)),
        obj: mesh,
        life: 6,
      });
    };

    useImperativeHandle(ref, () => ({
      setJoystick: (dx, dy) => {
        inputRef.current.joyX = dx;
        inputRef.current.joyY = dy;
      },
      setTouchSprint: (sprinting) => {
        inputRef.current.touchSprint = sprinting;
      },
      toggleSprint: () => {
        const isOverweight =
          weightRef.current.carryWeight > weightRef.current.maxCarryWeight;
        if (isOverweight || simRef.current.stamina <= 3 || simRef.current.fatigue >= 80) {
          inputRef.current.buttonSprint = false;
          return;
        }
        inputRef.current.buttonSprint = !inputRef.current.buttonSprint;
      },
      addLookDelta: (dx, dy) => {
        if (pausedRef.current || simRef.current.dead) return;
        const sens = simRef.current.aiming ? 0.0024 : 0.0042;
        simRef.current.yaw -= dx * sens;
        simRef.current.pitch = THREE.MathUtils.clamp(
          simRef.current.pitch - dy * sens,
          -1.35,
          1.35
        );
      },
      triggerFireStart: () => {
        audioEngine.ensureInit();
        simRef.current.firing = true;
      },
      triggerFireEnd: () => {
        simRef.current.firing = false;
      },
      triggerGrenade: fireGrenade,
      throwHandGrenade,
      cycleGrenade,
      selectGrenade: (id) => {
        simRef.current.activeGrenadeType = id;
      },
      giveGrenades: (kind, count) => {
        simRef.current.grenades[kind] = (simRef.current.grenades[kind] ?? 0) + count;
      },
      triggerReload: startReload,
      triggerJump: () => {
        if (simRef.current.grounded && simRef.current.stamina > 5) {
          simRef.current.velY = 6.2;
          simRef.current.grounded = false;
          simRef.current.stamina = Math.max(0, simRef.current.stamina - 3);
        }
      },
      toggleCrouch: () => {
        simRef.current.crouching = !simRef.current.crouching;
      },
      toggleAim: () => {
        simRef.current.aiming = !simRef.current.aiming;
      },
      toggleFlashlight: () => {
        if (simRef.current.battery > 0) {
          simRef.current.flashlightOn = !simRef.current.flashlightOn;
          audioEngine.playReloadStage('mag_out');
        }
      },
      toggleGasMask: () => {
        simRef.current.gasMaskOn = !simRef.current.gasMaskOn;
        audioEngine.playReloadStage('mag_in');
      },
      toggleDetector: () => {
        simRef.current.detectorActive = !simRef.current.detectorActive;
      },
      triggerInteract: handleInteract,
      equipSlot: (slot) => {
        if (simRef.current.reloading) return;
        simRef.current.equipped = slot;
        simRef.current.aiming = false;
      },
      switchWeapon: (weaponId) => {
        switchWeaponInternal(weaponId, false);
      },
      setAttachments: (att) => {
        rigRefs.current.primaryRig?.setAttachments(att);
      },
      repairArmor: () => {
        simRef.current.armor = 100;
      },
      applyVitalsEffect: (eff) => {
        const s = simRef.current;
        if (eff.hp) s.hp = Math.min(100, s.hp + eff.hp);
        if (eff.hunger) s.hunger = Math.min(100, s.hunger + eff.hunger);
        if (eff.thirst) s.thirst = Math.min(100, s.thirst + eff.thirst);
        if (eff.radiation) s.radiation = Math.max(0, s.radiation + eff.radiation);
        if (eff.stamina) s.stamina = Math.min(100, s.stamina + eff.stamina);
        if (eff.battery) s.battery = Math.min(100, s.battery + eff.battery);
        if (eff.warmth) s.warmth = Math.min(100, s.warmth + eff.warmth);
        if (eff.fatigue) {
          s.fatigue = THREE.MathUtils.clamp(s.fatigue + eff.fatigue, 0, 100);
          if (s.fatigue < 80) s.exhaustWarned = false;
        }
      },
      giveSupplies: (opts) => {
        const s = simRef.current;
        if (opts.hp) s.hp = Math.min(100, s.hp + opts.hp);
        if (opts.ammo) s.reserveAmmo += opts.ammo;
        if (opts.vogAmmo) s.vogAmmo += opts.vogAmmo;
      },
      skipGameHours: (hours) => {
        simRef.current.inGameSeconds += (hours * 3600) / GAME_TIME_SCALE;
      },
      getSaveSnapshot: () => {
        const s = simRef.current;
        const world = rigRefs.current.world;
        const inOldBunker = s.pos.y <= -21;
        const inStartBunker = s.pos.y < -5 && !inOldBunker;
        const loc = WORLD_LOCATIONS.find(
          (l) =>
            l.id !== 'start_bunker' &&
            l.id !== 'old_bunker' &&
            Math.hypot(s.pos.x - l.x, s.pos.z - l.z) < l.radius
        );
        return {
          primaryWeapon: activeWeaponRef.current,
          playerPos: { x: s.pos.x, y: s.pos.y, z: s.pos.z },
          playerYaw: s.yaw,
          playerPitch: s.pitch,
          hp: s.hp,
          stamina: s.stamina,
          warmth: s.warmth,
          fatigue: s.fatigue,
          hunger: s.hunger,
          thirst: s.thirst,
          radiation: s.radiation,
          armor: s.armor,
          battery: s.battery,
          gasMaskOn: s.gasMaskOn,
          flashlightOn: s.flashlightOn,
          magAmmo: s.magAmmo,
          reserveAmmo: s.reserveAmmo,
          vogAmmo: s.vogAmmo,
          grenades: { ...s.grenades },
          activeGrenadeType: s.activeGrenadeType,
          inGameSeconds: s.inGameSeconds,
          baseDateMs: s.baseDateMs,
          locationName: inOldBunker
            ? 'Старий бункер'
            : inStartBunker
              ? 'Початковий бункер'
              : loc?.name ?? 'Периметр Зони',
          emissionCount: s.emissionCount,
          revealedStashes:
            world?.stashes.filter((st) => st.revealed).map((st) => st.id) ?? [],
          collectedStashes:
            world?.stashes.filter((st) => st.collected).map((st) => st.id) ?? [],
        };
      },
    }));

    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      // Software-WebGL detection
      const isSoftwareGl = (() => {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      })();

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
      );
      renderer.setSize(container.clientWidth, container.clientHeight);
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      container.appendChild(renderer.domElement);

      const handleContextLost = (e: Event) => e.preventDefault();
      renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

      const scene = new THREE.Scene();
      const skyColor = new THREE.Color(0x3a433d);
      const targetSkyColor = new THREE.Color(0x3a433d);
      scene.background = skyColor;
      scene.fog = new THREE.FogExp2(0x3a433d, 0.0045);

      // Studio / Sky Environment Reflection via RoomEnvironment
      const pmrem = new THREE.PMREMGenerator(renderer);
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(
        74,
        container.clientWidth / container.clientHeight,
        0.08,
        1100
      );
      camera.rotation.order = 'YXZ';
      scene.add(camera);

      // Balanced 3-point outdoor lighting (<= 3 shadow casters)
      const hemi = new THREE.HemisphereLight(0x88999c, 0x3b382c, 0.68);
      scene.add(hemi);

      const sunLight = new THREE.DirectionalLight(0xffcb99, 1.35);
      sunLight.position.set(60, 75, 45);
      sunLight.castShadow = !isSoftwareGl;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.near = 5;
      sunLight.shadow.camera.far = 260;
      const d = 75;
      sunLight.shadow.camera.left = -d;
      sunLight.shadow.camera.right = d;
      sunLight.shadow.camera.top = d;
      sunLight.shadow.camera.bottom = -d;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.02;
      scene.add(sunLight);

      // Player Tactical Flashlight (attached to camera)
      const flashlight = new THREE.SpotLight(
        0xfff2d6,
        5.5,
        48,
        Math.PI / 5.2,
        0.45,
        1.4
      );
      flashlight.position.set(0.15, -0.05, -0.1);
      flashlight.target.position.set(0, -0.1, -12);
      camera.add(flashlight);
      camera.add(flashlight.target);

      // Procedural Textures & World
      const texPack = createZoneTexturePack(renderer);
      const world = buildZoneWorld(
        scene,
        texPack,
        dogName,
        DIFFICULTIES[difficulty].lootMult
      );
      world.setSeasonVisuals(
        getSeasonFromDate(
          new Date(
            simRef.current.baseDateMs +
              simRef.current.inGameSeconds * 1000 * GAME_TIME_SCALE
          )
        ).id
      );

      // Restore saved Stashes, Siviy state, and ChNPP glow pillar
      if (initialSave?.revealedStashes) {
        for (const st of world.stashes) {
          if (initialSave.revealedStashes.includes(st.id)) {
            st.revealed = true;
          }
        }
      }
      if (initialSave?.collectedStashes) {
        for (const st of world.stashes) {
          if (initialSave.collectedStashes.includes(st.id)) {
            st.collected = true;
            st.revealed = true;
            st.mesh.visible = false;
          }
        }
      }
      if (initialSave?.storyFlags?.completed_siviy_quest) {
        const siviyNpc = world.npcs.find((n) => n.id === 'siviy');
        if (siviyNpc) {
          siviyNpc.visible = false;
          siviyNpc.actor.root.visible = false;
        }
        world.siviyNoteMesh.visible = true;
      }
      if ((initialSave?.emissionCount ?? 0) > 0) {
        world.chnppGlowGroup.visible = true;
      }

      // View Weapons attached to Camera
      const viewAnchor = new THREE.Group();
      camera.add(viewAnchor);

      const primaryRig = buildViewWeapon(activeWeaponRef.current, texPack);
      primaryRig.setAttachments(
        sanitizeAttachmentsForWeapon(activeWeaponRef.current, attachmentsRef.current)
      );
      primaryRig.root.position.set(0.22, -0.22, -0.34);
      viewAnchor.add(primaryRig.root);

      const meleeRig = buildMeleeWeapon(meleeWeapon, texPack);
      meleeRig.position.set(0.28, -0.24, -0.38);
      meleeRig.visible = false;
      viewAnchor.add(meleeRig);

      // Bolt mesh in hand
      const boltGroup = new THREE.Group();
      const boltMesh = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.025, 0.09, 8),
        new THREE.MeshStandardMaterial({ color: 0xa1a1aa, metalness: 0.85, roughness: 0.25 })
      );
      boltMesh.rotation.z = Math.PI / 3;
      boltGroup.add(boltMesh);
      boltGroup.position.set(0.22, -0.2, -0.35);
      boltGroup.visible = false;
      viewAnchor.add(boltGroup);

      rigRefs.current = {
        primaryRig,
        meleeRig,
        boltMesh: boltGroup,
        viewAnchor,
        texPack,
        camera,
        scene,
        world,
        projectiles: [],
        interactCandidate: null,
      };

      let composer: EffectComposer | null = null;
      let bloomPass: UnrealBloomPass | null = null;
      let emissionPass: ShaderPass | null = null;

      // Pooled Blood Droplets, Ground Blood Decals & Explosion Flash VFX
      const bloodDropGeo = new THREE.SphereGeometry(0.048, 5, 5);
      const bloodDropMat = new THREE.MeshStandardMaterial({
        color: 0x7f1d1d,
        roughness: 0.35,
        metalness: 0.1,
      });
      const bloodDrops = Array.from({ length: 48 }, () => {
        const m = new THREE.Mesh(bloodDropGeo, bloodDropMat);
        m.visible = false;
        scene.add(m);
        return { mesh: m, vel: new THREE.Vector3(), life: 0 };
      });
      let bloodDropCursor = 0;

      const bloodPoolGeo = new THREE.CircleGeometry(0.55, 10);
      const bloodPoolMat = new THREE.MeshBasicMaterial({
        map: texPack.bloodSplat,
        color: 0x991b1b,
        transparent: true,
        opacity: 0.88,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const bloodPools = Array.from({ length: 36 }, () => {
        const m = new THREE.Mesh(bloodPoolGeo, bloodPoolMat);
        m.rotation.x = -Math.PI / 2;
        m.visible = false;
        scene.add(m);
        return m;
      });
      let bloodPoolCursor = 0;

      const blastFlashGeo = new THREE.SphereGeometry(1, 14, 14);
      const blastFlashMat = new THREE.MeshBasicMaterial({
        color: 0xfb923c,
        transparent: true,
        opacity: 0,
      });
      const blastFlashMesh = new THREE.Mesh(blastFlashGeo, blastFlashMat);
      blastFlashMesh.visible = false;
      scene.add(blastFlashMesh);
      let blastFlashTimer = 0;

      const spawnBloodEffect = (hitPos: THREE.Vector3, count = 8, spawnPool = true) => {
        audioEngine.playBloodHit();
        for (let i = 0; i < count; i++) {
          const drop = bloodDrops[bloodDropCursor % bloodDrops.length];
          bloodDropCursor++;
          drop.mesh.position.copy(hitPos);
          drop.mesh.visible = true;
          drop.vel.set(
            (Math.random() - 0.5) * 4.5,
            1.2 + Math.random() * 2.8,
            (Math.random() - 0.5) * 4.5
          );
          drop.life = 0.55 + Math.random() * 0.45;
        }
        if (spawnPool) {
          const pool = bloodPools[bloodPoolCursor % bloodPools.length];
          bloodPoolCursor++;
          const gy =
            hitPos.y <= -21 ? -28 : hitPos.y < -5 ? -14 : groundHeightAt(hitPos.x, hitPos.z);
          pool.position.set(
            hitPos.x + (Math.random() - 0.5) * 0.4,
            gy + 0.04,
            hitPos.z + (Math.random() - 0.5) * 0.4
          );
          pool.rotation.z = Math.random() * Math.PI * 2;
          const sc = 0.75 + Math.random() * 0.75;
          pool.scale.set(sc, sc, 1);
          pool.visible = true;
        }
      };

      const applyGraphicsSettings = (quality: GraphicsQuality) => {
        if (isSoftwareGl) {
          renderer.setPixelRatio(1);
          renderer.shadowMap.enabled = false;
          sunLight.castShadow = false;
          return;
        }
        const dprCap = quality === 'low' ? 1 : quality === 'medium' ? 1.5 : 2;
        const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
        renderer.setPixelRatio(dpr);
        renderer.shadowMap.enabled = quality !== 'low';
        sunLight.castShadow = quality !== 'low';
        const targetShadow = quality === 'ultra' ? 2048 : 1024;
        if (sunLight.shadow.mapSize.x !== targetShadow) {
          sunLight.shadow.mapSize.set(targetShadow, targetShadow);
          sunLight.shadow.map?.dispose();
          sunLight.shadow.map = null;
        }
        if (composer) {
          composer.setPixelRatio(dpr);
        }
        if (bloomPass) {
          bloomPass.enabled = quality !== 'low';
          bloomPass.strength = quality === 'ultra' ? 0.36 : 0.18;
          bloomPass.radius = quality === 'ultra' ? 0.55 : 0.35;
          bloomPass.threshold = quality === 'ultra' ? 0.78 : 0.88;
        }
        if (emissionPass) {
          emissionPass.uniforms.uGrade.value = quality === 'ultra' ? 1.0 : quality === 'medium' ? 0.55 : 0.0;
        }
      };
      graphicsApplyRef.current = applyGraphicsSettings;

      if (!isSoftwareGl) {
        composer = new EffectComposer(renderer);
        composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        composer.setSize(container.clientWidth, container.clientHeight);
        composer.addPass(new RenderPass(scene, camera));
        bloomPass = new UnrealBloomPass(
          new THREE.Vector2(container.clientWidth, container.clientHeight),
          0.36,
          0.55,
          0.78
        );
        composer.addPass(bloomPass);
        emissionPass = new ShaderPass(EmissionPostShader);
        composer.addPass(emissionPass);
        composer.addPass(new OutputPass());
        applyGraphicsSettings(graphicsQualityRef.current);
        renderer.compile(scene, camera);
      } else {
        applyGraphicsSettings('low');
      }

      // Desktop Keyboard & Mouse Handlers (PointerLock + Drag fallback)
      const onKeyDown = (e: KeyboardEvent) => {
        inputRef.current.keys[e.code] = true;
        if (pausedRef.current || simRef.current.dead) return;
        if (e.code === 'KeyR') startReload();
        if (e.code === 'KeyF') {
          if (simRef.current.battery > 0) {
            simRef.current.flashlightOn = !simRef.current.flashlightOn;
          }
        }
        if (e.code === 'KeyG') {
          simRef.current.gasMaskOn = !simRef.current.gasMaskOn;
        }
        if (e.code === 'KeyE') handleInteract();
        if (e.code === 'KeyC' || e.code === 'ControlLeft') {
          simRef.current.crouching = !simRef.current.crouching;
        }
        if (e.code === 'Space' && simRef.current.grounded && simRef.current.stamina > 5) {
          simRef.current.velY = 6.2;
          simRef.current.grounded = false;
          simRef.current.stamina = Math.max(0, simRef.current.stamina - 3);
        }
        if (e.code === 'Escape') {
          inputRef.current.freeLookActive = false;
          inputRef.current.draggingLook = false;
        }
        if (e.code === 'Digit1') simRef.current.equipped = 'primary';
        if (e.code === 'Digit2') simRef.current.equipped = 'melee';
        if (e.code === 'Digit3') simRef.current.equipped = 'bolt';
        if (e.code === 'Digit4') cycleGrenade();
        if (e.code === 'KeyT') throwHandGrenade();
        if (e.code === 'KeyV') fireGrenade();
      };
      const onKeyUp = (e: KeyboardEvent) => {
        inputRef.current.keys[e.code] = false;
      };

      const onMouseDown = (e: MouseEvent) => {
        if (pausedRef.current || simRef.current.dead) return;
        audioEngine.ensureInit();
        inputRef.current.freeLookActive = true;
        inputRef.current.lastMouseX = e.clientX;
        inputRef.current.lastMouseY = e.clientY;
        if (e.button === 0) {
          // Request pointer lock on desktop canvas click (graceful fallback if iframe blocks pointer lock)
          if (document.pointerLockElement !== renderer.domElement) {
            try {
              const maybePromise = renderer.domElement.requestPointerLock?.() as
                | Promise<void>
                | undefined;
              if (maybePromise && typeof maybePromise.catch === 'function') {
                maybePromise.catch(() => {});
              }
            } catch {
              // ignore in sandboxed iframe
            }
          }
          inputRef.current.draggingLook = true;
          simRef.current.firing = true;
        } else if (e.button === 2) {
          inputRef.current.draggingLook = true;
          simRef.current.aiming = true;
        } else if (e.button === 1) {
          inputRef.current.draggingLook = true;
        }
      };

      const onMouseUp = (e: MouseEvent) => {
        if (e.button === 0) {
          simRef.current.firing = false;
        } else if (e.button === 2) {
          simRef.current.aiming = false;
        }
        if ((e.buttons & 7) === 0) {
          inputRef.current.draggingLook = false;
        }
      };

      const onMouseMove = (e: MouseEvent) => {
        if (pausedRef.current || simRef.current.dead) {
          inputRef.current.lastMouseX = e.clientX;
          inputRef.current.lastMouseY = e.clientY;
          inputRef.current.pointerXNorm = 0;
          return;
        }
        const sens = simRef.current.aiming ? 0.002 : 0.0032;
        if (document.pointerLockElement === renderer.domElement) {
          simRef.current.yaw -= e.movementX * sens;
          simRef.current.pitch = THREE.MathUtils.clamp(
            simRef.current.pitch - e.movementY * sens,
            -1.35,
            1.35
          );
          return;
        }

        const prevX = inputRef.current.lastMouseX;
        const prevY = inputRef.current.lastMouseY;
        inputRef.current.lastMouseX = e.clientX;
        inputRef.current.lastMouseY = e.clientY;

        const w = window.innerWidth || 1;
        inputRef.current.pointerXNorm = (e.clientX / w) * 2 - 1;

        const onCanvas = e.target === renderer.domElement;
        const canLook = inputRef.current.draggingLook || onCanvas;
        if (!canLook) return;

        let dx = 0;
        let dy = 0;
        if (prevX >= 0 && prevY >= 0) {
          dx = e.clientX - prevX;
          dy = e.clientY - prevY;
        } else if (e.movementX || e.movementY) {
          dx = e.movementX;
          dy = e.movementY;
        }
        // Guard against large teleport jumps when cursor re-enters viewport
        if (Math.abs(dx) > 120 || Math.abs(dy) > 120) return;

        simRef.current.yaw -= dx * sens;
        simRef.current.pitch = THREE.MathUtils.clamp(
          simRef.current.pitch - dy * sens,
          -1.35,
          1.35
        );
      };

      const onPointerLeaveWindow = () => {
        inputRef.current.lastMouseX = -1;
        inputRef.current.lastMouseY = -1;
        inputRef.current.pointerXNorm = 0;
        inputRef.current.draggingLook = false;
      };

      const onContextMenu = (e: MouseEvent) => e.preventDefault();

      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      renderer.domElement.addEventListener('mousedown', onMouseDown);
      window.addEventListener('mouseup', onMouseUp);
      window.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseleave', onPointerLeaveWindow);
      renderer.domElement.addEventListener('contextmenu', onContextMenu);

      const onResize = () => {
        if (!container) return;
        camera.aspect = container.clientWidth / container.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(container.clientWidth, container.clientHeight);
        if (composer) {
          composer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
          composer.setSize(container.clientWidth, container.clientHeight);
        }
      };
      window.addEventListener('resize', onResize);

      // Helper: Resolve Horizontal Collision against World Colliders
      const resolveCollisions = (pos: THREE.Vector3, radius: number) => {
        if (pos.y <= -21) {
          // Inside Old Bunker under Factory
          pos.x = THREE.MathUtils.clamp(
            pos.x,
            ZONE_COORDS.factory.x - 8.2,
            ZONE_COORDS.factory.x + 8.2
          );
          pos.z = THREE.MathUtils.clamp(
            pos.z,
            ZONE_COORDS.factory.z - 10.2,
            ZONE_COORDS.factory.z + 10.2
          );
          return;
        }
        if (pos.y < -5) {
          // Inside starting bunker room bounds (-6.3 .. 6.3)
          pos.x = THREE.MathUtils.clamp(pos.x, -6.1, 6.1);
          pos.z = THREE.MathUtils.clamp(pos.z, -6.1, 6.1);
          return;
        }
        const worldLimit = WORLD_HALF_SIZE - 16;
        pos.x = THREE.MathUtils.clamp(pos.x, -worldLimit, worldLimit);
        pos.z = THREE.MathUtils.clamp(pos.z, -worldLimit, worldLimit);

        for (let i = 0; i < world.colliders.length; i++) {
          const c = world.colliders[i];
          if (pos.y > c.maxY) continue;
          if (
            c.rotY !== undefined &&
            c.rotY !== 0 &&
            c.cx !== undefined &&
            c.cz !== undefined &&
            c.halfW !== undefined &&
            c.halfD !== undefined
          ) {
            const cos = Math.cos(c.rotY);
            const sin = Math.sin(c.rotY);
            const dxw = pos.x - c.cx;
            const dzw = pos.z - c.cz;
            const lx = dxw * cos - dzw * sin;
            const lz = dxw * sin + dzw * cos;
            const closestLx = THREE.MathUtils.clamp(lx, -c.halfW, c.halfW);
            const closestLz = THREE.MathUtils.clamp(lz, -c.halfD, c.halfD);
            const dlx = lx - closestLx;
            const dlz = lz - closestLz;
            const distSq = dlx * dlx + dlz * dlz;
            if (distSq < radius * radius) {
              if (distSq > 1e-6) {
                const dist = Math.sqrt(distSq);
                const push = (radius - dist) / dist;
                const plx = dlx * push;
                const plz = dlz * push;
                pos.x += plx * cos + plz * sin;
                pos.z += -plx * sin + plz * cos;
              } else {
                const penX = c.halfW - Math.abs(lx);
                const penZ = c.halfD - Math.abs(lz);
                let plx = 0;
                let plz = 0;
                if (penX < penZ) {
                  plx = (lx >= 0 ? 1 : -1) * (penX + radius);
                } else {
                  plz = (lz >= 0 ? 1 : -1) * (penZ + radius);
                }
                pos.x += plx * cos + plz * sin;
                pos.z += -plx * sin + plz * cos;
              }
            }
            continue;
          }
          const closestX = THREE.MathUtils.clamp(pos.x, c.minX, c.maxX);
          const closestZ = THREE.MathUtils.clamp(pos.z, c.minZ, c.maxZ);
          const dx = pos.x - closestX;
          const dz = pos.z - closestZ;
          const distSq = dx * dx + dz * dz;
          if (distSq < radius * radius && distSq > 1e-6) {
            const dist = Math.sqrt(distSq);
            const push = (radius - dist) / dist;
            pos.x += dx * push;
            pos.z += dz * push;
          }
        }
      };

      // Helper: Resolve PDA date/time & season (24 in-game hours = 10 real minutes via GAME_TIME_SCALE)
      const getCurrentGameState = (elapsedSec: number, baseMs: number) => {
        const cur = new Date(baseMs + elapsedSec * 1000 * GAME_TIME_SCALE);
        const dd = String(cur.getDate()).padStart(2, '0');
        const mm = String(cur.getMonth() + 1).padStart(2, '0');
        const yyyy = cur.getFullYear();
        const hh = String(cur.getHours()).padStart(2, '0');
        const min = String(cur.getMinutes()).padStart(2, '0');
        const hourFloat = cur.getHours() + cur.getMinutes() / 60;
        const season = getSeasonFromDate(cur);
        return {
          formatted: `${dd}.${mm}.${yyyy} ${hh}:${min}`,
          hourFloat,
          season,
        };
      };

      // Helper: Perform Ballistic Shot or Melee Strike
      const performAttack = () => {
        const s = simRef.current;
        if (s.reloading) return;

        // Compute true aim ray from weapon lead yaw/pitch (so bodycam weapon turns accurately hit targets)
        const setAimRay = (ndcX = 0, ndcY = 0) => {
          if (bodycamRef.current) {
            _aimEuler.set(
              s.pitch + s.recoilPitch + ndcY * 0.45,
              s.yaw - ndcX * 0.45,
              0,
              'YXZ'
            );
            _vecB.set(0, 0, -1).applyEuler(_aimEuler).normalize();
            _raycaster.set(camera.position, _vecB);
          } else {
            _centerNDC.set(ndcX, ndcY);
            _raycaster.setFromCamera(_centerNDC, camera);
            _centerNDC.set(0, 0);
          }
        };

        if (s.equipped === 'bolt') {
          if (s.fireCooldown <= 0) {
            s.fireCooldown = 0.45;
            throwBolt();
          }
          return;
        }

        if (s.equipped === 'melee') {
          if (s.fireCooldown > 0) return;
          const mSpec = MELEE_WEAPONS[meleeWeapon];
          s.fireCooldown = mSpec.cooldownMs / 1000;
          s.meleeSwingTimer = 0.28;
          audioEngine.playMeleeSwing();

          setAimRay(0, 0);
          _raycaster.far = mSpec.range;
          for (const mut of world.mutants) {
            if (!mut.alive) continue;
            const hits = _raycaster.intersectObject(mut.actor.root, true);
            if (hits.length > 0) {
              mut.hp -= mSpec.damage;
              s.hitMarkerTimer = 0.16;
              spawnBloodEffect(hits[0].point, 9, true);
              if (mut.hp <= 0) handleMutantDeath(mut);
              break;
            }
          }
          for (const h of world.hostiles) {
            if (!h.alive) continue;
            const hits = _raycaster.intersectObject(h.actor.root, true);
            if (hits.length > 0) {
              h.hp -= mSpec.damage;
              s.hitMarkerTimer = 0.16;
              spawnBloodEffect(hits[0].point, 9, true);
              if (h.hp <= 0) handleHostileDeath(h);
              break;
            }
          }
          return;
        }

        // Firearm (all Zone weapons)
        const curWeaponId = activeWeaponRef.current;
        const spec = WEAPONS[curWeaponId];
        const cooldownSec = spec.fireRateMs / 1000;
        if (s.fireCooldown > 0) return;

        if (s.magAmmo <= 0) {
          startReload();
          return;
        }
        s.magAmmo -= 1;

        const cleanAtt = sanitizeAttachmentsForWeapon(curWeaponId, attachmentsRef.current);
        s.fireCooldown = cooldownSec;
        const suppressed =
          cleanAtt.muzzle === 'suppressor' ||
          cleanAtt.muzzle === 'heavy_supp' ||
          Boolean(spec.integratedSuppressor);
        audioEngine.playShot(curWeaponId, suppressed);

        const recoilMult =
          (cleanAtt.muzzle === 'compensator' ? 0.7 : cleanAtt.muzzle === 'heavy_supp' ? 0.78 : 1.0) *
          (cleanAtt.underbarrel === 'grip' ? 0.78 : 1.0);

        s.muzzleFlashTimer = cleanAtt.muzzle === 'heavy_supp' ? 0.012 : suppressed ? 0.02 : 0.055;
        s.recoilPitch += spec.recoil * recoilMult * (s.aiming ? 0.58 : 1);
        s.recoilKickZ =
          spec.breakAction || spec.category === 'shotgun' || spec.category === 'sniper'
            ? 0.09
            : 0.055;

        // Raycast hit detection (multi-pellet for shotguns)
        const aimSpreadMult =
          cleanAtt.optic === 'acog'
            ? 0.28
            : cleanAtt.optic === 'night'
              ? 0.3
              : cleanAtt.optic === 'spcu'
                ? 0.32
                : cleanAtt.optic === 'okp7'
                  ? 0.34
                  : cleanAtt.optic === 'kobra'
                    ? 0.38
                    : 0.42;
        const hipSpreadMult = cleanAtt.underbarrel === 'laser' ? 0.62 : 1.0;
        const stabilityMult =
          (cleanAtt.muzzle === 'compensator' ? 0.85 : cleanAtt.muzzle === 'heavy_supp' ? 0.82 : 1.0) *
          (cleanAtt.underbarrel === 'grip' ? 0.85 : 1.0);
        const spread =
          spec.spread * (s.aiming ? aimSpreadMult : hipSpreadMult) * stabilityMult;
        for (let p = 0; p < spec.pellets; p++) {
          setAimRay((Math.random() - 0.5) * spread, (Math.random() - 0.5) * spread);
          _raycaster.far = spec.range;

          let hitTarget = false;
          for (const mut of world.mutants) {
            if (!mut.alive) continue;
            const hits = _raycaster.intersectObject(mut.actor.root, true);
            if (hits.length > 0) {
              mut.hp -= spec.damage;
              s.hitMarkerTimer = 0.16;
              spawnBloodEffect(hits[0].point, p === 0 ? 7 : 3, p === 0);
              if (mut.hp <= 0) handleMutantDeath(mut);
              hitTarget = true;
              break;
            }
          }
          if (!hitTarget) {
            for (const h of world.hostiles) {
              if (!h.alive) continue;
              const hits = _raycaster.intersectObject(h.actor.root, true);
              if (hits.length > 0) {
                h.hp -= spec.damage;
                s.hitMarkerTimer = 0.16;
                spawnBloodEffect(hits[0].point, p === 0 ? 7 : 3, p === 0);
                if (h.hp <= 0) handleHostileDeath(h);
                break;
              }
            }
          }
        }
      };

      const handleHostileDeath = (h: (typeof world.hostiles)[number]) => {
        h.alive = false;
        h.muzzleTimer = 0;
        if (h.actor.muzzleFlash) h.actor.muzzleFlash.visible = false;
        h.actor.root.rotation.z = Math.PI / 2;
        h.actor.root.position.y += 0.15;
      };

      const handleMutantDeath = (mut: (typeof world.mutants)[number]) => {
        mut.alive = false;
        mut.actor.root.rotation.z = Math.PI / 2;
        mut.actor.root.position.y += 0.15;
        if (mut.zoneTag === 'factory') {
          simRef.current.factoryKills += 1;
          if (simRef.current.factoryKills >= 3) {
            callbacksRef.current.onQuestEvent('factory_kill');
            callbacksRef.current.onNotify(
              'КПК · Завдання',
              'Завод зачищено! Повертайся до командира Кобри.',
              'quest'
            );
          }
        }
      };

      const explodeAt = (center: THREE.Vector3, maxDmg = 185, radius = 9.5) => {
        audioEngine.playExplosion();
        blastFlashMesh.position.copy(center);
        blastFlashMesh.scale.setScalar(0.8);
        blastFlashMesh.visible = true;
        blastFlashTimer = 0.34;
        for (const mut of world.mutants) {
          if (!mut.alive) continue;
          const dMut = Math.hypot(mut.x - center.x, mut.z - center.z);
          if (dMut < radius) {
            const blastDmg = maxDmg * (1 - dMut / (radius + 0.5));
            mut.hp -= blastDmg;
            simRef.current.hitMarkerTimer = 0.25;
            spawnBloodEffect(new THREE.Vector3(mut.x, mut.y + 0.7, mut.z), 10, true);
            if (mut.hp <= 0) handleMutantDeath(mut);
          }
        }
        for (const h of world.hostiles) {
          if (!h.alive) continue;
          const dH = Math.hypot(h.x - center.x, h.z - center.z);
          if (dH < radius) {
            const blastDmg = maxDmg * (1 - dH / (radius + 0.5));
            h.hp -= blastDmg;
            simRef.current.hitMarkerTimer = 0.25;
            spawnBloodEffect(new THREE.Vector3(h.x, h.y + 0.9, h.z), 10, true);
            if (h.hp <= 0) handleHostileDeath(h);
          }
        }
      };

      // Main Game Loop
      const clock = new THREE.Clock();
      let frameId = 0;
      let hudThrottle = 0;
      let disposed = false;

      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      };

      const tick = () => {
        if (disposed) return;
        const dt = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsedTime();
        const s = simRef.current;

        const gameTimeState = getCurrentGameState(s.inGameSeconds, s.baseDateMs);
        world.setSeasonVisuals(gameTimeState.season.id);

        if (!pausedRef.current && !s.dead) {
          s.inGameSeconds += dt;

          // 1. Weather & Atmospheric Sky Cycle
          s.weatherTimer -= dt;
          if (s.weatherTimer <= 0) {
            const weathers: WeatherType[] = ['cloudy', 'rain', 'storm', 'fog'];
            s.weather = weathers[Math.floor(Math.random() * weathers.length)];
            s.weatherTimer = 40 + Math.random() * 45;
            if (s.weather === 'storm' && !gameTimeState.season.isWinter) {
              audioEngine.playThunder();
              s.lightningFlash = 1.0;
            }
          }
          // 1b. Emission (Викид) Lifecycle & 3D Shelter Recognition
          const inOldBunker = s.pos.y <= -21;
          const inStartBunker = s.pos.y < -5 && !inOldBunker;
          const isIndoors = s.pos.y < -5;

          recognizeShelterAt(s.pos.x, s.pos.y, s.pos.z, world.shelterZones, _shelterRec);
          const inShelter = _shelterRec.inShelter || isIndoors;
          const shelterDamageMult = isIndoors ? 0 : _shelterRec.damageMultiplier;

          if (s.exitedBunkerOnce || s.emissionPhase !== 'calm') {
            s.emissionTimer -= dt;
            if (s.emissionPhase === 'calm' && s.emissionTimer <= 0) {
              s.emissionPhase = 'pre_warning';
              s.emissionTimer = 22;
              audioEngine.playEmissionRumble();
              audioEngine.playGeigerClick();
              callbacksRef.current.onNotify(
                'Дозиметр · Тривога',
                'Аномальна активність зростає! Небо темніє — шукай укриття, насувається Викид!',
                'warning'
              );
            } else if (s.emissionPhase === 'pre_warning') {
              if (Math.random() < dt * 1.8) audioEngine.playGeigerClick();
              if (s.emissionTimer <= 0) {
                s.emissionPhase = 'active';
                s.emissionTimer = 26;
                s.lightningFlash = 1.0;
                audioEngine.playThunder();
                audioEngine.playEmissionRumble();
                callbacksRef.current.onNotify(
                  'ВИКИД!',
                  'Почався Викид! Негайно сховайся в будинку, бункері чи тунелі!',
                  'warning'
                );
              }
            } else if (s.emissionPhase === 'active') {
              if (Math.random() < dt * 0.55) {
                s.lightningFlash = 1.0;
                audioEngine.playThunder();
                audioEngine.playEmissionRumble();
              }
              if (shelterDamageMult > 0) {
                s.radiation = Math.min(100, s.radiation + dt * 4.2 * shelterDamageMult);
                s.hp -= dt * 7.2 * shelterDamageMult * DIFFICULTIES[difficulty].enemyDamageMult;
                s.damageFlashTimer = Math.max(
                  s.damageFlashTimer,
                  shelterDamageMult >= 1 ? 0.14 : 0.06
                );
                if (Math.random() < dt * 5 * shelterDamageMult) audioEngine.playGeigerClick();
              }
              if (s.emissionTimer <= 0) {
                s.emissionPhase = 'aftermath';
                s.emissionTimer = 16;
                s.emissionCount += 1;

                // Shift anomalies across the Zone after Emission (never inside bases/start)
                for (const anom of world.anomalies) {
                  const angle = (s.emissionCount * 2.1 + anom.baseX) % (Math.PI * 2);
                  const shiftR = 6 + (Math.abs(anom.baseZ) % 8);
                  const nx = anom.baseX + Math.cos(angle) * shiftR;
                  const nz = anom.baseZ + Math.sin(angle) * shiftR;
                  if (
                    Math.hypot(nx - ZONE_COORDS.freedom.x, nz - ZONE_COORDS.freedom.z) > 75 &&
                    Math.hypot(nx - ZONE_COORDS.duty.x, nz - ZONE_COORDS.duty.z) > 75 &&
                    Math.hypot(nx - ZONE_COORDS.startSurface.x, nz - ZONE_COORDS.startSurface.z) > 36
                  ) {
                    anom.x = nx;
                    anom.z = nz;
                    anom.y = groundHeightAt(nx, nz);
                    anom.mesh.position.set(nx, anom.y + 0.15, nz);
                  }
                }

                // Respawn mutants & hostile squads back in the Zone
                for (const mut of world.mutants) {
                  if (!mut.alive) {
                    mut.alive = true;
                    mut.looted = false;
                    mut.hp = mut.maxHp;
                    mut.x = mut.homeX;
                    mut.z = mut.homeZ;
                    mut.y = groundHeightAt(mut.x, mut.z);
                    mut.actor.root.rotation.z = 0;
                    mut.actor.root.position.set(mut.x, mut.y, mut.z);
                  }
                }
                for (const h of world.hostiles) {
                  if (!h.alive) {
                    h.alive = true;
                    h.looted = false;
                    h.hp = h.maxHp;
                    h.x = h.homeX;
                    h.z = h.homeZ;
                    h.y = groundHeightAt(h.x, h.z);
                    h.actor.root.rotation.z = 0;
                    h.actor.root.position.set(h.x, h.y, h.z);
                  }
                }

                // Reveal mysterious blue/cyan glow above ChNPP Sarcophagus!
                world.chnppGlowGroup.visible = true;
                if (s.emissionCount === 1) {
                  callbacksRef.current.onUnlockLore('lore_heart_of_zone');
                  callbacksRef.current.onNotify(
                    'ЧАЕС · Світіння',
                    'Викид минув. Аномалії змістилися, а над ЧАЕС спалахнув стовп світла («Серце Зони»).',
                    'quest'
                  );
                } else {
                  callbacksRef.current.onNotify(
                    'Викид завершився',
                    'Небо прояснюється, але аномалії та мутанти в Зоні змінилися.',
                    'system'
                  );
                }
              }
            } else if (s.emissionPhase === 'aftermath' && s.emissionTimer <= 0) {
              s.emissionPhase = 'calm';
              s.emissionTimer = 180;
            }
          }

          const isWinter = gameTimeState.season.isWinter;
          const rainInt = isWinter
            ? s.emissionPhase === 'active'
              ? 0.55
              : 0.14
            : s.emissionPhase === 'active'
              ? 1
              : s.weather === 'storm'
                ? 1
                : s.weather === 'rain'
                  ? 0.65
                  : 0.1;
          audioEngine.setWeatherIntensity(rainInt, isIndoors);

          if (!isWinter && s.weather === 'storm' && Math.random() < dt * 0.12) {
            audioEngine.playThunder();
            s.lightningFlash = 1.0;
          }
          s.lightningFlash = Math.max(0, s.lightningFlash - dt * 2.8);

          // Animate Rain (Spring/Summer/Autumn) OR Snowfall (Winter) around player
          world.rainSystem.visible =
            !isIndoors &&
            !isWinter &&
            (s.weather === 'rain' || s.weather === 'storm' || s.emissionPhase === 'active');
          if (world.rainSystem.visible) {
            world.rainSystem.position.set(s.pos.x, s.pos.y, s.pos.z);
            const rPos = world.rainSystem.geometry.attributes.position as THREE.BufferAttribute;
            for (let i = 0; i < rPos.count; i++) {
              let ry = rPos.getY(i) - dt * (s.emissionPhase === 'active' ? 25 : 19);
              if (ry < -1) ry = 22;
              rPos.setY(i, ry);
            }
            rPos.needsUpdate = true;
          }

          world.snowSystem.visible = !isIndoors && isWinter;
          if (world.snowSystem.visible) {
            world.snowSystem.position.set(s.pos.x, s.pos.y, s.pos.z);
            const sPos = world.snowSystem.geometry.attributes.position as THREE.BufferAttribute;
            const blizzard = s.weather === 'storm' || s.emissionPhase === 'active';
            const fallSpeed = blizzard ? 4.9 : 2.35;
            const driftSpeed = blizzard ? 2.4 : 0.85;
            for (let i = 0; i < sPos.count; i++) {
              let sx = sPos.getX(i) + Math.sin(elapsed * 0.9 + i * 0.37) * dt * driftSpeed;
              let sy = sPos.getY(i) - dt * fallSpeed;
              let sz = sPos.getZ(i) + Math.cos(elapsed * 0.75 + i * 0.29) * dt * (driftSpeed * 0.65);
              if (sy < -1) sy = 25;
              if (sx > 34) sx = -34;
              if (sx < -34) sx = 34;
              if (sz > 34) sz = -34;
              if (sz < -34) sz = 34;
              sPos.setX(i, sx);
              sPos.setY(i, sy);
              sPos.setZ(i, sz);
            }
            sPos.needsUpdate = true;
          }

          world.ashSystem.visible = !isIndoors;
          if (world.ashSystem.visible) {
            world.ashSystem.position.set(s.pos.x, s.pos.y, s.pos.z);
            const aPos = world.ashSystem.geometry.attributes.position as THREE.BufferAttribute;
            const windBoost = s.emissionPhase === 'active' ? 3.5 : 1;
            for (let i = 0; i < aPos.count; i++) {
              let ax = aPos.getX(i) + Math.sin(elapsed * 0.7 + i) * dt * 0.45 * windBoost;
              let ay = aPos.getY(i) - dt * 0.38;
              if (ay < 0) ay = 11.5;
              if (ax > 35) ax = -35;
              if (ax < -35) ax = 35;
              aPos.setX(i, ax);
              aPos.setY(i, ay);
            }
            aPos.needsUpdate = true;
          }

          // Pulse red aviation warning beacons & ChNPP glow beam
          const beaconOn = Math.sin(elapsed * 4.2) > 0;
          for (const bm of world.beaconMeshes) {
            bm.visible = beaconOn;
          }
          if (world.chnppGlowGroup.visible) {
            world.chnppGlowGroup.rotation.y += dt * 0.55;
          }

          // Dynamic Day/Night Solar Cycle & Seasonal Sky/Fog
          const hr = gameTimeState.hourFloat;
          let dayFactor = 0;
          if (hr >= 5 && hr < 7.5) {
            dayFactor = (hr - 5) / 2.5;
          } else if (hr >= 7.5 && hr < 18) {
            dayFactor = 1;
          } else if (hr >= 18 && hr < 20.5) {
            dayFactor = 1 - (hr - 18) / 2.5;
          }
          const duskFactor =
            hr >= 5 && hr < 8
              ? Math.sin(((hr - 5) / 3) * Math.PI)
              : hr >= 17.5 && hr < 20.5
                ? Math.sin(((hr - 17.5) / 3) * Math.PI)
                : 0;

          if (s.emissionPhase === 'active') {
            targetSkyColor.setHex(0x6e1010);
          } else if (s.emissionPhase === 'pre_warning') {
            targetSkyColor.setHex(0x221b1c);
          } else if (s.emissionPhase === 'aftermath') {
            targetSkyColor.setHex(0x3b2c39);
          } else {
            const nightHex = isWinter ? 0x151e27 : 0x0d1216;
            const dayHex =
              gameTimeState.season.id === 'winter'
                ? 0x8ea0ad
                : gameTimeState.season.id === 'autumn'
                  ? 0x575c51
                  : gameTimeState.season.id === 'spring'
                    ? 0x566970
                    : 0x4b5b52;
            _colDay.setHex(dayHex);
            targetSkyColor.setHex(nightHex).lerp(_colDay, dayFactor);
            if (duskFactor > 0.02) {
              _colDusk.setHex(isWinter ? 0x5d4c55 : 0x5e4537);
              targetSkyColor.lerp(_colDusk, duskFactor * 0.45);
            }
          }
          skyColor.lerp(targetSkyColor, dt * 1.4);
          (scene.fog as THREE.FogExp2).color.copy(skyColor);

          const fogDensity =
            s.emissionPhase === 'active'
              ? 0.0085
              : s.weather === 'fog'
                ? 0.0092
                : s.weather === 'storm'
                  ? 0.0062
                  : isWinter
                    ? 0.0046
                    : 0.0038;
          (scene.fog as THREE.FogExp2).density = THREE.MathUtils.lerp(
            (scene.fog as THREE.FogExp2).density,
            fogDensity,
            dt * 1.5
          );
          const sunAngle = ((hr - 6) / 14) * Math.PI;
          sunLight.position.set(
            Math.cos(sunAngle) * 85,
            Math.max(16, Math.sin(sunAngle) * 90),
            45
          );
          sunLight.color.setHex(
            s.emissionPhase === 'active'
              ? 0xff4d3b
              : isWinter
                ? 0xdcebf7
                : duskFactor > 0.35
                  ? 0xffa66b
                  : dayFactor < 0.15
                    ? 0x6e85a8
                    : 0xffcb99
          );
          const baseSunInt = s.emissionPhase === 'active' ? 1.5 : 0.24 + dayFactor * 1.15;
          sunLight.intensity = baseSunInt + s.lightningFlash * 2.5;
          hemi.color.setHex(
            s.emissionPhase === 'active'
              ? 0xc2413b
              : isWinter
                ? 0xb5c6d4
                : 0x88999c
          );
          hemi.groundColor.setHex(isWinter ? 0xb4c6d6 : 0x3b382c);
          hemi.intensity = 0.28 + dayFactor * 0.52;

          // 2. Player Movement (Keyboard WASD + Independent Left Virtual Joystick)
          const keys = inputRef.current.keys;
          let moveForward =
            (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) -
            (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0);
          let moveRight =
            (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) -
            (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0);

          moveForward -= inputRef.current.joyY;
          moveRight += inputRef.current.joyX;

          const inputLen = Math.hypot(moveForward, moveRight);
          if (inputLen > 1) {
            moveForward /= inputLen;
            moveRight /= inputLen;
          }

          const isOverweight =
            weightRef.current.carryWeight > weightRef.current.maxCarryWeight;
          const isExhausted = s.fatigue >= 80;
          if (isExhausted && !s.exhaustWarned) {
            s.exhaustWarned = true;
            callbacksRef.current.onNotify(
              'Виснаження',
              'Ти надто втомлений для бігу! Випий гарячого чаю, енергетик або виспись на ліжку.',
              'warning'
            );
          } else if (!isExhausted) {
            s.exhaustWarned = false;
          }

          const wantsSprint =
            (keys['ShiftLeft'] ||
              keys['ShiftRight'] ||
              inputRef.current.touchSprint ||
              inputRef.current.buttonSprint) &&
            moveForward > 0.25 &&
            !s.crouching &&
            !s.aiming &&
            !isOverweight &&
            !isExhausted;
          s.sprinting = wantsSprint && s.stamina > 2;
          if (isOverweight || isExhausted || s.stamina <= 1.5 || s.crouching || s.aiming) {
            inputRef.current.buttonSprint = false;
          }

          if (s.sprinting) {
            s.stamina = Math.max(0, s.stamina - dt * 2.1);
            s.fatigue = Math.min(100, s.fatigue + dt * 0.78);
          } else {
            s.stamina = Math.min(100, s.stamina + dt * 18);
            s.fatigue = Math.min(100, s.fatigue + dt * (isOverweight ? 0.56 : 0.36));
          }

          // Smooth edge-turn when freeLookActive is used without pointer lock so 360° turning works seamlessly
          if (
            document.pointerLockElement !== renderer.domElement &&
            inputRef.current.freeLookActive &&
            Math.abs(inputRef.current.pointerXNorm) > 0.92
          ) {
            const edgeFactor =
              (Math.abs(inputRef.current.pointerXNorm) - 0.92) / 0.08;
            s.yaw -=
              Math.sign(inputRef.current.pointerXNorm) * edgeFactor * dt * 2.1;
          }

          // Heavy breathing audio when stamina drops below 20%
          if (s.stamina < 20) {
            s.breathTimer -= dt;
            if (s.breathTimer <= 0) {
              audioEngine.playHeavyBreathing(1.15 - s.stamina / 25);
              s.breathTimer = 1.25 + (s.stamina / 20) * 0.4;
            }
          } else {
            s.breathTimer = 0.08;
          }

          const weightMoveFactor = isOverweight ? 0.62 : isExhausted ? 0.8 : 1.0;
          const baseSpeed =
            (s.crouching ? 3.2 : s.sprinting ? 11.2 : 5.6) * weightMoveFactor;
          _forward.set(-Math.sin(s.yaw), 0, -Math.cos(s.yaw));
          _right.set(Math.cos(s.yaw), 0, -Math.sin(s.yaw));

          _vecA
            .set(0, 0, 0)
            .addScaledVector(_forward, moveForward * baseSpeed * dt)
            .addScaledVector(_right, moveRight * baseSpeed * dt);

          s.pos.x += _vecA.x;
          s.pos.z += _vecA.z;
          resolveCollisions(s.pos, 0.42);

          // Vertical gravity & ground height (including Old Bunker y=-28 and Start Bunker y=-14)
          const floorY = inOldBunker
            ? -28
            : inStartBunker
              ? -14
              : groundHeightAt(s.pos.x, s.pos.z);
          s.velY -= 18 * dt;
          s.pos.y += s.velY * dt;
          if (s.pos.y <= floorY) {
            s.pos.y = floorY;
            s.velY = 0;
            s.grounded = true;
          }

          // Footsteps (dynamic surface: wood floor, concrete, or grass)
          if (inputLen > 0.15 && s.grounded) {
            const paceMult = s.sprinting ? 1.55 : s.crouching ? 0.72 : 1.0;
            s.footstepTimer -= dt * paceMult;
            if (s.footstepTimer <= 0) {
              s.footstepTimer = 0.42;
              const surface = getSurfaceAt(
                s.pos.x,
                s.pos.y,
                s.pos.z,
                world.surfaceZones
              );
              audioEngine.playFootstep(surface, s.sprinting, s.crouching);
            }
          }

          // Camera positioning & Bodycam Lag (weapon leads aim first, bodycam follows smoothly behind)
          const eyeHeight = THREE.MathUtils.lerp(
            camera.position.y - s.pos.y || 1.68,
            s.crouching ? 1.08 : 1.68,
            dt * 12
          );
          const emissionShake =
            s.emissionPhase === 'active' && shelterDamageMult > 0
              ? Math.sin(elapsed * 29) * 0.008 * shelterDamageMult
              : 0;
          s.recoilPitch = THREE.MathUtils.damp(s.recoilPitch, 0, 12, dt);

          if (bodycamRef.current) {
            s.camYaw = THREE.MathUtils.damp(s.camYaw, s.yaw, 9.5, dt);
            s.camPitch = THREE.MathUtils.damp(s.camPitch, s.pitch, 9.5, dt);
            // Clamp bodycam follow lag so rapid 180-turns stay crisp
            s.camYaw = s.yaw + THREE.MathUtils.clamp(s.camYaw - s.yaw, -0.22, 0.22);
            s.camPitch = s.pitch + THREE.MathUtils.clamp(s.camPitch - s.pitch, -0.16, 0.16);
            const targetRoll =
              -moveRight * 0.022 +
              THREE.MathUtils.clamp(s.yaw - s.camYaw, -0.18, 0.18) * 0.12 +
              (inputLen > 0.15 ? Math.sin(elapsed * (s.sprinting ? 11 : 7)) * 0.008 : 0);
            s.camRoll = THREE.MathUtils.damp(s.camRoll, targetRoll, 10, dt);
            const bobY =
              inputLen > 0.15 ? Math.abs(Math.sin(elapsed * (s.sprinting ? 11 : 7.5))) * 0.025 : 0;
            camera.position.set(s.pos.x, s.pos.y + eyeHeight + bobY, s.pos.z);
            camera.rotation.set(
              s.camPitch + s.recoilPitch + emissionShake,
              s.camYaw,
              s.camRoll,
              'YXZ'
            );
            viewAnchor.rotation.set(
              s.pitch - s.camPitch,
              s.yaw - s.camYaw,
              -s.camRoll * 0.45,
              'YXZ'
            );
          } else {
            s.camYaw = s.yaw;
            s.camPitch = s.pitch;
            s.camRoll = 0;
            camera.position.set(s.pos.x, s.pos.y + eyeHeight, s.pos.z);
            camera.rotation.set(s.pitch + s.recoilPitch + emissionShake, s.yaw, 0, 'YXZ');
            viewAnchor.rotation.set(0, 0, 0);
          }

          // ADS FOV zoom (with Bodycam slightly wider angle + Night Vision & OKP-7 optics)
          const curWeaponId = activeWeaponRef.current;
          const curSpec = WEAPONS[curWeaponId];
          const cleanAtt = sanitizeAttachmentsForWeapon(curWeaponId, attachmentsRef.current);
          const hipBaseFov = bodycamRef.current ? 82 : 74;
          const sprintBaseFov = bodycamRef.current ? 87 : 78;
          const targetFov = s.aiming
            ? s.equipped === 'primary'
              ? cleanAtt.optic === 'acog'
                ? 24
                : cleanAtt.optic === 'night'
                  ? 28
                  : cleanAtt.optic === 'spcu'
                    ? 27
                    : cleanAtt.optic === 'okp7'
                      ? 56
                      : cleanAtt.optic === 'kobra'
                        ? 55
                        : curSpec.scopeZoomFov
                          ? Math.max(36, curSpec.scopeZoomFov + 8)
                          : 52
              : 52
            : s.sprinting
              ? sprintBaseFov
              : hipBaseFov;
          if (Math.abs(camera.fov - targetFov) > 0.1) {
            camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 14, dt);
            camera.updateProjectionMatrix();
          }

          // 3. Weapon Visibility, Sway, Recoil & Realistic Multi-Stage Reload Animation
          const curPrimaryRig = rigRefs.current.primaryRig;
          if (curPrimaryRig) {
            curPrimaryRig.root.visible = s.equipped === 'primary';
          }
          meleeRig.visible = s.equipped === 'melee';
          boltGroup.visible = s.equipped === 'bolt';

          s.fireCooldown = Math.max(0, s.fireCooldown - dt);
          s.recoilKickZ = THREE.MathUtils.damp(s.recoilKickZ, 0, 16, dt);
          s.muzzleFlashTimer = Math.max(0, s.muzzleFlashTimer - dt);
          s.hitMarkerTimer = Math.max(0, s.hitMarkerTimer - dt);
          s.damageFlashTimer = Math.max(0, s.damageFlashTimer - dt);
          s.bloodSplatterTimer = Math.max(0, s.bloodSplatterTimer - dt);
          s.sleepFadeTimer = Math.max(0, s.sleepFadeTimer - dt);

          // Update blood droplet particles & blast flash
          for (let i = 0; i < bloodDrops.length; i++) {
            const bd = bloodDrops[i];
            if (bd.life <= 0) continue;
            bd.life -= dt;
            bd.vel.y -= 9.5 * dt;
            bd.mesh.position.addScaledVector(bd.vel, dt);
            if (bd.life <= 0) bd.mesh.visible = false;
          }
          if (blastFlashTimer > 0) {
            blastFlashTimer = Math.max(0, blastFlashTimer - dt);
            const p = 1 - blastFlashTimer / 0.34;
            blastFlashMesh.scale.setScalar(1.2 + p * 7.5);
            blastFlashMat.opacity = (1 - p) * 0.72;
            if (blastFlashTimer <= 0) blastFlashMesh.visible = false;
          }

          if (s.firing) performAttack();

          const activeRig = s.equipped === 'primary' ? curPrimaryRig : null;
          if (activeRig) {
            const flashMat = activeRig.muzzleFlash.material as THREE.MeshBasicMaterial;
            flashMat.opacity = s.muzzleFlashTimer > 0 ? 0.92 : 0;

            const swayX = Math.sin(elapsed * 7.5) * 0.008 * inputLen;
            const swayY = Math.abs(Math.cos(elapsed * 7.5)) * 0.009 * inputLen;
            const targetX = s.aiming ? 0 : 0.22;
            const targetY = s.aiming
              ? s.equipped === 'primary' && cleanAtt.optic !== 'none'
                ? cleanAtt.optic === 'kobra' || cleanAtt.optic === 'okp7'
                  ? -0.14
                  : -0.145
                : -0.125
              : -0.22;
            const targetZ = s.aiming ? -0.24 : -0.34;

            activeRig.root.position.x = THREE.MathUtils.damp(
              activeRig.root.position.x,
              targetX + swayX,
              14,
              dt
            );
            activeRig.root.position.y = THREE.MathUtils.damp(
              activeRig.root.position.y,
              targetY - swayY,
              14,
              dt
            );
            activeRig.root.position.z = targetZ + s.recoilKickZ;

            // Bolt blowback / reset when not reloading
            if (!s.reloading) {
              activeRig.boltGroup.position.z = s.recoilKickZ * 0.7;
              if (curSpec.breakAction) {
                activeRig.magGroup.rotation.x = 0;
              } else {
                activeRig.magGroup.position.y = 0;
              }
              activeRig.weaponPivot.rotation.set(0, 0, 0);
            }
          }

          // Realistic Reload Choreography (Break-action hinge vs magazine/bolt-action)
          if (s.reloading && activeRig) {
            s.reloadTimer -= dt;
            const total = curSpec.reloadDurationSec;
            const p = 1 - Math.max(0, s.reloadTimer) / total;
            const isBreak = Boolean(curSpec.breakAction);

            if (p < 0.35) {
              const k = p / 0.35;
              activeRig.weaponPivot.rotation.set(0.18 * k, -0.22 * k, 0.28 * k);
              if (isBreak) {
                activeRig.magGroup.rotation.x = -0.68 * k;
              } else {
                activeRig.magGroup.position.y = -0.22 * k;
              }
            } else if (p < 0.7) {
              if (s.reloadStageIdx < 1) {
                s.reloadStageIdx = 1;
                audioEngine.playReloadStage('mag_in');
              }
              const k = (p - 0.35) / 0.35;
              activeRig.weaponPivot.rotation.set(0.18, -0.22, 0.28);
              if (isBreak) {
                activeRig.magGroup.rotation.x = -0.68 * (1 - k);
              } else {
                activeRig.magGroup.position.y = -0.22 * (1 - k);
              }
            } else {
              if (s.reloadStageIdx < 2) {
                s.reloadStageIdx = 2;
                audioEngine.playReloadStage('bolt');
              }
              const k = (p - 0.7) / 0.3;
              const boltPull = Math.sin(k * Math.PI) * 0.055;
              activeRig.boltGroup.position.z = boltPull;
              if (isBreak) {
                activeRig.magGroup.rotation.x = 0;
              } else {
                activeRig.magGroup.position.y = 0;
              }
              activeRig.weaponPivot.rotation.set(
                0.18 * (1 - k),
                -0.22 * (1 - k),
                0.28 * (1 - k)
              );
            }

            if (s.reloadTimer <= 0) {
              s.reloading = false;
              activeRig.weaponPivot.rotation.set(0, 0, 0);
              activeRig.magGroup.position.y = 0;
              activeRig.magGroup.rotation.x = 0;
              activeRig.boltGroup.position.z = 0;
              const need = getEffectiveMagSize(curSpec, cleanAtt) - s.magAmmo;
              const take = Math.min(need, s.reserveAmmo);
              s.magAmmo += take;
              s.reserveAmmo -= take;
            }
          }

          // Melee Swing Animation
          if (s.meleeSwingTimer > 0) {
            s.meleeSwingTimer = Math.max(0, s.meleeSwingTimer - dt);
            const t = Math.sin((1 - s.meleeSwingTimer / 0.28) * Math.PI);
            meleeRig.rotation.set(-0.9 * t, 0.8 * t, 0.5 * t);
          } else {
            meleeRig.rotation.set(0, 0, 0);
          }

          // 4. Flashlight & Battery (underbarrel tactical flashlight boosts beam & reduces drain)
          const hasTacLight = cleanAtt.underbarrel === 'flashlight';
          if (s.flashlightOn && s.battery > 0) {
            flashlight.intensity = hasTacLight ? 8.2 : 5.5;
            flashlight.distance = hasTacLight ? 65 : 48;
            s.battery = Math.max(0, s.battery - dt * (hasTacLight ? 0.21 : 0.32));
            if (s.battery === 0) s.flashlightOn = false;
          } else {
            flashlight.intensity = 0;
          }

          // 5. Survival: Hunger, Thirst, Warmth (Winter Freezing!), Radiation & Anomalies
          s.hunger = Math.max(0, s.hunger - dt * 0.07);
          s.thirst = Math.max(0, s.thirst - dt * 0.09);

          let nearCampfire = false;
          for (let ci = 0; ci < world.campfireCoords.length; ci++) {
            const cf = world.campfireCoords[ci];
            if (
              Math.abs(s.pos.y - cf.y) < 4 &&
              Math.hypot(s.pos.x - cf.x, s.pos.z - cf.z) < 7.5
            ) {
              nearCampfire = true;
              break;
            }
          }
          if (isWinter) {
            if (nearCampfire) {
              s.warmth = Math.min(100, s.warmth + dt * 9.5);
            } else if (isIndoors || _shelterRec.protection === 'full') {
              s.warmth = Math.min(100, s.warmth + dt * 4.2);
            } else if (_shelterRec.protection === 'partial') {
              s.warmth = Math.max(0, s.warmth - dt * 0.55);
            } else {
              const windMult = s.weather === 'storm' ? 1.5 : 1.0;
              s.warmth = Math.max(0, s.warmth - dt * 1.25 * windMult);
            }
            if (s.warmth <= 25) {
              s.hp -= dt * (1.2 + (1 - s.warmth / 25) * 1.4);
            }
          } else {
            s.warmth = Math.min(100, s.warmth + dt * (nearCampfire ? 8 : 3));
          }

          let radExposure = 0;
          if (!isIndoors) {
            for (const rz of world.radZones) {
              const dRad = Math.hypot(s.pos.x - rz.x, s.pos.z - rz.z);
              if (dRad < rz.radius) {
                radExposure += rz.intensity * (1 - dRad / rz.radius);
              }
            }
          }
          if (s.gasMaskOn) radExposure *= 0.22;
          radExposure *= DIFFICULTIES[difficulty].radMult;
          if (radExposure > 0.05) {
            s.radiation = Math.min(100, s.radiation + radExposure * dt * 2.2);
            s.geigerTimer -= dt;
            if (s.geigerTimer <= 0) {
              s.geigerTimer = Math.max(0.08, 0.55 - radExposure * 0.11);
              audioEngine.playGeigerClick();
            }
          } else {
            s.radiation = Math.max(0, s.radiation - dt * 0.15);
          }
          if (s.radiation > 65) {
            s.hp -= dt * 1.4;
          }

          // Anomalies & Detector
          let nearestAnomDist: number | null = null;
          for (const anom of world.anomalies) {
            anom.mesh.rotation.y += dt * (anom.kind === 'vortex' ? 2.4 : 1.4);
            anom.cooldown = Math.max(0, anom.cooldown - dt);
            if (isIndoors) continue;
            const dAnom = Math.hypot(s.pos.x - anom.x, s.pos.z - anom.z);
            if (dAnom < 18 && (nearestAnomDist === null || dAnom < nearestAnomDist)) {
              nearestAnomDist = dAnom;
            }
            if (dAnom < anom.radius && anom.cooldown <= 0) {
              anom.cooldown = 2.0;
              const rawDmg = 24 * DIFFICULTIES[difficulty].enemyDamageMult;
              const armorMit = s.armor > 0 ? 0.55 : 1;
              s.hp -= rawDmg * armorMit;
              s.armor = Math.max(0, s.armor - 6);
              s.damageFlashTimer = 0.45;
              s.bloodSplatterTimer = Math.max(s.bloodSplatterTimer, 0.65);
              audioEngine.playExplosion();
            }
          }
          if (s.detectorActive && nearestAnomDist !== null && nearestAnomDist < 15) {
            s.detectorTimer -= dt;
            if (s.detectorTimer <= 0) {
              const closeness = 1 - nearestAnomDist / 15;
              s.detectorTimer = Math.max(0.14, 0.75 - closeness * 0.55);
              audioEngine.playDetectorBeep(closeness);
            }
          }

          // 6. Projectiles (Hand Grenades, GP-25 VOG Grenades & Bolts)
          const projs = rigRefs.current.projectiles;
          for (let i = projs.length - 1; i >= 0; i--) {
            const pr = projs[i];
            pr.life -= dt;
            if (pr.fuse !== undefined) pr.fuse -= dt;
            pr.vel.y -= 9.8 * dt;
            pr.pos.addScaledVector(pr.vel, dt);
            pr.obj.position.copy(pr.pos);
            if (pr.kind === 'hand_grenade') {
              pr.obj.rotation.x += dt * 7.5;
              pr.obj.rotation.z += dt * 5.2;
            }
            const gY =
              pr.pos.y <= -21
                ? -28
                : pr.pos.y < -5
                  ? -14
                  : groundHeightAt(pr.pos.x, pr.pos.z);

            if (pr.kind === 'bolt') {
              for (const anom of world.anomalies) {
                if (Math.hypot(pr.pos.x - anom.x, pr.pos.z - anom.z) < anom.radius + 0.5) {
                  anom.cooldown = 3.0;
                  audioEngine.playDetectorBeep(1);
                }
              }
            }

            if (pr.kind === 'hand_grenade') {
              let directEnemyHit = false;
              if (pr.impactExplode) {
                for (const mut of world.mutants) {
                  if (mut.alive && Math.hypot(pr.pos.x - mut.x, pr.pos.z - mut.z) < 1.25 && pr.pos.y < mut.y + 1.8) {
                    directEnemyHit = true;
                    break;
                  }
                }
                if (!directEnemyHit) {
                  for (const h of world.hostiles) {
                    if (h.alive && Math.hypot(pr.pos.x - h.x, pr.pos.z - h.z) < 1.1 && pr.pos.y < h.y + 1.9) {
                      directEnemyHit = true;
                      break;
                    }
                  }
                }
              }
              const hitGround = pr.pos.y <= gY + 0.08;
              if (hitGround && !pr.impactExplode && (pr.fuse ?? 1) > 0) {
                pr.pos.y = gY + 0.08;
                pr.vel.y = Math.abs(pr.vel.y) * 0.32;
                pr.vel.x *= 0.54;
                pr.vel.z *= 0.54;
              } else if ((pr.impactExplode && (hitGround || directEnemyHit)) || (pr.fuse !== undefined && pr.fuse <= 0) || pr.life <= 0) {
                explodeAt(pr.pos, pr.dmg ?? 210, pr.blastRadius ?? 10);
                scene.remove(pr.obj);
                disposeObjectGroup(pr.obj);
                projs.splice(i, 1);
              }
              continue;
            }

            if (pr.pos.y <= gY || pr.life <= 0) {
              if (pr.kind === 'grenade') explodeAt(pr.pos, pr.dmg ?? 185, pr.blastRadius ?? 9.5);
              scene.remove(pr.obj);
              disposeObjectGroup(pr.obj);
              projs.splice(i, 1);
            }
          }

          // 7. Animate Dogs, Campfires, NPCs taking Shelter during Emission & Siviy Disappearance
          if (storyFlagsRef.current.completed_siviy_quest && !s.siviyHiddenHandled) {
            s.siviyHiddenHandled = true;
            const siviyNpc = world.npcs.find((n) => n.id === 'siviy');
            if (siviyNpc) {
              siviyNpc.visible = false;
              siviyNpc.actor.root.visible = false;
            }
            world.siviyNoteMesh.visible = true;
          }

          const hideInShelter =
            s.emissionPhase === 'pre_warning' || s.emissionPhase === 'active';
          for (const npc of world.npcs) {
            if (!npc.visible) continue;
            if (npc.homeY < -5) {
              // Underground bunker NPCs stay inside the safe concrete bunker
              npc.actor.leftLeg.rotation.x = 0;
              npc.actor.rightLeg.rotation.x = 0;
              npc.actor.root.position.set(npc.homeX, npc.homeY, npc.homeZ);
              npc.actor.root.rotation.y = npc.homeYaw;
              continue;
            }

            // Resolve NPC's assigned shelter zone (prefer designated shelter, else nearest full shelter)
            let shelter = world.shelterZones.find(
              (sz) => sz.id === (npc.targetShelterId ?? npc.preferredShelterId)
            );
            if (!shelter) {
              shelter =
                findNearestShelter(npc.x, npc.y, npc.z, world.shelterZones, true)?.shelter;
              npc.targetShelterId = shelter?.id ?? null;
            }
            if (!shelter) continue;

            const insideTarget = isPointInsideShelter(npc.x, npc.y, npc.z, shelter);
            const assignedSlot =
              shelter.slots[npc.shelterSlotIndex % shelter.slots.length] ?? shelter.doorInside;

            if (hideInShelter) {
              if (
                npc.aiState === 'idle' ||
                npc.aiState === 'returning_home' ||
                npc.aiState === 'exiting_shelter'
              ) {
                if (insideTarget) {
                  npc.aiState = 'entering_shelter';
                  npc.passedDoorInside = true;
                } else if (
                  doesSegmentCrossShelterBox(
                    npc.x,
                    npc.z,
                    shelter.doorOutside.x,
                    shelter.doorOutside.z,
                    shelter,
                    0.75
                  )
                ) {
                  const corner = computePerimeterCornerForShelter(npc.x, npc.z, shelter);
                  npc.navWaypointX = corner.x;
                  npc.navWaypointZ = corner.z;
                  npc.aiState = 'seeking_perimeter';
                } else {
                  npc.aiState = 'seeking_door';
                }
              }
            } else {
              npc.actor.head.rotation.x = 0;
              if (npc.actor.leftArm) npc.actor.leftArm.rotation.x = 0;
              npc.actor.root.position.y = npc.y;
              if (
                npc.aiState === 'sheltered' ||
                npc.aiState === 'entering_shelter' ||
                npc.aiState === 'seeking_door' ||
                npc.aiState === 'seeking_perimeter'
              ) {
                if (insideTarget) {
                  npc.aiState = 'exiting_shelter';
                  npc.passedDoorInside = false;
                } else {
                  npc.aiState = 'returning_home';
                  npc.navUseCorner = false;
                }
              }
            }

            let moveTargetX = npc.x;
            let moveTargetZ = npc.z;
            let moveSpeed = 0;
            let shouldMove = false;

            if (npc.aiState === 'seeking_perimeter') {
              moveTargetX = npc.navWaypointX;
              moveTargetZ = npc.navWaypointZ;
              moveSpeed = 4.6;
              shouldMove = true;
              if (Math.hypot(moveTargetX - npc.x, moveTargetZ - npc.z) < 0.65) {
                npc.aiState = 'seeking_door';
              }
            } else if (npc.aiState === 'seeking_door') {
              moveTargetX = shelter.doorOutside.x;
              moveTargetZ = shelter.doorOutside.z;
              moveSpeed = 4.6;
              shouldMove = true;
              if (Math.hypot(moveTargetX - npc.x, moveTargetZ - npc.z) < 0.55) {
                npc.aiState = 'entering_shelter';
                npc.passedDoorInside = false;
              }
            } else if (npc.aiState === 'entering_shelter') {
              if (!npc.passedDoorInside) {
                moveTargetX = shelter.doorInside.x;
                moveTargetZ = shelter.doorInside.z;
                moveSpeed = 4.1;
                shouldMove = true;
                if (Math.hypot(moveTargetX - npc.x, moveTargetZ - npc.z) < 0.45) {
                  npc.passedDoorInside = true;
                }
              } else {
                moveTargetX = assignedSlot.x;
                moveTargetZ = assignedSlot.z;
                moveSpeed = 3.4;
                shouldMove = true;
                if (Math.hypot(moveTargetX - npc.x, moveTargetZ - npc.z) < 0.35) {
                  npc.aiState = 'sheltered';
                  shouldMove = false;
                }
              }
            } else if (npc.aiState === 'sheltered') {
              npc.actor.leftLeg.rotation.x = 0;
              npc.actor.rightLeg.rotation.x = 0;
              npc.actor.root.rotation.y = Math.atan2(
                shelter.doorInside.x - npc.x,
                shelter.doorInside.z - npc.z
              );
              const brace = s.emissionPhase === 'active';
              npc.actor.root.position.y = npc.y - (brace ? 0.12 : 0);
              npc.actor.head.rotation.x = brace ? 0.18 : 0;
              if (npc.actor.leftArm) npc.actor.leftArm.rotation.x = brace ? -0.42 : 0;
            } else if (npc.aiState === 'exiting_shelter') {
              if (!npc.passedDoorInside && !insideTarget) {
                npc.passedDoorInside = true;
              }
              if (!npc.passedDoorInside) {
                moveTargetX = shelter.doorInside.x;
                moveTargetZ = shelter.doorInside.z;
                moveSpeed = 2.9;
                shouldMove = true;
                if (Math.hypot(moveTargetX - npc.x, moveTargetZ - npc.z) < 0.45) {
                  npc.passedDoorInside = true;
                }
              } else {
                moveTargetX = shelter.doorOutside.x;
                moveTargetZ = shelter.doorOutside.z;
                moveSpeed = 2.9;
                shouldMove = true;
                if (Math.hypot(moveTargetX - npc.x, moveTargetZ - npc.z) < 0.55) {
                  if (
                    doesSegmentCrossShelterBox(
                      npc.x,
                      npc.z,
                      npc.homeX,
                      npc.homeZ,
                      shelter,
                      0.75
                    )
                  ) {
                    const corner = computePerimeterCornerForShelter(
                      npc.homeX,
                      npc.homeZ,
                      shelter
                    );
                    npc.navWaypointX = corner.x;
                    npc.navWaypointZ = corner.z;
                    npc.navUseCorner = true;
                  } else {
                    npc.navUseCorner = false;
                  }
                  npc.aiState = 'returning_home';
                }
              }
            } else if (npc.aiState === 'returning_home') {
              if (npc.navUseCorner) {
                moveTargetX = npc.navWaypointX;
                moveTargetZ = npc.navWaypointZ;
                moveSpeed = 2.7;
                shouldMove = true;
                if (Math.hypot(moveTargetX - npc.x, moveTargetZ - npc.z) < 0.65) {
                  npc.navUseCorner = false;
                }
              } else {
                moveTargetX = npc.homeX;
                moveTargetZ = npc.homeZ;
                moveSpeed = 2.6;
                shouldMove = true;
                if (Math.hypot(moveTargetX - npc.x, moveTargetZ - npc.z) < 0.35) {
                  npc.x = npc.homeX;
                  npc.z = npc.homeZ;
                  npc.y = npc.homeY;
                  npc.actor.root.position.set(npc.x, npc.y, npc.z);
                  npc.actor.root.rotation.y = npc.homeYaw;
                  npc.actor.leftLeg.rotation.x = 0;
                  npc.actor.rightLeg.rotation.x = 0;
                  npc.aiState = 'idle';
                  shouldMove = false;
                }
              }
            } else if (npc.patrolPoints && npc.patrolPoints.length > 1) {
              const pIdx = npc.patrolIdx ?? 0;
              const wp = npc.patrolPoints[pIdx];
              const dWp = Math.hypot(wp.x - npc.x, wp.z - npc.z);
              const dPlayer = Math.hypot(s.pos.x - npc.x, s.pos.z - npc.z);
              if (dPlayer < 4.0) {
                // Pause politely and face the player when nearby
                npc.actor.leftLeg.rotation.x = 0;
                npc.actor.rightLeg.rotation.x = 0;
                npc.actor.root.rotation.y = Math.atan2(s.pos.x - npc.x, s.pos.z - npc.z);
              } else if (dWp < 0.6) {
                npc.patrolPause = (npc.patrolPause ?? 0) - dt;
                npc.actor.leftLeg.rotation.x = 0;
                npc.actor.rightLeg.rotation.x = 0;
                if ((npc.patrolPause ?? 0) <= 0) {
                  npc.patrolIdx = (pIdx + 1) % npc.patrolPoints.length;
                  npc.patrolPause = 2.0 + Math.random() * 2.5;
                }
              } else {
                moveTargetX = wp.x;
                moveTargetZ = wp.z;
                moveSpeed = 1.65;
                shouldMove = true;
              }
            } else {
              npc.actor.leftLeg.rotation.x = 0;
              npc.actor.rightLeg.rotation.x = 0;
              const dPlayer = Math.hypot(s.pos.x - npc.x, s.pos.z - npc.z);
              npc.actor.root.rotation.y =
                dPlayer < 4.5
                  ? Math.atan2(s.pos.x - npc.x, s.pos.z - npc.z)
                  : npc.homeYaw + Math.sin(elapsed * 0.6 + npc.homeX) * 0.14;
            }

            if (shouldMove) {
              const dxN = moveTargetX - npc.x;
              const dzN = moveTargetZ - npc.z;
              const dN = Math.hypot(dxN, dzN);
              if (dN > 0.05) {
                const step = Math.min(dN, moveSpeed * dt);
                npc.x += (dxN / dN) * step;
                npc.z += (dzN / dN) * step;
                npc.y = groundHeightAt(npc.x, npc.z);
                npc.actor.root.position.set(npc.x, npc.y, npc.z);
                npc.actor.root.rotation.y = Math.atan2(dxN, dzN);
                const walkPhase = elapsed * (hideInShelter ? 9.8 : 6.0);
                npc.actor.leftLeg.rotation.x = Math.sin(walkPhase) * 0.45;
                npc.actor.rightLeg.rotation.x = -Math.sin(walkPhase) * 0.45;
              }
            }
          }

          // 7b. Stash Detector Scanning
          if (s.detectorActive) {
            for (const st of world.stashes) {
              if (st.collected || st.revealed) continue;
              if (Math.abs(st.y - s.pos.y) > 8) continue;
              const dSt = Math.hypot(s.pos.x - st.x, s.pos.z - st.z);
              if (dSt < 24) {
                st.revealed = true;
                audioEngine.playStashPing();
                callbacksRef.current.onNotify(
                  'Детектор схованок',
                  `Виявлено схованку поруч: ${st.label}`,
                  'quest'
                );
              }
            }
          }

          for (const dog of world.dogs) {
            if (dog.actor.tailPivot) {
              dog.actor.tailPivot.rotation.z = Math.sin(elapsed * 9) * 0.45;
            }
            dog.actor.head.rotation.y = Math.sin(elapsed * 1.8) * 0.25;
          }
          for (const cl of world.campfireLights) {
            cl.intensity = 4.8 + Math.sin(elapsed * 14) * 0.9 + Math.cos(elapsed * 23) * 0.5;
          }

          // 8. Mutant AI (Never enters safe zones or underground bunker!)
          for (const mut of world.mutants) {
            if (!mut.alive) continue;
            mut.attackCooldown = Math.max(0, mut.attackCooldown - dt);
            if (isIndoors) continue; // Safe starting bunker is completely isolated!

            const dPlayer = Math.hypot(s.pos.x - mut.x, s.pos.z - mut.z);
            const playerInBase =
              Math.hypot(s.pos.x - ZONE_COORDS.freedom.x, s.pos.z - ZONE_COORDS.freedom.z) < 72 ||
              Math.hypot(s.pos.x - ZONE_COORDS.duty.x, s.pos.z - ZONE_COORDS.duty.z) < 72;

            let targetX = mut.homeX + Math.sin(elapsed * 0.45 + mut.homeZ) * 6;
            let targetZ = mut.homeZ + Math.cos(elapsed * 0.45 + mut.homeX) * 6;
            let chasing = false;

            if (dPlayer < 34 && !playerInBase) {
              chasing = true;
              targetX = s.pos.x;
              targetZ = s.pos.z;
            }

            const dx = targetX - mut.x;
            const dz = targetZ - mut.z;
            const dist = Math.hypot(dx, dz);
            if (dist > 1.35) {
              const spd = chasing ? mut.speed : mut.speed * 0.35;
              const nx = mut.x + (dx / dist) * spd * dt;
              const nz = mut.z + (dz / dist) * spd * dt;
              // Keep mutants out of Freedom/Duty/Start bases
              const nearFreedom =
                Math.hypot(nx - ZONE_COORDS.freedom.x, nz - ZONE_COORDS.freedom.z) < 72;
              const nearDuty =
                Math.hypot(nx - ZONE_COORDS.duty.x, nz - ZONE_COORDS.duty.z) < 72;
              const nearStart =
                Math.hypot(nx - ZONE_COORDS.startSurface.x, nz - ZONE_COORDS.startSurface.z) < 32;
              if (!nearFreedom && !nearDuty && !nearStart) {
                mut.x = nx;
                mut.z = nz;
              }
              mut.yaw = Math.atan2(dx, dz);
              const stepPhase = elapsed * (chasing ? 11 : 5);
              mut.actor.leftLeg.rotation.x = Math.sin(stepPhase) * 0.55;
              mut.actor.rightLeg.rotation.x = -Math.sin(stepPhase) * 0.55;
              if (mut.actor.backLeftLeg && mut.actor.backRightLeg) {
                mut.actor.backLeftLeg.rotation.x = -Math.sin(stepPhase) * 0.55;
                mut.actor.backRightLeg.rotation.x = Math.sin(stepPhase) * 0.55;
              }
            }

            mut.y = groundHeightAt(mut.x, mut.z);
            mut.actor.root.position.set(mut.x, mut.y, mut.z);
            mut.actor.root.rotation.y = mut.yaw;

            if (chasing && dPlayer < 2.2 && mut.attackCooldown <= 0) {
              mut.attackCooldown = 1.25;
              audioEngine.playMutantGrowl();
              const dmg = mut.damage * DIFFICULTIES[difficulty].enemyDamageMult;
              const mit = s.armor > 0 ? 0.65 : 1;
              s.hp -= dmg * mit;
              s.armor = Math.max(0, s.armor - 3.5);
              s.damageFlashTimer = 0.38;
              s.bloodSplatterTimer = Math.max(s.bloodSplatterTimer, 0.9);
            }
          }

          // 8b. Hostile Faction Stalkers AI («Бандити», «Військові» та «Моноліт»)
          for (const h of world.hostiles) {
            if (!h.alive) continue;
            h.attackCooldown = Math.max(0, h.attackCooldown - dt);
            h.muzzleTimer = Math.max(0, h.muzzleTimer - dt);
            if (h.actor.muzzleFlash) {
              h.actor.muzzleFlash.visible = h.muzzleTimer > 0;
            }
            if (isIndoors) continue;

            const dPlayer = Math.hypot(s.pos.x - h.x, s.pos.z - h.z);
            const playerInBase =
              Math.hypot(s.pos.x - ZONE_COORDS.freedom.x, s.pos.z - ZONE_COORDS.freedom.z) < 75 ||
              Math.hypot(s.pos.x - ZONE_COORDS.duty.x, s.pos.z - ZONE_COORDS.duty.z) < 75 ||
              Math.hypot(s.pos.x - ZONE_COORDS.startSurface.x, s.pos.z - ZONE_COORDS.startSurface.z) < 42;

            if (dPlayer < h.range && !playerInBase) {
              const aimYaw = Math.atan2(s.pos.x - h.x, s.pos.z - h.z);
              h.yaw = aimYaw;
              h.actor.root.rotation.y = aimYaw;

              // Advance slowly to optimal firefight distance (14-24m)
              if (dPlayer > 18) {
                const step = 2.6 * dt;
                h.x += ((s.pos.x - h.x) / dPlayer) * step;
                h.z += ((s.pos.z - h.z) / dPlayer) * step;
                h.y = groundHeightAt(h.x, h.z);
                h.actor.root.position.set(h.x, h.y, h.z);
                const wp = elapsed * 6.5;
                h.actor.leftLeg.rotation.x = Math.sin(wp) * 0.4;
                h.actor.rightLeg.rotation.x = -Math.sin(wp) * 0.4;
              } else {
                h.actor.leftLeg.rotation.x = 0;
                h.actor.rightLeg.rotation.x = 0;
              }

              if (h.attackCooldown <= 0) {
                h.attackCooldown = h.fireRate + Math.random() * 0.55;
                h.muzzleTimer = 0.08;
                if (h.actor.muzzleFlash) h.actor.muzzleFlash.visible = true;
                audioEngine.playEnemyShot(dPlayer, h.faction === 'Моноліт' || h.faction === 'Військові');

                const hitChance =
                  Math.max(0.22, 0.72 - dPlayer / (h.range * 1.3)) *
                  (s.sprinting ? 0.65 : 1.0) *
                  (s.crouching ? 0.8 : 1.0);
                if (Math.random() < hitChance) {
                  const dmg = h.damage * DIFFICULTIES[difficulty].enemyDamageMult;
                  const mit = s.armor > 0 ? 0.6 : 1;
                  s.hp -= dmg * mit;
                  s.armor = Math.max(0, s.armor - 2.6);
                  s.damageFlashTimer = 0.32;
                  s.bloodSplatterTimer = Math.max(s.bloodSplatterTimer, 0.85);
                }
              }
            } else {
              // Calm patrol loop around outpost
              const tx = h.homeX + Math.sin(elapsed * 0.35 + h.homeZ) * 4.5;
              const tz = h.homeZ + Math.cos(elapsed * 0.35 + h.homeX) * 4.5;
              const dxH = tx - h.x;
              const dzH = tz - h.z;
              const distH = Math.hypot(dxH, dzH);
              if (distH > 0.3) {
                const step = 1.55 * dt;
                h.x += (dxH / distH) * step;
                h.z += (dzH / distH) * step;
                h.y = groundHeightAt(h.x, h.z);
                h.yaw = Math.atan2(dxH, dzH);
                h.actor.root.position.set(h.x, h.y, h.z);
                h.actor.root.rotation.y = h.yaw;
                const wp = elapsed * 4.8;
                h.actor.leftLeg.rotation.x = Math.sin(wp) * 0.35;
                h.actor.rightLeg.rotation.x = -Math.sin(wp) * 0.35;
              }
            }
          }

          // 9. Location & Quest Progress Checks
          if (!isIndoors && !s.reachedFreedomOnce) {
            if (Math.hypot(s.pos.x - ZONE_COORDS.freedom.x, s.pos.z - ZONE_COORDS.freedom.z) < 65) {
              s.reachedFreedomOnce = true;
              callbacksRef.current.onQuestEvent('reach_freedom');
              callbacksRef.current.onNotify(
                'База «Волі»',
                'Ти дістався нейтральної території «Волі». Поговори з Лешим біля багаття та знайди Кобру.',
                'quest'
              );
            }
          }
          if (!isIndoors && !s.reachedChnppOnce) {
            if (Math.hypot(s.pos.x - ZONE_COORDS.chnpp.x, s.pos.z - ZONE_COORDS.chnpp.z) < 110) {
              s.reachedChnppOnce = true;
              callbacksRef.current.onQuestEvent('reach_chnpp');
              callbacksRef.current.onNotify(
                'ЧАЕС · Маяк',
                'Дані маяка знято! Повертайся до командира Кобри.',
                'quest'
              );
            }
          }

          if (s.hp <= 0) {
            s.hp = 0;
            s.dead = true;
            callbacksRef.current.onPlayerDeath();
          }

          // 10. Nearest Interactable Detection
          let bestCand: typeof rigRefs.current.interactCandidate = null;
          let bestDist = 3.4;

          for (const h of world.hatches) {
            const dh = Math.hypot(s.pos.x - h.x, s.pos.y - h.y, s.pos.z - h.z);
            if (dh < bestDist) {
              bestDist = dh;
              bestCand = { prompt: h.label, type: 'hatch', id: h.id };
            }
          }
          for (const sl of world.sleepZones) {
            const dsl = Math.hypot(s.pos.x - sl.x, s.pos.y - sl.y, s.pos.z - sl.z);
            if (dsl < bestDist) {
              bestDist = dsl;
              bestCand = { prompt: sl.label, type: 'sleep', id: sl.id };
            }
          }
          const bBox = world.bunkerStashBox;
          const dStashBox = Math.hypot(s.pos.x - bBox.x, s.pos.y - bBox.y, s.pos.z - bBox.z);
          if (dStashBox < bestDist) {
            bestDist = dStashBox;
            bestCand = {
              prompt: 'Відкрити особистий схрон у бункері [E]',
              type: 'bunker_stash',
              id: 'bunker_stash',
            };
          }
          for (const dItem of world.dogs) {
            const dd = Math.hypot(s.pos.x - dItem.x, s.pos.y - dItem.y, s.pos.z - dItem.z);
            if (dd < bestDist) {
              bestDist = dd;
              bestCand = {
                prompt: `Погладити ${dItem.name} [E]`,
                type: 'dog',
                id: dItem.id,
              };
            }
          }
          for (const npc of world.npcs) {
            if (!npc.visible) continue;
            const dn = Math.hypot(s.pos.x - npc.x, s.pos.y - npc.y, s.pos.z - npc.z);
            if (dn < bestDist) {
              bestDist = dn;
              bestCand = {
                prompt: `Поговорити: ${npc.name} [E]`,
                type: 'npc',
                id: npc.id,
              };
            }
          }
          if (world.siviyNoteMesh.visible) {
            const dNote = Math.hypot(
              s.pos.x - world.siviyNoteMesh.position.x,
              s.pos.y - world.siviyNoteMesh.position.y,
              s.pos.z - world.siviyNoteMesh.position.z
            );
            if (dNote < bestDist) {
              bestDist = dNote;
              bestCand = {
                prompt: 'Прочитати записку Сивого [E]',
                type: 'loot',
                id: 'siviy_note',
              };
            }
          }
          for (const loot of world.loots) {
            if (loot.collected) continue;
            const dl = Math.hypot(s.pos.x - loot.x, s.pos.y - loot.y, s.pos.z - loot.z);
            if (dl < bestDist) {
              bestDist = dl;
              bestCand = {
                prompt: `Обшукати: ${loot.label} [E]`,
                type: 'loot',
                id: loot.id,
              };
            }
          }
          for (const st of world.stashes) {
            if (st.collected) continue;
            const dst = Math.hypot(s.pos.x - st.x, s.pos.y - st.y, s.pos.z - st.z);
            if ((st.revealed || dst < 2.8) && dst < bestDist) {
              bestDist = dst;
              bestCand = {
                prompt: `Відкрити схованку: ${st.label} [E]`,
                type: 'stash',
                id: st.id,
              };
            }
          }
          for (const corpse of world.corpses) {
            if (corpse.looted) continue;
            const dc = Math.hypot(s.pos.x - corpse.x, s.pos.y - corpse.y, s.pos.z - corpse.z);
            if (dc < bestDist) {
              bestDist = dc;
              bestCand = {
                prompt: `Обшукати труп: ${corpse.label} [E]`,
                type: 'corpse',
                id: corpse.id,
              };
            }
          }
          for (const mut of world.mutants) {
            if (mut.alive || mut.looted) continue;
            const dm = Math.hypot(s.pos.x - mut.x, s.pos.y - mut.y, s.pos.z - mut.z);
            if (dm < bestDist) {
              bestDist = dm;
              bestCand = {
                prompt: 'Обшукати труп мутанта [E]',
                type: 'corpse',
                subKind: 'mutant',
                id: mut.id,
              };
            }
          }
          for (const h of world.hostiles) {
            if (h.alive || h.looted) continue;
            const dh = Math.hypot(s.pos.x - h.x, s.pos.y - h.y, s.pos.z - h.z);
            if (dh < bestDist) {
              bestDist = dh;
              bestCand = {
                prompt: `Обшукати: ${h.name} [E]`,
                type: 'corpse',
                subKind: 'hostile',
                id: h.id,
              };
            }
          }
          rigRefs.current.interactCandidate = bestCand;

          // 11. Throttled HUD Snapshot Sync (~15 Hz)
          hudThrottle += dt;
          if (hudThrottle >= 0.065) {
            hudThrottle = 0;
            const loc = WORLD_LOCATIONS.find(
              (l) =>
                l.id !== 'start_bunker' &&
                l.id !== 'old_bunker' &&
                Math.hypot(s.pos.x - l.x, s.pos.z - l.z) < l.radius
            );
            const curLocName = inOldBunker
              ? 'Старий бункер'
              : inStartBunker
                ? 'Початковий бункер'
                : loc?.name ?? 'Периметр Темної Зони';
            const isSafe =
              isIndoors || loc?.type === 'freedom' || loc?.type === 'duty';

            const blips: MinimapBlip[] = [];
            for (const npc of world.npcs) {
              if (!npc.visible) continue;
              blips.push({ x: npc.x, z: npc.z, kind: 'npc' });
            }
            for (const dItem of world.dogs) {
              blips.push({ x: dItem.x, z: dItem.z, kind: 'dog' });
            }
            for (const st of world.stashes) {
              if (st.revealed && !st.collected) {
                blips.push({ x: st.x, z: st.z, kind: 'stash', label: st.label });
              }
            }
            for (const mut of world.mutants) {
              if (mut.alive && Math.hypot(mut.x - s.pos.x, mut.z - s.pos.z) < 145) {
                blips.push({ x: mut.x, z: mut.z, kind: 'mutant' });
              } else if (!mut.alive && !mut.looted && Math.hypot(mut.x - s.pos.x, mut.z - s.pos.z) < 145) {
                blips.push({ x: mut.x, z: mut.z, kind: 'corpse' });
              }
            }
            for (const h of world.hostiles) {
              if (h.alive && Math.hypot(h.x - s.pos.x, h.z - s.pos.z) < 145) {
                blips.push({ x: h.x, z: h.z, kind: 'hostile' });
              } else if (!h.alive && !h.looted && Math.hypot(h.x - s.pos.x, h.z - s.pos.z) < 145) {
                blips.push({ x: h.x, z: h.z, kind: 'corpse' });
              }
            }
            for (const corpse of world.corpses) {
              if (!corpse.looted && Math.hypot(corpse.x - s.pos.x, corpse.z - s.pos.z) < 145) {
                blips.push({ x: corpse.x, z: corpse.z, kind: 'corpse' });
              }
            }
            const activeQ = questsRef.current.find((q) => q.status === 'active');
            if (activeQ?.targetLocation) {
              blips.push({
                x: activeQ.targetLocation.x,
                z: activeQ.targetLocation.z,
                kind: 'quest',
              });
            }

            const nearestShelterRes =
              _shelterRec.protection === 'full' || isIndoors
                ? null
                : findNearestShelter(s.pos.x, s.pos.y, s.pos.z, world.shelterZones, true);

            if (s.emissionPhase === 'pre_warning' || s.emissionPhase === 'active') {
              for (const sz of world.shelterZones) {
                if (sz.minY < -5) continue;
                if (
                  sz.protection === 'full' &&
                  Math.hypot(sz.doorOutside.x - s.pos.x, sz.doorOutside.z - s.pos.z) < 145
                ) {
                  blips.push({
                    x: sz.doorOutside.x,
                    z: sz.doorOutside.z,
                    kind: 'shelter',
                    label: sz.name,
                  });
                }
              }
              if (nearestShelterRes && nearestShelterRes.distance >= 145) {
                blips.push({
                  x: nearestShelterRes.targetX,
                  z: nearestShelterRes.targetZ,
                  kind: 'shelter',
                  label: nearestShelterRes.shelter.name,
                });
              }
            }

            const stageText = curSpec.breakAction
              ? s.reloadStageIdx === 0
                ? 'Перелом стволів...'
                : s.reloadStageIdx === 1
                  ? 'Заряджання набоїв...'
                  : 'Зведення курків...'
              : curSpec.boltAction
                ? s.reloadStageIdx === 0
                  ? 'Відкриття затвора...'
                  : s.reloadStageIdx === 1
                    ? 'Спорядження обойми...'
                    : 'Закриття затвора...'
                : s.reloadStageIdx === 0
                  ? 'Виймання магазина...'
                  : s.reloadStageIdx === 1
                    ? 'Вставка магазина...'
                    : 'Досилання патрона...';

            callbacksRef.current.onHudUpdate({
              hp: s.hp,
              maxHp: 100,
              stamina: s.stamina,
              warmth: s.warmth,
              isFreezing: isWinter && s.warmth <= 25,
              fatigue: s.fatigue,
              isExhausted: s.fatigue >= 80,
              isSprinting: s.sprinting || inputRef.current.buttonSprint,
              carryWeight: weightRef.current.carryWeight,
              maxCarryWeight: weightRef.current.maxCarryWeight,
              isOverweight,
              hunger: s.hunger,
              thirst: s.thirst,
              radiation: s.radiation,
              armor: s.armor,
              money: moneyRef.current,
              battery: s.battery,
              flashlightOn: s.flashlightOn,
              gasMaskOn: s.gasMaskOn,
              detectorActive: s.detectorActive,
              anomalyDistance: nearestAnomDist,
              geigerLevel: radExposure,
              equippedSlot: s.equipped,
              primaryWeapon: curWeaponId,
              meleeWeapon,
              magAmmo: s.magAmmo,
              reserveAmmo: s.reserveAmmo,
              vogAmmo: s.vogAmmo,
              grenades: { ...s.grenades },
              activeGrenadeType: s.activeGrenadeType,
              attachments: cleanAtt,
              ownedAccessories: ownedAccessoriesRef.current,
              isReloading: s.reloading,
              reloadStageText: stageText,
              isAiming: s.aiming,
              isCrouching: s.crouching,
              bodycamEnabled: bodycamRef.current,
              graphicsQuality: graphicsQualityRef.current,
              currentLocation: curLocName,
              weather: s.weather,
              emissionPhase: s.emissionPhase,
              emissionTimeLeft: Math.max(0, s.emissionTimer),
              emissionCount: s.emissionCount,
              inShelter,
              shelterName:
                _shelterRec.shelter?.name ??
                (inOldBunker
                  ? 'Старий бункер під заводом'
                  : inStartBunker
                    ? 'Початковий бункер'
                    : null),
              shelterProtection: isIndoors ? 'full' : _shelterRec.protection,
              nearestShelter: nearestShelterRes
                ? {
                    name: nearestShelterRes.shelter.name,
                    x: nearestShelterRes.targetX,
                    z: nearestShelterRes.targetZ,
                    distance: nearestShelterRes.distance,
                    protection: nearestShelterRes.shelter.protection,
                  }
                : null,
              stashesFound: world.stashes.filter((st) => st.collected).length,
              stashesTotal: world.stashes.length,
              discoveredStashes: world.stashes
                .filter((st) => st.revealed)
                .map((st) => ({
                  id: st.id,
                  label: st.label,
                  x: st.x,
                  z: st.z,
                  collected: st.collected,
                })),
              pdaTimeFormatted: gameTimeState.formatted,
              season: gameTimeState.season.id,
              seasonLabel: gameTimeState.season.label,
              isWinter: gameTimeState.season.isWinter,
              interactPrompt: bestCand?.prompt ?? null,
              interactTargetType: bestCand?.type ?? null,
              playerX: s.pos.x,
              playerZ: s.pos.z,
              playerYaw: s.yaw,
              minimapBlips: blips,
              hitMarkerTimer: s.hitMarkerTimer,
              damageFlashTimer: s.damageFlashTimer,
              bloodSplatterTimer: s.bloodSplatterTimer,
              sleepFadeTimer: s.sleepFadeTimer,
              isSafeZone: isSafe,
            });
          }
          // Update Emission, Frost, Blood & Night-Vision post-processing uniforms
          const shelterAtten =
            s.pos.y < -5 ? 0.08 : _shelterRec.inShelter && _shelterRec.protection === 'full' ? 0.35 : 1.0;
          let targetRed = 0;
          let targetDist = 0;
          if (s.emissionPhase === 'pre_warning') {
            const p = 1 - Math.max(0, Math.min(1, s.emissionTimer / 22));
            targetRed = (0.08 + p * 0.36) * shelterAtten;
            targetDist = p * 0.35 * shelterAtten;
          } else if (s.emissionPhase === 'active') {
            targetRed = 0.92 * shelterAtten;
            targetDist = 0.95 * shelterAtten;
          } else if (s.emissionPhase === 'aftermath') {
            const p = Math.max(0, Math.min(1, s.emissionTimer / 16));
            targetRed = p * 0.45 * shelterAtten;
            targetDist = p * 0.32 * shelterAtten;
          }
          s.emissionRedTint = THREE.MathUtils.damp(s.emissionRedTint, targetRed, 1.8, dt);
          s.emissionDistortion = THREE.MathUtils.damp(s.emissionDistortion, targetDist, 2.2, dt);
          const nvgTarget =
            s.aiming && s.equipped === 'primary' && cleanAtt.optic === 'night' ? 1 : 0;
          s.nightVisionLevel = THREE.MathUtils.damp(s.nightVisionLevel, nvgTarget, 12, dt);
          const frostStrength = isWinter && s.warmth < 45 ? (45 - s.warmth) / 45 : 0;
          if (emissionPass) {
            emissionPass.uniforms.uTime.value = elapsed;
            emissionPass.uniforms.uRedTint.value = s.emissionRedTint;
            emissionPass.uniforms.uDistortion.value = s.emissionDistortion;
            emissionPass.uniforms.uFrost.value = frostStrength;
            emissionPass.uniforms.uBlood.value = Math.min(1, s.bloodSplatterTimer * 1.25);
            emissionPass.uniforms.uNightVision.value = s.nightVisionLevel;
          }
        }

        if (composer) {
          composer.render();
        } else {
          renderer.render(scene, camera);
        }

        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('keyup', onKeyUp);
        renderer.domElement.removeEventListener('mousedown', onMouseDown);
        window.removeEventListener('mouseup', onMouseUp);
        window.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseleave', onPointerLeaveWindow);
        renderer.domElement.removeEventListener('contextmenu', onContextMenu);
        renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
        window.removeEventListener('resize', onResize);

        composer?.dispose();
        bloodDropGeo.dispose();
        bloodDropMat.dispose();
        bloodPoolGeo.dispose();
        bloodPoolMat.dispose();
        blastFlashGeo.dispose();
        blastFlashMat.dispose();
        world.dispose();
        texPack.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    }, [difficulty, meleeWeapon, dogName]);

    return <div ref={mountRef} className="fixed inset-0 z-0 h-full w-full" />;
  }
);
