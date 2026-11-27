import {
  AccessoryId,
  AccessorySlot,
  DialogueNode,
  DifficultyId,
  FactionName,
  GrenadeId,
  InventoryItem,
  LoreEntry,
  MeleeId,
  MeleeSpec,
  Quest,
  SeasonId,
  WeaponAttachments,
  WeaponId,
  WeaponSpec,
  WorldLocation,
} from '../types/game';

export interface FactionInfo {
  name: FactionName;
  attitude: 'Дружня' | 'Нейтральна' | 'Обережна' | 'Ворожа';
  color: string;
  territory: string;
  leader: string;
  description: string;
}

export const FACTION_DIRECTORY: FactionInfo[] = [
  {
    name: 'Воля',
    attitude: 'Дружня',
    color: '#84a96c',
    territory: 'База «Волі» (південний захід)',
    leader: 'Командир Кобра',
    description:
      'Вільні бійці у зеленому камуфляжі, які прагнуть співіснування з Зоною. Тримають західний укріпрайон та лавку торговця.',
  },
  {
    name: 'Одинак',
    attitude: 'Дружня',
    color: '#d4a359',
    territory: 'Кордон, хутори, табори й Прип’ять',
    leader: 'Самостійні групи (Дід Макар, Сивий, Вовк)',
    description:
      'Вільні шукачі артефактів і провідники в комбінезонах «Зоря». Осідають у селах, придорожніх постах та хатах.',
  },
  {
    name: 'Чисте Небо',
    attitude: 'Дружня',
    color: '#38bdf8',
    territory: 'Болота та край Рудого лісу',
    leader: 'Слідопит Холодний',
    description:
      'Таємне товариство дослідників Зони у блакитно-сірих бронежилетах ЧН-3а. Вивчають Викиди та болотяну трясовину.',
  },
  {
    name: 'Долг',
    attitude: 'Нейтральна',
    color: '#dc5656',
    territory: 'База «Долгу» та східні хутори',
    leader: 'Майор Ворон',
    description:
      'Воєнізований клан у чорно-червоній броні. Борються проти мутантів і тримають перемир’я з місцевим сектором «Волі».',
  },
  {
    name: 'Вчені',
    attitude: 'Дружня',
    color: '#f97316',
    territory: 'Завод «Росток-2», Болота, ЗГРЛС «Дуга», МСЧ-126',
    leader: 'Д-р Озерський і Доцент Круглов',
    description:
      'Урядові екологи в помаранчевих герметичних скафандрах ССП-99. Вимірюють ноосферний фон і допомагають сталкерам антирадом.',
  },
  {
    name: 'Військові',
    attitude: 'Ворожа',
    color: '#9ca36a',
    territory: 'Старий блокпост, патрулі траси і периметр',
    leader: 'Капітан Бондар',
    description:
      'Армійські спецпризначенці в оливковій броні та сталевих шоломах. Патрулюють дороги й відкривають вогонь на ураження по будь-яких нелегалах у Зоні.',
  },
  {
    name: 'Найманці',
    attitude: 'Обережна',
    color: '#60a5fa',
    territory: 'ЗГРЛС «Дуга» та в’їзд у Прип’ять',
    leader: 'Командир Вовкодав',
    description:
      'Професійні бійці в темно-синіх комбінезонах. Працюють за контрактами охорони експедицій і тримають нейтралітет за оплату.',
  },
  {
    name: 'Бандити',
    attitude: 'Ворожа',
    color: '#f59e0b',
    territory: 'Тунелі, північні застави та промзони',
    leader: 'Окремі ватаги',
    description:
      'Озброєні мародери в темних плащах і масках. Влаштовують засідки на дорогах, у тунелях і покинутих складах.',
  },
  {
    name: 'Моноліт',
    attitude: 'Ворожа',
    color: '#22d3ee',
    territory: 'Центр Прип’яті, північ «Дуги» та ЧАЕС',
    leader: 'Невідомо (фанатики центру Зони)',
    description:
      'Загадкові бійці в сіро-білій броні з бірюзовими візорами. Безжально стріляють у кожного, хто наближається до Саркофагу ЧАЕС.',
  },
];

export const DIFFICULTIES: Record<
  DifficultyId,
  {
    id: DifficultyId;
    name: string;
    subtitle: string;
    enemyDamageMult: number;
    radMult: number;
    lootMult: number;
  }
> = {
  novice: {
    id: 'novice',
    name: 'Новачок',
    subtitle: 'М’яка радіація, помірна шкода від мутантів, більше набоїв',
    enemyDamageMult: 0.65,
    radMult: 0.6,
    lootMult: 1.3,
  },
  stalker: {
    id: 'stalker',
    name: 'Сталкер',
    subtitle: 'Збалансоване виживання в Чорнобильській Зоні',
    enemyDamageMult: 1.0,
    radMult: 1.0,
    lootMult: 1.0,
  },
  veteran: {
    id: 'veteran',
    name: 'Ветеран',
    subtitle: 'Небезпечні мутанти, сильні аномалії, суворий дефіцит',
    enemyDamageMult: 1.4,
    radMult: 1.35,
    lootMult: 0.8,
  },
  master: {
    id: 'master',
    name: 'Майстер',
    subtitle: 'Максимальний реалізм. Кожен постріл і крок вирішальні',
    enemyDamageMult: 1.85,
    radMult: 1.7,
    lootMult: 0.65,
  },
};

export const STARTER_WEAPONS: WeaponId[] = ['pm', 'obrez'];

export const WEAPON_CATEGORY_LABELS: Record<
  'starter' | 'rifle' | 'smg' | 'shotgun' | 'sniper',
  string
> = {
  starter: 'Початкова зброя',
  rifle: 'Автомати та гвинтівки',
  smg: 'Пістолети-кулемети',
  shotgun: 'Дробовики',
  sniper: 'Снайперські гвинтівки',
};

export const WEAPONS: Record<WeaponId, WeaponSpec> = {
  pm: {
    id: 'pm',
    name: 'ПМ (Пістолет Макарова)',
    category: 'starter',
    caliber: '9×18 мм',
    description: 'Компактний армійський пістолет сталкера-початківця. Швидка перезарядка й точний бій.',
    magSize: 8,
    startTotalAmmo: 114,
    fireRateMs: 210,
    damage: 34,
    pellets: 1,
    range: 85,
    recoil: 0.024,
    spread: 0.011,
    reloadDurationSec: 1.65,
    railType: 'none',
    supportsSuppressor: true,
    supportsLaser: true,
  },
  obrez: {
    id: 'obrez',
    name: 'Обріз БМ-16',
    category: 'starter',
    caliber: '12 калібр (дріб)',
    description: 'Вкорочена двоствольна рушниця. Нищівний залп картеччю в ближньому бою.',
    magSize: 2,
    startTotalAmmo: 114,
    fireRateMs: 260,
    damage: 20,
    pellets: 7,
    range: 42,
    recoil: 0.048,
    spread: 0.09,
    reloadDurationSec: 2.05,
    breakAction: true,
    railType: 'none',
  },
  // Автомати та гвинтівки
  ak74m: {
    id: 'ak74m',
    name: 'АК-74М',
    category: 'rifle',
    caliber: '5.45×39 мм',
    description: 'Модернізований автомат Калашникова. Має бокову планку під СПЦУ чи «Ластівчин хвіст» і кріплення під ГП-25.',
    magSize: 30,
    startTotalAmmo: 150,
    fireRateMs: 105,
    damage: 36,
    pellets: 1,
    range: 145,
    recoil: 0.022,
    spread: 0.012,
    reloadDurationSec: 2.2,
    railType: 'dovetail',
    supportsGp25: true,
    supportsSuppressor: true,
    supportsCompensator: true,
    supportsGrip: true,
    supportsLaser: true,
    supportsMagExtended: true,
  },
  aks74u: {
    id: 'aks74u',
    name: 'АКС-74У',
    category: 'rifle',
    caliber: '5.45×39 мм',
    description: 'Укорочений десантний автомат Калашникова зі складним прикладом. Підтримує СПЦУ, «Ластівчин хвіст» та ГП-25.',
    magSize: 30,
    startTotalAmmo: 150,
    fireRateMs: 92,
    damage: 34,
    pellets: 1,
    range: 120,
    recoil: 0.025,
    spread: 0.015,
    reloadDurationSec: 2.05,
    railType: 'dovetail',
    supportsGp25: true,
    supportsSuppressor: true,
    supportsCompensator: true,
    supportsGrip: true,
    supportsLaser: true,
    supportsMagExtended: true,
  },
  an94: {
    id: 'an94',
    name: 'АН-94 «Абакан»',
    category: 'rifle',
    caliber: '5.45×39 мм',
    description: 'Штурмова гвинтівка зі зміщеним імпульсом віддачі. Підтримує СПЦУ, «Ластівчин хвіст» і гранатомет ГП-25.',
    magSize: 30,
    startTotalAmmo: 150,
    fireRateMs: 88,
    damage: 38,
    pellets: 1,
    range: 155,
    recoil: 0.017,
    spread: 0.009,
    reloadDurationSec: 2.3,
    railType: 'dovetail',
    supportsGp25: true,
    supportsSuppressor: true,
    supportsCompensator: true,
    supportsGrip: true,
    supportsLaser: true,
    supportsMagExtended: true,
  },
  akm: {
    id: 'akm',
    name: 'АКМ',
    category: 'rifle',
    caliber: '7.62×39 мм',
    description: 'Легендарний дерев’яно-сталевий автомат Калашникова. Важка куля, кріплення ГП-25 та планка під СПЦУ / «Ластівчин хвіст».',
    magSize: 30,
    startTotalAmmo: 150,
    fireRateMs: 118,
    damage: 45,
    pellets: 1,
    range: 135,
    recoil: 0.031,
    spread: 0.016,
    reloadDurationSec: 2.25,
    railType: 'dovetail',
    supportsGp25: true,
    supportsSuppressor: true,
    supportsCompensator: true,
    supportsGrip: true,
    supportsLaser: true,
    supportsMagExtended: true,
  },
  m4a1: {
    id: 'm4a1',
    name: 'M4A1 (AR-15)',
    category: 'rifle',
    caliber: '5.56×45 мм NATO',
    description: 'Американський штурмовий карабін платформи AR із вбудованою планкою Пікатінні для прямого монтажу ACOG та аксесуарів.',
    magSize: 30,
    startTotalAmmo: 150,
    fireRateMs: 90,
    damage: 37,
    pellets: 1,
    range: 155,
    recoil: 0.018,
    spread: 0.009,
    reloadDurationSec: 2.05,
    railType: 'picatinny',
    supportsSuppressor: true,
    supportsCompensator: true,
    supportsGrip: true,
    supportsLaser: true,
    supportsMagExtended: true,
  },
  scarl: {
    id: 'scarl',
    name: 'FN SCAR-L («Скарель»)',
    category: 'rifle',
    caliber: '5.56×45 мм NATO',
    description: 'Бельгійська модульна гвинтівка з монолітною планкою Пікатінні. Ідеальна платформа під ACOG, ДГК та тактичний обвіс.',
    magSize: 30,
    startTotalAmmo: 150,
    fireRateMs: 98,
    damage: 40,
    pellets: 1,
    range: 165,
    recoil: 0.017,
    spread: 0.008,
    reloadDurationSec: 2.1,
    railType: 'picatinny',
    supportsSuppressor: true,
    supportsCompensator: true,
    supportsGrip: true,
    supportsLaser: true,
    supportsMagExtended: true,
  },
  fnfal: {
    id: 'fnfal',
    name: 'FN FAL',
    category: 'rifle',
    caliber: '7.62×51 мм NATO',
    description: 'Важка бойова гвинтівка з планкою Пікатінні та нищівною пробивною силою.',
    magSize: 20,
    startTotalAmmo: 120,
    fireRateMs: 145,
    damage: 54,
    pellets: 1,
    range: 170,
    recoil: 0.036,
    spread: 0.01,
    reloadDurationSec: 2.4,
    railType: 'picatinny',
    supportsSuppressor: true,
    supportsCompensator: true,
    supportsGrip: true,
    supportsLaser: true,
    supportsMagExtended: true,
  },
  g36: {
    id: 'g36',
    name: 'HK G36',
    category: 'rifle',
    caliber: '5.56×45 мм NATO',
    description: 'Німецька полімерна гвинтівка з верхньою планкою Пікатінні під оптику ACOG та коліматори.',
    magSize: 30,
    startTotalAmmo: 150,
    fireRateMs: 96,
    damage: 37,
    pellets: 1,
    range: 155,
    recoil: 0.019,
    spread: 0.009,
    reloadDurationSec: 2.1,
    railType: 'picatinny',
    supportsSuppressor: true,
    supportsCompensator: true,
    supportsGrip: true,
    supportsLaser: true,
    supportsMagExtended: true,
  },
  // Пістолети-кулемети
  vityaz: {
    id: 'vityaz',
    name: 'ПП-19-01 «Витязь»',
    category: 'smg',
    caliber: '9×19 мм',
    description: 'Сучасний пістолет-кулемет на базі АК із боковою планкою «Ластівчин хвіст».',
    magSize: 30,
    startTotalAmmo: 180,
    fireRateMs: 82,
    damage: 28,
    pellets: 1,
    range: 88,
    recoil: 0.015,
    spread: 0.018,
    reloadDurationSec: 1.9,
    railType: 'dovetail',
    supportsSuppressor: true,
    supportsCompensator: true,
    supportsGrip: true,
    supportsLaser: true,
    supportsMagExtended: true,
  },
  mp5: {
    id: 'mp5',
    name: 'HK MP5',
    category: 'smg',
    caliber: '9×19 мм',
    description: 'Високоточний німецький пістолет-кулемет із верхньою планкою Пікатінні.',
    magSize: 30,
    startTotalAmmo: 180,
    fireRateMs: 78,
    damage: 27,
    pellets: 1,
    range: 92,
    recoil: 0.012,
    spread: 0.014,
    reloadDurationSec: 1.85,
    railType: 'picatinny',
    supportsSuppressor: true,
    supportsCompensator: true,
    supportsGrip: true,
    supportsLaser: true,
    supportsMagExtended: true,
  },
  uzi: {
    id: 'uzi',
    name: 'UZI',
    category: 'smg',
    caliber: '9×19 мм',
    description: 'Компактний штурмовий ПП із магазином у руків’ї для стрімких сутичок у тунелях.',
    magSize: 32,
    startTotalAmmo: 192,
    fireRateMs: 92,
    damage: 26,
    pellets: 1,
    range: 75,
    recoil: 0.018,
    spread: 0.024,
    reloadDurationSec: 1.8,
    railType: 'none',
    supportsSuppressor: true,
    supportsMagExtended: true,
  },
  ppsh41: {
    id: 'ppsh41',
    name: 'ППШ-41',
    category: 'smg',
    caliber: '7.62×25 мм ТТ',
    description: 'Швидкострільний ПП із перфорованим кожухом та величезним барабаном на 71 набій.',
    magSize: 71,
    startTotalAmmo: 213,
    fireRateMs: 68,
    damage: 25,
    pellets: 1,
    range: 80,
    recoil: 0.019,
    spread: 0.025,
    reloadDurationSec: 2.6,
    railType: 'none',
    supportsCompensator: true,
  },
  // Дробовики
  toz34: {
    id: 'toz34',
    name: 'ТОЗ-34',
    category: 'shotgun',
    caliber: '12 калібр',
    description: 'Класична вертикальна двоствольна мисливська рушниця з високою щільністю дробу.',
    magSize: 2,
    startTotalAmmo: 64,
    fireRateMs: 220,
    damage: 24,
    pellets: 8,
    range: 56,
    recoil: 0.044,
    spread: 0.068,
    reloadDurationSec: 2.1,
    breakAction: true,
    railType: 'none',
  },
  saiga12: {
    id: 'saiga12',
    name: 'Сайга-12',
    category: 'shotgun',
    caliber: '12 калібр',
    description: 'Самозарядний гладкоствольний карабін на базі АК із планкою «Ластівчин хвіст».',
    magSize: 8,
    startTotalAmmo: 72,
    fireRateMs: 240,
    damage: 19,
    pellets: 7,
    range: 52,
    recoil: 0.046,
    spread: 0.075,
    reloadDurationSec: 2.35,
    railType: 'dovetail',
    supportsSuppressor: true,
    supportsCompensator: true,
    supportsGrip: true,
    supportsLaser: true,
    supportsMagExtended: true,
  },
  spas12: {
    id: 'spas12',
    name: 'SPAS-12',
    category: 'shotgun',
    caliber: '12 калібр',
    description: 'Тактичний бойовий дробовик із верхньою планкою Пікатінні та відкидним прикладом.',
    magSize: 8,
    startTotalAmmo: 72,
    fireRateMs: 290,
    damage: 22,
    pellets: 8,
    range: 55,
    recoil: 0.05,
    spread: 0.072,
    reloadDurationSec: 2.4,
    railType: 'picatinny',
    supportsSuppressor: true,
    supportsLaser: true,
  },
  mossberg500: {
    id: 'mossberg500',
    name: 'Mossberg 500',
    category: 'shotgun',
    caliber: '12 калібр',
    description: 'Надійна помпова рушниця з трубчастим підствольним магазином — не боїться бруду Зони.',
    magSize: 6,
    startTotalAmmo: 66,
    fireRateMs: 420,
    damage: 24,
    pellets: 8,
    range: 58,
    recoil: 0.048,
    spread: 0.066,
    reloadDurationSec: 2.2,
    railType: 'none',
    supportsLaser: true,
  },
  // Снайперські гвинтівки
  svu: {
    id: 'svu',
    name: 'СВУ',
    category: 'sniper',
    caliber: '7.62×54 мм R',
    description: 'Снайперська гвинтівка укорочена (булл-пап) з масивним дульним гальмом і планкою під СПЦУ.',
    magSize: 10,
    startTotalAmmo: 80,
    fireRateMs: 280,
    damage: 88,
    pellets: 1,
    range: 240,
    recoil: 0.042,
    spread: 0.003,
    reloadDurationSec: 2.35,
    integratedSuppressor: true,
    scopeZoomFov: 26,
    railType: 'dovetail',
    supportsLaser: true,
    supportsMagExtended: true,
  },
  mosin: {
    id: 'mosin',
    name: 'Гвинтівка Мосіна',
    category: 'sniper',
    caliber: '7.62×54 мм R',
    description: 'Перевірена часом болтова трилінійка з високою початковою швидкістю кулі.',
    magSize: 5,
    startTotalAmmo: 65,
    fireRateMs: 850,
    damage: 115,
    pellets: 1,
    range: 260,
    recoil: 0.055,
    spread: 0.002,
    reloadDurationSec: 2.55,
    boltAction: true,
    scopeZoomFov: 26,
    railType: 'none',
    supportsSuppressor: true,
  },
  vss: {
    id: 'vss',
    name: 'ВСС «Вінторєз»',
    category: 'sniper',
    caliber: '9×39 мм СП-5',
    description: 'Спеціальна безшумна снайперська гвинтівка з інтегрованим глушником і боковою планкою.',
    magSize: 10,
    startTotalAmmo: 100,
    fireRateMs: 145,
    damage: 68,
    pellets: 1,
    range: 205,
    recoil: 0.018,
    spread: 0.003,
    reloadDurationSec: 2.15,
    integratedSuppressor: true,
    scopeZoomFov: 26,
    railType: 'dovetail',
    supportsGrip: true,
    supportsLaser: true,
    supportsMagExtended: true,
  },
  asval: {
    id: 'asval',
    name: 'АС «Вал»',
    category: 'sniper',
    caliber: '9×39 мм СП-6',
    description: 'Безшумний спеціальний автомат із перфорованим інтегрованим глушником і планкою «Ластівчин хвіст».',
    magSize: 20,
    startTotalAmmo: 140,
    fireRateMs: 85,
    damage: 48,
    pellets: 1,
    range: 175,
    recoil: 0.016,
    spread: 0.006,
    reloadDurationSec: 2.1,
    integratedSuppressor: true,
    scopeZoomFov: 30,
    railType: 'dovetail',
    supportsGrip: true,
    supportsLaser: true,
    supportsMagExtended: true,
  },
};

