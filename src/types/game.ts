export type DifficultyId = 'novice' | 'stalker' | 'veteran' | 'master';

export type WeaponCategory = 'starter' | 'rifle' | 'smg' | 'shotgun' | 'sniper';

export type WeaponId =
  | 'pm'
  | 'obrez'
  | 'ak74m'
  | 'aks74u'
  | 'an94'
  | 'akm'
  | 'm4a1'
  | 'scarl'
  | 'fnfal'
  | 'g36'
  | 'vityaz'
  | 'mp5'
  | 'uzi'
  | 'ppsh41'
  | 'toz34'
  | 'saiga12'
  | 'spas12'
  | 'mossberg500'
  | 'svu'
  | 'mosin'
  | 'vss'
  | 'asval';

export type MeleeId = 'machete' | 'shovel' | 'knife';
export type DogNameId = 'Піксель' | 'Тузік';

export type EquipSlot = 'primary' | 'melee' | 'bolt';

export type GraphicsQuality = 'low' | 'medium' | 'ultra';
export type GrenadeId = 'f1' | 'rgd5' | 'rgn6';

export type RailType = 'dovetail' | 'picatinny' | 'none';
export type OpticType = 'none' | 'spcu' | 'acog' | 'kobra' | 'night' | 'okp7';
export type MuzzleType = 'none' | 'suppressor' | 'compensator' | 'heavy_supp';
export type UnderbarrelType = 'none' | 'gp25' | 'grip' | 'laser' | 'flashlight';
export type MagType = 'none' | 'extended';

export type AccessorySlot = 'mount' | 'optic' | 'muzzle' | 'underbarrel' | 'mag';

export type AccessoryId =
  | 'dovetail_mount'
  | 'optic_spcu'
  | 'optic_acog'
  | 'optic_kobra'
  | 'optic_night'
  | 'optic_okp7'
  | 'muzzle_suppressor'
  | 'muzzle_compensator'
  | 'muzzle_heavy'
  | 'ub_gp25'
  | 'ub_grip'
  | 'ub_laser'
  | 'ub_flashlight'
  | 'mag_extended';

export interface WeaponAttachments {
  dovetailMount: boolean;
  optic: OpticType;
  muzzle: MuzzleType;
  underbarrel: UnderbarrelType;
  mag?: MagType;
}

export interface WeaponSpec {
  id: WeaponId;
  name: string;
  category: WeaponCategory;
  caliber: string;
  description: string;
  magSize: number;
  startTotalAmmo: number;
  fireRateMs: number;
  damage: number;
  pellets: number;
  range: number;
  recoil: number;
  spread: number;
  reloadDurationSec: number;
  integratedSuppressor?: boolean;
  breakAction?: boolean;
  boltAction?: boolean;
  scopeZoomFov?: number;
  railType: RailType;
  supportsGp25?: boolean;
  supportsSuppressor?: boolean;
  supportsCompensator?: boolean;
  supportsGrip?: boolean;
  supportsLaser?: boolean;
  supportsMagExtended?: boolean;
}

export interface MeleeSpec {
  id: MeleeId;
  name: string;
  description: string;
  damage: number;
  range: number;
  cooldownMs: number;
}

export interface InventoryItem {
  id: string;
  name: string;
  category:
    | 'food'
    | 'water'
    | 'med'
    | 'rad'
    | 'ammo'
    | 'artifact'
    | 'battery'
    | 'quest'
    | 'document'
    | 'accessory';
  description: string;
  count: number;
  weight: number;
  effect?: {
    hp?: number;
    hunger?: number;
    thirst?: number;
    radiation?: number;
    stamina?: number;
    battery?: number;
    warmth?: number;
    fatigue?: number;
    bleeding?: boolean;
  };
  value: number;
}

export interface QuestObjective {
  id: string;
  text: string;
  completed: boolean;
}

export interface Quest {
  id: string;
  title: string;
  giver: string;
  description: string;
  status: 'active' | 'completed' | 'locked';
  targetLocation?: { x: number; z: number; label: string };
  objectives: QuestObjective[];
}

export interface LoreEntry {
  id: string;
  title: string;
  author: string;
  date: string;
  content: string;
  unlocked: boolean;
}

export interface CornerNotification {
  id: string;
  sender: string;
  text: string;
  kind: 'radio' | 'quest' | 'warning' | 'system';
  createdAt: number;
}

export type FactionName =
  | 'Одинак'
  | 'Воля'
  | 'Долг'
  | 'Чисте Небо'
  | 'Вчені'
  | 'Військові'
  | 'Найманці'
  | 'Бандити'
  | 'Моноліт';

export interface DialogueOption {
  label: string;
  nextNodeId?: string;
  action?:
    | 'close'
    | 'unlock_legends'
    | 'unlock_factions_lore'
    | 'meet_cobra'
    | 'start_duty_quest'
    | 'complete_duty_quest'
    | 'start_factory_quest'
    | 'complete_factory_quest'
    | 'start_chnpp_quest'
    | 'complete_chnpp_quest'
    | 'talk_duty_major'
    | 'heal_free'
    | 'give_supplies'
    | 'give_antirad'
    | 'open_trader'
    | 'open_bunker_stash'
    | 'start_siviy_quest'
    | 'complete_siviy_quest';
}