export const MELEE_WEAPONS: Record<MeleeId, MeleeSpec> = {
  machete: {
    id: 'machete',
    name: 'Мачете',
    description: 'Важке широке лезо для прорубування крізь хащі та бою з мутантами.',
    damage: 58,
    range: 2.7,
    cooldownMs: 560,
  },
  shovel: {
    id: 'shovel',
    name: 'Саперна лопата',
    description: 'Армійська БСЛ-110 із загартованою кромкою — надійна та нищівна.',
    damage: 64,
    range: 2.6,
    cooldownMs: 650,
  },
  knife: {
    id: 'knife',
    name: 'Бойовий ніж 6Х5',
    description: 'Швидкий штик-ніж сталкера для блискавичних ударів.',
    damage: 44,
    range: 2.35,
    cooldownMs: 390,
  },
};

export interface RadioTrack {
  id: string;
  artist: string;
  title: string;
  durationLabel: string;
  bpm: number;
  mood: string;
}

export const RADIO_TRACKS: RadioTrack[] = [
  {
    id: 'anastymoza',
    artist: 'Анастимоза',
    title: 'Хризантеми',
    durationLabel: '03:18',
    bpm: 112,
    mood: 'Похмурий пост-панк / гітарний перебір',
  },
  {
    id: 'sadsvit',
    artist: 'SadSvit',
    title: 'Касета',
    durationLabel: '02:54',
    bpm: 124,
    mood: 'Холодний синтвейв / ностальгія Зони',
  },
  {
    id: 'campfire',
    artist: 'Багаття Зони',
    title: 'Туман над Кордоном (Гітара)',
    durationLabel: '03:40',
    bpm: 78,
    mood: 'Акустична гітара біля вогнища',
  },
];

export const MAX_CARRY_WEIGHT = 50;

// 7072 м × 7072 м ≈ 50.01 км² загальна площа Чорнобильської Темної Зони
export const WORLD_HALF_SIZE = 3536;

// 24 ігрові години = 10 реальних хвилин (86400 / 600 = 144×)
export const GAME_TIME_SCALE = 144;

export const SEASON_START_OPTIONS: Array<{
  id: SeasonId;
  label: string;
  dateStr: string;
  baseDateMs: number;
  note: string;
}> = [
  {
    id: 'summer',
    label: 'Літо',
    dateStr: '17.07.2024 19:30',
    baseDateMs: new Date(2024, 6, 17, 19, 30, 0).getTime(),
    note: 'Теплі вечори та дощі',
  },
  {
    id: 'autumn',
    label: 'Осінь',
    dateStr: '17.10.2024 16:30',
    baseDateMs: new Date(2024, 9, 17, 16, 30, 0).getTime(),
    note: 'Рудий ліс і густі тумани',
  },
  {
    id: 'winter',
    label: 'Зима (Сніг)',
    dateStr: '17.01.2025 13:30',
    baseDateMs: new Date(2025, 0, 17, 13, 30, 0).getTime(),
    note: 'Засніжена Зона та хуртовини',
  },
  {
    id: 'spring',
    label: 'Весна',
    dateStr: '17.04.2025 08:30',
    baseDateMs: new Date(2025, 3, 17, 8, 30, 0).getTime(),
    note: 'Свіжі світанки й грози',
  },
];

export function getSeasonFromDate(d: Date): {
  id: SeasonId;
  label: string;
  isWinter: boolean;
} {
  const m = d.getMonth();
  if (m === 11 || m === 0 || m === 1) {
    return { id: 'winter', label: 'Зима', isWinter: true };
  }
  if (m >= 2 && m <= 4) {
    return { id: 'spring', label: 'Весна', isWinter: false };
  }
  if (m >= 5 && m <= 7) {
    return { id: 'summer', label: 'Літо', isWinter: false };
  }
  return { id: 'autumn', label: 'Осінь', isWinter: false };
}

export const ZONE_COORDS = {
  startSurface: { x: 0, z: 1450 },
  village: { x: 0, z: 620 },
  freedom: { x: -1650, z: 1180 },
  cobraBunker: { x: -1659.5, z: 1189.5 },
  duty: { x: 1720, z: 1220 },
  checkpoint: { x: 1420, z: 260 },
  siviyCamp: { x: -1380, z: -180 },
  swamp: { x: -1680, z: -380 },
  forestSecretExit: { x: -1280, z: -520 },
  factory: { x: 380, z: -1120 },
  tunnels: { x: -880, z: -1620 },
  radarDuga: { x: -2180, z: -2150 },
  pripyat: { x: 1180, z: -2280 },
  chnpp: { x: 0, z: -2920 },
} as const;

export function calcInventoryWeight(items: InventoryItem[]): number {
  let total = 0;
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    if (it.count > 0) {
      total += it.weight * it.count;
    }
  }
  return Math.round(total * 100) / 100;
}

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: 'medkit_army',
    name: 'Армійська аптечка',
    category: 'med',
    description: 'Зупиняє кровотечу та відновлює 55 од. здоров’я.',
    count: 3,
    weight: 0.4,
    effect: { hp: 55, bleeding: true },
    value: 450,
  },
  {
    id: 'bandage',
    name: 'Бинт стерильний',
    category: 'med',
    description: 'Швидка перев’язка, відновлює 20 од. здоров’я.',
    count: 4,
    weight: 0.1,
    effect: { hp: 20, bleeding: true },
    value: 120,
  },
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
  {
    id: 'tushonka',
    name: 'Тушонка «Сніданок сталкера»',
    category: 'food',
    description: 'Консервоване м’ясо, відновлює ситість (+50).',
    count: 2,
    weight: 0.5,
    effect: { hunger: 50, hp: 5 },
    value: 180,
  },
  {
    id: 'bread',
    name: 'Хліб',
    category: 'food',
    description: 'Сухий буханець, вгамовує голод (+28).',
    count: 2,
    weight: 0.3,
    effect: { hunger: 28 },
    value: 60,
  },
  {
    id: 'water_bottle',
    name: 'Очищена вода',
    category: 'water',
    description: 'Фляга чистої води, відновлює спрагу (+55) та витривалість.',
    count: 3,
    weight: 0.5,
    effect: { thirst: 55, stamina: 35 },
    value: 110,
  },
  {
    id: 'energy_drink',
    name: 'Енергетик «Нон-Стоп Зона»',
    category: 'water',
    description: 'Миттєво відновлює витривалість (+85), спрагу (+20) та знімає втому (-45).',
    count: 2,
    weight: 0.3,
    effect: { stamina: 85, thirst: 20, fatigue: -45 },
    value: 160,
  },
  {
    id: 'thermos_tea',
    name: 'Термос із гарячим чаєм',
    category: 'water',
    description: 'Зігріває взимку (+55 тепла), повертає силу й здоров’я (+20 HP), витривалість (+75) і знімає втому (-55).',
    count: 2,
    weight: 0.65,
    effect: { warmth: 55, stamina: 75, hp: 20, fatigue: -55, thirst: 25 },
    value: 340,
  },
  {
    id: 'chem_warmer',
    name: 'Хімічна грілка',
    category: 'med',
    description: 'Одноразовий екзотермічний пакет: миттєво зігріває на +70 од. тепла й рятує від обмороження взимку.',
    count: 2,
    weight: 0.15,
    effect: { warmth: 70 },
    value: 220,
  },
  {
    id: 'battery_pack',
    name: 'Літієва батарея',
    category: 'battery',
    description: 'Живлення для тактичного ліхтаря та детектора (+60%).',
    count: 2,
    weight: 0.2,
    effect: { battery: 60 },
    value: 140,
  },
  {
    id: 'muzzle_compensator',
    name: 'ДГК «Шторм»',
    category: 'accessory',
    description: 'Дульне гальмо-компенсатор для автоматів та ПП: зменшує віддачу на 30% і покращує купність.',
    count: 1,
    weight: 0.25,
    value: 490,
  },
];

export const INITIAL_GRENADES: Record<GrenadeId, number> = {
  f1: 1,
  rgd5: 2,
  rgn6: 1,
};

export const GRENADE_SPECS: Record<
  GrenadeId,
  {
    id: GrenadeId;
    name: string;
    shortName: string;
    description: string;
    fuseSec: number;
    impactTrigger: boolean;
    radius: number;
    damage: number;
    throwSpeed: number;
    price: number;
  }
> = {
  f1: {
    id: 'f1',
    name: 'Граната Ф-1 («Лимонка»)',
    shortName: 'Ф-1',
    description: 'Оборонна осколкова граната з широким радіусом ураження (12 м) і затримкою 3.2 с.',
    fuseSec: 3.2,
    impactTrigger: false,
    radius: 12,
    damage: 210,
    throwSpeed: 18,
    price: 360,
  },
  rgd5: {
    id: 'rgd5',
    name: 'Граната РГД-5',
    shortName: 'РГД-5',
    description: 'Легка наступальна граната з далеким кидком, радіусом 8.5 м і детонацією через 2.6 с.',
    fuseSec: 2.6,
    impactTrigger: false,
    radius: 8.5,
    damage: 165,
    throwSpeed: 23,
    price: 290,
  },
  rgn6: {
    id: 'rgn6',
    name: 'Граната РГН-6 (Ударна)',
    shortName: 'РГН-6',
    description: 'Наступальна граната з ударним запалом — детонує миттєво при зіткненні з ціллю або землею.',
    fuseSec: 3.4,
    impactTrigger: true,
    radius: 8.0,
    damage: 175,
    throwSpeed: 22,
    price: 410,
  },
};

export const WORLD_LOCATIONS: WorldLocation[] = [
  {
    id: 'start_bunker',
    name: 'Початковий бункер',
    x: ZONE_COORDS.startSurface.x,
    z: ZONE_COORDS.startSurface.z,
    radius: 36,
    type: 'safe',
    description: 'Твій захищений схрон на південному Кордоні. Безпечно, мутантів немає.',
    spawnPos: { x: 0, y: -14, z: 2.8, yaw: 0 },
  },
  {
    id: 'village',
    name: 'Покинуте село «Кордон»',
    x: ZONE_COORDS.village.x,
    z: ZONE_COORDS.village.z,
    radius: 115,
    type: 'danger',
    description: 'Розвалені хати, заіржавілі авто та перші сліди аномалій уздовж траси.',
    spawnPos: { x: ZONE_COORDS.village.x, z: ZONE_COORDS.village.z + 24, yaw: 0 },
  },
  {
    id: 'freedom_base',
    name: 'База «Волі»',
    x: ZONE_COORDS.freedom.x,
    z: ZONE_COORDS.freedom.z,
    radius: 125,
    type: 'freedom',
    description: 'Нейтральний південно-західний гарнізон вільних сталкерів та бункер Кобри.',
    spawnPos: { x: ZONE_COORDS.freedom.x + 26, z: ZONE_COORDS.freedom.z - 8, yaw: 0.9 },
  },
  {
    id: 'duty_base',
    name: 'База «Долгу»',
    x: ZONE_COORDS.duty.x,
    z: ZONE_COORDS.duty.z,
    radius: 125,
    type: 'duty',
    description: 'Укріплений південно-східний гарнізон «Долгу» із суворою дисципліною.',
    spawnPos: { x: ZONE_COORDS.duty.x - 26, z: ZONE_COORDS.duty.z - 8, yaw: -0.9 },
  },
  {
    id: 'military_checkpoint',
    name: 'Старий блокпост',
    x: ZONE_COORDS.checkpoint.x,
    z: ZONE_COORDS.checkpoint.z,
    radius: 95,
    type: 'danger',
    description: 'Східний армійський пост із БТР, мішками з піском і вежею.',
    spawnPos: { x: ZONE_COORDS.checkpoint.x - 18, z: ZONE_COORDS.checkpoint.z + 12, yaw: -1.1 },
  },
  {
    id: 'forest_swamp',
    name: 'Рудий ліс та Болота',
    x: ZONE_COORDS.swamp.x,
    z: ZONE_COORDS.swamp.z,
    radius: 260,
    type: 'danger',
    description: 'Безкрайній рудий ліс, табір Сивого, трясовина з артефактами та химери.',
    spawnPos: { x: ZONE_COORDS.siviyCamp.x + 12, z: ZONE_COORDS.siviyCamp.z + 12, yaw: 0.7 },
  },
  {
    id: 'factory',
    name: 'Закинутий завод «Росток-2»',
    x: ZONE_COORDS.factory.x,
    z: ZONE_COORDS.factory.z,
    radius: 145,
    type: 'danger',
    description: 'Великі цехи «Росток-2» з кровососами й снорками. Під цехом є люк у Старий бункер.',
    spawnPos: { x: ZONE_COORDS.factory.x, z: ZONE_COORDS.factory.z + 28, yaw: 0 },
  },
  {
    id: 'old_bunker',
    name: 'Старий бункер',
    x: ZONE_COORDS.factory.x,
    z: ZONE_COORDS.factory.z,
    radius: 40,
    type: 'safe',
    description: 'Засекречена підземна лабораторія під заводом із таємним виходом у Рудий ліс.',
    spawnPos: { x: ZONE_COORDS.factory.x, y: -28, z: ZONE_COORDS.factory.z + 6, yaw: 0 },
  },
  {
    id: 'tunnels',
    name: 'Підземні тунелі',
    x: ZONE_COORDS.tunnels.x,
    z: ZONE_COORDS.tunnels.z,
    radius: 110,
    type: 'danger',
    description: 'Комунікаційний залізничний тунель під північним валом з аномаліями Електра.',
    spawnPos: { x: ZONE_COORDS.tunnels.x, z: ZONE_COORDS.tunnels.z + 22, yaw: 0 },
  },
  {
    id: 'radar_duga',
    name: 'ЗГРЛС «Дуга» (Радар)',
    x: ZONE_COORDS.radarDuga.x,
    z: ZONE_COORDS.radarDuga.z,
    radius: 175,
    type: 'landmark',
    description: 'Гігантські антени загоризонтного радару на північному заході. Висока електроактивність і цінні схрони.',
    spawnPos: { x: ZONE_COORDS.radarDuga.x + 25, z: ZONE_COORDS.radarDuga.z + 28, yaw: 0.6 },
  },
  {
    id: 'pripyat',
    name: 'Місто Прип’ять',
    x: ZONE_COORDS.pripyat.x,
    z: ZONE_COORDS.pripyat.z,
    radius: 260,
    type: 'landmark',
    description: 'Мертве місто атомників: панельні багатоповерхівки, ДК «Енергетик», Колесо огляду, лікарня та школи.',
    spawnPos: { x: ZONE_COORDS.pripyat.x, z: ZONE_COORDS.pripyat.z + 65, yaw: 0 },
  },
  {
    id: 'chnpp',
    name: 'Територія ЧАЕС',
    x: ZONE_COORDS.chnpp.x,
    z: ZONE_COORDS.chnpp.z,
    radius: 230,
    type: 'landmark',
    description: 'Північний рубіж Зони біля Саркофагу, вентиляційної труби та градирні. Смертельний радіофон.',
    spawnPos: { x: ZONE_COORDS.chnpp.x, z: ZONE_COORDS.chnpp.z + 45, yaw: 0 },
  },
];

export interface AccessorySpec {
  id: AccessoryId;
  slot: AccessorySlot;
  name: string;
  shortLabel: string;
  description: string;
  compatibilityNote: string;
  price: number;
}

export const EMPTY_ATTACHMENTS: WeaponAttachments = {
  dovetailMount: false,
  optic: 'none',
  muzzle: 'none',
  underbarrel: 'none',
  mag: 'none',
};

export function getEffectiveMagSize(spec: WeaponSpec, att?: WeaponAttachments): number {
  if (att?.mag === 'extended' && spec.supportsMagExtended) {
    return Math.max(spec.magSize + 2, Math.round(spec.magSize * 1.35));
  }
  return spec.magSize;
}

export const DEFAULT_OWNED_ACCESSORIES: Record<AccessoryId, boolean> = {
  dovetail_mount: false,
  optic_spcu: false,
  optic_acog: false,
  optic_kobra: false,
  optic_night: false,
  optic_okp7: false,
  muzzle_suppressor: false,
  muzzle_compensator: true,
  muzzle_heavy: false,
  ub_gp25: false,
  ub_grip: false,
  ub_laser: false,
  ub_flashlight: false,
  mag_extended: false,
};