export interface DialogueNode {
  id: string;
  speaker: string;
  role: string;
  faction: FactionName;
  text: string;
  options: DialogueOption[];
}

export interface WorldLocation {
  id: string;
  name: string;
  x: number;
  z: number;
  radius: number;
  type: 'safe' | 'freedom' | 'duty' | 'danger' | 'landmark';
  description: string;
  spawnPos: { x: number; y?: number; z: number; yaw?: number };
}

export interface MinimapBlip {
  x: number;
  z: number;
  kind:
    | 'npc'
    | 'hostile'
    | 'mutant'
    | 'anomaly'
    | 'loot'
    | 'quest'
    | 'dog'
    | 'corpse'
    | 'stash'
    | 'shelter';
  label?: string;
}

export type EmissionPhase = 'calm' | 'pre_warning' | 'active' | 'aftermath';

export type SeasonId = 'summer' | 'autumn' | 'winter' | 'spring';

export interface SaveSlotData {
  slotId: string;
  savedAtReal: string;
  pdaDateTimeStr: string;
  locationName: string;
  difficulty: DifficultyId;
  primaryWeapon: WeaponId;
  meleeWeapon: MeleeId;
  dogName: DogNameId;
  baseDateMs?: number;
  playerPos: { x: number; y: number; z: number };
  playerYaw: number;
  playerPitch: number;
  hp: number;
  stamina: number;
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
  grenades?: Record<GrenadeId, number>;
  activeGrenadeType?: GrenadeId;
  warmth?: number;
  fatigue?: number;
  bodycamEnabled?: boolean;
  graphicsQuality?: GraphicsQuality;
  attachments: WeaponAttachments;
  ownedAccessories?: Record<AccessoryId, boolean>;
  weaponLoadouts?: Partial<Record<WeaponId, WeaponAttachments>>;
  money?: number;
  emissionCount?: number;
  revealedStashes?: string[];
  collectedStashes?: string[];
  inventory: InventoryItem[];
  bunkerStash?: InventoryItem[];
  quests: Quest[];
  lore: LoreEntry[];
  storyFlags: Record<string, boolean>;
  inGameSeconds: number;
}

export type WeatherType = 'cloudy' | 'rain' | 'storm' | 'fog';

export interface HudSnapshot {
  hp: number;
  maxHp: number;
  stamina: number;
  isSprinting: boolean;
  carryWeight: number;
  maxCarryWeight: number;
  isOverweight: boolean;
  hunger: number;
  thirst: number;
  radiation: number;
  warmth: number;
  fatigue: number;
  isFreezing: boolean;
  isExhausted: boolean;
  armor: number;
  money: number;
  battery: number;
  flashlightOn: boolean;
  gasMaskOn: boolean;
  detectorActive: boolean;
  anomalyDistance: number | null;
  geigerLevel: number;
  equippedSlot: EquipSlot;
  primaryWeapon: WeaponId;
  meleeWeapon: MeleeId;
  magAmmo: number;
  reserveAmmo: number;
  vogAmmo: number;
  activeGrenadeType: GrenadeId;
  grenades: Record<GrenadeId, number>;
  bodycamEnabled: boolean;
  graphicsQuality: GraphicsQuality;
  attachments: WeaponAttachments;
  ownedAccessories: Record<AccessoryId, boolean>;
  isReloading: boolean;
  reloadStageText: string;
  isAiming: boolean;
  isCrouching: boolean;
  currentLocation: string;
  weather: WeatherType;
  season: SeasonId;
  seasonLabel: string;
  isWinter: boolean;
  emissionPhase: EmissionPhase;
  emissionTimeLeft: number;
  emissionCount: number;
  inShelter: boolean;
  shelterName: string | null;
  shelterProtection: 'full' | 'partial' | null;
  nearestShelter: {
    name: string;
    x: number;
    z: number;
    distance: number;
    protection: 'full' | 'partial';
  } | null;
  stashesFound: number;
  stashesTotal: number;
  discoveredStashes: { id: string; label: string; x: number; z: number; collected: boolean }[];
  pdaTimeFormatted: string; // e.g. "17.07.2024 19:30"
  interactPrompt: string | null;
  interactTargetType:
    | 'npc'
    | 'loot'
    | 'dog'
    | 'hatch'
    | 'corpse'
    | 'stash'
    | 'bunker_stash'
    | 'sleep'
    | null;
  playerX: number;
  playerZ: number;
  playerYaw: number;
  minimapBlips: MinimapBlip[];
  hitMarkerTimer: number;
  damageFlashTimer: number;
  bloodSplatterTimer: number;
  sleepFadeTimer: number;
  isSafeZone: boolean;
}