export const ACCESSORY_SPECS: Record<AccessoryId, AccessorySpec> = {
  dovetail_mount: {
    id: 'dovetail_mount',
    slot: 'mount',
    name: 'Кріплення «Ластівчин хвіст» (Б-13)',
    shortLabel: 'Ластівчин хвіст',
    description:
      'Перехідна планка на боковий прилив зброї АК-серії, що дозволяє встановлювати приціли ACOG, ПНБ та коліматори.',
    compatibilityNote: 'АК-74М, АКС-74У, АН-94 «Абакан», АКМ, Сайга-12, Витязь, ВСС, Вал, СВУ',
    price: 380,
  },
  optic_spcu: {
    id: 'optic_spcu',
    slot: 'optic',
    name: 'Приціл СПЦУ (ПСО 4×)',
    shortLabel: 'СПЦУ',
    description:
      'Армійський оптичний приціл із далекомірною сіткою СПЦУ/ПСО. Ставиться напряму на бокову планку АК.',
    compatibilityNote: 'Зброя АК-типу / «Ластівчин хвіст» (АК-74М, АКС-74У, Абакан, АКМ, СВУ, ВСС, Вал)',
    price: 780,
  },
  optic_acog: {
    id: 'optic_acog',
    slot: 'optic',
    name: 'Приціл ACOG 4×32',
    shortLabel: 'ACOG',
    description:
      'Бойовий оптичний приціл із підсвіченим шевроном. Ставиться на планку Пікатінні або на АК через «Ластівчин хвіст».',
    compatibilityNote: 'Пікатінні (M4A1, SCAR-L, G36, FAL) або АК із кріпленням «Ластівчин хвіст»',
    price: 1080,
  },
  optic_kobra: {
    id: 'optic_kobra',
    slot: 'optic',
    name: 'Коліматор «Кобра» / EOTech',
    shortLabel: 'Коліматор',
    description:
      'Відкритий рефлексний приціл без затемнення країв для швидкого прицілювання в ближньому й середньому бою.',
    compatibilityNote: 'Пікатінні (M4A1, SCAR-L, G36, MP5) або зброя з «Ластівчиним хвостом»',
    price: 620,
  },
  optic_night: {
    id: 'optic_night',
    slot: 'optic',
    name: 'Нічний приціл ПНБ «1ПН93»',
    shortLabel: 'ПНБ 3×',
    description:
      'Електронно-оптичний приціл із зеленим підсилювачем залишкового світла для нічних рейдів і підземель.',
    compatibilityNote: 'Пікатінні або бокова планка / «Ластівчин хвіст»',
    price: 1450,
  },
  optic_okp7: {
    id: 'optic_okp7',
    slot: 'optic',
    name: 'Коліматор ОКП-7 (Зелена марка)',
    shortLabel: 'ОКП-7',
    description:
      'Надлегкий безрамковий голографічний приціл зі швидким захватом цілі та мінімальним перекриттям огляду.',
    compatibilityNote: 'Пікатінні або «Ластівчин хвіст» (АК-серія, Вал, СВУ)',
    price: 740,
  },
  muzzle_suppressor: {
    id: 'muzzle_suppressor',
    slot: 'muzzle',
    name: 'Глушник (ПБС-1 / Тактичний)',
    shortLabel: 'Глушник',
    description: 'Знижує гучність пострілу та повністю гасить дульний спалах.',
    compatibilityNote: 'Більшість автоматів, ПП і пістолетів (окрім двостволок та ВСС/Вал/СВУ)',
    price: 820,
  },
  muzzle_compensator: {
    id: 'muzzle_compensator',
    slot: 'muzzle',
    name: 'ДГК «Шторм»',
    shortLabel: 'ДГК',
    description: 'Реактивне дульне гальмо-компенсатор: зменшує віддачу на 30% і звужує розкид.',
    compatibilityNote: 'Автомати, ПП та самозарядні карабіни',
    price: 490,
  },
  muzzle_heavy: {
    id: 'muzzle_heavy',
    slot: 'muzzle',
    name: 'Посилений тактичний глушник АТГ-2',
    shortLabel: 'Глушник АТГ',
    description:
      'Масивний армійський глушник: прибирає спалах, зменшує віддачу на 20% і підвищує купність стрільби.',
    compatibilityNote: 'Штурмові гвинтівки, пістолети-кулемети та Сайга-12',
    price: 1180,
  },
  ub_gp25: {
    id: 'ub_gp25',
    slot: 'underbarrel',
    name: 'Підствольний гранатомет ГП-25',
    shortLabel: 'ГП-25',
    description: 'Підствольний 40-мм гранатомет під ВОГ-25 (клавіша [V]).',
    compatibilityNote: 'ЛИШЕ зброя типу АК: АК-74М, АКС-74У, АН-94 «Абакан», АКМ',
    price: 1250,
  },
  ub_grip: {
    id: 'ub_grip',
    slot: 'underbarrel',
    name: 'Тактичне руків’я РК-1',
    shortLabel: 'Руків’я',
    description: 'Вертикальна рукоятка утримання: зменшує віддачу на 22% та підвищує стабільність.',
    compatibilityNote: 'АК-серія, M4A1, SCAR-L, G36, FN FAL, Сайга-12, Витязь, MP5, ВСС, Вал',
    price: 440,
  },
  ub_laser: {
    id: 'ub_laser',
    slot: 'underbarrel',
    name: 'Лазерний цілевказівник (ЛЦВ)',
    shortLabel: 'ЛЦВ',
    description: 'Проєктує яскравий червоний промінь і зменшує розкид стрільби від стегна на 38%.',
    compatibilityNote: 'Сучасні штурмові гвинтівки, ПП, тактичні дробовики й пістолети',
    price: 540,
  },
  ub_flashlight: {
    id: 'ub_flashlight',
    slot: 'underbarrel',
    name: 'Підствольний прожектор «Клещ-2»',
    shortLabel: 'Прожектор',
    description:
      'Потужний тактичний ліхтар на цівці: підсилює дальність освітлення і на 35% знижує розхід батареї.',
    compatibilityNote: 'Автомати, ПП, тактичні дробовики й снайперські гвинтівки',
    price: 610,
  },
  mag_extended: {
    id: 'mag_extended',
    slot: 'mag',
    name: 'Збільшений магазин (+35% ємності)',
    shortLabel: 'Збільш. маг.',
    description: 'Подовжений або спарений магазин підвищеної ємності (+35% набоїв без перезарядки).',
    compatibilityNote: 'Автомати, ПП, Сайга-12, ВСС, Вал, СВУ',
    price: 890,
  },
};

export const ACCESSORY_LIST: AccessorySpec[] = Object.values(ACCESSORY_SPECS);

export function canEquipAccessory(
  weaponId: WeaponId,
  accessoryId: AccessoryId,
  currentAtt: WeaponAttachments
): { ok: boolean; reason?: string } {
  const spec = WEAPONS[weaponId];
  switch (accessoryId) {
    case 'dovetail_mount':
      return spec.railType === 'dovetail'
        ? { ok: true }
        : {
            ok: false,
            reason:
              spec.railType === 'picatinny'
                ? 'Ця зброя вже має штатну планку Пікатінні!'
                : 'На цю зброю не встановлюється «Ластівчин хвіст»',
          };
    case 'optic_spcu':
      return spec.railType === 'dovetail'
        ? { ok: true }
        : {
            ok: false,
            reason: 'СПЦУ кріпиться лише на зброю АК-сімейства / «Ластівчин хвіст»',
          };
    case 'optic_acog':
    case 'optic_kobra':
    case 'optic_night':
    case 'optic_okp7':
      if (spec.railType === 'picatinny') return { ok: true };
      if (spec.railType === 'dovetail') {
        if (accessoryId === 'optic_night') {
          return { ok: true };
        }
        return currentAtt.dovetailMount
          ? { ok: true }
          : {
              ok: false,
              reason:
                'На АК спочатку встановіть кріплення «Ластівчин хвіст», щоб поставити цей приціл!',
            };
      }
      return {
        ok: false,
        reason: 'Потрібна планка Пікатінні або кріплення «Ластівчин хвіст»',
      };
    case 'muzzle_suppressor':
    case 'muzzle_heavy':
      if (spec.integratedSuppressor) {
        return { ok: false, reason: 'Зброя вже має інтегрований глушник' };
      }
      return spec.supportsSuppressor
        ? { ok: true }
        : { ok: false, reason: 'На цю модель глушник не встановлюється' };
    case 'muzzle_compensator':
      if (spec.integratedSuppressor) {
        return { ok: false, reason: 'Зброя вже має інтегрований глушник' };
      }
      return spec.supportsCompensator
        ? { ok: true }
        : { ok: false, reason: 'На цю модель ДГК не встановлюється' };
    case 'ub_gp25':
      return spec.supportsGp25
        ? { ok: true }
        : {
            ok: false,
            reason: 'ГП-25 ставиться лише на автомати типу АК (АК-74М, АКС-74У, Абакан, АКМ)',
          };
    case 'ub_grip':
      return spec.supportsGrip
        ? { ok: true }
        : { ok: false, reason: 'На цій моделі немає кріплення під тактичне руків’я' };
    case 'ub_laser':
      return spec.supportsLaser
        ? { ok: true }
        : { ok: false, reason: 'На цій моделі немає кріплення під ЛЦВ' };
    case 'ub_flashlight':
      return spec.supportsLaser || spec.supportsGrip
        ? { ok: true }
        : { ok: false, reason: 'На цій моделі немає кріплення для підствольного прожектора' };
    case 'mag_extended':
      return spec.supportsMagExtended
        ? { ok: true }
        : { ok: false, reason: 'Для цієї зброї немає збільшеного магазина' };
  }
}

export function sanitizeAttachmentsForWeapon(
  weaponId: WeaponId,
  att: WeaponAttachments
): WeaponAttachments {
  const spec = WEAPONS[weaponId];
  const dovetailMount = spec.railType === 'dovetail' ? Boolean(att.dovetailMount) : false;

  let optic = att.optic;
  if (optic === 'spcu' && spec.railType !== 'dovetail') optic = 'none';
  if (optic === 'night' && spec.railType === 'none') optic = 'none';
  if (optic === 'acog' || optic === 'kobra' || optic === 'okp7') {
    if (spec.railType === 'none') optic = 'none';
    if (spec.railType === 'dovetail' && !dovetailMount) optic = 'none';
  }

  let muzzle = att.muzzle;
  if (
    (muzzle === 'suppressor' || muzzle === 'heavy_supp') &&
    (!spec.supportsSuppressor || spec.integratedSuppressor)
  ) {
    muzzle = 'none';
  }
  if (muzzle === 'compensator' && (!spec.supportsCompensator || spec.integratedSuppressor)) {
    muzzle = 'none';
  }

  let underbarrel = att.underbarrel;
  if (underbarrel === 'gp25' && !spec.supportsGp25) underbarrel = 'none';
  if (underbarrel === 'grip' && !spec.supportsGrip) underbarrel = 'none';
  if (underbarrel === 'laser' && !spec.supportsLaser) underbarrel = 'none';
  if (underbarrel === 'flashlight' && !spec.supportsLaser && !spec.supportsGrip) {
    underbarrel = 'none';
  }

  const mag = att.mag === 'extended' && spec.supportsMagExtended ? 'extended' : 'none';

  return { dovetailMount, optic, muzzle, underbarrel, mag };
}

export function isAccessoryEquippedOn(
  att: WeaponAttachments,
  accessoryId: AccessoryId
): boolean {
  switch (accessoryId) {
    case 'dovetail_mount':
      return att.dovetailMount;
    case 'optic_spcu':
      return att.optic === 'spcu';
    case 'optic_acog':
      return att.optic === 'acog';
    case 'optic_kobra':
      return att.optic === 'kobra';
    case 'optic_night':
      return att.optic === 'night';
    case 'optic_okp7':
      return att.optic === 'okp7';
    case 'muzzle_suppressor':
      return att.muzzle === 'suppressor';
    case 'muzzle_compensator':
      return att.muzzle === 'compensator';
    case 'muzzle_heavy':
      return att.muzzle === 'heavy_supp';
    case 'ub_gp25':
      return att.underbarrel === 'gp25';
    case 'ub_grip':
      return att.underbarrel === 'grip';
    case 'ub_laser':
      return att.underbarrel === 'laser';
    case 'ub_flashlight':
      return att.underbarrel === 'flashlight';
    case 'mag_extended':
      return att.mag === 'extended';
  }
}

export function toggleAccessoryOnLoadout(
  weaponId: WeaponId,
  currentAtt: WeaponAttachments,
  accessoryId: AccessoryId
): { next: WeaponAttachments; changed: boolean; equipped: boolean; error?: string } {
  const clean = sanitizeAttachmentsForWeapon(weaponId, currentAtt);
  const currentlyOn = isAccessoryEquippedOn(clean, accessoryId);

  if (!currentlyOn) {
    const check = canEquipAccessory(weaponId, accessoryId, clean);
    if (!check.ok) {
      return { next: clean, changed: false, equipped: false, error: check.reason };
    }
  }

  let next: WeaponAttachments = { ...clean };
  if (accessoryId === 'dovetail_mount') {
    next.dovetailMount = !currentlyOn;
  } else if (accessoryId === 'optic_spcu') {
    next.optic = currentlyOn ? 'none' : 'spcu';
  } else if (accessoryId === 'optic_acog') {
    next.optic = currentlyOn ? 'none' : 'acog';
  } else if (accessoryId === 'optic_kobra') {
    next.optic = currentlyOn ? 'none' : 'kobra';
  } else if (accessoryId === 'optic_night') {
    next.optic = currentlyOn ? 'none' : 'night';
  } else if (accessoryId === 'optic_okp7') {
    next.optic = currentlyOn ? 'none' : 'okp7';
  } else if (accessoryId === 'muzzle_suppressor') {
    next.muzzle = currentlyOn ? 'none' : 'suppressor';
  } else if (accessoryId === 'muzzle_compensator') {
    next.muzzle = currentlyOn ? 'none' : 'compensator';
  } else if (accessoryId === 'muzzle_heavy') {
    next.muzzle = currentlyOn ? 'none' : 'heavy_supp';
  } else if (accessoryId === 'ub_gp25') {
    next.underbarrel = currentlyOn ? 'none' : 'gp25';
  } else if (accessoryId === 'ub_grip') {
    next.underbarrel = currentlyOn ? 'none' : 'grip';
  } else if (accessoryId === 'ub_laser') {
    next.underbarrel = currentlyOn ? 'none' : 'laser';
  } else if (accessoryId === 'ub_flashlight') {
    next.underbarrel = currentlyOn ? 'none' : 'flashlight';
  } else if (accessoryId === 'mag_extended') {
    next.mag = currentlyOn ? 'none' : 'extended';
  }

  next = sanitizeAttachmentsForWeapon(weaponId, next);
  return { next, changed: true, equipped: !currentlyOn };
}

export interface TraderItemOffer {
  id: string;
  name: string;
  description: string;
  price: number;
  kind: 'item' | 'weapon' | 'ammo' | 'vog' | 'armor' | 'grenade';
  weaponId?: WeaponId;
  grenadeId?: GrenadeId;
  count?: number;
  effect?: InventoryItem['effect'];
  category?: InventoryItem['category'];
  rare?: boolean;
}

export const TRADER_ITEMS: TraderItemOffer[] = [
  {
    id: 'offer_aks74u',
    name: 'Автомат АКС-74У',
    description: 'Компактний десантний АК під СПЦУ, «Ластівчин хвіст» та ГП-25.',
    price: 1650,
    kind: 'weapon',
    weaponId: 'aks74u',
  },
  {
    id: 'offer_ak74m',
    name: 'Автомат АК-74М',
    description: 'Модернізований автомат 5.45×39 мм під СПЦУ, «Ластівчин хвіст» і ГП-25.',
    price: 2200,
    kind: 'weapon',
    weaponId: 'ak74m',
    rare: true,
  },
  {
    id: 'offer_m4a1',
    name: 'Карабін M4A1 (AR-15)',
    description: 'Натівський карабін зі штатною планкою Пікатінні під прямий монтаж ACOG.',
    price: 2550,
    kind: 'weapon',
    weaponId: 'm4a1',
    rare: true,
  },
  {
    id: 'offer_asval',
    name: 'Безшумний автомат АС «Вал»',
    description: 'Спеціальний автомат 9×39 мм із інтегрованим глушником та високою бронебійністю.',
    price: 3400,
    kind: 'weapon',
    weaponId: 'asval',
    rare: true,
  },
  {
    id: 'offer_svu',
    name: 'Снайперська гвинтівка СВУ',
    description: 'Коротка булл-пап гвинтівка 7.62×54 мм для знищення цілей на 240 метрах.',
    price: 3900,
    kind: 'weapon',
    weaponId: 'svu',
    rare: true,
  },
  {
    id: 'offer_scarl',
    name: 'Гвинтівка FN SCAR-L («Скарель»)',
    description: 'Модульна гвинтівка з верхньою планкою Пікатінні та високою точністю.',
    price: 2850,
    kind: 'weapon',
    weaponId: 'scarl',
    rare: true,
  },
  {
    id: 'thermos_tea',
    name: 'Термос із гарячим чаєм',
    description: 'Зігріває (+55 тепла), повертає +20 HP, +75 витривалості й знімає -55 втоми.',
    price: 340,
    kind: 'item',
    count: 1,
    category: 'water',
    effect: { warmth: 55, stamina: 75, hp: 20, fatigue: -55, thirst: 25 },
  },
  {
    id: 'chem_warmer',
    name: 'Хімічна грілка (×2)',
    description: 'Автономні грілки (+70 тепла кожна) проти лютих зимових морозів.',
    price: 360,
    kind: 'item',
    count: 2,
    category: 'med',
    effect: { warmth: 70 },
  },
  {
    id: 'energy_drink',
    name: 'Енергетик «Нон-Стоп Зона»',
    description: 'Додає +85 витривалості, +20 спраги та прибирає -45 втоми.',
    price: 160,
    kind: 'item',
    count: 1,
    category: 'water',
    effect: { stamina: 85, thirst: 20, fatigue: -45 },
  },
  {
    id: 'medkit_science',
    name: 'Наукова аптечка',
    description: 'Рідкісний препарат: +85 HP та виводить -35 мЗв радіації.',
    price: 650,
    kind: 'item',
    count: 1,
    category: 'med',
    effect: { hp: 85, radiation: -35, bleeding: true },
    rare: true,
  },
  {
    id: 'radioprotector',
    name: 'Радіопротектор «Б-190»',
    description: 'Повністю очищує організм від радіації (-100 мЗв) перед Викидом.',
    price: 550,
    kind: 'item',
    count: 1,
    category: 'rad',
    effect: { radiation: -100 },
    rare: true,
  },
  {
    id: 'anomaly_battery',
    name: 'Аномальний акумулятор',
    description: 'Відновлює +100% заряду ліхтаря та детектора схованок.',
    price: 480,
    kind: 'item',
    count: 1,
    category: 'battery',
    effect: { battery: 100 },
    rare: true,
  },
  {
    id: 'irp_ration',
    name: 'Сухпайок ІРП-У',
    description: 'Армійський раціон: +80 ситості та +50 спраги.',
    price: 380,
    kind: 'item',
    count: 1,
    category: 'food',
    effect: { hunger: 80, thirst: 50 },
  },
  {
    id: 'offer_armor',
    name: 'Комбінезон «Зоря-2» (Ремонт 100%)',
    description: 'Посилені кевларові пластини: повністю відновлює броню до 100%.',
    price: 900,
    kind: 'armor',
  },
  {
    id: 'offer_ammo',
    name: 'Боєкомплект (×45 патр.)',
    description: 'Універсальні набої для поточної зброї.',
    price: 320,
    kind: 'ammo',
    count: 45,
  },
  {
    id: 'offer_f1',
    name: 'Граната Ф-1 (×2)',
    description: 'Оборонна осколкова граната великого радіуса (12 м).',
    price: 680,
    kind: 'grenade',
    grenadeId: 'f1',
    count: 2,
  },
  {
    id: 'offer_rgd5',
    name: 'Граната РГД-5 (×2)',
    description: 'Універсальна наступальна граната з високою швидкістю кидка.',
    price: 540,
    kind: 'grenade',
    grenadeId: 'rgd5',
    count: 2,
  },
  {
    id: 'offer_rgn6',
    name: 'Ударна граната РГН-6 (×2)',
    description: 'Детонує миттєво від удару об землю чи ворога.',
    price: 780,
    kind: 'grenade',
    grenadeId: 'rgn6',
    count: 2,
    rare: true,
  },
  {
    id: 'offer_vog',
    name: 'Гранати ВОГ-25 (×3)',
    description: 'Осколкові боєприпаси для підствольного гранатомета ГП-25.',
    price: 450,
    kind: 'vog',
    count: 3,
  },
];

export const INITIAL_QUESTS: Quest[] = [
  {
    id: 'q_leave_bunker',
    title: 'Тихий світанок у бункері',
    giver: 'Особистий КПК',
    description:
      'Перевір спорядження, погладь свого тер’єра у бункері, налаштуй обвіс на зброю і піднімися люком у Зону. Прямуй на південний захід до Бази «Волі».',
    status: 'active',
    targetLocation: { x: ZONE_COORDS.freedom.x, z: ZONE_COORDS.freedom.z, label: 'База «Волі»' },
    objectives: [
      { id: 'obj_exit', text: 'Вийти з безпечного бункера на поверхню', completed: false },
      { id: 'obj_reach_freedom', text: 'Дістатися Бази «Волі» (нейтрали)', completed: false },
    ],
  },
  {
    id: 'q_legends_and_cobra',
    title: 'Легенди Волі та командир Кобра',
    giver: 'Вартовий «Волі»',
    description:
      'Розпитай бійців «Волі» біля багаття про чотирьох легендарних сталкерів (Гость, Сімпл, Прайм, Кобра) та знайди Кобру в його бункері разом із псом Баріком.',
    status: 'active',
    targetLocation: { x: ZONE_COORDS.cobraBunker.x, z: ZONE_COORDS.cobraBunker.z, label: 'Бункер Кобри' },
    objectives: [
      { id: 'obj_story', text: 'Вислухати історію про Гостя, Сімпла, Прайма і Кобру', completed: false },
      { id: 'obj_find_cobra', text: 'Знайти командира Кобру та Баріка в бункері', completed: false },
    ],
  },
  {
    id: 'q_duty_diplomacy',
    title: 'Розвідка біля бази «Долгу»',
    giver: 'Командир Кобра',
    description:
      'Кобра просить навідатися на східний укріпрайон «Долгу» та передати майору Ворону зашифрований пакет про перемир’я на периметрі.',
    status: 'locked',
    targetLocation: { x: ZONE_COORDS.duty.x, z: ZONE_COORDS.duty.z, label: 'База «Долгу»' },
    objectives: [
      { id: 'obj_talk_duty', text: 'Поговорити з майором Вороном на базі «Долгу»', completed: false },
      { id: 'obj_report_cobra', text: 'Повернутися до Кобри з відповіддю', completed: false },
    ],
  },
  {
    id: 'q_factory_cleanse',
    title: 'Зачистка закинутого заводу',
    giver: 'Командир Кобра',
    description:
      'На північ за селом, на Закинутому заводі «Росток-2», з’явилося лігво мутантів і зник розвідник «Волі». Зачисти цехи й повернися до Кобри.',
    status: 'locked',
    targetLocation: { x: ZONE_COORDS.factory.x, z: ZONE_COORDS.factory.z, label: 'Закинутий завод' },
    objectives: [
      { id: 'obj_kill_factory', text: 'Знищити мутантів у районі заводу (мінімум 3)', completed: false },
      { id: 'obj_return_factory', text: 'Доповісти Кобрі', completed: false },
    ],
  },
  {
    id: 'q_chnpp_signal',
    title: 'Сигнал біля ЧАЕС',
    giver: 'Командир Кобра',
    description:
      'Одягни протигаз, візьми антирад і перевір аномальний маяк біля північного підходу до території ЧАЕС та Прип’яті.',
    status: 'locked',
    targetLocation: { x: ZONE_COORDS.chnpp.x, z: ZONE_COORDS.chnpp.z, label: 'Територія ЧАЕС' },
    objectives: [
      { id: 'obj_reach_chnpp', text: 'Дістатися рубежу ЧАЕС (радіаційна зона)', completed: false },
      { id: 'obj_back_cobra', text: 'Повернутися з даними до Кобри', completed: false },
    ],
  },
  {
    id: 'q_siviy_artifacts',
    title: 'Таємниця Сивого: Три дивні артефакти',
    giver: 'Сивий (Одинак)',
    description:
      'Загадковий сталкер Сивий на західному роздоріжжі перед Болотами просить розшукати три незвичні артефакти («Дзеркало», «Чорна Крапля», «Свіча») в різних секторах 50-кілометрової Зони та принести йому.',
    status: 'locked',
    targetLocation: { x: ZONE_COORDS.siviyCamp.x, z: ZONE_COORDS.siviyCamp.z, label: 'Табір Сивого' },
    objectives: [
      { id: 'obj_siviy_find3', text: 'Знайти три дивні артефакти (Дзеркало, Чорна Крапля, Свіча)', completed: false },
      { id: 'obj_siviy_return', text: 'Повернутися до Сивого з артефактами', completed: false },
    ],
  },
];

export const INITIAL_LORE: LoreEntry[] = [
  {
    id: 'lore_bunker',
    title: 'Запис №1 · 17.07.2024',
    author: 'Особистий щоденник',
    date: '17.07.2024 19:30',
    content:
      'Вечір видався тихим. У бункері тепло, працює старий приймач, а малий тер’єр крутиться біля берців і чекає на прогулянку. Але час виходити нагору — на Базі «Волі» шукають перевірених людей, а командир Кобра не любить запізнень.',
    unlocked: true,
  },
  {
    id: 'lore_legends',
    title: 'Четвірка легенд «Волі»',
    author: 'Сталкер Волі — Леший',
    date: '17.07.2024',
    content:
      'Про Гостя, Сімпла, Прайма та Кобру знає кожен на Кордоні й на Армійських складах. Коли вибух накрив північний сектор у 2022-му, саме ця четвірка вивела загін крізь суцільне поле «Електри». Гость ішов першим із болтом і «Валом», Прайм прикривав фланги, Сімпл знімав мутантів із дистанції одним пострілом, а Кобра тримав зв’язок і не кинув жодного пораненого. Тепер Кобра командує базою, і поруч із ним завжди його вірний білий англійський спаніель Барік.',
    unlocked: false,
  },
  {
    id: 'lore_factions',
    title: 'Угруповання Темної Зони',
    author: 'Аналітика КПК',
    date: '17.07.2024',
    content:
      'На теренах 50-кілометрової Зони перетинаються сили дев’яти фракцій: «Воля» та «Одинаки» тримають захід і Кордон, «Долг» контролює східний сектор, «Чисте Небо» та «Вчені» досліджують Болота й «Дугу», «Найманці» охороняють околиці Прип’яті, а «Військові» на блокпостах, «Бандити» в тунелях і фанатики «Моноліту» на півночі відкривають вогонь без попередження.',
    unlocked: true,
  },
  {
    id: 'lore_old_bunker',
    title: 'Записи невідомого дослідника',
    author: 'Лабораторія під заводом',
    date: '12.05.2023',
    content:
      'Показники ноосферного резонансу під заводом «Росток-2» різко зросли перед черговим Викидом. Ми запечатали східний шлюз і залишили аварійний прохід до Рудого лісу. Якщо червоне небо повернеться й над ЧАЕС спалахне бірюзове світіння — значить, «Серце Зони» прокидається.',
    unlocked: false,
  },
  {
    id: 'lore_siviy_note',
    title: 'Записка Сивого',
    author: 'Сивий',
    date: '17.07.2024',
    content:
      'На місці, де стояв Сивий, залишився лише зім’ятий аркуш паперу: «Ти думаєш, що Зона тебе впустила? Ні. Вона просто ще не вирішила, що з тобою робити.»',
    unlocked: false,
  },
  {
    id: 'lore_heart_of_zone',
    title: 'Світіння над ЧАЕС («Серце Зони»)',
    author: 'Автоматичний журнал КПК',
    date: '17.07.2024',
    content:
      'Після першого Викиду над Саркофагом ЧАЕС піднявся незвичний пульсуючий стовп світла. Аномалії змістили свої позиції, а прилади зафіксували невідоме джерело енергії. Продовження історії — в оновленні «Серце Зони».',
    unlocked: false,
  },
];

export function getDialogueTree(
  npcId: string,
  flags: Record<string, boolean>,
  dogName: string
): Record<string, DialogueNode> {
  if (npcId === 'bunker_mechanic') {
    return {
      root: {
        id: 'root',
        speaker: 'Дід Макар',
        role: 'Механік і доглядач старого бункера',
        faction: 'Одинак',
        text: `Прокинувся, сталкере? За вікном бункера Зона знову буяє, але тут бетон тримає будь-який Викид. Твій ${dogName} цілу ніч стеріг люк. Не забудь перевірити рюкзак — зайвий хабар краще складай у свій особистий схрон біля верстака.`,
        options: [
          { label: 'Відкрити особистий схрон у бункері', action: 'open_bunker_stash' },
          { label: 'Як працює перевантаження і схрон?', nextNodeId: 'weight_tip' },
          { label: 'Куди вирушати після виходу на поверхню?', nextNodeId: 'route_tip' },
          { label: 'Підлікуєш перед виходом?', nextNodeId: 'heal', action: 'heal_free' },
          { label: 'Бувай, діду', action: 'close' },
        ],
      },
      weight_tip: {
        id: 'weight_tip',
        speaker: 'Дід Макар',
        role: 'Механік і доглядач старого бункера',
        faction: 'Одинак',
        text: 'Твій рюкзак тримає до 50 кілограмів. Як перевищиш ліміт — ноги не потягнуть біг, та й ходити станеш повільно. Тому рідкісні артефакти, запасні аптечки й документи лишай тут у металевому ящику-схроні.',
        options: [
          { label: 'Відкрити особистий схрон', action: 'open_bunker_stash' },
          { label: 'Зрозумів, назад', nextNodeId: 'root' },
        ],
      },
      route_tip: {
        id: 'route_tip',
        speaker: 'Дід Макар',
        role: 'Механік і доглядач старого бункера',
        faction: 'Одинак',
        text: 'Піднімайся драбиною крізь люк, і тримай курс асфальтом на південний захід — до Бази «Волі». Там зустрінеш Лешого біля багаття, торговця Скрягу-молодшого й командира Кобру. А на північ за селом починаються небезпечні аномалії.',
        options: [
          { label: 'Дякую за пораду', nextNodeId: 'root' },
          { label: 'Уже виходжу нагору', action: 'close' },
        ],
      },
      heal: {
        id: 'heal',
        speaker: 'Дід Макар',
        role: 'Механік і доглядач старого бункера',
        faction: 'Одинак',
        text: 'Ось, випий чистої води й тримай бинт. Бережи себе там нагорі, синку!',
        options: [{ label: 'Дякую, діду Макаре', action: 'close' }],
      },
    };
  }

  if (npcId === 'freedom_storyteller') {
    return {
      root: {
        id: 'root',
        speaker: 'Леший (Боєць «Волі»)',
        role: 'Вартовий біля багаття',
        faction: 'Воля',
        text: 'Здоров був, брате! Не зважай на похмуре небо — тут, на базі «Волі», ми тримаємо нейтралітет із вільними одинаками. Вогонь гріє, касета крутиться. Що цікавить?',
        options: [
          { label: 'Розкажи про 4 легендарних сталкерів Волі', nextNodeId: 'legends' },
          { label: 'Де знайти командира Кобру?', nextNodeId: 'where_cobra' },
          { label: 'Як тут справи з «Долгом» і мутантами?', nextNodeId: 'situation' },
          { label: 'Бувай, сталкере', action: 'close' },
        ],
      },
      legends: {
        id: 'legends',
        speaker: 'Леший (Боєць «Волі»)',
        role: 'Вартовий біля багаття',
        faction: 'Воля',
        text: 'О, це історія, яку в Зоні переказують пошепки! Гость, Сімпл, Прайм і Кобра — четвірка, яка колись прорвала кордон біля Прип’яті під час великого Викиду. Гость читав аномалії як відкриту книгу і вів колону в тумані; Сімпл із гвинтівкою міг поцілити кровососа в русі за триста метрів; Прайм тримав оборону прориву, поки інші перезаряджалися; а Кобра координував весь загін і виніс поранених на собі. Кажуть, саме після того рейду Кобра й очолив наш укріпрайон.',
        options: [
          {
            label: 'Вражаюча історія. Занотую в КПК (+Запис)',
            nextNodeId: 'legends_after',
            action: 'unlock_legends',
          },
          { label: 'Де зараз сам Кобра?', nextNodeId: 'where_cobra' },
        ],
      },
      legends_after: {
        id: 'legends_after',
        speaker: 'Леший (Боєць «Волі»)',
        role: 'Вартовий біля багаття',
        faction: 'Воля',
        text: 'Обов’язково заходь до Кобри в командирський бункер — він якраз шукає надійну людину для кількох завдань у секторі. І не забудь привітатися з його псом Баріком!',
        options: [{ label: 'Дякую, іду до бункера Кобри', action: 'close' }],
      },
      where_cobra: {
        id: 'where_cobra',
        speaker: 'Леший (Боєць «Волі»)',
        role: 'Вартовий біля багаття',
        faction: 'Воля',
        text: 'Он там, укріплений бункер із зеленим ліхтарем біля входу, на краю нашої бази. Кобра майже не виходить без потреби — біля нього завжди спить або вартує його білий англійський спаніель Барік.',
        options: [{ label: 'Зрозумів, піду перевірю', action: 'close' }],
      },
      situation: {
        id: 'situation',
        speaker: 'Леший (Боєць «Волі»)',
        role: 'Вартовий біля багаття',
        faction: 'Воля',
        text: 'На східному березі стоїть база «Долгу» — хлопці суворі, але зараз не стріляють без причини. А от на північ, біля Закинутого заводу й тунелів, уночі виють снорки та кровососи. Без глушника та аптечки туди краще не потикатися.',
        options: [
          { label: 'Поділися порадою чи припасами, якщо є зайві', nextNodeId: 'supplies' },
          { label: 'Ясно, дякую', action: 'close' },
        ],
      },
      supplies: {
        id: 'supplies',
        speaker: 'Леший (Боєць «Волі»)',
        role: 'Вартовий біля багаття',
        faction: 'Воля',
        text: flags.got_leshy_supplies
          ? 'Я вже віддав тобі все зайве, брате. Тримайся!'
          : 'Тримай бинт і флягу чистої води. За добро в Зоні добром віддячують.',
        options: [
          flags.got_leshy_supplies
            ? { label: 'До зустрічі', action: 'close' }
            : { label: 'Дякую, виручив!', action: 'give_supplies' },
        ],
      },
    };
  }

  if (npcId === 'cobra') {
    const canFinishDuty = flags.talked_duty_major && !flags.completed_duty_quest;
    const canFinishFactory = (flags.factory_kills_done ?? false) && !flags.completed_factory_quest;
    const canFinishChnpp = (flags.reached_chnpp ?? false) && !flags.completed_chnpp_quest;

    return {
      root: {
        id: 'root',
        speaker: 'Командир Кобра',
        role: 'Лідер бази «Волі»',
        faction: 'Воля',
        text: flags.met_cobra
          ? `Знову радий бачити, сталкере. Барік тебе вже впізнає — бачиш, хвостом виляє. Як там твій ${dogName} у бункері, усе спокійно? Які новини із сектору?`
          : `Заходь, сталкере, не стій на порозі. Це мій білий спаніель Барік — не бійся, своїх він не чіпає. Чув, у тебе самого в старому бункері росте цуценя ${dogName}? Добре, що не сам у цій глушині. Я Кобра, командую цим сектором «Волі».`,
        options: [
          ...(!flags.met_cobra
            ? [{ label: 'Радий знайомству, Кобра. Маєш роботу для мене?', nextNodeId: 'quest_menu', action: 'meet_cobra' as const }]
            : [{ label: 'Поговоримо про завдання', nextNodeId: 'quest_menu' }]),
          ...(canFinishDuty
            ? [{ label: 'Я передав пакет майору Ворону на базі «Долгу»', nextNodeId: 'duty_done', action: 'complete_duty_quest' as const }]
            : []),
          ...(canFinishFactory
            ? [{ label: 'Закинутий завод зачищено від мутантів', nextNodeId: 'factory_done', action: 'complete_factory_quest' as const }]
            : []),
          ...(canFinishChnpp
            ? [{ label: 'Я перевірив маяк на території ЧАЕС', nextNodeId: 'chnpp_done', action: 'complete_chnpp_quest' as const }]
            : []),
          { label: 'Розкажи про себе, Гостя, Сімпла та Прайма', nextNodeId: 'cobra_legends' },
          { label: 'Мені потрібно підлікуватися', nextNodeId: 'heal', action: 'heal_free' },
          { label: 'Побачимося, командире', action: 'close' },
        ],
      },
      quest_menu: {
        id: 'quest_menu',
        speaker: 'Командир Кобра',
        role: 'Лідер бази «Волі»',
        faction: 'Воля',
        text: 'Ситуація в Темній Зоні напружена. Обирай, за що візьмешся першим:',
        options: [
          ...(!flags.started_duty_quest
            ? [{ label: '1. Дипломатія: віднести пакет на Базу «Долгу»', nextNodeId: 'accept_duty', action: 'start_duty_quest' as const }]
            : []),
          ...(!flags.started_factory_quest
            ? [{ label: '2. Зачистка: знищити мутантів на Закинутому заводі', nextNodeId: 'accept_factory', action: 'start_factory_quest' as const }]
            : []),
          ...(!flags.started_chnpp_quest
            ? [{ label: '3. Розвідка ЧАЕС: зняти дані з північного маяка', nextNodeId: 'accept_chnpp', action: 'start_chnpp_quest' as const }]
            : []),
          { label: 'Повернутися назад', nextNodeId: 'root' },
        ],
      },
      accept_duty: {
        id: 'accept_duty',
        speaker: 'Командир Кобра',
        role: 'Лідер бази «Волі»',
        faction: 'Воля',
        text: 'Чудово. На схід від центру розташована База «Долгу». Передай майору Ворону ці координати аномальних розломів. Наші позиції зараз тримаються на взаємній вигоді — не провокуй бійки, просто поговори.',
        options: [{ label: 'Завдання прийнято. Вирушаю на схід', action: 'close' }],
      },
      duty_done: {
        id: 'duty_done',
        speaker: 'Командир Кобра',
        role: 'Лідер бази «Волі»',
        faction: 'Воля',
        text: 'Добра робота! Ворон підтвердив зв’язком — перемир’я на рубежі тримається. Барік теж задоволений. Ось тобі аптечка та запас набоїв за службу.',
        options: [{ label: 'Служу справі! Що далі?', nextNodeId: 'quest_menu' }],
      },
      accept_factory: {
        id: 'accept_factory',
        speaker: 'Командир Кобра',
        role: 'Лідер бази «Волі»',
        faction: 'Воля',
        text: 'Північніше від села стоїть Закинутий завод. Останні дні звідти лізуть кровососи й снорки. Знищ принаймні трьох тварюк біля цехів, перевір підствольник і повертайся.',
        options: [{ label: 'Зрозумів, іду на завод', action: 'close' }],
      },
      factory_done: {
        id: 'factory_done',
        speaker: 'Командир Кобра',
        role: 'Лідер бази «Волі»',
        faction: 'Воля',
        text: 'Ти врятував десятки сталкерів на шляху до центру Зони. Тримай нагороду — антирад і набої для гвинтівки.',
        options: [{ label: 'Радий допомогти!', nextNodeId: 'quest_menu' }],
      },
      accept_chnpp: {
        id: 'accept_chnpp',
        speaker: 'Командир Кобра',
        role: 'Лідер бази «Волі»',
        faction: 'Воля',
        text: 'Це найважча справа. Прямо на північ, за тунелями, видніються градирні та Саркофаг ЧАЕС. Там зашкалює фон, тому обов’язково ввімкни протигаз. Дійди до маяка біля ЧАЕС і повертайся живим.',
        options: [{ label: 'Перевірю протигаз і вирушаю до ЧАЕС', action: 'close' }],
      },
      chnpp_done: {
        id: 'chnpp_done',
        speaker: 'Командир Кобра',
        role: 'Лідер бази «Волі»',
        faction: 'Воля',
        text: 'Ти пройшов до самого ЧАЕС і повернувся! Від імені Гостя, Сімпла, Прайма та всього клану «Волі» — ти справжня легенда Темної Зони.',
        options: [{ label: 'Дякую, командире Кобра!', action: 'close' }],
      },
      cobra_legends: {
        id: 'cobra_legends',
        speaker: 'Командир Кобра',
        role: 'Лідер бази «Волі»',
        faction: 'Воля',
        text: 'Гость, Сімпл і Прайм зараз у далекому рейді за Випалювачем, але ми тримаємо шифрований канал. Ми пройшли не одне пекло разом, і Барік виріс прямо біля наших рюкзаків. Якщо будеш триматися так само впевнено — скоро знатимеш їх особисто.',
        options: [{ label: 'Сподіваюся зустріти всю четвірку', nextNodeId: 'root' }],
      },
      heal: {
        id: 'heal',
        speaker: 'Командир Кобра',
        role: 'Лідер бази «Волі»',
        faction: 'Воля',
        text: 'Тримай перев’язку й чисту воду. У бункері «Волі» своїх у біді не лишають.',
        options: [{ label: 'Дякую, полегшало', action: 'close' }],
      },
    };
  }

  if (npcId === 'duty_major') {
    return {
      root: {
        id: 'root',
        speaker: 'Майор Ворон («Долг»)',
        role: 'Комендант східного блокпоста',
        faction: 'Долг',
        text: 'Стій, сталкере. Це охоронювана територія угруповання «Долг». Зброю тримай на запобіжнику, якщо не хочеш проблем. За якою справою прийшов?',
        options: [
          ...(flags.started_duty_quest && !flags.talked_duty_major
            ? [{ label: 'Приніс зашифрований пакет від Кобри з бази «Волі»', nextNodeId: 'package', action: 'talk_duty_major' as const }]
            : []),
          { label: 'Яка обстановка на східному периметрі?', nextNodeId: 'perimeter' },
          { label: 'Уже йду, майоре', action: 'close' },
        ],
      },
      package: {
        id: 'package',
        speaker: 'Майор Ворон («Долг»)',
        role: 'Комендант східного блокпоста',
        faction: 'Долг',
        text: 'Від Кобри? Гм... Принаймні командир «Волі» розуміє, що перед мутантами ми в одному човні. Пакет прийнято, дані про розломи корисні. Передай Кобрі, що «Долг» тримає слово і східний кордон не відкриє вогню по ваших розвідниках.',
        options: [{ label: 'Передам Кобрі. Бувайте, майоре', action: 'close' }],
      },
      perimeter: {
        id: 'perimeter',
        speaker: 'Майор Ворон («Долг»)',
        role: 'Комендант східного блокпоста',
        faction: 'Долг',
        text: 'Повний порядок у межах периметра. На південь — старий армійський блокпост із покинутим БТР, а на півночі біля заводу постійно нишпорять мутанти. Якщо йдеш туди — вдягни броню й не забудь набої.',
        options: [{ label: 'Дякую за інформацію', action: 'close' }],
      },
    };
  }

  if (npcId === 'siviy') {
    const has3Artifacts = Boolean(flags.has_3_strange_artifacts);
    return {
      root: {
        id: 'root',
        speaker: 'Сивий',
        role: 'Загадковий сталкер-відлюдник',
        faction: 'Одинак',
        text: flags.started_siviy_quest
          ? has3Artifacts
            ? 'Відчуваю їхній холод навіть крізь куртку... Ти справді зібрав усі три дивні артефакти? Давай їх сюди, поки небо знову не почервоніло.'
            : 'Не затримуйся. Повітря важчає — скоро може вдарити Викид. Знайди три дивні артефакти: «Дзеркало» біля болота, «Чорну Краплю» між заводом і тунелями та «Свічу» за блокпостом.'
          : 'Тихо, молодий. Слухаєш, як вітер тягне з півночі? Дозиметри нервують не просто так — насувається Викид. Я знаю про Зону більше, ніж усі твої командири. Допоможеш мені з одним пошуком?',
        options: [
          ...(!flags.started_siviy_quest
            ? [
                {
                  label: 'Що за пошук, діду? Кажи, що потрібно.',
                  nextNodeId: 'accept_siviy',
                  action: 'start_siviy_quest' as const,
                },
              ]
            : []),
          ...(flags.started_siviy_quest && has3Artifacts && !flags.completed_siviy_quest
            ? [
                {
                  label: 'Ось усі три дивні артефакти. Що ти з ними зробиш?',
                  nextNodeId: 'finish_siviy',
                  action: 'complete_siviy_quest' as const,
                },
              ]
            : []),
          { label: 'Що ти знаєш про Старий бункер під заводом?', nextNodeId: 'bunker_hint' },
          { label: 'Бувай, Сивий', action: 'close' },
        ],
      },
      accept_siviy: {
        id: 'accept_siviy',
        speaker: 'Сивий',
        role: 'Загадковий сталкер-відлюдник',
        faction: 'Одинак',
        text: 'Мені потрібні три дивні артефакти, яких немає в жодному каталозі: «Дзеркало» на краю Рудого лісу й болота, «Чорна Крапля» біля підземних тунелів і «Свіча» на схід від блокпоста. Принесеш — дізнаєшся правду і отримаєш добру нагороду.',
        options: [{ label: 'Беруся за справу. Знайду всі три', action: 'close' }],
      },
      bunker_hint: {
        id: 'bunker_hint',
        speaker: 'Сивий',
        role: 'Загадковий сталкер-відлюдник',
        faction: 'Одинак',
        text: 'Під Закинутим заводом є засипаний люк у Старий бункер. Там досі лежать старі документи, записи дослідника й покинуте спорядження. А ще звідти веде таємний прохід прямо в ліс — знадобиться, якщо Викид застане зненацька.',
        options: [{ label: 'Дякую за підказку', nextNodeId: 'root' }],
      },
      finish_siviy: {
        id: 'finish_siviy',
        speaker: 'Сивий',
        role: 'Загадковий сталкер-відлюдник',
        faction: 'Одинак',
        text: 'Спалах... Поглянь на годинник. За мить мене тут не буде, а тобі лишаю плату й останню пораду. Зона дивиться прямо в тебе...',
        options: [{ label: 'Сивий?! Де ти дівся?! (Читати записку)', action: 'close' }],
      },
    };
  }

  // Village «Кордон» Loners
  if (npcId === 'vil_veteran') {
    return {
      root: {
        id: 'root',
        speaker: 'Вовк (Ветеран Кордону)',
        role: 'Старший табору одинаків у селі',
        faction: 'Одинак',
        text: 'Здоров був, сталкере! Ми в «Кордоні» тримаємося разом біля вогнища. Якщо йдеш на північ за село — гляди під ноги й тримай болт напоготові, там аномалії щотижня мігрують.',
        options: [
          { label: 'Хто зараз контролює сусідні сектори?', nextNodeId: 'factions' },
          { label: 'Де шукати гарний хабар неподалік?', nextNodeId: 'loot_tip' },
          { label: 'Тримайся, Вовче', action: 'close' },
        ],
      },
      factions: {
        id: 'factions',
        speaker: 'Вовк (Ветеран Кордону)',
        role: 'Старший табору одинаків у селі',
        faction: 'Одинак',
        text: 'На південний захід — База «Волі», там Кобра за головного. На схід — суворий «Долг», з ними діє перемир’я. А от армійських військових на блокпості та дорогах, а також бандитів біля тунелів і промзони краще обходити стороною — вони ворожі й одразу відкривають вогонь.',
        options: [{ label: 'Дякую за розвіддані', nextNodeId: 'root' }],
      },
      loot_tip: {
        id: 'loot_tip',
        speaker: 'Вовк (Ветеран Кордону)',
        role: 'Старший табору одинаків у селі',
        faction: 'Одинак',
        text: 'Перевір покинуті хати тут у селі й на хуторах уздовж траси. І не минай упалих сталкерів — із їхніх КПК часто падають координати старих схованок.',
        options: [{ label: 'Піду оглянусь', action: 'close' }],
      },
    };
  }

  if (npcId === 'vil_rookie') {
    return {
      root: {
        id: 'root',
        speaker: 'Шустрий-мол.',
        role: 'Новачок-одинак у «Кордоні»',
        faction: 'Одинак',
        text: 'Ой, привіт! Я в Зоні лише тиждень. Вдень тут ще сяк-так, а як небо червоніє перед Викидом — ми одразу біжимо в сусідню хату або на криту зупинку.',
        options: [
          { label: 'Бачив когось із чужих угруповань?', nextNodeId: 'rumor' },
          { label: 'Удачі в Зоні, брате', action: 'close' },
        ],
      },
      rumor: {
        id: 'rumor',
        speaker: 'Шустрий-мол.',
        role: 'Новачок-одинак у «Кордоні»',
        faction: 'Одинак',
        text: 'Вчора через західний хутір проходили хлопці в блакитному камуфляжі з «Чистого Неба» — йшли назад на свої Болота. Казали, туди ж приїхали й учені в помаранчевих скафандрах.',
        options: [{ label: 'Цікаво, зазирну туди пізніше', action: 'close' }],
      },
    };
  }

  if (npcId === 'vil_patrol') {
    return {
      root: {
        id: 'root',
        speaker: 'Грім (Дозорний)',
        role: 'Патрульний периметра «Кордону»',
        faction: 'Одинак',
        text: 'Пильную східний виїзд із села. Поки собаки й снорки не лізуть під хати — тримаємо порядок. Ти часом не до заводу «Росток-2» зібрався?',
        options: [
          { label: 'Що там на трасі на північ?', nextNodeId: 'north' },
          { label: 'Бувай, дозорний', action: 'close' },
        ],
      },
      north: {
        id: 'north',
        speaker: 'Грім (Дозорний)',
        role: 'Патрульний периметра «Кордону»',
        faction: 'Одинак',
        text: 'За перехрестям на трасі є закинутий двір і застава перед заводом — там недавно окопалися бандити. Стріляють без попередження, тож бери приціл або дробовик.',
        options: [{ label: 'Взяв до уваги', action: 'close' }],
      },
    };
  }

  // Additional Freedom Base Stalkers
  if (npcId === 'freedom_sniper') {
    return {
      root: {
        id: 'root',
        speaker: 'Макс («Воля»)',
        role: 'Старший снайпер бази',
        faction: 'Воля',
        text: 'Тримаю західний сектор на мушці. Відколи «Моноліт» посилив патрулі в центрі Прип’яті, сюди інколи забігають зграї сліпих псів, але наші хлопці й автомати не підводять.',
        options: [
          { label: 'Що бачив у бік Прип’яті?', nextNodeId: 'pripyat' },
          { label: 'Спокійного чергування', action: 'close' },
        ],
      },
      pripyat: {
        id: 'pripyat',
        speaker: 'Макс («Воля»)',
        role: 'Старший снайпер бази',
        faction: 'Воля',
        text: 'На південному КПП Прип’яті та біля готелю «Полісся» зараз сидять найманці — вони тримають оборону проти «Моноліту», тому одинаків не чіпають. А от біля ДК «Енергетик» і колеса огляду вже господарюють фанатики.',
        options: [{ label: 'Дякую за наводку', action: 'close' }],
      },
    };
  }

  if (npcId === 'freedom_medic') {
    return {
      root: {
        id: 'root',
        speaker: 'Айболить («Воля»)',
        role: 'Польовий фельдшер',
        faction: 'Воля',
        text: 'Заходь, не соромся. Подряпини від снорків, фон після боліт чи просто втома — у нас на базі «Волі» завжди знайдеться чистий бинт та антирад.',
        options: [
          { label: 'Підлікуй мене, будь ласка', nextNodeId: 'healed', action: 'heal_free' },
          { label: 'Все добре, просто привітався', action: 'close' },
        ],
      },
      healed: {
        id: 'healed',
        speaker: 'Айболить («Воля»)',
        role: 'Польовий фельдшер',
        faction: 'Воля',
        text: 'Готово: рану обробив, радіацію збив. Бережи протигаз перед вилазкою на північ!',
        options: [{ label: 'Дякую, Айболиту!', action: 'close' }],
      },
    };
  }

  if (npcId === 'freedom_guard') {
    return {
      root: {
        id: 'root',
        speaker: 'Гайка («Воля»)',
        role: 'Вартовий східної брами',
        faction: 'Воля',
        text: 'Проходь, друже! Своїм та одинакам у «Волі» завжди раді. Якщо несеш хабар — Скряга-молодший під навісом платить чесні рублі за артефакти.',
        options: [{ label: 'Дякую, проходжу', action: 'close' }],
      },
    };
  }

  // Additional Duty Base Stalkers
  if (npcId === 'duty_sergeant') {
    return {
      root: {
        id: 'root',
        speaker: 'Сержант Пліцин («Долг»)',
        role: 'Інструктор стройової та вогневої підготовки',
        faction: 'Долг',
        text: 'Рівняйсь, сталкере! Майор Ворон наказав пропускати одинаків без агресії, але порядок на нашій території — залізний. Перевіряй броню перед виходом на завод чи в тунелі.',
        options: [
          { label: 'Яка ситуація на східному напрямку?', nextNodeId: 'east' },
          { label: 'Зрозумів, сержанте', action: 'close' },
        ],
      },
      east: {
        id: 'east',
        speaker: 'Сержант Пліцин («Долг»)',
        role: 'Інструктор стройової та вогневої підготовки',
        faction: 'Долг',
        text: 'На південь від нас військові тримають старий блокпост, а наші патрулі доходять аж до східних хуторів. А от далі в промзоні біля Прип’яті вже засіли бандитські зграї.',
        options: [{ label: 'Дякую за інформацію', action: 'close' }],
      },
    };
  }

  if (npcId === 'duty_guard') {
    return {
      root: {
        id: 'root',
        speaker: 'Штиль («Долг»)',
        role: 'Чатовий воріт гарнізону',
        faction: 'Долг',
        text: 'Зброю в кобуру або донизу, сталкере. Тут територія «Долгу». До майора Ворона — прямо у двір до багаття.',
        options: [{ label: 'Без питань, іду до майора', action: 'close' }],
      },
    };
  }

  if (npcId === 'duty_medic') {
    return {
      root: {
        id: 'root',
        speaker: 'Санінструктор Крук («Долг»)',
        role: 'Медик східного гарнізону',
        faction: 'Долг',
        text: 'Бачу, дорога зі сходу далася нелегко. Сідай, перев’яжу та дам профілактичний антирад — перемир’я зобов’язує.',
        options: [
          { label: 'Обробити рани (+лікування)', nextNodeId: 'done', action: 'heal_free' },
          { label: 'Не треба, сам впораюся', action: 'close' },
        ],
      },
      done: {
        id: 'done',
        speaker: 'Санінструктор Крук («Долг»)',
        role: 'Медик східного гарнізону',
        faction: 'Долг',
        text: 'Перев’язку наклав. Не підставляйся під вогонь на промзоні.',
        options: [{ label: 'Дякую, докторе', action: 'close' }],
      },
    };
  }

  // Military at Old Checkpoint
  if (npcId === 'mil_captain') {
    return {
      root: {
        id: 'root',
        speaker: 'Капітан Бондар («Військові»)',
        role: 'Командир східного блокпоста',
        faction: 'Військові',
        text: 'Стій, цивільний... а, це одинак із нашого периметра. Зараз у нас негласне перемир’я з «Долгом» і місцевими сталкерами: не стріляйте в моїх солдатів, і БТР мовчатиме.',
        options: [
          { label: 'Що відбувається в Зоні з точки зору військових?', nextNodeId: 'brief' },
          { label: 'Можна взяти трохи антираду на дорогу?', nextNodeId: 'antirad' },
          { label: 'Зрозумів, капітане', action: 'close' },
        ],
      },
      brief: {
        id: 'brief',
        speaker: 'Капітан Бондар («Військові»)',
        role: 'Командир східного блокпоста',
        faction: 'Військові',
        text: 'Сектор розростається. Наші розвідники підтвердили, що біля «Дуги» та ЧАЕС активізувалися загони «Моноліту», а на західних болотах осіли «Чисте Небо» та державні екологи.',
        options: [{ label: 'Дякую за зведення', nextNodeId: 'root' }],
      },
      antirad: {
        id: 'antirad',
        speaker: 'Капітан Бондар («Військові»)',
        role: 'Командир східного блокпоста',
        faction: 'Військові',
        text: flags.got_mil_antirad
          ? 'Я вже видав тобі армійський пакет антираду. Більше резервів на посту немає.'
          : 'Гаразд, тримай армійську упаковку антираду зі списаних запасів — на півночі без неї ніяк.',
        options: [
          flags.got_mil_antirad
            ? { label: 'Прийнято', action: 'close' }
            : { label: 'Взяти антирад', action: 'give_antirad' },
        ],
      },
    };
  }

  if (npcId === 'mil_soldier_1' || npcId === 'mil_soldier_2') {
    const isTower = npcId === 'mil_soldier_2';
    return {
      root: {
        id: 'root',
        speaker: isTower ? 'Єфрейтор Коваль («Військові»)' : 'Рядовий Степанюк («Військові»)',
        role: isTower ? 'Спостерігач на блокпості' : 'Механік біля старого БТР',
        faction: 'Військові',
        text: isTower
          ? 'Звідси добре видно дорогу на східні хутори. Тільки-но темніє або насувається Викид — уся варта ховається в цегляну караулку.'
          : 'Цей старий БТР ще тримає броню, але двигун давно з’їла іржа Зони. Головне — триматися подалі від сліпих псів у полях.',
        options: [{ label: 'Спокійної служби', action: 'close' }],
      },
    };
  }

  // Clear Sky at Swamps & Red Forest
  if (npcId === 'cs_leader') {
    return {
      root: {
        id: 'root',
        speaker: 'Холодний («Чисте Небо»)',
        role: 'Командир експедиції на Болотах',
        faction: 'Чисте Небо',
        text: 'Привіт, мандрівнику! Нечасто тут побачиш живого сталкера так глибоко в трясовині. Ми з «Чистого Неба» досліджуємо аномальну активність боліт і ділимось даними з ученими.',
        options: [
          { label: 'Що особливого є в цих Болотах?', nextNodeId: 'swamp_lore' },
          { label: 'Хто ще з науковців тут працює?', nextNodeId: 'ecologists' },
          { label: 'Бувай, Холодний', action: 'close' },
        ],
      },
      swamp_lore: {
        id: 'swamp_lore',
        speaker: 'Холодний («Чисте Небо»)',
        role: 'Командир експедиції на Болотах',
        faction: 'Чисте Небо',
        text: 'Тримайся дерев’яних містків — у воді вистачає радіації та химер по краю Рудого лісу. А якщо зустрінеш Сивого на перехресті — він шукає дивний артефакт «Дзеркало», який інколи з’являється якраз біля болотного краю.',
        options: [{ label: 'Дякую за підказку', nextNodeId: 'root' }],
      },
      ecologists: {
        id: 'ecologists',
        speaker: 'Холодний («Чисте Небо»)',
        role: 'Командир експедиції на Болотах',
        faction: 'Чисте Небо',
        text: 'Поруч біля берега в помаранчевому скафандрі працює професор із табору «Вчених». Також їхні групи чергують біля «Росток-2», ЗГРЛС «Дуга» та лікарні Прип’яті.',
        options: [{ label: 'Зрозумів, загляну до них', action: 'close' }],
      },
    };
  }

  if (npcId === 'cs_scout_1' || npcId === 'cs_scout_2') {
    const isPier = npcId === 'cs_scout_1';
    return {
      root: {
        id: 'root',
        speaker: isPier ? 'Каланча-мол. («Чисте Небо»)' : 'Журавель («Чисте Небо»)',
        role: isPier ? 'Слідопит на містках' : 'Вартовий рибацького хутора',
        faction: 'Чисте Небо',
        text: isPier
          ? 'Обачніше на мокрих дошках! Тут ми розклали орієнтири крізь трясовину. Якщо збираєшся до «Дуги» на північ — готуй детектор і запас батарей.'
          : 'Ці старі рибацькі хати добре рятують під час Викиду. Ми з «Чистого Неба» не шукаємо війни, нам би лише зрозуміти ритми Зони.',
        options: [{ label: 'Хай щастить у дослідженнях', action: 'close' }],
      },
    };
  }

  // Ecologists («Вчені»)
  if (
    npcId === 'eco_swamp' ||
    npcId === 'eco_factory' ||
    npcId === 'eco_duga' ||
    npcId === 'eco_pripyat'
  ) {
    const ecoProfiles: Record<string, { name: string; role: string; note: string }> = {
      eco_swamp: {
        name: 'Проф. Сахаров-мол. («Вчені»)',
        role: 'Науковий керівник болотного поста',
        note: 'Наші сканери ССП-99 фіксують різкі стрибки біополя в Рудому лісі. Не забудь протигаз та антирад перед зануренням у туман.',
      },
      eco_factory: {
        name: 'Д-р Озерський («Вчені»)',
        role: 'Дослідник підземних резонансів «Росток-2»',
        note: 'Під цим заводом є законсервована лабораторія — Старий бункер. А на північ у бік тунелів краще не ходити без прикриття через бандитів і снорків.',
      },
      eco_duga: {
        name: 'Доцент Круглов («Вчені»)',
        role: 'Старший інженер біля ЗГРЛС «Дуга»',
        note: 'Величезні антени «Дуги» досі ловлять залишкові пси-коливання, а з північного боку комплексу засіли бійці «Моноліту». Дякувати найманцям охорони, що прикривають нашу підстанцію.',
      },
      eco_pripyat: {
        name: 'Аспірант Зорін («Вчені»)',
        role: 'Польовий радіолог біля МСЧ-126 (Прип’ять)',
        note: 'У житлових кварталах Прип’яті радіація нерівномірна, але головна загроза — фанатики «Моноліту» біля ДК «Енергетик» і контролери на проспекті.',
      },
    };
    const prof = ecoProfiles[npcId];
    return {
      root: {
        id: 'root',
        speaker: prof.name,
        role: prof.role,
        faction: 'Вчені',
        text: `Вітаю, колего-сталкере! ${prof.note}`,
        options: [
          { label: 'Перевірити здоров’я та вивести радіацію', nextNodeId: 'med', action: 'heal_free' },
          { label: 'Дякую за наукові дані', action: 'close' },
        ],
      },
      med: {
        id: 'med',
        speaker: prof.name,
        role: prof.role,
        faction: 'Вчені',
        text: 'Проводжу експрес-дезактивацію та ввожу стабілізатор ССП. Показники в нормі!',
        options: [{ label: 'Дякую, професоре!', action: 'close' }],
      },
    };
  }

  // Mercenaries («Найманці»)
  if (npcId === 'merc_duga_1' || npcId === 'merc_pripyat_1' || npcId === 'merc_pripyat_2') {
    const mercProfiles: Record<string, { name: string; role: string; text: string }> = {
      merc_duga_1: {
        name: 'Душман («Найманці»)',
        role: 'Контрактна охорона підстанції «Дуга»',
        text: 'Ми працюємо за контрактом — охороняємо доцента Круглова та апаратуру «Дуги». Поки не лізеш у наші ящики й не наводиш ствол — ти для нас звичайний прохожий.',
      },
      merc_pripyat_1: {
        name: 'Вовкодав («Найманці»)',
        role: 'Командир аванпосту на КПП Прип’яті',
        text: 'Ласкаво просимо в Прип’ять, одинаку. Наші хлопці зачистили південний в’їзд і готель «Полісся», але далі по проспекту Леніна й біля Колеса огляду сидить «Моноліт». Не підставляйся під їхні бірюзові візори.',
      },
      merc_pripyat_2: {
        name: 'Шакал («Найманці»)',
        role: 'Снайпер прикриття біля «Полісся»',
        text: 'Тримаю центральну площу під прицілом. Якщо почуєш стрілянину з півночі — це монолітівці або мутанти вийшли з ДК «Енергетик».',
      },
    };
    const mp = mercProfiles[npcId];
    return {
      root: {
        id: 'root',
        speaker: mp.name,
        role: mp.role,
        faction: 'Найманці',
        text: mp.text,
        options: [{ label: 'Зрозумів. Успіхів на контракті', action: 'close' }],
      },
    };
  }

  // Highway & Outpost Stalkers
  if (
    npcId === 'road_loner_center' ||
    npcId === 'road_loner_sw' ||
    npcId === 'road_duty_se' ||
    npcId === 'road_loner_east' ||
    npcId === 'loner_forest' ||
    npcId === 'loner_pripyat'
  ) {
    const roadMap: Record<string, { speaker: string; role: string; faction: DialogueNode['faction']; text: string }> = {
      road_loner_center: {
        speaker: 'Борода (Одинак)',
        role: 'Мандрівний сталкер на центральній трасі',
        faction: 'Одинак',
        text: 'Добре, що траса на 50 кілометрів тепер обжита — хоч є де перечекати Викид. Якщо йдеш на північ до «Росток-2», готуй бронебійні проти бандитів на заставі.',
      },
      road_loner_sw: {
        speaker: 'Лис (Одинак)',
        role: 'Шукач артефактів на Західному хуторі',
        faction: 'Одинак',
        text: 'Тут на півдорозі між «Кордоном» і базою «Волі» тихо, але вночі повз заправку бігають сліпі пси. У цій хаті можна спокійно пересидіти негоду.',
      },
      road_duty_se: {
        speaker: 'Прапорщик Громов («Долг»)',
        role: 'Командир патруля на Східному хуторі',
        faction: 'Долг',
        text: 'Тримаємо трасу між базою «Долгу» і військовим блокпостом. Тут порядок, а от північніше за східним лісом уже небезпечно — там промзона з мародерами.',
      },
      road_loner_east: {
        speaker: 'Терен (Одинак)',
        role: 'Провідник на Лісному хуторі',
        faction: 'Одинак',
        text: 'Східний шлях до Прип’яті довший, зате обходить головні аномалії біля заводу. Головне — обережно проходь повз промзону ангарів перед містом, там засіли бандити.',
      },
      loner_forest: {
        speaker: 'Клен (Одинак)',
        role: 'Лісник біля Рудого лісу',
        faction: 'Одинак',
        text: 'Бачиш старий бетонний лаз поруч? Він веде прямо в Старий бункер під заводом «Росток-2». Неоднарозово рятував мене від раптового Викиду посеред лісу.',
      },
      loner_pripyat: {
        speaker: 'Стрілець-ветеран (Одинак)',
        role: 'Досвідчений рейдер у Прип’яті',
        faction: 'Одинак',
        text: 'Ти дійшов аж сюди? Повага. Перед походом до ЧАЕС перевір фільтри протигаза, візьми максимум набоїв і знімай монолітівців здалеку — у них щільний вогонь.',
      },
    };
    const info = roadMap[npcId];
    return {
      root: {
        id: 'root',
        speaker: info.speaker,
        role: info.role,
        faction: info.faction,
        text: info.text,
        options: [{ label: 'Дякую, щасливої дороги', action: 'close' }],
      },
    };
  }

  // Freedom Trader (Скряга-молодший)
  return {
    root: {
      id: 'root',
      speaker: 'Скряга-молодший («Воля»)',
      role: 'Торговець і технік бази',
      faction: 'Воля',
      text: 'Вітаю, брате! У мене є все: тактичні обвіси (глушник, оптика, підствольник ГП-25), новий АК-74М, рідкісні медпрепарати та скупляю твої артефакти за добрі рублі. Заглянемо в товар?',
      options: [
        { label: 'Відкрити лавку торговця (Купити обвіси / рідкісні товари)', action: 'open_trader' },
        { label: 'Як ховатися від Викиду?', nextNodeId: 'emission_tip' },
        { label: 'Пізніше зайду', action: 'close' },
      ],
    },
    emission_tip: {
      id: 'emission_tip',
      speaker: 'Скряга-молодший («Воля»)',
      role: 'Торговець і технік бази',
      faction: 'Воля',
      text: 'Як тільки небо почне темніти, а дозиметр тріщати — біжи в бункер Кобри, у будь-який міцний будинок із дахом, у тунель або в Старий бункер під заводом. На відкритому повітрі під червоним небом довго не протягнеш!',
      options: [
        { label: 'Відкрити лавку торговця', action: 'open_trader' },
        { label: 'Зрозумів, дякую', action: 'close' },
      ],
    },
  };
}
