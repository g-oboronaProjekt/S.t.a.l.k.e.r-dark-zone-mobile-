import * as THREE from 'three';
import {
  ArticulatedActor,
  FallenCorpseFaction,
  NpcModelVariant,
  buildArtifactModel,
  buildDogModel,
  buildFallenCorpse,
  buildMutantModel,
  buildStalkerNPC,
} from './models';
import { ZoneTexturePack } from './textures';
import {
  NpcShelterAiState,
  ShelterZone,
  createHouseShelter,
} from './shelter';
import { ZONE_COORDS } from '../data/gameData';
import { DogNameId, FactionName, InventoryItem, SeasonId, WeaponId } from '../types/game';

export type { ShelterZone };

export interface BoxCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
  cx?: number;
  cz?: number;
  halfW?: number;
  halfD?: number;
  rotY?: number;
}

export interface WorldNPC {
  id: string;
  name: string;
  faction: FactionName;
  x: number;
  y: number;
  z: number;
  homeX: number;
  homeY: number;
  homeZ: number;
  homeYaw: number;
  shelterX: number;
  shelterY: number;
  shelterZ: number;
  preferredShelterId?: string;
  targetShelterId: string | null;
  shelterSlotIndex: number;
  aiState: NpcShelterAiState;
  passedDoorInside: boolean;
  navWaypointX: number;
  navWaypointZ: number;
  navUseCorner: boolean;
  patrolPoints?: { x: number; z: number }[];
  patrolIdx?: number;
  patrolPause?: number;
  visible: boolean;
  actor: ArticulatedActor;
}

export interface WorldHostileStalker {
  id: string;
  name: string;
  faction: 'Бандити' | 'Моноліт' | 'Військові';
  zoneTag: string;
  hp: number;
  maxHp: number;
  damage: number;
  fireRate: number;
  range: number;
  homeX: number;
  homeZ: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  alive: boolean;
  looted: boolean;
  attackCooldown: number;
  muzzleTimer: number;
  actor: ArticulatedActor;
  reward: {
    ammo?: number;
    vogAmmo?: number;
    money?: number;
    itemId?: string;
    itemName?: string;
    itemCount?: number;
    itemCategory?: InventoryItem['category'];
  };
}

export interface WorldDog {
  id: 'player_dog' | 'barik';
  name: string;
  isPuppy: boolean;
  x: number;
  y: number;
  z: number;
  actor: ArticulatedActor;
}

export interface WorldMutant {
  id: string;
  type: 'blind_dog' | 'bloodsucker' | 'snork' | 'giant' | 'controller' | 'chimera';
  zoneTag: string;
  hp: number;
  maxHp: number;
  damage: number;
  speed: number;
  homeX: number;
  homeZ: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  alive: boolean;
  looted: boolean;
  attackCooldown: number;
  actor: ArticulatedActor;
}

export interface WorldCorpse {
  id: string;
  label: string;
  faction: FallenCorpseFaction;
  x: number;
  y: number;
  z: number;
  looted: boolean;
  mesh: THREE.Group;
  reward: {
    ammo?: number;
    vogAmmo?: number;
    money?: number;
    weaponId?: WeaponId;
    itemId?: string;
    itemName?: string;
    itemCount?: number;
    itemCategory?: InventoryItem['category'];
    loreUnlock?: string;
  };
}

export interface WorldAnomaly {
  id: string;
  kind: 'electra' | 'burner' | 'vortex' | 'acid';
  baseX: number;
  baseZ: number;
  x: number;
  y: number;
  z: number;
  radius: number;
  mesh: THREE.Group;
  cooldown: number;
}

export interface WorldLoot {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  collected: boolean;
  mesh: THREE.Group;
  reward: {
    ammo?: number;
    vogAmmo?: number;
    money?: number;
    weaponId?: WeaponId;
    itemId?: string;
    itemName?: string;
    itemCount?: number;
    itemCategory?: InventoryItem['category'];
    loreUnlock?: string;
  };
}

export interface WorldStash {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  revealed: boolean;
  collected: boolean;
  mesh: THREE.Group;
  reward: WorldLoot['reward'];
}

export interface WorldRadZone {
  x: number;
  z: number;
  radius: number;
  intensity: number; // mSv/s
}

export interface WorldHatch {
  id:
    | 'exit_bunker'
    | 'enter_bunker'
    | 'enter_old_bunker'
    | 'exit_old_bunker_factory'
    | 'exit_old_bunker_forest'
    | 'enter_old_bunker_forest';
  label: string;
  x: number;
  y: number;
  z: number;
  destX: number;
  destY: number;
  destZ: number;
}

export type FootstepSurface = 'wood' | 'concrete' | 'grass';

export interface SurfaceZone {
  cx: number;
  cz: number;
  halfW: number;
  halfD: number;
  rotY: number;
  surface: FootstepSurface;
}

export interface WorldSleepSpot {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  locationName: string;
}

export interface BuiltWorld {
  colliders: BoxCollider[];
  shelterZones: ShelterZone[];
  surfaceZones: SurfaceZone[];
  sleepZones: WorldSleepSpot[];
  campfireCoords: { x: number; y: number; z: number }[];
  npcs: WorldNPC[];
  hostiles: WorldHostileStalker[];
  dogs: WorldDog[];
  mutants: WorldMutant[];
  corpses: WorldCorpse[];
  anomalies: WorldAnomaly[];
  loots: WorldLoot[];
  stashes: WorldStash[];
  radZones: WorldRadZone[];
  hatches: WorldHatch[];
  campfireLights: THREE.PointLight[];
  beaconMeshes: THREE.Mesh[];
  chnppGlowGroup: THREE.Group;
  siviyNoteMesh: THREE.Group;
  rainSystem: THREE.Points;
  snowSystem: THREE.Points;
  ashSystem: THREE.Points;
  playerDog: WorldDog;
  bunkerStashBox: { x: number; y: number; z: number };
  setSeasonVisuals: (season: SeasonId) => void;
  dispose: () => void;
}

export function getSurfaceAt(
  x: number,
  y: number,
  z: number,
  surfaceZones: SurfaceZone[]
): FootstepSurface {
  // Underground starting bunker
  if (y < -5) return 'concrete';

  // Check highest priority surfaces first (wood floors inside houses, then concrete pads/roads)
  let fallback: FootstepSurface = 'grass';
  for (let i = 0; i < surfaceZones.length; i++) {
    const sz = surfaceZones[i];
    const dx = x - sz.cx;
    const dz = z - sz.cz;
    let lx = dx;
    let lz = dz;
    if (sz.rotY !== 0) {
      const cos = Math.cos(-sz.rotY);
      const sin = Math.sin(-sz.rotY);
      lx = dx * cos - dz * sin;
      lz = dx * sin + dz * cos;
    }
    if (Math.abs(lx) <= sz.halfW && Math.abs(lz) <= sz.halfD) {
      if (sz.surface === 'wood') return 'wood';
      fallback = sz.surface;
    }
  }
  return fallback;
}

// Smooth deterministic 50 km^2 heightmap (7072m x 7072m) with flat pads at key settlements
export function groundHeightAt(x: number, z: number): number {
  const {
    startSurface,
    village,
    freedom,
    duty,
    checkpoint,
    siviyCamp,
    swamp,
    forestSecretExit,
    factory,
    tunnels,
    radarDuga,
    pripyat,
    chnpp,
  } = ZONE_COORDS;

  let h =
    Math.sin(x * 0.0042) * Math.cos(z * 0.0042) * 4.2 +
    Math.sin(x * 0.011 + z * 0.0085) * 1.15;

  // Gentle swamp basin around Red Forest Swamp
  const dSwamp = Math.hypot(x - swamp.x, z - swamp.z);
  if (dSwamp < 88) {
    const t = 1 - dSwamp / 88;
    h -= t * t * 1.65;
  }

  // Flatten settlement & POI pads with true flat inner plateaus
  const flatten = (px: number, pz: number, rad: number, targetH: number) => {
    const dist = Math.hypot(x - px, z - pz);
    if (dist < rad) {
      const flatR = rad * 0.65;
      if (dist <= flatR) {
        h = targetH;
        return;
      }
      const k = Math.min(1, Math.max(0, 1 - (dist - flatR) / (rad - flatR)));
      const smooth = k * k * (3 - 2 * k);
      h = THREE.MathUtils.lerp(h, targetH, smooth);
    }
  };

  flatten(startSurface.x, startSurface.z, 76, 0);
  flatten(village.x, village.z, 94, 0);
  flatten(freedom.x, freedom.z, 84, 0.2);
  flatten(duty.x, duty.z, 84, 0.2);
  flatten(checkpoint.x, checkpoint.z, 64, 0);
  flatten(siviyCamp.x, siviyCamp.z, 52, 0.1);
  flatten(swamp.x + 62, swamp.z - 6, 46, 0.05);
  flatten(forestSecretExit.x, forestSecretExit.z, 48, 0);
  flatten(factory.x, factory.z, 96, 0);
  flatten(tunnels.x, tunnels.z, 68, 0);
  flatten(radarDuga.x, radarDuga.z, 104, 0.3);
  flatten(pripyat.x, pripyat.z, 210, 0.15);
  flatten(chnpp.x, chnpp.z, 124, 0.1);
  // Roadside hamlets, fuel stations & new field compounds
  flatten(-760, 1190, 56, 0.1);
  flatten(-420, 1210, 38, 0.1);
  flatten(840, 1215, 56, 0.1);
  flatten(-35, 195, 56, 0.1);
  flatten(28, -280, 38, 0.1);
  flatten(195, -760, 48, 0.1);
  flatten(1360, -450, 56, 0.1);
  flatten(1340, -1180, 60, 0.1);
  flatten(-540, 620, 72, 0.15);
  flatten(-380, -480, 74, 0.15);
  flatten(-1080, -1080, 66, 0.15);
  flatten(760, -1720, 62, 0.15);
  flatten(pripyat.x, pripyat.z, 235, 0.15);

  // Outer perimeter mountain ridge beyond 3480m (50.0 km^2 border)
  const edgeDist = Math.max(Math.abs(x), Math.abs(z));
  if (edgeDist > 3480) {
    h += (edgeDist - 3480) * 0.36;
  }

  return h;
}

export function buildZoneWorld(
  scene: THREE.Scene,
  tex: ZoneTexturePack,
  dogName: DogNameId,
  lootMult: number
): BuiltWorld {
  const colliders: BoxCollider[] = [];
  const shelterZones: ShelterZone[] = [];
  const surfaceZones: SurfaceZone[] = [];
  const npcs: WorldNPC[] = [];
  const hostiles: WorldHostileStalker[] = [];
  const dogs: WorldDog[] = [];
  const mutants: WorldMutant[] = [];
  const corpses: WorldCorpse[] = [];
  const anomalies: WorldAnomaly[] = [];
  const loots: WorldLoot[] = [];
  const stashes: WorldStash[] = [];
  const radZones: WorldRadZone[] = [];
  const hatches: WorldHatch[] = [];
  const sleepZones: WorldSleepSpot[] = [];
  const campfireCoords: { x: number; y: number; z: number }[] = [];
  const campfireLights: THREE.PointLight[] = [];
  const beaconMeshes: THREE.Mesh[] = [];
  const extraDisposables: Array<{ dispose: () => void }> = [];

  // Keep terrain texture sharp over 7500m x 7500m plane
  tex.terrain.repeat.set(940, 940);
  tex.terrainSnow.repeat.set(940, 940);
  tex.terrainBump.repeat.set(940, 940);

  // Cloned 1x1 asphalt & dirt textures so arbitrary road lengths tile accurately via geometry UVs
  const roadAsphaltTex = tex.asphalt.clone();
  roadAsphaltTex.repeat.set(1, 1);
  roadAsphaltTex.needsUpdate = true;
  const trailTex = tex.terrain.clone();
  trailTex.repeat.set(1, 1);
  trailTex.needsUpdate = true;
  const trailSnowTex = tex.terrainSnow.clone();
  trailSnowTex.repeat.set(1, 1);
  trailSnowTex.needsUpdate = true;
  extraDisposables.push(roadAsphaltTex, trailTex, trailSnowTex);

  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x8b8e88,
    roughness: 0.88,
    metalness: 0.05,
    map: tex.concrete,
    bumpMap: tex.concreteBump,
    bumpScale: 0.06,
  });
  const brickMat = new THREE.MeshStandardMaterial({
    color: 0x9b6b59,
    roughness: 0.86,
    metalness: 0.04,
    map: tex.brick,
  });
  const rustMat = new THREE.MeshStandardMaterial({
    color: 0x736358,
    roughness: 0.72,
    metalness: 0.58,
    map: tex.rustMetal,
  });
  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x765c45,
    roughness: 0.85,
    metalness: 0.02,
    map: tex.wood,
  });
  const asphaltMat = new THREE.MeshStandardMaterial({
    color: 0x3b3e3d,
    roughness: 0.9,
    metalness: 0.05,
    map: roadAsphaltTex,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const radSignMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.55,
    metalness: 0.1,
    map: tex.radSign,
  });

  const addBox = (
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    collide = true
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    if (collide) {
      colliders.push({
        minX: x - w / 2,
        maxX: x + w / 2,
        minZ: z - d / 2,
        maxZ: z + d / 2,
        maxY: y + h / 2,
      });
    }
    return mesh;
  };

  const addOrientedCollider = (
    originX: number,
    originZ: number,
    localX: number,
    localZ: number,
    w: number,
    d: number,
    rotY: number,
    maxY: number
  ) => {
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const wx = originX + localX * cos + localZ * sin;
    const wz = originZ - localX * sin + localZ * cos;
    colliders.push({
      minX: wx - w / 2,
      maxX: wx + w / 2,
      minZ: wz - d / 2,
      maxZ: wz + d / 2,
      maxY,
      cx: wx,
      cz: wz,
      halfW: w / 2,
      halfD: d / 2,
      rotY,
    });
  };

  // 1. Open World Terrain (7500 x 7500m covering full 50.0 km^2 Zone)
  const TERRAIN_SPAN = 7500;
  const TERRAIN_HALF = TERRAIN_SPAN * 0.5;
  const TERRAIN_SEGS = 384;
  const TERRAIN_CELL = TERRAIN_SPAN / TERRAIN_SEGS;
  const terrainGeo = new THREE.PlaneGeometry(TERRAIN_SPAN, TERRAIN_SPAN, TERRAIN_SEGS, TERRAIN_SEGS);
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  const terrainHeights = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    const vy = groundHeightAt(vx, vz);
    posAttr.setY(i, vy);
    terrainHeights[i] = vy;
  }
  terrainGeo.computeVertexNormals();

  // Exact height on the rendered terrain triangle mesh so roads never float above valleys
  const renderedTerrainY = (wx: number, wz: number): number => {
    const fx = (wx + TERRAIN_HALF) / TERRAIN_CELL;
    const fz = (wz + TERRAIN_HALF) / TERRAIN_CELL;
    const ix = Math.max(0, Math.min(TERRAIN_SEGS - 1, Math.floor(fx)));
    const iz = Math.max(0, Math.min(TERRAIN_SEGS - 1, Math.floor(fz)));
    const u = Math.max(0, Math.min(1, fx - ix));
    const v = Math.max(0, Math.min(1, fz - iz));
    const stride = TERRAIN_SEGS + 1;
    const h00 = terrainHeights[iz * stride + ix];
    const h10 = terrainHeights[iz * stride + ix + 1];
    const h01 = terrainHeights[(iz + 1) * stride + ix];
    const h11 = terrainHeights[(iz + 1) * stride + ix + 1];
    if (u + v <= 1) {
      return h00 + u * (h10 - h00) + v * (h01 - h00);
    }
    return h11 + (1 - u) * (h01 - h11) + (1 - v) * (h10 - h11);
  };

  const terrainMat = new THREE.MeshStandardMaterial({
    color: 0x868c74,
    roughness: 0.95,
    metalness: 0.02,
    map: tex.terrain,
    bumpMap: tex.terrainBump,
    bumpScale: 0.12,
  });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.receiveShadow = true;
  scene.add(terrain);

  // Swamp Water Pool at ZONE_COORDS.swamp
  const swampWaterMat = new THREE.MeshPhysicalMaterial({
    color: 0x1e2c22,
    roughness: 0.12,
    metalness: 0.25,
    transparent: true,
    opacity: 0.86,
  });
  const swampWater = new THREE.Mesh(
    new THREE.CircleGeometry(65, 36),
    swampWaterMat
  );
  swampWater.rotation.x = -Math.PI / 2;
  swampWater.position.set(ZONE_COORDS.swamp.x, -0.5, ZONE_COORDS.swamp.z);
  scene.add(swampWater);
  extraDisposables.push(swampWaterMat);

  // Dirt/Gravel Path Material for secondary Zone trails
  const dirtTrailMat = new THREE.MeshStandardMaterial({
    color: 0x5c5546,
    roughness: 0.96,
    metalness: 0.02,
    map: trailTex,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  // Terrain-conforming 3D Roads & Trails with Subterranean Shoulders (Zero Floating Asphalt)
  const addRoadSegment = (
    rx: number,
    rz: number,
    rw: number,
    rd: number,
    rotY: number,
    mat: THREE.Material,
    surface: FootstepSurface
  ) => {
    const segsX = 4;
    const segsZ = Math.max(12, Math.min(360, Math.round(rd / 9)));
    const geo = new THREE.PlaneGeometry(rw, rd, segsX, segsZ);
    geo.rotateX(-Math.PI / 2);

    const pAttr = geo.attributes.position;
    const uvAttr = geo.attributes.uv;
    const tileU = Math.max(1, rw / 9);
    const tileV = Math.max(1, rd / 16);

    for (let i = 0; i < pAttr.count; i++) {
      const ix = i % 5;
      const localX =
        ix === 0
          ? -rw * 0.5 - 0.55
          : ix === 1
            ? -rw * 0.5
            : ix === 2
              ? 0
              : ix === 3
                ? rw * 0.5
                : rw * 0.5 + 0.55;
      pAttr.setX(i, localX);
      const u = ix <= 1 ? 0 : ix === 2 ? 0.5 : 1;
      uvAttr.setXY(i, u * tileU, uvAttr.getY(i) * tileV);
    }

    geo.rotateY(rotY);

    for (let i = 0; i < pAttr.count; i++) {
      const ix = i % 5;
      const yOffset = ix === 0 || ix === 4 ? -0.85 : ix === 2 ? 0.05 : 0.04;
      const wx = rx + pAttr.getX(i);
      const wz = rz + pAttr.getZ(i);
      pAttr.setXYZ(i, wx, renderedTerrainY(wx, wz) + yOffset, wz);
    }
    geo.computeVertexNormals();
    const road = new THREE.Mesh(geo, mat);
    road.receiveShadow = true;
    scene.add(road);
    extraDisposables.push(geo);
    surfaceZones.push({
      cx: rx,
      cz: rz,
      halfW: rw / 2,
      halfD: rd / 2,
      rotY: -rotY,
      surface,
    });
  };

  const addRoadBetween = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    width: number,
    mat: THREE.Material,
    surface: FootstepSurface
  ) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 1) return;
    const rotY = Math.atan2(dx, dz);
    addRoadSegment((x1 + x2) * 0.5, (z1 + z2) * 0.5, width, len, rotY, mat, surface);
  };

  const ZC = ZONE_COORDS;
  // Main North-South Trunk Highway
  addRoadBetween(0, 1520, ZC.village.x, ZC.village.z, 10, asphaltMat, 'concrete');
  addRoadBetween(ZC.village.x, ZC.village.z, 0, -420, 10, asphaltMat, 'concrete');
  addRoadBetween(0, -420, ZC.factory.x, ZC.factory.z, 9.5, asphaltMat, 'concrete');
  addRoadBetween(ZC.factory.x, ZC.factory.z, ZC.chnpp.x, ZC.chnpp.z, 10, asphaltMat, 'concrete');

  // Southern East-West Highway (Freedom <-> Main Crossroad <-> Duty)
  addRoadBetween(ZC.freedom.x, ZC.freedom.z, 0, 1210, 9, asphaltMat, 'concrete');
  addRoadBetween(0, 1210, ZC.duty.x, ZC.duty.z, 9, asphaltMat, 'concrete');

  // East Checkpoint Loop (Village <-> Checkpoint <-> Duty Base)
  addRoadBetween(ZC.village.x, ZC.village.z, ZC.checkpoint.x, ZC.checkpoint.z, 7.5, asphaltMat, 'concrete');
  addRoadBetween(ZC.checkpoint.x, ZC.checkpoint.z, ZC.duty.x, ZC.duty.z, 7, dirtTrailMat, 'concrete');

  // West Forest, Siviy Camp, Swamp & Radar Trails
  addRoadBetween(ZC.village.x, ZC.village.z, ZC.siviyCamp.x, ZC.siviyCamp.z, 6, dirtTrailMat, 'grass');
  addRoadBetween(ZC.siviyCamp.x, ZC.siviyCamp.z, ZC.swamp.x, ZC.swamp.z, 6, dirtTrailMat, 'grass');
  addRoadBetween(ZC.freedom.x, ZC.freedom.z, ZC.siviyCamp.x, ZC.siviyCamp.z, 6.5, dirtTrailMat, 'grass');
  addRoadBetween(ZC.swamp.x, ZC.swamp.z, ZC.radarDuga.x, ZC.radarDuga.z, 6.5, dirtTrailMat, 'grass');

  // Northern Frontier & Pripyat Highways
  addRoadBetween(ZC.factory.x, ZC.factory.z, ZC.tunnels.x, ZC.tunnels.z, 7.5, asphaltMat, 'concrete');
  addRoadBetween(ZC.tunnels.x, ZC.tunnels.z, ZC.radarDuga.x, ZC.radarDuga.z, 7, dirtTrailMat, 'grass');
  addRoadBetween(ZC.tunnels.x, ZC.tunnels.z, ZC.chnpp.x, ZC.chnpp.z, 7, dirtTrailMat, 'grass');
  addRoadBetween(ZC.factory.x, ZC.factory.z, ZC.pripyat.x, ZC.pripyat.z, 9.5, asphaltMat, 'concrete');
  addRoadBetween(ZC.pripyat.x, ZC.pripyat.z, ZC.chnpp.x, ZC.chnpp.z, 10, asphaltMat, 'concrete');
  addRoadBetween(ZC.checkpoint.x, ZC.checkpoint.z, 1360, -450, 7.5, asphaltMat, 'concrete');
  addRoadBetween(1360, -450, 1340, -1180, 7.5, asphaltMat, 'concrete');
  addRoadBetween(1340, -1180, ZC.pripyat.x, ZC.pripyat.z, 8.5, asphaltMat, 'concrete');

  // Highway Powerline Pylons along the central N-S highway for dramatic depth
  for (let pz = 1340; pz >= -2700; pz -= 260) {
    if (Math.abs(pz - ZC.village.z) < 70 || Math.abs(pz - ZC.factory.z) < 90) continue;
    const px = 11.5;
    const py = groundHeightAt(px, pz);
    addBox(px, py + 4.5, pz, 0.45, 9.0, 0.45, concreteMat, true);
    addBox(px, py + 8.6, pz, 3.2, 0.25, 0.25, rustMat, false);
  }

  // 3D Directional Road Signposts for navigation across 50 km^2
  const buildSignpost = (
    sx: number,
    sz: number,
    signs: Array<{ text: string; rotY: number; yOff: number }>
  ) => {
    const sy = groundHeightAt(sx, sz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 3.0, 8), woodMat);
    pole.position.set(sx, sy + 1.5, sz);
    pole.castShadow = true;
    scene.add(pole);

    for (const s of signs) {
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#3b2e22';
        ctx.fillRect(0, 0, 256, 64);
        ctx.strokeStyle = '#d4a359';
        ctx.lineWidth = 4;
        ctx.strokeRect(4, 4, 248, 56);
        ctx.fillStyle = '#f3ebd8';
        ctx.font = 'bold 19px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(s.text, 128, 33);
      }
      const signTex = new THREE.CanvasTexture(canvas);
      signTex.colorSpace = THREE.SRGBColorSpace;
      const signMat = new THREE.MeshStandardMaterial({
        map: signTex,
        roughness: 0.8,
      });
      const boardGeo = new THREE.BoxGeometry(1.65, 0.36, 0.08);
      const board = new THREE.Mesh(boardGeo, signMat);
      board.position.set(sx, sy + s.yOff, sz);
      board.rotation.y = s.rotY;
      board.castShadow = true;
      scene.add(board);
      extraDisposables.push(signTex, signMat, boardGeo);
    }
  };

  buildSignpost(7, ZC.startSurface.z - 22, [
    { text: 'СЕЛО КОРДОН ↑', rotY: 0, yOff: 2.65 },
    { text: '← ВОЛЯ · ДОЛГ →', rotY: Math.PI / 2, yOff: 2.2 },
  ]);
  buildSignpost(-7, 1218, [
    { text: '← БАЗА «ВОЛІ» 1.6 км', rotY: 0, yOff: 2.65 },
    { text: 'БАЗА «ДОЛГУ» 1.7 км →', rotY: 0.15, yOff: 2.2 },
  ]);
  buildSignpost(-8, ZC.village.z - 24, [
    { text: '← СИВИЙ / БОЛОТО / ДУГА', rotY: 0.35, yOff: 2.65 },
    { text: 'БЛОКПОСТ 1.4 км →', rotY: -0.25, yOff: 2.2 },
  ]);
  buildSignpost(ZC.factory.x - 10, ZC.factory.z + 25, [
    { text: '← ТУНЕЛІ · ДУГА · ЧАЕС ↑', rotY: 0.3, yOff: 2.65 },
    { text: 'ПРИП’ЯТЬ 1.4 км ↗', rotY: -0.4, yOff: 2.2 },
  ]);
  buildSignpost(ZC.tunnels.x - 14, ZC.tunnels.z + 18, [
    { text: '← ЗГРЛС «ДУГА» 1.4 км', rotY: 0.4, yOff: 2.65 },
    { text: 'ЧАЕС 1.5 км ↑', rotY: -0.3, yOff: 2.2 },
  ]);
  buildSignpost(ZC.pripyat.x - 14, ZC.pripyat.z + 92, [
    { text: 'МІСТО ПРИП’ЯТЬ ↑', rotY: 0, yOff: 2.65 },
    { text: '← ЧАЕС 1.3 км', rotY: 0.35, yOff: 2.2 },
  ]);

  // 2. SAFE STARTING BUNKER (Underground chamber at y = -14, isolated safely)
  const BY = -14;
  addBox(0, BY - 0.5, 0, 14, 1, 14, concreteMat, false);
  addBox(0, BY + 4.2, 0, 14, 0.6, 14, concreteMat, false);
  addBox(-7, BY + 2, 0, 0.8, 4.5, 14, concreteMat, false);
  addBox(7, BY + 2, 0, 0.8, 4.5, 14, concreteMat, false);
  addBox(0, BY + 2, -7, 14, 4.5, 0.8, concreteMat, false);
  addBox(0, BY + 2, 7, 14, 4.5, 0.8, concreteMat, false);
  shelterZones.push({
    id: 'start_bunker',
    name: 'Початковий бункер',
    kind: 'bunker',
    protection: 'full',
    cx: 0,
    cz: 0,
    halfW: 6.7,
    halfD: 6.7,
    rotY: 0,
    minY: BY - 2,
    maxY: BY + 4.5,
    doorOutside: { x: 0, z: -3.5 },
    doorInside: { x: 0, z: 0 },
    slots: [
      { x: -1.8, z: 1.5 },
      { x: 1.8, z: 1.5 },
    ],
  });
  addBox(-6.4, BY + 3.1, 0, 0.22, 0.22, 12.6, rustMat, false);
  addBox(6.4, BY + 3.1, 0, 0.22, 0.22, 12.6, rustMat, false);
  addBox(-4.2, BY + 0.55, -2.5, 2.6, 1.1, 1.2, woodMat, false);
  const radioBox = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.35, 0.32), rustMat);
  radioBox.position.set(-4.2, BY + 1.28, -2.5);
  scene.add(radioBox);
  addBox(4.8, BY + 1.1, -3.5, 1.4, 2.2, 2.4, rustMat, false);
  addBox(4.4, BY + 0.45, 3.2, 2.2, 0.9, 1.1, rustMat, false);
  addBox(4.4, BY + 0.95, 3.2, 2.0, 0.14, 0.95, brickMat, false);
  sleepZones.push({
    id: 'sleep_bunker',
    label: 'Спати на ліжку в бункері (~6 год) [E]',
    x: 4.4,
    y: BY,
    z: 2.3,
    locationName: 'Початковий бункер',
  });
  addBox(-0.65, BY + 2.0, -6.2, 0.12, 4.0, 0.12, rustMat, false);
  addBox(0.65, BY + 2.0, -6.2, 0.12, 4.0, 0.12, rustMat, false);
  for (let r = 0; r < 8; r++) {
    addBox(0, BY + 0.45 + r * 0.46, -6.2, 1.25, 0.08, 0.08, rustMat, false);
  }
  const bunkerLight = new THREE.PointLight(0xffb86c, 4.6, 16, 1.4);
  bunkerLight.position.set(0, BY + 3.4, 0);
  scene.add(bunkerLight);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffd599 })
  );
  bulb.position.set(0, BY + 3.7, 0);
  scene.add(bulb);

  const bunkerStashBox = { x: -4.4, y: BY, z: 1.8 };
  const stashChestMat = new THREE.MeshStandardMaterial({
    color: 0x3b4d37,
    roughness: 0.68,
    metalness: 0.42,
    map: tex.rustMetal,
  });
  const stashLockMat = new THREE.MeshStandardMaterial({
    color: 0xd4a359,
    emissive: 0x5c3e12,
    emissiveIntensity: 0.65,
    roughness: 0.4,
    metalness: 0.7,
  });
  const stashChest = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 0.76), stashChestMat);
  stashChest.position.set(bunkerStashBox.x, BY + 0.36, bunkerStashBox.z);
  const stashLid = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.14, 0.8), rustMat);
  stashLid.position.set(bunkerStashBox.x, BY + 0.74, bunkerStashBox.z);
  const stashPadlock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.2, 0.12), stashLockMat);
  stashPadlock.position.set(bunkerStashBox.x + 0.58, BY + 0.62, bunkerStashBox.z);
  scene.add(stashChest, stashLid, stashPadlock);
  extraDisposables.push(stashChestMat, stashLockMat);

  const bunkerNpcActor = buildStalkerNPC('siviy', tex);
  bunkerNpcActor.root.position.set(-3.0, BY, -1.3);
  bunkerNpcActor.root.rotation.y = 0.65;
  scene.add(bunkerNpcActor.root);
  npcs.push({
    id: 'bunker_mechanic',
    name: 'Дід Макар (Механік)',
    faction: 'Одинак',
    x: -3.0,
    y: BY,
    z: -1.3,
    homeX: -3.0,
    homeY: BY,
    homeZ: -1.3,
    homeYaw: 0.65,
    shelterX: 0,
    shelterY: BY,
    shelterZ: 0,
    preferredShelterId: 'start_bunker',
    targetShelterId: 'start_bunker',
    shelterSlotIndex: 0,
    aiState: 'idle',
    passedDoorInside: true,
    navWaypointX: -3.0,
    navWaypointZ: -1.3,
    navUseCorner: false,
    visible: true,
    actor: bunkerNpcActor,
  });

  const playerDogActor = buildDogModel('terrier');
  playerDogActor.root.position.set(2.2, BY, -1.6);
  playerDogActor.root.rotation.y = -0.6;
  scene.add(playerDogActor.root);
  const playerDog: WorldDog = {
    id: 'player_dog',
    name: dogName,
    isPuppy: true,
    x: 2.2,
    y: BY,
    z: -1.6,
    actor: playerDogActor,
  };
  dogs.push(playerDog);

  // Bunker Exit Hatch & Surface Entrance Hatch at South Cordon (ZC.startSurface)
  const SSurfX = ZC.startSurface.x;
  const SSurfZ = ZC.startSurface.z;
  const SSurfY = groundHeightAt(SSurfX, SSurfZ);
  const hatchMeshBunker = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 0.5), rustMat);
  hatchMeshBunker.position.set(0, BY + 1.0, -6.3);
  scene.add(hatchMeshBunker);
  hatches.push({
    id: 'exit_bunker',
    label: 'Люк на поверхню Зони [E]',
    x: 0,
    y: BY + 1.0,
    z: -5.8,
    destX: SSurfX,
    destY: SSurfY,
    destZ: SSurfZ - 6,
  });

  addBox(SSurfX, SSurfY + 0.1, SSurfZ + 2, 4.4, 4.4, 4.4, concreteMat, true);
  addBox(SSurfX, SSurfY + 2.35, SSurfZ + 2, 4.8, 0.25, 4.8, rustMat, false);
  const surfaceHatch = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.25, 1.5), rustMat);
  surfaceHatch.position.set(SSurfX, SSurfY + 2.52, SSurfZ + 2);
  scene.add(surfaceHatch);
  hatches.push({
    id: 'enter_bunker',
    label: 'Спуститися в безпечний бункер [E]',
    x: SSurfX,
    y: SSurfY + 0.8,
    z: SSurfZ - 0.8,
    destX: 0,
    destY: BY,
    destZ: -3.5,
  });

  // 3. Helper: Build Detailed Walk-In Ruined House with Windows, Gable Roof & Interior Furniture
  const buildHouse = (
    cx: number,
    cz: number,
    rotY = 0,
    brick = false,
    shelterId = `house_${cx}_${cz}`,
    shelterName = 'Покинута хата',
    hasBed = false
  ) => {
    const gy = groundHeightAt(cx, cz);
    const mat = brick ? brickMat : woodMat;
    const grp = new THREE.Group();
    grp.position.set(cx, gy, cz);
    grp.rotation.y = rotY;

    const addPart = (
      px: number,
      py: number,
      pz: number,
      w: number,
      h: number,
      d: number,
      pMat: THREE.Material,
      rz = 0
    ) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), pMat);
      m.position.set(px, py, pz);
      if (rz !== 0) m.rotation.z = rz;
      m.castShadow = true;
      m.receiveShadow = true;
      grp.add(m);
    };

    // Deep concrete foundation plinth + wooden floor (prevents floating on any terrain slope)
    addPart(0, -1.25, 0, 7.95, 2.5, 7.35, concreteMat);
    addPart(0, 0.05, 0, 7.8, 0.1, 7.2, woodMat);
    // Back wall with center window cutout
    addPart(-2.6, 1.8, -3.5, 2.8, 3.6, 0.38, mat);
    addPart(2.6, 1.8, -3.5, 2.8, 3.6, 0.38, mat);
    addPart(0, 0.65, -3.5, 2.4, 1.3, 0.38, mat);
    addPart(0, 3.05, -3.5, 2.4, 1.1, 0.38, mat);
    // Left wall with window cutout
    addPart(-3.8, 1.8, -2.35, 0.38, 3.6, 2.3, mat);
    addPart(-3.8, 1.8, 2.35, 0.38, 3.6, 2.3, mat);
    addPart(-3.8, 0.65, 0, 0.38, 1.3, 2.4, mat);
    addPart(-3.8, 3.05, 0, 0.38, 1.1, 2.4, mat);
    // Right wall with window cutout
    addPart(3.8, 1.8, -2.35, 0.38, 3.6, 2.3, mat);
    addPart(3.8, 1.8, 2.35, 0.38, 3.6, 2.3, mat);
    addPart(3.8, 0.65, 0, 0.38, 1.3, 2.4, mat);
    addPart(3.8, 3.05, 0, 0.38, 1.1, 2.4, mat);
    // Front wall with open doorway + lintel + porch overhang
    addPart(-2.5, 1.8, 3.5, 2.8, 3.6, 0.38, mat);
    addPart(2.5, 1.8, 3.5, 2.8, 3.6, 0.38, mat);
    addPart(0, 3.1, 3.5, 2.2, 1.0, 0.38, mat);
    addPart(0, 2.85, 4.15, 2.8, 0.14, 1.1, woodMat);
    // Two-slope Gable Roof + Attic Beams
    addPart(-2.15, 4.25, 0, 4.7, 0.2, 7.6, rustMat, 0.42);
    addPart(2.15, 4.25, 0, 4.7, 0.2, 7.6, rustMat, -0.42);
    addPart(0, 3.65, 0, 7.6, 0.16, 7.0, woodMat);
    // Interior Furniture: brick stove/hearth + wooden table & bench
    addPart(-2.4, 1.05, -2.1, 1.5, 2.1, 1.4, brickMat);
    addPart(-2.4, 3.4, -2.1, 0.55, 2.8, 0.55, brickMat); // chimney
    addPart(1.8, 0.45, -1.3, 1.6, 0.9, 0.95, woodMat); // table
    addPart(1.8, 0.28, -0.3, 1.4, 0.46, 0.42, woodMat); // bench

    if (hasBed) {
      addPart(2.35, 0.26, 1.55, 1.9, 0.38, 1.05, woodMat); // bed frame
      addPart(2.35, 0.5, 1.55, 1.78, 0.14, 0.95, brickMat); // blanket/mattress
      addPart(2.92, 0.6, 1.55, 0.42, 0.1, 0.72, concreteMat); // pillow
      const cosR = Math.cos(rotY);
      const sinR = Math.sin(rotY);
      const bxWorld = cx + 2.15 * cosR + 1.55 * sinR;
      const bzWorld = cz - 2.15 * sinR + 1.55 * cosR;
      sleepZones.push({
        id: `sleep_${shelterId}`,
        label: `Спати (${shelterName}, ~6 год) [E]`,
        x: bxWorld,
        y: gy,
        z: bzWorld,
        locationName: shelterName,
      });
    }

    scene.add(grp);

    surfaceZones.push({
      cx,
      cz,
      halfW: 3.8,
      halfD: 3.5,
      rotY,
      surface: 'wood',
    });
    shelterZones.push(createHouseShelter(shelterId, shelterName, cx, cz, gy, rotY));

    // Oriented colliders matching outer walls + front doorway opening (|lx| < 1.1 is open)
    addOrientedCollider(cx, cz, -3.8, 0, 0.55, 7.2, rotY, gy + 4);
    addOrientedCollider(cx, cz, 3.8, 0, 0.55, 7.2, rotY, gy + 4);
    addOrientedCollider(cx, cz, 0, -3.5, 8.0, 0.55, rotY, gy + 4);
    addOrientedCollider(cx, cz, -2.5, 3.5, 2.8, 0.55, rotY, gy + 4);
    addOrientedCollider(cx, cz, 2.5, 3.5, 2.8, 0.55, rotY, gy + 4);
  };

  // Shared Soviet Architectural Materials for Expanded Structures & Pripyat
  const panelMat = new THREE.MeshStandardMaterial({
    color: 0x9aa09c,
    roughness: 0.88,
    metalness: 0.04,
    map: tex.concrete,
  });
  const panelDarkMat = new THREE.MeshStandardMaterial({
    color: 0x676d6a,
    roughness: 0.85,
    metalness: 0.06,
    map: tex.concrete,
  });
  const windowDarkMat = new THREE.MeshStandardMaterial({
    color: 0x182026,
    roughness: 0.25,
    metalness: 0.45,
  });
  const ferrisYellowMat = new THREE.MeshStandardMaterial({
    color: 0xc2932b,
    roughness: 0.62,
    metalness: 0.38,
    map: tex.rustMetal,
  });
  extraDisposables.push(panelMat, panelDarkMat, windowDarkMat, ferrisYellowMat);

  // Helper: Soviet Brick/Corrugated Garage or Barn (Walkable Shelter)
  const buildBarnOrGarage = (
    cx: number,
    cz: number,
    rotY = 0,
    shelterId = `barn_${cx}_${cz}`,
    shelterName = 'Старий гараж / сарай'
  ) => {
    const gy = groundHeightAt(cx, cz);
    const grp = new THREE.Group();
    grp.position.set(cx, gy, cz);
    grp.rotation.y = rotY;

    const addPart = (
      px: number,
      py: number,
      pz: number,
      w: number,
      h: number,
      d: number,
      pMat: THREE.Material,
      rz = 0
    ) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), pMat);
      m.position.set(px, py, pz);
      if (rz !== 0) m.rotation.z = rz;
      m.castShadow = true;
      m.receiveShadow = true;
      grp.add(m);
    };

    // Deep concrete foundation + floor slab + brick walls + open front bay
    addPart(0, -1.24, 0, 9.8, 2.5, 8.8, concreteMat);
    addPart(0, 0.05, 0, 9.6, 0.12, 8.6, concreteMat);
    addPart(-4.6, 2.0, 0, 0.42, 4.0, 8.4, brickMat);
    addPart(4.6, 2.0, 0, 0.42, 4.0, 8.4, brickMat);
    addPart(0, 2.0, -4.1, 9.4, 4.0, 0.42, brickMat);
    addPart(-3.1, 2.0, 4.1, 3.2, 4.0, 0.42, brickMat);
    addPart(3.1, 2.0, 4.1, 3.2, 4.0, 0.42, brickMat);
    addPart(0, 3.45, 4.1, 3.4, 1.1, 0.42, rustMat);
    // Pitched corrugated roof
    addPart(-2.45, 4.45, 0, 5.4, 0.2, 9.0, rustMat, 0.24);
    addPart(2.45, 4.45, 0, 5.4, 0.2, 9.0, rustMat, -0.24);
    // Interior workbench & fuel barrels
    addPart(-3.1, 0.52, -2.5, 2.4, 0.95, 0.9, woodMat);
    addPart(3.2, 0.55, -2.8, 0.7, 1.1, 0.7, rustMat);
    scene.add(grp);

    surfaceZones.push({ cx, cz, halfW: 4.5, halfD: 4.1, rotY, surface: 'concrete' });
    shelterZones.push({
      id: shelterId,
      name: shelterName,
      kind: 'house',
      protection: 'full',
      cx,
      cz,
      halfW: 4.2,
      halfD: 3.8,
      rotY,
      minY: gy - 0.5,
      maxY: gy + 4.3,
      doorOutside: { x: cx + Math.sin(rotY) * 5.2, z: cz + Math.cos(rotY) * 5.2 },
      doorInside: { x: cx + Math.sin(rotY) * 2.4, z: cz + Math.cos(rotY) * 2.4 },
      slots: [{ x: cx, z: cz }],
    });

    addOrientedCollider(cx, cz, -4.6, 0, 0.55, 8.4, rotY, gy + 4.4);
    addOrientedCollider(cx, cz, 4.6, 0, 0.55, 8.4, rotY, gy + 4.4);
    addOrientedCollider(cx, cz, 0, -4.1, 9.4, 0.55, rotY, gy + 4.4);
    addOrientedCollider(cx, cz, -3.1, 4.1, 3.2, 0.55, rotY, gy + 4.4);
    addOrientedCollider(cx, cz, 3.1, 4.1, 3.2, 0.55, rotY, gy + 4.4);
  };

  // Helper: Guard Watchtower
  const buildWatchtower = (cx: number, cz: number, rotY = 0) => {
    const gy = groundHeightAt(cx, cz);
    const grp = new THREE.Group();
    grp.position.set(cx, gy, cz);
    grp.rotation.y = rotY;
    for (const sx of [-1.4, 1.4]) {
      for (const sz of [-1.4, 1.4]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 8.7, 0.24), woodMat);
        leg.position.set(sx, 1.85, sz);
        leg.castShadow = true;
        grp.add(leg);
      }
    }
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.24, 3.5), woodMat);
    deck.position.y = 4.2;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.2, 0.22), rustMat);
    cabin.position.set(0, 4.9, -1.6);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.22, 3.9), rustMat);
    roof.position.y = 6.35;
    roof.castShadow = true;
    grp.add(deck, cabin, roof);
    scene.add(grp);
    colliders.push({ minX: cx - 1.7, maxX: cx + 1.7, minZ: cz - 1.7, maxZ: cz + 1.7, maxY: gy + 6.5 });
  };

  // Helper: Soviet Brick Water Tower (Водонапірна вежа)
  const buildWaterTower = (cx: number, cz: number) => {
    const gy = groundHeightAt(cx, cz);
    const grp = new THREE.Group();
    grp.position.set(cx, gy, cz);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 2.45, 12.0, 12), brickMat);
    base.position.y = 3.5;
    base.castShadow = true;
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.45, 3.6, 14), rustMat);
    tank.position.y = 11.2;
    tank.castShadow = true;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(2.95, 1.8, 14), rustMat);
    cone.position.y = 13.8;
    grp.add(base, tank, cone);
    scene.add(grp);
    colliders.push({ minX: cx - 2.3, maxX: cx + 2.3, minZ: cz - 2.3, maxZ: cz + 2.3, maxY: gy + 14 });
  };

  // Helper: Electrical Transformer Substation
  const buildTransformerSubstation = (cx: number, cz: number, rotY = 0) => {
    const gy = groundHeightAt(cx, cz);
    const grp = new THREE.Group();
    grp.position.set(cx, gy, cz);
    grp.rotation.y = rotY;
    const found = new THREE.Mesh(new THREE.BoxGeometry(9.4, 2.5, 5.4), concreteMat);
    found.position.set(0.8, -1.2, 0);
    const shed = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.8, 4.8), brickMat);
    shed.position.set(0, 1.9, 0);
    shed.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.3, 5.2), concreteMat);
    roof.position.set(0, 3.95, 0);
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.4, 0.15), rustMat);
    door.position.set(0, 1.2, 2.45);
    const txBox = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.8, 1.8), rustMat);
    txBox.position.set(4.6, 0.9, 0);
    for (const iz of [-0.5, 0.5]) {
      const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.9, 8), panelMat);
      ins.position.set(4.6, 2.25, iz);
      grp.add(ins);
    }
    grp.add(found, shed, roof, door, txBox);
    scene.add(grp);
    addOrientedCollider(cx, cz, 0.8, 0, 9.2, 5.4, rotY, gy + 4.2);
  };

  // Helper: Roadside Soviet Fuel Station (АЗС) with Kiosk Shelter
  const buildFuelStation = (cx: number, cz: number, rotY = 0, idSuffix = 'main') => {
    const gy = groundHeightAt(cx, cz);
    const grp = new THREE.Group();
    grp.position.set(cx, gy, cz);
    grp.rotation.y = rotY;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(14.2, 2.5, 9.2), concreteMat);
    pad.position.set(0, -1.19, 0);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.45, 7.6), rustMat);
    canopy.position.set(0, 4.3, 0);
    canopy.castShadow = true;
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(13.7, 0.65, 7.8), brickMat);
    fascia.position.set(0, 4.65, 0);
    grp.add(pad, canopy, fascia);
    for (const px of [-4.6, 4.6]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.55, 4.2, 0.55), concreteMat);
      pillar.position.set(px, 2.1, 0);
      pillar.castShadow = true;
      const pump = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.45, 0.55), ferrisYellowMat);
      pump.position.set(px * 0.48, 0.8, 0);
      grp.add(pillar, pump);
    }
    scene.add(grp);
    surfaceZones.push({ cx, cz, halfW: 7, halfD: 4.5, rotY, surface: 'concrete' });
    addOrientedCollider(cx, cz, -4.6, 0, 0.8, 0.8, rotY, gy + 4.3);
    addOrientedCollider(cx, cz, 4.6, 0, 0.8, 0.8, rotY, gy + 4.3);
    addOrientedCollider(cx, cz, -2.2, 0, 0.9, 0.8, rotY, gy + 1.8);
    addOrientedCollider(cx, cz, 2.2, 0, 0.9, 0.8, rotY, gy + 1.8);
    // Adjacent brick operator house (Full Shelter)
    const ox = cx + Math.cos(rotY) * 11;
    const oz = cz - Math.sin(rotY) * 11;
    buildHouse(ox, oz, rotY, true, `azs_${idSuffix}`, 'Операторська АЗС');
  };

  // Helper: Concrete Highway Bus Stop / Guard Shelter
  const buildShedOrBusStop = (
    cx: number,
    cz: number,
    rotY = 0,
    shelterId = `bus_${cx}_${cz}`,
    shelterName = 'Зупинка на трасі'
  ) => {
    const gy = groundHeightAt(cx, cz);
    const grp = new THREE.Group();
    grp.position.set(cx, gy, cz);
    grp.rotation.y = rotY;
    const base = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.0, 3.2), concreteMat);
    base.position.set(0, -0.96, 0);
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(5.2, 2.7, 0.28), panelMat);
    backWall.position.set(0, 1.35, -1.35);
    backWall.castShadow = true;
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.7, 2.8), panelMat);
    sideL.position.set(-2.46, 1.35, 0);
    sideL.castShadow = true;
    const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.7, 2.8), panelMat);
    sideR.position.set(2.46, 1.35, 0);
    sideR.castShadow = true;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.24, 3.4), concreteMat);
    roof.position.set(0, 2.82, 0.1);
    roof.castShadow = true;
    const bench = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.45, 0.65), woodMat);
    bench.position.set(0, 0.34, -0.82);
    grp.add(base, backWall, sideL, sideR, roof, bench);
    scene.add(grp);
    surfaceZones.push({ cx, cz, halfW: 2.6, halfD: 1.5, rotY, surface: 'concrete' });
    addOrientedCollider(cx, cz, 0, -1.35, 5.2, 0.4, rotY, gy + 2.9);
    addOrientedCollider(cx, cz, -2.46, 0, 0.4, 2.8, rotY, gy + 2.9);
    addOrientedCollider(cx, cz, 2.46, 0, 0.4, 2.8, rotY, gy + 2.9);
    const sin = Math.sin(rotY);
    const cos = Math.cos(rotY);
    shelterZones.push({
      id: shelterId,
      name: shelterName,
      kind: 'canopy',
      protection: 'partial',
      cx,
      cz,
      halfW: 2.3,
      halfD: 1.3,
      rotY,
      minY: gy - 0.5,
      maxY: gy + 3.0,
      doorOutside: { x: cx + sin * 2.5, z: cz + cos * 2.5 },
      doorInside: { x: cx, z: cz },
      slots: [{ x: cx, z: cz }],
    });
  };

  // Helper: Large Industrial Storage Hangar / Kolkhoz Warehouse (Full Shelter)
  const buildStorageHangar = (
    cx: number,
    cz: number,
    rotY = 0,
    shelterId = `hangar_${cx}_${cz}`,
    shelterName = 'Промисловий ангар'
  ) => {
    const gy = groundHeightAt(cx, cz);
    const grp = new THREE.Group();
    grp.position.set(cx, gy, cz);
    grp.rotation.y = rotY;
    const addPart = (
      px: number,
      py: number,
      pz: number,
      w: number,
      h: number,
      d: number,
      pMat: THREE.Material,
      rz = 0
    ) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), pMat);
      m.position.set(px, py, pz);
      if (rz !== 0) m.rotation.z = rz;
      m.castShadow = true;
      m.receiveShadow = true;
      grp.add(m);
    };
    addPart(0, -1.25, 0, 16.4, 2.5, 11.4, concreteMat);
    addPart(0, 0.06, 0, 16.0, 0.12, 11.0, concreteMat);
    // Side walls + back wall + wide open front loading gate
    addPart(-7.8, 2.8, 0, 0.45, 5.6, 11.0, panelMat);
    addPart(7.8, 2.8, 0, 0.45, 5.6, 11.0, panelMat);
    addPart(0, 2.8, -5.3, 16.0, 5.6, 0.45, panelMat);
    addPart(-5.2, 2.8, 5.3, 5.4, 5.6, 0.45, brickMat);
    addPart(5.2, 2.8, 5.3, 5.4, 5.6, 0.45, brickMat);
    addPart(0, 4.7, 5.3, 5.4, 1.8, 0.45, rustMat);
    // Double-pitch industrial metal roof
    addPart(-4.2, 6.25, 0, 9.0, 0.24, 11.8, rustMat, 0.18);
    addPart(4.2, 6.25, 0, 9.0, 0.24, 11.8, rustMat, -0.18);
    // Interior storage racks / barrels
    addPart(-5.8, 0.75, -3.2, 3.2, 1.5, 1.4, woodMat);
    addPart(5.8, 0.75, -3.2, 2.4, 1.5, 1.6, rustMat);
    scene.add(grp);

    surfaceZones.push({ cx, cz, halfW: 7.8, halfD: 5.3, rotY, surface: 'concrete' });
    const sin = Math.sin(rotY);
    const cos = Math.cos(rotY);
    shelterZones.push({
      id: shelterId,
      name: shelterName,
      kind: 'factory',
      protection: 'full',
      cx,
      cz,
      halfW: 7.3,
      halfD: 4.9,
      rotY,
      minY: gy - 0.5,
      maxY: gy + 5.9,
      doorOutside: { x: cx + sin * 6.8, z: cz + cos * 6.8 },
      doorInside: { x: cx + sin * 2.5, z: cz + cos * 2.5 },
      slots: [{ x: cx - 1.5, z: cz }, { x: cx + 1.5, z: cz }],
    });

    addOrientedCollider(cx, cz, -7.8, 0, 0.6, 11.0, rotY, gy + 5.8);
    addOrientedCollider(cx, cz, 7.8, 0, 0.6, 11.0, rotY, gy + 5.8);
    addOrientedCollider(cx, cz, 0, -5.3, 16.0, 0.6, rotY, gy + 5.8);
    addOrientedCollider(cx, cz, -5.2, 5.3, 5.4, 0.6, rotY, gy + 5.8);
    addOrientedCollider(cx, cz, 5.2, 5.3, 5.4, 0.6, rotY, gy + 5.8);
  };

  // Helper: Tall Soviet Grain/Industrial Silo Tower
  const buildFarmSilo = (cx: number, cz: number) => {
    const gy = groundHeightAt(cx, cz);
    const grp = new THREE.Group();
    grp.position.set(cx, gy, cz);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.25, 14.0, 14), rustMat);
    body.position.y = 4.8;
    body.castShadow = true;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(3.35, 2.4, 14), panelDarkMat);
    cone.position.y = 12.9;
    cone.castShadow = true;
    grp.add(body, cone);
    scene.add(grp);
    colliders.push({ minX: cx - 3.2, maxX: cx + 3.2, minZ: cz - 3.2, maxZ: cz + 3.2, maxY: gy + 14.2 });
  };

  // Abandoned Village «Кордон» at (VX, VZ) — Expanded Ukrainian village (11 buildings)
  const VX = ZC.village.x;
  const VZ = ZC.village.z;
  buildHouse(VX - 18, VZ + 12, 0, true, 'village_house_nw', 'Північна хата в селі', true);
  buildHouse(VX + 18, VZ + 6, 0.15, false, 'village_house_ne', 'Східна хата в селі', true);
  buildHouse(VX - 20, VZ - 16, -0.1, false, 'village_house_sw', 'Південна хата в селі', true);
  buildHouse(VX + 20, VZ - 20, 0, true, 'village_house_se', 'Крайня хата в селі');
  buildHouse(VX - 34, VZ - 2, Math.PI / 2, true, 'village_house_w1', 'Західна садиба');
  buildHouse(VX + 35, VZ - 6, -Math.PI / 2, false, 'village_house_e1', 'Східна садиба');
  buildHouse(VX - 16, VZ + 32, 0.1, false, 'village_house_n2', 'Хата на в’їзді в село');
  buildHouse(VX + 16, VZ + 28, -0.2, true, 'village_house_n3', 'Цегляна хата на Кордоні');
  buildHouse(VX - 36, VZ + 22, 0.25, false, 'village_house_w2', 'Хата біля криниці');
  buildHouse(VX + 38, VZ - 24, -0.45, true, 'village_house_e2', 'Крайня цегляна хата');
  buildHouse(VX - 18, VZ - 36, 0.05, false, 'village_house_s3', 'Південна околиця села');
  buildBarnOrGarage(VX - 36, VZ - 22, 0.4, 'village_barn_1', 'Колгоспний сарай (Село)');
  buildBarnOrGarage(VX + 36, VZ + 18, -0.35, 'village_garage_1', 'Сільський гараж');
  buildTransformerSubstation(VX + 44, VZ + 32, Math.PI / 2);
  buildWaterTower(VX + 28, VZ - 34);

  // Start Bunker Outskirts (Pivdennyi Khutir near Bunker Hatch)
  buildHouse(SSurfX - 38, SSurfZ - 16, 0.35, true, 'start_outskirt_1', 'Хутір біля Бункера');
  buildHouse(SSurfX + 42, SSurfZ - 24, -0.45, false, 'start_outskirt_2', 'Сторожка Кордону');
  buildHouse(SSurfX - 44, SSurfZ + 28, 1.1, false, 'start_outskirt_3', 'Стара сторожка на Півдні');
  buildHouse(SSurfX + 34, SSurfZ + 36, -0.6, true, 'start_outskirt_4', 'Південна хата Кордону');
  buildBarnOrGarage(SSurfX + 26, SSurfZ + 16, -Math.PI / 2, 'start_garage', 'Гараж біля входу в Бункер');
  buildShedOrBusStop(11, 1380, -Math.PI / 2, 'start_bus_stop', 'Зупинка «Кордон-Південь»');
  buildWaterTower(SSurfX - 48, SSurfZ + 18);

  // Village well & bus stop shelter
  const wellY = groundHeightAt(VX + 3.5, VZ - 4);
  addBox(VX + 3.5, wellY + 0.55, VZ - 4, 1.4, 1.1, 1.4, concreteMat, true);
  addBox(VX + 2.8, wellY + 1.4, VZ - 4, 0.16, 1.6, 0.16, woodMat, false);
  addBox(VX + 4.2, wellY + 1.4, VZ - 4, 0.16, 1.6, 0.16, woodMat, false);
  addBox(VX + 3.5, wellY + 2.25, VZ - 4, 1.9, 0.25, 1.8, rustMat, false);

  const busY = groundHeightAt(VX - 8.8, VZ + 4);
  addBox(VX - 9.8, busY + 1.3, VZ + 4, 0.3, 2.6, 4.2, concreteMat, true);
  addBox(VX - 8.6, busY + 2.65, VZ + 4, 2.6, 0.22, 4.4, concreteMat, false);
  addBox(VX - 9.1, busY + 0.32, VZ + 4, 0.6, 0.45, 3.0, woodMat, false);
  shelterZones.push({
    id: 'village_bus_stop',
    name: 'Зупинка в селі',
    kind: 'canopy',
    protection: 'partial',
    cx: VX - 8.7,
    cz: VZ + 4,
    halfW: 1.3,
    halfD: 2.2,
    rotY: 0,
    minY: busY - 0.5,
    maxY: busY + 2.8,
    doorOutside: { x: VX - 6.2, z: VZ + 4 },
    doorInside: { x: VX - 8.2, z: VZ + 4 },
    slots: [{ x: VX - 8.4, z: VZ + 4.8 }, { x: VX - 8.4, z: VZ + 3.2 }],
  });

  // Highway Hamlets, Fuel Stations, Farms, Depots & Substations across 50 km^2
  // 1) Central Trunk Highway & Bus Stops
  buildHouse(-22, 200, Math.PI / 2, true, 'highway_post_center', 'Придорожній пост (Траса)');
  buildHouse(-42, 182, 0.2, false, 'highway_khutir_1', 'Хата на Перехресті');
  buildBarnOrGarage(-24, 222, Math.PI / 2, 'highway_garage_1', 'Рембаза на трасі');
  buildWaterTower(-52, 212);
  buildShedOrBusStop(-10, 960, Math.PI / 2, 'bus_north_village', 'Зупинка «Степова»');
  buildShedOrBusStop(11, -40, -Math.PI / 2, 'bus_central_road', 'Зупинка «Роздоріжжя»');
  buildFuelStation(28, -280, -Math.PI / 2, 'central_north');
  buildHouse(190, -760, -Math.PI / 2, true, 'highway_post_north', 'Застава перед заводом');
  buildHouse(210, -742, 0.4, false, 'highway_north_2', 'Покинутий будинок (Північ)');
  buildBarnOrGarage(216, -772, -0.3, 'highway_north_garage', 'Склад на північній заставі');
  buildWatchtower(178, -745, 0);

  // 2) South-West Highway (Crossroad -> Freedom)
  buildFuelStation(-420, 1210, 0, 'sw_azs');
  buildShedOrBusStop(-960, 1198, 0, 'bus_sw_road', 'Зупинка «Західна траса»');
  buildHouse(-755, 1185, 0.1, true, 'sw_khutir_1', 'Західний хутір (Хата 1)');
  buildHouse(-780, 1215, -0.3, false, 'sw_khutir_2', 'Західний хутір (Хата 2)');
  buildBarnOrGarage(-748, 1222, Math.PI, 'sw_khutir_barn', 'Сарай Західного хутора');
  buildWatchtower(-732, 1188, 0.4);

  // 3) South-East Highway (Crossroad -> Duty)
  buildHouse(835, 1215, -0.15, true, 'se_khutir_1', 'Східний хутір (Хата 1)');
  buildHouse(862, 1192, 0.25, false, 'se_khutir_2', 'Східний хутір (Хата 2)');
  buildBarnOrGarage(842, 1240, 0, 'se_khutir_garage', 'Гараж Східного хутора');
  buildShedOrBusStop(1120, 1200, Math.PI, 'bus_se_road', 'Зупинка «Східна»');
  buildTransformerSubstation(882, 1225, Math.PI / 2);
  buildWatchtower(816, 1200, -0.5);

  // 4) Eastern Highway (Checkpoint -> Pripyat)
  buildTransformerSubstation(1412, 228, -Math.PI / 2);
  buildShedOrBusStop(1390, -120, -Math.PI / 2, 'bus_east_road', 'Зупинка «Східний ліс»');
  buildHouse(1355, -445, 0.2, true, 'east_forest_1', 'Лісний хутір (Хата 1)');
  buildHouse(1382, -470, -0.4, false, 'east_forest_2', 'Лісний хутір (Хата 2)');
  buildBarnOrGarage(1350, -478, 0.1, 'east_forest_barn', 'Лісний склад');
  buildWaterTower(1394, -442);
  buildBarnOrGarage(1335, -1172, Math.PI / 2, 'east_prom_1', 'Промзона: Ангар 1');
  buildBarnOrGarage(1335, -1198, Math.PI / 2, 'east_prom_2', 'Промзона: Ангар 2');
  buildStorageHangar(1368, -1158, Math.PI, 'east_prom_hangar', 'Центральний склад Промзони');
  buildHouse(1366, -1185, -Math.PI / 2, true, 'east_prom_office', 'Контора Промзони');
  buildWatchtower(1312, -1165, 0.2);

  // 5) New Zone Compounds: Kolkhoz «Нива», АТП «ПММ», Substation «Промінь», Hamlet «Озера»
  // Old Kolkhoz Farm «Нива» (-540, 620)
  buildStorageHangar(-555, 610, 0.15, 'kolkhoz_cow_shed', 'Колгоспний корівник «Нива»');
  buildStorageHangar(-525, 608, -0.1, 'kolkhoz_tractor_shed', 'Машинно-тракторний ангар');
  buildHouse(-556, 638, Math.PI, true, 'kolkhoz_office', 'Правління колгоспу «Нива»');
  buildHouse(-528, 640, Math.PI - 0.2, false, 'kolkhoz_canteen', 'Колгоспна їдальня');
  buildFarmSilo(-576, 615);
  buildFarmSilo(-576, 628);
  buildWaterTower(-506, 624);
  buildWatchtower(-512, 594, 0.4);

  // Motor Depot & Fuel Park «АТП-ПММ» (-380, -480)
  buildFuelStation(-380, -462, 0, 'atp_azs');
  buildStorageHangar(-404, -488, Math.PI / 2, 'atp_hangar', 'Головний бокс АТП');
  buildBarnOrGarage(-364, -496, 0, 'atp_repair_1', 'Авторемонтний бокс №1');
  buildBarnOrGarage(-348, -496, 0, 'atp_repair_2', 'Авторемонтний бокс №2');
  buildHouse(-394, -458, -0.4, true, 'atp_dispatcher', 'Диспетчерська АТП');
  buildTransformerSubstation(-352, -466, -Math.PI / 2);
  buildWatchtower(-340, -480, -0.5);

  // Northern Relay Substation «Промінь» (-1080, -1080)
  buildTransformerSubstation(-1094, -1072, 0);
  buildTransformerSubstation(-1066, -1072, 0);
  buildHouse(-1080, -1096, 0, true, 'relay_promin_post', 'Щитова підстанції «Промінь»');
  buildBarnOrGarage(-1056, -1094, -Math.PI / 2, 'relay_promin_garage', 'Бокс підстанції «Промінь»');
  buildWaterTower(-1108, -1095);
  buildWatchtower(-1058, -1056, -0.7);

  // Polissya Hamlet «Озера» between East Promzone and Pripyat (760, -1720)
  buildHouse(748, -1712, 0.2, false, 'ozera_house_1', 'Крайня хата хутора «Озера»');
  buildHouse(774, -1716, -0.35, true, 'ozera_house_2', 'Цегляна хата «Озера»');
  buildHouse(760, -1736, Math.PI, false, 'ozera_house_3', 'Лісна хата «Озера»');
  buildBarnOrGarage(742, -1734, 0.5, 'ozera_barn', 'Комора хутора «Озера»');
  buildShedOrBusStop(786, -1732, -0.6, 'ozera_bus_stop', 'Зупинка «Озера»');
  buildWaterTower(792, -1706);

  // Helper: Abandoned Soviet Car
  const buildCar = (cx: number, cz: number, rotY: number, color: number) => {
    const gy = groundHeightAt(cx, cz);
    const g = new THREE.Group();
    g.position.set(cx, gy, cz);
    g.rotation.y = rotY;
    const carMat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.65,
      metalness: 0.48,
      map: tex.rustMetal,
    });
    const tireMat = new THREE.MeshStandardMaterial({ color: 0x161718, roughness: 0.9, metalness: 0.05 });

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.68, 4.2), carMat);
    chassis.position.y = 0.65;
    chassis.castShadow = true;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.62, 2.0), carMat);
    cabin.position.set(0, 1.25, -0.1);
    cabin.castShadow = true;
    g.add(chassis, cabin);

    const wPositions = [
      [-0.92, 0.35, 1.3],
      [0.92, 0.35, 1.3],
      [-0.92, 0.35, -1.3],
      [0.92, 0.35, -1.3],
    ];
    wPositions.forEach(([wx, wy, wz]) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.24, 14), tireMat);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(wx, wy, wz);
      g.add(wheel);
    });
    scene.add(g);
    colliders.push({
      minX: cx - 1.5,
      maxX: cx + 1.5,
      minZ: cz - 2.1,
      maxZ: cz + 2.1,
      maxY: gy + 1.8,
    });
  };
  buildCar(VX - 6, VZ + 18, 0.4, 0x5c6d58);
  buildCar(VX + 6.5, VZ - 12, -0.8, 0x7a4834);
  buildCar(-6.2, 120, 0.12, 0x4b5563);
  buildCar(12, -520, -0.35, 0x625a48);
  buildCar(-850, 1195, 1.45, 0x4b5b4f);

  // 4. Old Military Checkpoint (Старий блокпост at ZC.checkpoint)
  const KX = ZC.checkpoint.x;
  const KZ = ZC.checkpoint.z;
  const btrGroup = new THREE.Group();
  const btrY = groundHeightAt(KX - 2, KZ + 2);
  btrGroup.position.set(KX - 2, btrY, KZ + 2);
  btrGroup.rotation.y = -0.6;
  const armorMat = new THREE.MeshStandardMaterial({ color: 0x3b4735, roughness: 0.62, metalness: 0.45, map: tex.rustMetal });
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.25, 6.8), armorMat);
  hull.position.y = 1.25;
  hull.castShadow = true;
  const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 0.65, 10), armorMat);
  turret.position.set(0, 2.15, 0.8);
  const gun = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.2, 8), rustMat);
  gun.rotation.x = Math.PI / 2;
  gun.position.set(0, 2.2, 2.1);
  btrGroup.add(hull, turret, gun);
  for (let i = 0; i < 4; i++) {
    for (const sx of [-1.45, 1.45]) {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.38, 12), new THREE.MeshStandardMaterial({ color: 0x151515, roughness: 0.9 }));
      w.rotation.z = Math.PI / 2;
      w.position.set(sx, 0.55, -2.2 + i * 1.45);
      btrGroup.add(w);
    }
  }
  scene.add(btrGroup);
  colliders.push({ minX: KX - 5, maxX: KX + 1, minZ: KZ - 1.5, maxZ: KZ + 5.5, maxY: btrY + 2.5 });

  const chkY = groundHeightAt(KX, KZ);
  addBox(KX + 7, chkY + 2.5, KZ - 6, 3.4, 5.2, 3.4, woodMat, true);
  addBox(KX + 7, chkY + 5.3, KZ - 6, 4.0, 0.3, 4.0, rustMat, false);
  addBox(KX - 7, chkY + 0.7, KZ - 4, 4.5, 1.4, 1.1, concreteMat, true);
  addBox(KX + 5, chkY + 1.4, KZ + 6.8, 4.2, 2.8, 0.35, brickMat, true);
  addBox(KX + 7, chkY + 1.4, KZ + 5, 0.35, 2.8, 3.6, brickMat, true);
  addBox(KX + 5, chkY + 2.9, KZ + 5, 4.6, 0.28, 4.0, rustMat, false);
  addBox(KX + 5.4, chkY + 0.45, KZ + 5.6, 1.5, 0.9, 0.75, woodMat, false);
  buildHouse(KX + 16, KZ - 12, -0.6, true, 'checkpoint_barracks', 'Казарма на блокпосту');
  buildBarnOrGarage(KX - 18, KZ + 14, 0.5, 'checkpoint_depot', 'Ангар техніки блокпоста');
  buildWatchtower(KX - 14, KZ - 12, 0.4);
  shelterZones.push({
    id: 'checkpoint_booth',
    name: 'Караулка блокпоста',
    kind: 'booth',
    protection: 'partial',
    cx: KX + 4.8,
    cz: KZ + 4.8,
    halfW: 2.0,
    halfD: 1.8,
    rotY: 0,
    minY: chkY - 0.5,
    maxY: chkY + 3.0,
    doorOutside: { x: KX + 1.8, z: KZ + 4.5 },
    doorInside: { x: KX + 4.0, z: KZ + 4.5 },
    slots: [{ x: KX + 4.5, z: KZ + 4.2 }],
  });
  addBox(KX - 8.5, chkY + 0.65, KZ + 2.5, 0.4, 1.3, 0.4, rustMat, true);
  const barrierArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 5.2), brickMat);
  barrierArm.position.set(KX - 8.5, chkY + 1.25, KZ);
  barrierArm.rotation.x = 0.25;
  scene.add(barrierArm);

  // 5. FREEDOM BASE (База «Волі» at ZC.freedom) — REBUILT FORTIFIED COMPOUND
  const FBX = ZC.freedom.x;
  const FBZ = ZC.freedom.z;
  const fBaseY = groundHeightAt(FBX, FBZ);
  const freedomMat = new THREE.MeshStandardMaterial({ color: 0x3b4d34, roughness: 0.78, metalness: 0.18, map: tex.concrete });
  const freedomBannerMat = new THREE.MeshStandardMaterial({ color: 0x4d7c2b, roughness: 0.65 });
  const freedomAccentMat = new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55, metalness: 0.35 });
  extraDisposables.push(freedomMat, freedomBannerMat, freedomAccentMat);

  // Courtyard asphalt pad & perimeter bastion walls
  addBox(FBX, fBaseY + 0.04, FBZ, 42, 0.08, 40, concreteMat, false);
  surfaceZones.push({ cx: FBX, cz: FBZ, halfW: 21, halfD: 20, rotY: 0, surface: 'concrete' });
  addBox(FBX - 21, fBaseY + 2.1, FBZ, 1.4, 4.2, 40, freedomMat, true);
  addBox(FBX, fBaseY + 2.1, FBZ + 20, 42, 4.2, 1.4, freedomMat, true);
  addBox(FBX - 4, fBaseY + 2.1, FBZ - 20, 32, 4.2, 1.4, freedomMat, true);
  addBox(FBX + 21, fBaseY + 2.1, FBZ - 11.5, 1.4, 4.2, 16, freedomMat, true);
  addBox(FBX + 21, fBaseY + 2.1, FBZ + 12.5, 1.4, 4.2, 15, freedomMat, true);
  // Reinforced Freedom Blast Gate Arch + Banner + Spotlights
  addBox(FBX + 21, fBaseY + 4.4, FBZ + 0.5, 2.2, 1.1, 11.0, rustMat, false);
  addBox(FBX + 21.8, fBaseY + 4.45, FBZ + 0.5, 0.25, 0.85, 6.2, freedomBannerMat, false);
  addBox(FBX + 22.3, fBaseY + 2.2, FBZ - 4.2, 1.1, 4.4, 1.1, concreteMat, true);
  addBox(FBX + 22.3, fBaseY + 2.2, FBZ + 5.2, 1.1, 4.4, 1.1, concreteMat, true);
  // Corner Concrete Bastions & Watchtowers
  for (const [bx, bz] of [[FBX + 18, FBZ - 17], [FBX - 18, FBZ + 17], [FBX - 18, FBZ - 17]]) {
    addBox(bx, fBaseY + 2.4, bz, 4.0, 4.8, 4.0, freedomMat, true);
    addBox(bx, fBaseY + 5.0, bz, 4.8, 0.35, 4.8, rustMat, false);
  }
  // Freedom Flagpole + Communications Mast + Green Lantern
  const freeMast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 13, 8), rustMat);
  freeMast.position.set(FBX + 15.5, fBaseY + 6.5, FBZ + 14);
  scene.add(freeMast);
  addBox(FBX + 16.9, fBaseY + 11.8, FBZ + 14, 2.6, 1.5, 0.14, freedomBannerMat, false);
  addBox(FBX + 16.9, fBaseY + 11.8, FBZ + 14, 1.2, 0.5, 0.18, freedomAccentMat, false);
  const freedomGateLight = new THREE.PointLight(0x84cc16, 4.2, 20, 1.5);
  freedomGateLight.position.set(FBX + 19.5, fBaseY + 4.0, FBZ + 0.5);
  scene.add(freedomGateLight);
  // Sandbag defensive line & armory repair bay
  addBox(FBX + 16.5, fBaseY + 0.55, FBZ - 6.5, 1.1, 1.1, 3.6, concreteMat, true);
  addBox(FBX + 16.5, fBaseY + 0.55, FBZ + 7.5, 1.1, 1.1, 3.6, concreteMat, true);
  buildHouse(FBX + 7, FBZ + 8, Math.PI, true, 'freedom_barracks', 'Казарма «Волі»', true);
  buildBarnOrGarage(FBX - 10, FBZ - 11, 0, 'freedom_armory_garage', 'Майстерня і зброярня «Волі»');
  buildStorageHangar(FBX + 34, FBZ - 18, Math.PI / 2, 'freedom_hangar', 'Склад техніки «Волі»');
  buildWatchtower(FBX + 26, FBZ + 18, -0.5);
  buildWatchtower(FBX - 25, FBZ - 12, 0.6);
  buildWaterTower(FBX - 28, FBZ - 20);

  const trY = groundHeightAt(FBX + 13, FBZ - 5);
  addBox(FBX + 13.8, trY + 0.55, FBZ - 5, 0.9, 1.1, 3.4, woodMat, true);
  addBox(FBX + 14.8, trY + 1.4, FBZ - 5, 0.35, 2.8, 4.2, rustMat, true);
  addBox(FBX + 13.6, trY + 2.9, FBZ - 5, 3.2, 0.22, 4.6, rustMat, false);
  shelterZones.push({
    id: 'freedom_trader_canopy',
    name: 'Навіс торговця «Волі»',
    kind: 'canopy',
    protection: 'partial',
    cx: FBX + 13.4,
    cz: FBZ - 5,
    halfW: 1.5,
    halfD: 2.2,
    rotY: 0,
    minY: trY - 0.5,
    maxY: trY + 3.0,
    doorOutside: { x: FBX + 11.0, z: FBZ - 5 },
    doorInside: { x: FBX + 12.8, z: FBZ - 5 },
    slots: [{ x: FBX + 12.8, z: FBZ - 5 }],
  });

  const addCampfire = (fx: number, fz: number) => {
    const fy = groundHeightAt(fx, fz);
    campfireCoords.push({ x: fx, y: fy, z: fz });
    for (let s = 0; s < 8; s++) {
      const a = (s / 8) * Math.PI * 2;
      const st = new THREE.Mesh(new THREE.DodecahedronGeometry(0.2, 0), concreteMat);
      st.position.set(fx + Math.cos(a) * 0.65, fy + 0.1, fz + Math.sin(a) * 0.65);
      scene.add(st);
    }
    const embers = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.55, 0.15, 10),
      new THREE.MeshBasicMaterial({ color: 0xff5722 })
    );
    embers.position.set(fx, fy + 0.08, fz);
    scene.add(embers);
    const light = new THREE.PointLight(0xff7733, 5.5, 22, 1.6);
    light.position.set(fx, fy + 0.9, fz);
    scene.add(light);
    campfireLights.push(light);
  };
  addCampfire(FBX, FBZ - 4);
  addBox(FBX, fBaseY + 0.25, FBZ - 6.2, 2.4, 0.45, 0.55, woodMat, false);
  addBox(FBX - 2.2, fBaseY + 0.25, FBZ - 4, 0.55, 0.45, 2.4, woodMat, false);

  // Cobra's Command Bunker at Freedom Base
  addBox(FBX - 13, fBaseY + 1.6, FBZ + 10, 0.8, 3.2, 9, concreteMat, true);
  addBox(FBX - 6, fBaseY + 1.6, FBZ + 14, 13, 3.2, 0.8, concreteMat, true);
  addBox(FBX - 9.5, fBaseY + 3.3, FBZ + 10, 8.2, 0.6, 9, concreteMat, false);
  addBox(FBX - 10.8, fBaseY + 0.5, FBZ + 8.5, 2.0, 1.0, 1.1, woodMat, false);
  surfaceZones.push({ cx: FBX - 9.5, cz: FBZ + 10, halfW: 4.5, halfD: 4.5, rotY: 0, surface: 'concrete' });
  shelterZones.push({
    id: 'cobra_bunker',
    name: 'Штабний бункер Кобри',
    kind: 'bunker',
    protection: 'full',
    cx: FBX - 9.0,
    cz: FBZ + 9.5,
    halfW: 3.6,
    halfD: 4.1,
    rotY: 0,
    minY: fBaseY - 0.5,
    maxY: fBaseY + 3.5,
    doorOutside: { x: FBX - 3.8, z: FBZ + 6.5 },
    doorInside: { x: FBX - 6.8, z: FBZ + 8.5 },
    slots: [
      { x: FBX - 9.5, z: FBZ + 10.5 },
      { x: FBX - 7.5, z: FBZ + 10.2 },
    ],
  });
  const cobraLight = new THREE.PointLight(0x6ee7b7, 3.8, 14, 1.5);
  cobraLight.position.set(FBX - 9, fBaseY + 2.7, FBZ + 10);
  scene.add(cobraLight);

  // NPCs at Freedom Base
  const leshyActor = buildStalkerNPC('freedom', tex);
  leshyActor.root.position.set(FBX + 1.8, groundHeightAt(FBX + 1.8, FBZ - 3.5), FBZ - 3.5);
  leshyActor.root.rotation.y = -0.8;
  scene.add(leshyActor.root);
  npcs.push({
    id: 'freedom_storyteller',
    name: 'Леший (Воля)',
    faction: 'Воля',
    x: FBX + 1.8,
    y: groundHeightAt(FBX + 1.8, FBZ - 3.5),
    z: FBZ - 3.5,
    homeX: FBX + 1.8,
    homeY: groundHeightAt(FBX + 1.8, FBZ - 3.5),
    homeZ: FBZ - 3.5,
    homeYaw: -0.8,
    shelterX: FBX + 7,
    shelterY: groundHeightAt(FBX + 7, FBZ + 8),
    shelterZ: FBZ + 8,
    preferredShelterId: 'freedom_barracks',
    targetShelterId: null,
    shelterSlotIndex: 0,
    aiState: 'idle',
    passedDoorInside: false,
    navWaypointX: FBX + 1.8,
    navWaypointZ: FBZ - 3.5,
    navUseCorner: false,
    visible: true,
    actor: leshyActor,
  });

  const guardActor = buildStalkerNPC('freedom', tex);
  guardActor.root.position.set(FBX + 12.8, groundHeightAt(FBX + 12.8, FBZ - 5), FBZ - 5);
  guardActor.root.rotation.y = 1.4;
  scene.add(guardActor.root);
  npcs.push({
    id: 'freedom_tech',
    name: 'Торговець Скряга (Воля)',
    faction: 'Воля',
    x: FBX + 12.8,
    y: groundHeightAt(FBX + 12.8, FBZ - 5),
    z: FBZ - 5,
    homeX: FBX + 12.8,
    homeY: groundHeightAt(FBX + 12.8, FBZ - 5),
    homeZ: FBZ - 5,
    homeYaw: 1.4,
    shelterX: FBX + 8.5,
    shelterY: groundHeightAt(FBX + 8.5, FBZ + 7),
    shelterZ: FBZ + 7,
    preferredShelterId: 'freedom_barracks',
    targetShelterId: null,
    shelterSlotIndex: 1,
    aiState: 'idle',
    passedDoorInside: false,
    navWaypointX: FBX + 12.8,
    navWaypointZ: FBZ - 5,
    navUseCorner: false,
    visible: true,
    actor: guardActor,
  });

  const cobraActor = buildStalkerNPC('cobra', tex);
  cobraActor.root.position.set(ZC.cobraBunker.x, fBaseY, ZC.cobraBunker.z + 1);
  cobraActor.root.rotation.y = 0.2;
  scene.add(cobraActor.root);
  npcs.push({
    id: 'cobra',
    name: 'Командир Кобра (Воля)',
    faction: 'Воля',
    x: ZC.cobraBunker.x,
    y: fBaseY,
    z: ZC.cobraBunker.z + 1,
    homeX: ZC.cobraBunker.x,
    homeY: fBaseY,
    homeZ: ZC.cobraBunker.z + 1,
    homeYaw: 0.2,
    shelterX: ZC.cobraBunker.x,
    shelterY: fBaseY,
    shelterZ: ZC.cobraBunker.z + 1,
    preferredShelterId: 'cobra_bunker',
    targetShelterId: 'cobra_bunker',
    shelterSlotIndex: 0,
    aiState: 'idle',
    passedDoorInside: true,
    navWaypointX: ZC.cobraBunker.x,
    navWaypointZ: ZC.cobraBunker.z + 1,
    navUseCorner: false,
    visible: true,
    actor: cobraActor,
  });

  const barikActor = buildDogModel('spaniel');
  barikActor.root.position.set(ZC.cobraBunker.x + 1.7, fBaseY, ZC.cobraBunker.z - 0.1);
  barikActor.root.rotation.y = -0.5;
  scene.add(barikActor.root);
  dogs.push({
    id: 'barik',
    name: 'Барік',
    isPuppy: false,
    x: ZC.cobraBunker.x + 1.7,
    y: fBaseY,
    z: ZC.cobraBunker.z - 0.1,
    actor: barikActor,
  });

  // 6. DUTY BASE (База «Долгу» at ZC.duty) — REBUILT PARAMILITARY FORTRESS
  const DBX = ZC.duty.x;
  const DBZ = ZC.duty.z;
  const dBaseY = groundHeightAt(DBX, DBZ);
  const dutyWallMat = new THREE.MeshStandardMaterial({ color: 0x262022, roughness: 0.78, metalness: 0.25, map: tex.concrete });
  const dutyBannerMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.62 });
  const dutySteelMat = new THREE.MeshStandardMaterial({ color: 0x1a1c1e, roughness: 0.45, metalness: 0.78 });
  extraDisposables.push(dutyWallMat, dutyBannerMat, dutySteelMat);

  addBox(DBX, dBaseY + 0.04, DBZ, 40, 0.08, 38, concreteMat, false);
  surfaceZones.push({ cx: DBX, cz: DBZ, halfW: 20, halfD: 19, rotY: 0, surface: 'concrete' });
  addBox(DBX + 19, dBaseY + 2.2, DBZ, 1.6, 4.4, 38, dutyWallMat, true);
  addBox(DBX, dBaseY + 2.2, DBZ + 19, 40, 4.4, 1.6, dutyWallMat, true);
  addBox(DBX + 4, dBaseY + 2.2, DBZ - 19, 30, 4.4, 1.6, dutyWallMat, true);
  addBox(DBX - 19, dBaseY + 2.2, DBZ - 12, 1.6, 4.4, 14, dutyWallMat, true);
  addBox(DBX - 19, dBaseY + 2.2, DBZ + 9.5, 1.6, 4.4, 17, dutyWallMat, true);
  // Duty Armored West Gate + Crimson Header + Guard Pillboxes
  addBox(DBX - 19, dBaseY + 4.5, DBZ - 2, 2.4, 1.15, 9.6, dutySteelMat, false);
  addBox(DBX - 19.9, dBaseY + 4.5, DBZ - 2, 0.25, 0.85, 6.2, dutyBannerMat, false);
  addBox(DBX - 20.4, dBaseY + 2.3, DBZ - 6.2, 1.2, 4.6, 1.2, dutySteelMat, true);
  addBox(DBX - 20.4, dBaseY + 2.3, DBZ + 2.2, 1.2, 4.6, 1.2, dutySteelMat, true);
  for (const [bx, bz] of [[DBX - 15, DBZ - 16], [DBX + 16, DBZ - 16], [DBX + 16, DBZ + 16]]) {
    addBox(bx, dBaseY + 2.7, bz, 4.2, 5.4, 4.2, dutyWallMat, true);
    addBox(bx, dBaseY + 5.5, bz, 4.8, 0.36, 4.8, dutySteelMat, false);
    addBox(bx - 2.15, dBaseY + 3.9, bz, 0.2, 1.5, 2.2, dutyBannerMat, false);
  }
  // Duty Flagpole + Crimson Spotlights + Radio Dish
  const dutyMast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.25, 13.5, 8), dutySteelMat);
  dutyMast.position.set(DBX - 14, dBaseY + 6.75, DBZ + 13);
  scene.add(dutyMast);
  addBox(DBX - 12.6, dBaseY + 12.2, DBZ + 13, 2.6, 1.5, 0.14, dutyBannerMat, false);
  const dutyGateLight = new THREE.PointLight(0xef4444, 4.0, 20, 1.5);
  dutyGateLight.position.set(DBX - 17.5, dBaseY + 4.0, DBZ - 2);
  scene.add(dutyGateLight);
  // Sandbag Checkpoints & Command Bunker Annex
  addBox(DBX - 14.5, dBaseY + 0.55, DBZ - 7, 1.1, 1.1, 3.6, concreteMat, true);
  addBox(DBX - 14.5, dBaseY + 0.55, DBZ + 3, 1.1, 1.1, 3.6, concreteMat, true);
  buildHouse(DBX + 4, DBZ + 6, -Math.PI / 2, true, 'duty_barracks', 'Казарма «Долгу»', true);
  buildBarnOrGarage(DBX + 5, DBZ - 12, Math.PI, 'duty_workshop', 'Бронемайстерня «Долгу»');
  buildStorageHangar(DBX - 30, DBZ + 18, -Math.PI / 2, 'duty_armory_hangar', 'Збройовий склад «Долгу»');
  buildWatchtower(DBX - 24, DBZ - 18, 0.4);
  buildWatchtower(DBX + 24, DBZ + 18, -0.4);
  buildWaterTower(DBX + 26, DBZ - 20);
  addCampfire(DBX - 2, DBZ - 4);
  addBox(DBX - 2, dBaseY + 0.25, DBZ - 6.2, 2.2, 0.45, 0.5, woodMat, false);

  const majorActor = buildStalkerNPC('duty', tex);
  majorActor.root.position.set(DBX - 3.5, dBaseY, DBZ - 2.5);
  majorActor.root.rotation.y = -1.2;
  scene.add(majorActor.root);
  npcs.push({
    id: 'duty_major',
    name: 'Майор Ворон (Долг)',
    faction: 'Долг',
    x: DBX - 3.5,
    y: dBaseY,
    z: DBZ - 2.5,
    homeX: DBX - 3.5,
    homeY: dBaseY,
    homeZ: DBZ - 2.5,
    homeYaw: -1.2,
    shelterX: DBX + 4,
    shelterY: groundHeightAt(DBX + 4, DBZ + 6),
    shelterZ: DBZ + 6,
    preferredShelterId: 'duty_barracks',
    targetShelterId: null,
    shelterSlotIndex: 0,
    aiState: 'idle',
    passedDoorInside: false,
    navWaypointX: DBX - 3.5,
    navWaypointZ: DBZ - 2.5,
    navUseCorner: false,
    visible: true,
    actor: majorActor,
  });

  // NPC 5: Mysterious Stalker «Сивий» at Western Crossroads (ZC.siviyCamp)
  const SX = ZC.siviyCamp.x;
  const SZ = ZC.siviyCamp.z;
  buildHouse(SX - 5, SZ - 2, 1.15, true, 'siviy_house', 'Хата Сивого');
  addCampfire(SX + 0.5, SZ + 0.5);
  const siviyY = groundHeightAt(SX, SZ);
  const siviyActor = buildStalkerNPC('siviy', tex);
  siviyActor.root.position.set(SX, siviyY, SZ);
  siviyActor.root.rotation.y = 0.7;
  scene.add(siviyActor.root);
  npcs.push({
    id: 'siviy',
    name: 'Сивий (Одинак)',
    faction: 'Одинак',
    x: SX,
    y: siviyY,
    z: SZ,
    homeX: SX,
    homeY: siviyY,
    homeZ: SZ,
    homeYaw: 0.7,
    shelterX: SX - 5,
    shelterY: groundHeightAt(SX - 5, SZ - 2),
    shelterZ: SZ - 2,
    preferredShelterId: 'siviy_house',
    targetShelterId: null,
    shelterSlotIndex: 0,
    aiState: 'idle',
    passedDoorInside: false,
    navWaypointX: SX,
    navWaypointZ: SZ,
    navUseCorner: false,
    visible: true,
    actor: siviyActor,
  });

  const siviyNoteMesh = new THREE.Group();
  const notePaper = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.03, 0.58),
    new THREE.MeshStandardMaterial({ color: 0xe7dec8, roughness: 0.85 })
  );
  notePaper.position.y = 0.05;
  siviyNoteMesh.add(notePaper);
  siviyNoteMesh.position.set(SX, siviyY, SZ);
  siviyNoteMesh.visible = false;
  scene.add(siviyNoteMesh);

  // 6b. RED FOREST & SWAMP BOARDWALK + FISHERMAN HAMLET at ZC.swamp & ZC.forestSecretExit
  const SWX = ZC.swamp.x;
  const SWZ = ZC.swamp.z;
  const pierY = -0.05;
  addBox(SWX + 35, pierY, SWZ + 10, 32, 0.16, 2.8, woodMat, false);
  addBox(SWX + 18, pierY, SWZ + 18, 2.8, 0.16, 24, woodMat, false);
  surfaceZones.push({ cx: SWX + 35, cz: SWZ + 10, halfW: 16, halfD: 1.4, rotY: 0, surface: 'wood' });
  surfaceZones.push({ cx: SWX + 18, cz: SWZ + 18, halfW: 1.4, halfD: 12, rotY: 0, surface: 'wood' });
  buildHouse(SWX + 58, SWZ - 16, -0.5, false, 'swamp_fisherman_1', 'Рибацька хата на Болотах');
  buildHouse(SWX + 68, SWZ + 4, 0.8, true, 'swamp_fisherman_2', 'Старий хутір біля Болота');
  buildHouse(SWX + 54, SWZ + 22, -1.2, false, 'swamp_fisherman_3', 'Хата на болотяному мисі');
  buildBarnOrGarage(SWX + 76, SWZ - 18, 0.3, 'swamp_boathouse', 'Човновий сарай (Болота)');
  buildWatchtower(SWX + 46, SWZ - 28, 0.3);

  // 7. ABANDONED FACTORY «РОСТОК-2» (ZC.factory) + Adjacent Industrial Houses
  const FX = ZC.factory.x;
  const FZ = ZC.factory.z;
  const facY = groundHeightAt(FX, FZ);
  addBox(FX, facY + 0.04, FZ, 22, 0.08, 20, concreteMat, false);
  addBox(FX, facY + 4.5, FZ - 10, 22, 9.0, 1.2, concreteMat, true);
  addBox(FX + 11, facY + 4.5, FZ, 1.2, 9.0, 20, concreteMat, true);
  addBox(FX - 11, facY + 4.5, FZ - 3, 1.2, 9.0, 12, concreteMat, true);
  addBox(FX, facY + 9.2, FZ - 4, 23, 0.7, 11, rustMat, false);
  addBox(FX, facY + 9.2, FZ + 7, 23, 0.7, 6, rustMat, false);
  addBox(FX, facY + 7.6, FZ, 20.5, 0.65, 1.1, rustMat, false);
  addBox(FX - 4.5, facY + 0.85, FZ - 1, 2.2, 1.7, 6.2, rustMat, true);
  addBox(FX + 6.5, facY + 1.4, FZ + 2, 2.6, 2.8, 3.8, concreteMat, true);
  addBox(FX, facY + 0.12, FZ - 6, 2.6, 0.24, 2.6, concreteMat, false);
  surfaceZones.push({ cx: FX, cz: FZ, halfW: 11, halfD: 10, rotY: 0, surface: 'concrete' });
  shelterZones.push({
    id: 'factory_hall',
    name: 'Цех заводу «Росток-2»',
    kind: 'factory',
    protection: 'full',
    cx: FX,
    cz: FZ,
    halfW: 9.8,
    halfD: 8.8,
    rotY: 0,
    minY: facY - 0.6,
    maxY: facY + 9.1,
    doorOutside: { x: FX, z: FZ + 11.5 },
    doorInside: { x: FX, z: FZ + 6.5 },
    slots: [
      { x: FX, z: FZ + 3 },
      { x: FX - 2.5, z: FZ + 4 },
    ],
  });
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.0, 28, 14), brickMat);
  stack.position.set(FX + 14, facY + 14, FZ - 8);
  stack.castShadow = true;
  scene.add(stack);
  buildHouse(FX - 32, FZ - 14, Math.PI / 2, true, 'factory_dorm_1', 'Адмінбудівля «Росток-2»');
  buildHouse(FX + 34, FZ + 18, -Math.PI / 2, true, 'factory_dorm_2', 'Прохідна заводу');
  buildHouse(FX - 18, FZ - 34, 0, true, 'factory_lab_annex', 'Лабораторний корпус');
  buildBarnOrGarage(FX - 28, FZ + 18, 0.1, 'factory_garage', 'Заводський гараж');
  buildStorageHangar(FX + 34, FZ - 30, -Math.PI / 2, 'factory_warehouse_n', 'Північний склад «Росток-2»');
  buildStorageHangar(FX - 38, FZ + 34, 0, 'factory_warehouse_s', 'Логістичний ангар заводу');
  buildFarmSilo(FX + 22, FZ - 28);
  buildFarmSilo(FX + 22, FZ - 36);
  buildTransformerSubstation(FX + 30, FZ - 20, 0);
  buildWaterTower(FX - 36, FZ - 32);

  // 7b. SECRET «СТАРИЙ БУНКЕР» UNDER THE FACTORY (FX, OBY = -28, FZ)
  const OBY = -28;
  addBox(FX, OBY - 0.5, FZ, 18, 1, 22, concreteMat, false);
  addBox(FX, OBY + 4.3, FZ, 18, 0.6, 22, concreteMat, false);
  shelterZones.push({
    id: 'old_bunker',
    name: 'Старий бункер під заводом',
    kind: 'bunker',
    protection: 'full',
    cx: FX,
    cz: FZ,
    halfW: 8.6,
    halfD: 10.6,
    rotY: 0,
    minY: OBY - 2,
    maxY: OBY + 4.5,
    doorOutside: { x: FX, z: FZ + 6 },
    doorInside: { x: FX, z: FZ + 2 },
    slots: [{ x: FX, z: FZ + 2 }],
  });
  addBox(FX - 9, OBY + 2, FZ, 0.8, 4.6, 22, concreteMat, false);
  addBox(FX + 9, OBY + 2, FZ, 0.8, 4.6, 22, concreteMat, false);
  addBox(FX, OBY + 2, FZ - 11, 18, 4.6, 0.8, concreteMat, false);
  addBox(FX, OBY + 2, FZ + 11, 18, 4.6, 0.8, concreteMat, false);
  addBox(FX - 6.8, OBY + 2, FZ - 2, 3.6, 4.4, 0.7, concreteMat, false);
  addBox(FX + 6.8, OBY + 2, FZ - 2, 3.6, 4.4, 0.7, concreteMat, false);
  addBox(FX, OBY + 3.7, FZ - 2, 10, 1.2, 0.7, concreteMat, false);
  addBox(FX - 8.4, OBY + 3.2, FZ, 0.25, 0.25, 20, rustMat, false);
  addBox(FX + 8.4, OBY + 3.2, FZ, 0.25, 0.25, 20, rustMat, false);
  addBox(FX + 4.5, OBY + 0.55, FZ + 2, 2.2, 1.1, 4.2, woodMat, false);
  addBox(FX - 4.5, OBY + 1.1, FZ + 4, 1.6, 2.2, 3.2, rustMat, false);
  addBox(FX, OBY + 0.55, FZ - 7, 3.8, 1.1, 1.4, rustMat, false);
  const oldBunkerLight = new THREE.PointLight(0x5eead4, 4.8, 20, 1.3);
  oldBunkerLight.position.set(FX, OBY + 3.5, FZ);
  scene.add(oldBunkerLight);
  const oldBunkerRedLight = new THREE.PointLight(0xf97316, 2.6, 12, 1.5);
  oldBunkerRedLight.position.set(FX - 6.5, OBY + 2.8, FZ - 5);
  scene.add(oldBunkerRedLight);

  const facHatch = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.25, 1.7), rustMat);
  facHatch.position.set(FX, facY + 0.25, FZ - 6);
  scene.add(facHatch);
  hatches.push({
    id: 'enter_old_bunker',
    label: 'Спуститися в Старий бункер під заводом [E]',
    x: FX,
    y: facY + 0.5,
    z: FZ - 6,
    destX: FX,
    destY: OBY,
    destZ: FZ + 6,
  });

  const obFactoryHatch = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.8, 0.5), rustMat);
  obFactoryHatch.position.set(FX, OBY + 1.0, FZ + 9.5);
  scene.add(obFactoryHatch);
  hatches.push({
    id: 'exit_old_bunker_factory',
    label: 'Піднятися в цех заводу [E]',
    x: FX,
    y: OBY + 1.0,
    z: FZ + 8.8,
    destX: FX,
    destY: facY,
    destZ: FZ - 4,
  });

  const obForestDoor = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.4, 1.8), rustMat);
  obForestDoor.position.set(FX - 8.2, OBY + 1.2, FZ - 5);
  scene.add(obForestDoor);
  const FEX = ZC.forestSecretExit.x;
  const FEZ = ZC.forestSecretExit.z;
  const forestExitY = groundHeightAt(FEX, FEZ);
  hatches.push({
    id: 'exit_old_bunker_forest',
    label: 'Таємний вихід у Рудий ліс [E]',
    x: FX - 7.4,
    y: OBY + 1.0,
    z: FZ - 5,
    destX: FEX,
    destY: forestExitY,
    destZ: FEZ + 2,
  });

  addBox(FEX, forestExitY + 0.6, FEZ - 2, 2.6, 1.3, 2.6, concreteMat, true);
  addBox(FEX, forestExitY + 1.3, FEZ - 2, 2.9, 0.25, 2.9, rustMat, false);
  buildHouse(FEX + 20, FEZ - 14, -0.45, false, 'forest_ranger_house', 'Дім лісника (Рудий ліс)');
  buildHouse(FEX + 26, FEZ + 6, 0.4, false, 'forest_post_2', 'Лісна сторожка (Рудий ліс)');
  buildWatchtower(FEX + 10, FEZ + 12, -0.5);
  hatches.push({
    id: 'enter_old_bunker_forest',
    label: 'Таємний лаз до Старого бункера [E]',
    x: FEX,
    y: forestExitY + 0.6,
    z: FEZ,
    destX: FX - 5.8,
    destY: OBY,
    destZ: FZ - 5,
  });

  // 8. UNDERGROUND TUNNELS (Підземні тунелі at ZC.tunnels)
  const TX = ZC.tunnels.x;
  const TZ = ZC.tunnels.z;
  const tunY = groundHeightAt(TX, TZ);
  addBox(TX, tunY + 0.04, TZ, 8.2, 0.08, 24, concreteMat, false);
  addBox(TX - 4, tunY + 2.5, TZ, 1.4, 5.0, 24, concreteMat, true);
  addBox(TX + 4, tunY + 2.5, TZ, 1.4, 5.0, 24, concreteMat, true);
  addBox(TX, tunY + 5.2, TZ, 9.4, 1.0, 24, concreteMat, false);
  addBox(TX - 1.1, tunY + 0.14, TZ, 0.12, 0.12, 28, rustMat, false);
  addBox(TX + 1.1, tunY + 0.14, TZ, 0.12, 0.12, 28, rustMat, false);
  for (let tieZ = TZ - 11; tieZ <= TZ + 11; tieZ += 1.6) {
    addBox(TX, tunY + 0.09, tieZ, 2.8, 0.06, 0.25, woodMat, false);
  }
  addBox(TX, tunY + 0.72, TZ - 4, 1.9, 1.1, 2.8, rustMat, true);
  buildHouse(TX + 18, TZ + 12, -0.7, true, 'tunnels_depot_house', 'Депо біля тунелів');
  buildStorageHangar(TX - 20, TZ + 6, Math.PI / 2, 'tunnels_rail_depot', 'Залізничний ангар (Тунелі)');
  buildBarnOrGarage(TX + 22, TZ - 14, 0, 'tunnels_repair_shed', 'Станційна майстерня');
  buildTransformerSubstation(TX - 22, TZ - 18, 0);
  buildWatchtower(TX + 12, TZ + 28, 0.2);
  surfaceZones.push({ cx: TX, cz: TZ, halfW: 4.1, halfD: 12, rotY: 0, surface: 'concrete' });
  shelterZones.push({
    id: 'underground_tunnels',
    name: 'Підземні тунелі',
    kind: 'tunnel',
    protection: 'full',
    cx: TX,
    cz: TZ,
    halfW: 3.3,
    halfD: 11.8,
    rotY: 0,
    minY: tunY - 0.6,
    maxY: tunY + 5.1,
    doorOutside: { x: TX, z: TZ + 13.8 },
    doorInside: { x: TX, z: TZ + 9.0 },
    slots: [
      { x: TX, z: TZ + 2 },
      { x: TX - 1.2, z: TZ - 0.5 },
    ],
  });

  // 8b. ЗГРЛС «ДУГА» / РАДАР at ZC.radarDuga
  const RX = ZC.radarDuga.x;
  const RZ = ZC.radarDuga.z;
  const radY = groundHeightAt(RX, RZ);
  for (let i = 0; i < 4; i++) {
    const mx = RX - 36 + i * 24;
    const mz = RZ - 26;
    addBox(mx, radY + 26, mz, 2.4, 52, 2.4, rustMat, true);
    addBox(mx + 12, radY + 18, mz, 22, 0.8, 0.8, rustMat, false);
    addBox(mx + 12, radY + 34, mz, 22, 0.8, 0.8, rustMat, false);
    addBox(mx + 12, radY + 48, mz, 22, 0.9, 0.9, rustMat, false);
    const towerBeacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.45, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xff2b2b })
    );
    towerBeacon.position.set(mx, radY + 52.6, mz);
    scene.add(towerBeacon);
    beaconMeshes.push(towerBeacon);
  }
  buildHouse(RX + 8, RZ + 14, 0, true, 'radar_control_station', 'Підстанція ЗГРЛС «Дуга»');
  buildHouse(RX - 24, RZ + 24, 0.3, true, 'radar_barracks', 'Казарма гарнізону «Дуги»');
  buildHouse(RX + 38, RZ + 12, -0.4, true, 'radar_officers', 'Штаб зв’язку «Дуги»');
  buildHouse(RX - 44, RZ + 28, 0.1, false, 'radar_guardhouse', 'Караульний корпус «Дуги»');
  buildBarnOrGarage(RX + 28, RZ - 6, -Math.PI / 2, 'radar_garage', 'Блок обслуговування «Дуги»');
  buildStorageHangar(RX + 4, RZ + 36, Math.PI, 'radar_hangar', 'Ангар генераторів «Дуги»');
  buildTransformerSubstation(RX - 36, RZ + 8, 0);
  buildWaterTower(RX - 52, RZ - 12);
  buildWatchtower(RX + 42, RZ + 22, -0.5);
  addBox(RX - 14, radY + 2.2, RZ + 8, 9, 4.4, 6, concreteMat, true);
  surfaceZones.push({ cx: RX, cz: RZ, halfW: 36, halfD: 30, rotY: 0, surface: 'concrete' });

  // 8c. МІСТО ПРИП’ЯТЬ (ZC.pripyat) — Soviet Panel City, DK «Енергетик», Hospital & Ferris Wheel
  const PX = ZC.pripyat.x;
  const PZ = ZC.pripyat.z;
  const pripY = groundHeightAt(PX, PZ);

  // Main Boulevards & Central Square inside Pripyat
  addRoadBetween(PX, PZ + 135, PX, PZ - 125, 16, asphaltMat, 'concrete'); // Lenin Ave (N-S)
  addRoadBetween(PX - 120, PZ, PX + 120, PZ, 14, asphaltMat, 'concrete'); // Kurchatov Ave (E-W)
  addRoadBetween(PX - 95, PZ - 68, PX + 95, PZ - 68, 10, asphaltMat, 'concrete');
  addRoadBetween(PX - 95, PZ + 68, PX + 95, PZ + 68, 10, asphaltMat, 'concrete');
  addBox(PX, pripY + 0.05, PZ, 44, 0.1, 44, concreteMat, false);
  surfaceZones.push({ cx: PX, cz: PZ, halfW: 110, halfD: 110, rotY: 0, surface: 'concrete' });

  // Multi-story Soviet Panel Apartment Block with Balcony Ribs, Window Grids & Walk-In Vestibule Shelter
  const buildApartmentBlock = (
    bx: number,
    bz: number,
    floors: 5 | 9,
    rotY: number,
    shelterId: string,
    shelterName: string
  ) => {
    const gy = groundHeightAt(bx, bz);
    const h = floors * 3.1;
    const w = 24;
    const d = 11.5;
    const grp = new THREE.Group();
    grp.position.set(bx, gy, bz);
    grp.rotation.y = rotY;

    // Main residential tower body + deep foundation plinth + cornice + penthouse
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), panelMat);
    body.position.set(0, h / 2, -0.4);
    body.castShadow = true;
    body.receiveShadow = true;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.35, 3.8, d + 0.35), panelDarkMat);
    plinth.position.set(0, -0.5, -0.4);
    const roofTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.55, d + 0.5), panelDarkMat);
    roofTrim.position.set(0, h + 0.25, -0.4);
    const penthouse = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.4, 4.4), panelDarkMat);
    penthouse.position.set(0, h + 1.5, -0.4);
    grp.add(body, plinth, roofTrim, penthouse);

    // Repeating window rows + protruding concrete balconies on front & back facades
    for (let fl = 1; fl < floors; fl++) {
      const wy = fl * 3.1 + 1.5;
      const winBandFront = new THREE.Mesh(new THREE.BoxGeometry(w - 2.2, 1.35, 0.14), windowDarkMat);
      winBandFront.position.set(0, wy, d / 2 - 0.34);
      const winBandBack = new THREE.Mesh(new THREE.BoxGeometry(w - 2.2, 1.35, 0.14), windowDarkMat);
      winBandBack.position.set(0, wy, -d / 2 - 0.46);
      grp.add(winBandFront, winBandBack);
      for (const balX of [-7.5, 7.5]) {
        const bal = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.95, 1.15), panelDarkMat);
        bal.position.set(balX, wy - 0.3, d / 2 + 0.15);
        grp.add(bal);
      }
    }

    // Walk-In Ground-Floor Stairwell Entrance Vestibule with deep concrete foundation
    const vestFloor = new THREE.Mesh(new THREE.BoxGeometry(5.9, 2.55, 3.9), concreteMat);
    vestFloor.position.set(0, -1.21, d / 2 + 1.5);
    const vestL = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.2, 3.8), brickMat);
    vestL.position.set(-2.7, 1.6, d / 2 + 1.5);
    const vestR = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.2, 3.8), brickMat);
    vestR.position.set(2.7, 1.6, d / 2 + 1.5);
    const vestFrontL = new THREE.Mesh(new THREE.BoxGeometry(1.7, 3.2, 0.35), brickMat);
    vestFrontL.position.set(-1.95, 1.6, d / 2 + 3.3);
    const vestFrontR = new THREE.Mesh(new THREE.BoxGeometry(1.7, 3.2, 0.35), brickMat);
    vestFrontR.position.set(1.95, 1.6, d / 2 + 3.3);
    const vestRoof = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.32, 4.2), concreteMat);
    vestRoof.position.set(0, 3.3, d / 2 + 1.55);
    grp.add(vestFloor, vestL, vestR, vestFrontL, vestFrontR, vestRoof);

    scene.add(grp);

    // Colliders: main tower + vestibule side/front walls leaving doorway center open
    addOrientedCollider(bx, bz, 0, -0.4, w, d, rotY, gy + h + 0.5);
    addOrientedCollider(bx, bz, -2.7, d / 2 + 1.5, 0.5, 3.8, rotY, gy + 3.4);
    addOrientedCollider(bx, bz, 2.7, d / 2 + 1.5, 0.5, 3.8, rotY, gy + 3.4);
    addOrientedCollider(bx, bz, -1.95, d / 2 + 3.3, 1.7, 0.45, rotY, gy + 3.4);
    addOrientedCollider(bx, bz, 1.95, d / 2 + 3.3, 1.7, 0.45, rotY, gy + 3.4);

    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const vOff = d / 2 + 1.5;
    shelterZones.push({
      id: shelterId,
      name: shelterName,
      kind: 'house',
      protection: 'full',
      cx: bx + vOff * sin,
      cz: bz + vOff * cos,
      halfW: 2.5,
      halfD: 1.8,
      rotY,
      minY: gy - 0.5,
      maxY: gy + 3.5,
      doorOutside: { x: bx + (vOff + 3.4) * sin, z: bz + (vOff + 3.4) * cos },
      doorInside: { x: bx + vOff * sin, z: bz + vOff * cos },
      slots: [{ x: bx + vOff * sin, z: bz + vOff * cos }],
    });
  };

  // Residential Microdistricts of Pripyat (12 multi-story blocks)
  buildApartmentBlock(PX - 44, PZ + 46, 9, 0, 'prip_apt_sw9', 'Під’їзд №1 (Прип’ять)');
  buildApartmentBlock(PX + 44, PZ + 46, 5, 0, 'prip_apt_se5', 'П’ятиповерхівка (Прип’ять)');
  buildApartmentBlock(PX - 48, PZ - 46, 9, Math.PI, 'prip_apt_nw9', 'Будинок біля Парку (Прип’ять)');
  buildApartmentBlock(PX + 48, PZ - 48, 9, Math.PI, 'prip_apt_ne9', 'Готель «Полісся» (Прип’ять)');
  buildApartmentBlock(PX - 86, PZ + 16, 5, Math.PI / 2, 'prip_apt_w5', 'Школа №3 (Прип’ять)');
  buildApartmentBlock(PX + 86, PZ + 14, 5, -Math.PI / 2, 'prip_apt_e5', 'Лікарня МСЧ-126 (Прип’ять)');
  buildApartmentBlock(PX + 44, PZ + 94, 5, 0, 'prip_apt_south', 'Житловий блок (Південь Прип’яті)');
  buildApartmentBlock(PX - 44, PZ + 94, 9, 0, 'prip_apt_sw_outer9', 'Девятиповерхівка (В’їзд Прип’ять)');
  buildApartmentBlock(PX + 44, PZ - 92, 9, Math.PI, 'prip_apt_n_outer9', 'Північний квартал (Прип’ять)');
  buildApartmentBlock(PX - 46, PZ - 92, 5, Math.PI, 'prip_apt_nw_outer5', 'Дитячий садок «Золотий ключик»');
  buildApartmentBlock(PX - 86, PZ - 44, 5, Math.PI / 2, 'prip_apt_w_park5', 'Гуртожиток «Енергетик» (Прип’ять)');
  buildApartmentBlock(PX + 88, PZ - 44, 9, -Math.PI / 2, 'prip_apt_e_park9', 'Житловий дім №18 (Прип’ять)');

  // Palace of Culture «Енергетик» (ДК «Енергетик» at PX - 26, PZ - 14) with Walkable Foyer
  const dkx = PX - 28;
  const dkz = PZ - 14;
  const dkY = groundHeightAt(dkx, dkz);
  addBox(dkx, dkY + 4.5, dkz - 8, 24, 13, 16, panelMat, true);
  addBox(dkx, dkY + 11.4, dkz - 8, 25, 0.8, 17, panelDarkMat, false);
  addBox(dkx, dkY + 6.2, dkz + 0.1, 20, 7.2, 0.25, windowDarkMat, false);
  // Columned portico canopy (walkable foyer shelter)
  addBox(dkx, dkY + 5.8, dkz + 3.2, 20, 0.7, 6.4, concreteMat, false);
  for (const colX of [-8.5, -4.2, 4.2, 8.5]) {
    addBox(dkx + colX, dkY + 1.8, dkz + 5.8, 0.65, 7.6, 0.65, panelMat, true);
  }
  shelterZones.push({
    id: 'prip_dk_energetik',
    name: 'Портик ДК «Енергетик»',
    kind: 'house',
    protection: 'full',
    cx: dkx,
    cz: dkz + 3.0,
    halfW: 8.5,
    halfD: 2.8,
    rotY: 0,
    minY: dkY - 0.5,
    maxY: dkY + 6.0,
    doorOutside: { x: dkx, z: dkz + 8.5 },
    doorInside: { x: dkx, z: dkz + 3.0 },
    slots: [{ x: dkx - 2, z: dkz + 2.5 }, { x: dkx + 2, z: dkz + 2.5 }],
  });

  // Iconic Pripyat Amusement Park & Yellow Ferris Wheel (PX + 32, PZ - 14)
  const wX = PX + 32;
  const wZ = PZ - 14;
  const wheelY = groundHeightAt(wX, wZ);
  const wheelGrp = new THREE.Group();
  wheelGrp.position.set(wX, wheelY, wZ);
  const outerRim = new THREE.Mesh(new THREE.TorusGeometry(13.5, 0.35, 8, 28), ferrisYellowMat);
  outerRim.position.y = 15.8;
  const innerRim = new THREE.Mesh(new THREE.TorusGeometry(9.2, 0.24, 6, 24), rustMat);
  innerRim.position.y = 15.8;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 3.2, 12), rustMat);
  hub.rotation.x = Math.PI / 2;
  hub.position.y = 15.8;
  wheelGrp.add(outerRim, innerRim, hub);
  // Radial spokes + 12 iconic yellow passenger cabins
  for (let sp = 0; sp < 12; sp++) {
    const a = (sp / 12) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.16, 13.5, 0.16), rustMat);
    spoke.position.set(Math.cos(a) * 6.75, 15.8 + Math.sin(a) * 6.75, 0);
    spoke.rotation.z = a - Math.PI / 2;
    const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.35, 1.45, 1.15), ferrisYellowMat);
    cabin.position.set(Math.cos(a) * 13.5, 15.8 + Math.sin(a) * 13.5 - 0.85, 0);
    wheelGrp.add(spoke, cabin);
  }
  // Dual A-frame steel legs supporting the axle
  for (const lz of [-1.45, 1.45]) {
    for (const sgn of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.55, 17.5, 0.55), rustMat);
      leg.position.set(sgn * 4.4, 8.2, lz);
      leg.rotation.z = sgn * 0.27;
      leg.castShadow = true;
      wheelGrp.add(leg);
    }
  }
  scene.add(wheelGrp);
  colliders.push({ minX: wX - 5.2, maxX: wX + 5.2, minZ: wZ - 2.2, maxZ: wZ + 2.2, maxY: wheelY + 6 });
  // Bumper Car Pavilion («Автодром») beside Ferris Wheel
  buildBarnOrGarage(wX + 20, wZ + 6, 0, 'prip_autodrom', 'Павільйон «Автодром» (Прип’ять)');

  // Pripyat Bus Stop, Streetlights & Abandoned Vehicles
  for (let lz = PZ - 100; lz <= PZ + 100; lz += 34) {
    const ly = groundHeightAt(PX + 9.2, lz);
    addBox(PX + 9.2, ly + 3.2, lz, 0.24, 6.4, 0.24, rustMat, true);
    addBox(PX + 8.4, ly + 6.3, lz, 1.6, 0.18, 0.22, rustMat, false);
  }
  buildHouse(PX - 18, PZ + 94, 0, true, 'prip_kpp', 'КПП на в’їзді до Прип’яті');
  buildStorageHangar(PX - 82, PZ + 78, 0, 'prip_dept_store', 'Універмаг «Райдуга» (Прип’ять)');
  buildShedOrBusStop(PX + 14, PZ + 98, -Math.PI / 2, 'prip_bus_station', 'Автовокзал Прип’яті');
  buildTransformerSubstation(PX + 82, PZ + 72, Math.PI);
  buildCar(PX - 4, PZ + 36, 0.25, 0x4b5b52);
  buildCar(PX + 4.5, PZ - 28, -0.9, 0xc2932b);
  buildCar(PX - 38, PZ + 4, 1.5, 0x625a48);

  // Concrete pads at Checkpoint & CHNPP apron
  surfaceZones.push({ cx: KX, cz: KZ, halfW: 12, halfD: 11, rotY: 0, surface: 'concrete' });
  surfaceZones.push({ cx: ZC.chnpp.x, cz: ZC.chnpp.z, halfW: 26, halfD: 18, rotY: 0, surface: 'concrete' });

  // 9. CHNPP SARCOPHAGUS & REACTOR BLOCK (ZC.chnpp)
  const CX = ZC.chnpp.x;
  const CZ = ZC.chnpp.z;
  const chY = groundHeightAt(CX, CZ);
  addBox(CX, chY + 8, CZ - 6, 36, 20, 16, concreteMat, true);
  addBox(CX, chY + 14, CZ - 6, 18, 10, 10, rustMat, false);
  for (const bx of [-12, -4, 4, 12]) {
    addBox(CX + bx, chY + 5.5, CZ + 2.5, 1.4, 15, 2.2, concreteMat, false);
  }
  const chStack = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.8, 45, 16), rustMat);
  chStack.position.set(CX + 8, chY + 22.5, CZ - 6);
  scene.add(chStack);
  const coolingTower = new THREE.Mesh(
    new THREE.CylinderGeometry(10, 14.5, 37, 20, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x6f7470, roughness: 0.9, side: THREE.DoubleSide, map: tex.concrete })
  );
  coolingTower.position.set(CX + 46, chY + 15.5, CZ);
  scene.add(coolingTower);
  const coolingTower2 = new THREE.Mesh(
    new THREE.CylinderGeometry(9.2, 13.5, 33, 20, 1, true),
    new THREE.MeshStandardMaterial({ color: 0x6a6e6a, roughness: 0.9, side: THREE.DoubleSide, map: tex.concrete })
  );
  coolingTower2.position.set(CX + 58, chY + 13.5, CZ - 26);
  scene.add(coolingTower2);
  addBox(CX - 34, chY + 6, CZ + 10, 12, 16, 9, concreteMat, true);
  addBox(CX + 30, chY + 5.5, CZ + 16, 11, 15, 8, concreteMat, true);
  buildHouse(CX - 18, CZ + 28, 0.3, true, 'chnpp_shelter', 'Пост біля Саркофагу ЧАЕС');
  buildBarnOrGarage(CX + 22, CZ + 34, -0.25, 'chnpp_depot', 'Технічний бокс ЧАЕС');
  buildStorageHangar(CX - 40, CZ + 28, 0.15, 'chnpp_turbine_annex', 'Турбінний бокс ЧАЕС');
  buildTransformerSubstation(CX - 52, CZ + 6, Math.PI / 2);
  buildWatchtower(CX + 12, CZ + 44, -0.2);

  const beaconMat = new THREE.MeshBasicMaterial({ color: 0xff2b2b });
  const chBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.48, 8, 8), beaconMat);
  chBeacon.position.set(CX + 8, chY + 45.2, CZ - 6);
  const facBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.38, 8, 8), beaconMat.clone());
  facBeacon.position.set(FX + 14, facY + 28.3, FZ - 8);
  scene.add(chBeacon, facBeacon);
  beaconMeshes.push(chBeacon, facBeacon);

  const chnppGlowGroup = new THREE.Group();
  chnppGlowGroup.position.set(CX, chY + 18, CZ - 6);
  const glowBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(4.0, 9.5, 160, 16, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.34,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  glowBeam.position.y = 75;
  const glowCore = new THREE.Mesh(
    new THREE.SphereGeometry(5.5, 14, 14),
    new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.55,
    })
  );
  glowCore.position.y = 10;
  const glowLight = new THREE.PointLight(0x38bdf8, 8.5, 110, 1.2);
  glowLight.position.y = 16;
  chnppGlowGroup.add(glowBeam, glowCore, glowLight);
  chnppGlowGroup.visible = false;
  scene.add(chnppGlowGroup);

  const addRadSign = (sx: number, sz: number, rotY = 0) => {
    const sy = groundHeightAt(sx, sz);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.8, 6), rustMat);
    pole.position.set(sx, sy + 0.9, sz);
    const board = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 0.06), radSignMat);
    board.position.set(sx, sy + 1.55, sz);
    board.rotation.y = rotY;
    scene.add(pole, board);
  };
  addRadSign(CX - 8, CZ + 45, 0);
  addRadSign(CX + 9, CZ + 45, 0);
  addRadSign(SWX + 70, SWZ + 40, 0.6);
  addRadSign(RX + 35, RZ + 32, -0.4);
  addRadSign(PX - 12, PZ + 106, 0);
  addRadSign(PX + 12, PZ + 106, 0);

  // 10. Multi-Tier Dense Zone Forest, Ferns, Grass Tufts, Swamp Reeds & Undergrowth across 50 km^2
  const pineCount = 2600;
  const deadTreeCount = 850;
  const birchCount = 1050;

  const barkMat = new THREE.MeshStandardMaterial({ color: 0x4b3b2d, roughness: 0.93, map: tex.bark });
  const birchBarkMat = new THREE.MeshStandardMaterial({ color: 0xbcb8ae, roughness: 0.88, map: tex.bark });
  const deadWoodMat = new THREE.MeshStandardMaterial({ color: 0x3f332c, roughness: 0.96, map: tex.bark });
  const pineLeafMat = new THREE.MeshStandardMaterial({ color: 0x2a3b24, roughness: 0.88 });
  const birchLeafMat = new THREE.MeshStandardMaterial({ color: 0x5c6334, roughness: 0.86 });
  const redLeafMat = new THREE.MeshStandardMaterial({ color: 0x733b22, roughness: 0.9 });

  const pineTrunkGeo = new THREE.CylinderGeometry(0.16, 0.34, 5.2, 7);
  pineTrunkGeo.translate(0, 2.6, 0);
  const pineTier1Geo = new THREE.ConeGeometry(2.35, 3.3, 8);
  pineTier1Geo.translate(0, 4.4, 0);
  const pineTier2Geo = new THREE.ConeGeometry(1.85, 3.0, 8);
  pineTier2Geo.translate(0, 6.2, 0);
  const pineTier3Geo = new THREE.ConeGeometry(1.18, 2.5, 8);
  pineTier3Geo.translate(0, 7.8, 0);

  const pineTrunks = new THREE.InstancedMesh(pineTrunkGeo, barkMat, pineCount);
  const pineTier1 = new THREE.InstancedMesh(pineTier1Geo, pineLeafMat, pineCount);
  const pineTier2 = new THREE.InstancedMesh(pineTier2Geo, pineLeafMat, pineCount);
  const pineTier3 = new THREE.InstancedMesh(pineTier3Geo, pineLeafMat, pineCount);
  pineTrunks.castShadow = true;
  pineTier1.castShadow = true;
  pineTier2.castShadow = true;
  pineTier3.castShadow = true;

  const deadTrunkGeo = new THREE.CylinderGeometry(0.13, 0.3, 5.0, 6);
  deadTrunkGeo.translate(0, 2.5, 0);
  const deadBranchLGeo = new THREE.CylinderGeometry(0.05, 0.11, 2.3, 5);
  deadBranchLGeo.rotateZ(0.78);
  deadBranchLGeo.translate(-0.75, 3.6, 0);
  const deadBranchRGeo = new THREE.CylinderGeometry(0.04, 0.1, 2.0, 5);
  deadBranchRGeo.rotateZ(-0.68);
  deadBranchRGeo.rotateY(0.9);
  deadBranchRGeo.translate(0.55, 4.1, 0.35);
  const redTuftGeo = new THREE.DodecahedronGeometry(1.15, 0);
  redTuftGeo.translate(0.35, 4.9, 0.1);

  const deadTrunks = new THREE.InstancedMesh(deadTrunkGeo, deadWoodMat, deadTreeCount);
  const deadBranchL = new THREE.InstancedMesh(deadBranchLGeo, deadWoodMat, deadTreeCount);
  const deadBranchR = new THREE.InstancedMesh(deadBranchRGeo, deadWoodMat, deadTreeCount);
  const redTufts = new THREE.InstancedMesh(redTuftGeo, redLeafMat, deadTreeCount);
  deadTrunks.castShadow = true;

  const birchTrunkGeo = new THREE.CylinderGeometry(0.11, 0.22, 4.8, 7);
  birchTrunkGeo.translate(0, 2.4, 0);
  const birchBranchLGeo = new THREE.CylinderGeometry(0.035, 0.085, 2.2, 5);
  birchBranchLGeo.rotateZ(0.72);
  birchBranchLGeo.translate(-0.72, 3.8, 0.12);
  const birchBranchRGeo = new THREE.CylinderGeometry(0.03, 0.075, 2.0, 5);
  birchBranchRGeo.rotateZ(-0.68);
  birchBranchRGeo.rotateY(0.8);
  birchBranchRGeo.translate(0.55, 4.2, -0.25);
  const birchBranchTopGeo = new THREE.CylinderGeometry(0.025, 0.07, 1.8, 5);
  birchBranchTopGeo.rotateZ(0.32);
  birchBranchTopGeo.rotateY(-0.5);
  birchBranchTopGeo.translate(0.18, 5.25, 0.15);

  const birchCanopyA = new THREE.DodecahedronGeometry(1.75, 1);
  birchCanopyA.scale(1, 0.85, 1);
  birchCanopyA.translate(0, 5.4, 0);
  const birchCanopyB = new THREE.DodecahedronGeometry(1.25, 1);
  birchCanopyB.translate(0.65, 4.6, -0.35);

  const birchTrunks = new THREE.InstancedMesh(birchTrunkGeo, birchBarkMat, birchCount);
  const birchBranchL = new THREE.InstancedMesh(birchBranchLGeo, birchBarkMat, birchCount);
  const birchBranchR = new THREE.InstancedMesh(birchBranchRGeo, birchBarkMat, birchCount);
  const birchBranchTop = new THREE.InstancedMesh(birchBranchTopGeo, birchBarkMat, birchCount);
  const birchCrownA = new THREE.InstancedMesh(birchCanopyA, birchLeafMat, birchCount);
  const birchCrownB = new THREE.InstancedMesh(birchCanopyB, birchLeafMat, birchCount);
  birchTrunks.castShadow = true;
  birchBranchL.castShadow = true;
  birchBranchR.castShadow = true;
  birchCrownA.castShadow = true;

  const rockCount = 680;
  const logCount = 340;
  const shrubCount = 1650;
  const tallBushCount = 980;
  const fernCount = 1450;
  const grassTuftCount = 5200;
  const reedCount = 850;
  const stumpCount = 360;

  const rockGeo = new THREE.DodecahedronGeometry(0.75, 1);
  rockGeo.scale(1.2, 0.72, 1.0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x565a53, roughness: 0.92, map: tex.concrete });
  const rockMesh = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  rockMesh.castShadow = true;
  rockMesh.receiveShadow = true;

  const logGeo = new THREE.CylinderGeometry(0.18, 0.24, 3.4, 7);
  logGeo.rotateZ(Math.PI / 2);
  logGeo.translate(0, 0.16, 0);
  const logMesh = new THREE.InstancedMesh(logGeo, deadWoodMat, logCount);
  logMesh.castShadow = true;

  const stumpGeo = new THREE.CylinderGeometry(0.24, 0.36, 0.72, 8);
  stumpGeo.translate(0, 0.3, 0);
  const stumpMesh = new THREE.InstancedMesh(stumpGeo, barkMat, stumpCount);
  stumpMesh.castShadow = true;

  const shrubGeo = new THREE.DodecahedronGeometry(0.65, 0);
  shrubGeo.scale(1.2, 0.75, 1.1);
  shrubGeo.translate(0, 0.38, 0);
  const shrubMat = new THREE.MeshStandardMaterial({ color: 0x4c4a2b, roughness: 0.94 });
  const shrubMesh = new THREE.InstancedMesh(shrubGeo, shrubMat, shrubCount);

  const tallBushGeo = new THREE.DodecahedronGeometry(1.05, 1);
  tallBushGeo.scale(1.25, 0.92, 1.15);
  tallBushGeo.translate(0, 0.76, 0);
  const tallBushMat = new THREE.MeshStandardMaterial({ color: 0x415229, roughness: 0.92 });
  const tallBushMesh = new THREE.InstancedMesh(tallBushGeo, tallBushMat, tallBushCount);
  tallBushMesh.castShadow = true;

  // Multi-blade wild grass tuft geometry (3 crossed angled blades)
  const makeBladeClusterGeo = (bladeCount: number, radius: number, height: number, tiltOut: number) => {
    const positions: number[] = [];
    const normals: number[] = [];
    for (let i = 0; i < bladeCount; i++) {
      const a = (i / bladeCount) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const px = ca * radius;
      const pz = sa * radius;
      const bw = 0.085;
      const nx = -sa * bw;
      const nz = ca * bw;
      const tipX = px + ca * tiltOut;
      const tipZ = pz + sa * tiltOut;
      const tipY = height * (0.78 + (i % 3) * 0.14);
      positions.push(px - nx, 0, pz - nz, px + nx, 0, pz + nz, tipX, tipY, tipZ);
      normals.push(ca, 0.45, sa, ca, 0.45, sa, ca, 0.65, sa);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    return g;
  };

  const grassTuftGeo = makeBladeClusterGeo(6, 0.12, 0.72, 0.24);
  const grassTuftMat = new THREE.MeshStandardMaterial({
    color: 0x4e5c31,
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  const grassTuftMesh = new THREE.InstancedMesh(grassTuftGeo, grassTuftMat, grassTuftCount);

  const fernGeo = makeBladeClusterGeo(7, 0.08, 0.68, 0.72);
  const fernMat = new THREE.MeshStandardMaterial({
    color: 0x3a5425,
    roughness: 0.88,
    side: THREE.DoubleSide,
  });
  const fernMesh = new THREE.InstancedMesh(fernGeo, fernMat, fernCount);

  const reedGeo = new THREE.CylinderGeometry(0.022, 0.04, 1.95, 5);
  reedGeo.translate(0, 0.92, 0);
  const reedMat = new THREE.MeshStandardMaterial({ color: 0x485c32, roughness: 0.9 });
  const reedMesh = new THREE.InstancedMesh(reedGeo, reedMat, reedCount);

  const cattailHeadGeo = new THREE.CylinderGeometry(0.055, 0.055, 0.28, 6);
  cattailHeadGeo.translate(0, 1.65, 0);
  const cattailMat = new THREE.MeshStandardMaterial({ color: 0x4a3423, roughness: 0.95 });
  const cattailHeadMesh = new THREE.InstancedMesh(cattailHeadGeo, cattailMat, reedCount);

  const dummy = new THREE.Object3D();
  const cColor = new THREE.Color();

  const isClearSpot = (tx: number, tz: number) => {
    if (Math.abs(tx) < 15 && tz < 1560 && tz > -2960) return false;
    if (Math.abs(tz - 1210) < 16 && Math.abs(tx) < 1740) return false;
    if (Math.hypot(tx - SSurfX, tz - SSurfZ) < 62) return false;
    if (Math.hypot(tx - FBX, tz - FBZ) < 64) return false;
    if (Math.hypot(tx - DBX, tz - DBZ) < 62) return false;
    if (Math.hypot(tx - VX, tz - VZ) < 76) return false;
    if (Math.hypot(tx - FX, tz - FZ) < 78) return false;
    if (Math.hypot(tx - KX, tz - KZ) < 48) return false;
    if (Math.hypot(tx - SX, tz - SZ) < 35) return false;
    if (Math.hypot(tx - FEX, tz - FEZ) < 34) return false;
    if (Math.hypot(tx - TX, tz - TZ) < 46) return false;
    if (Math.hypot(tx - RX, tz - RZ) < 92) return false;
    if (Math.hypot(tx - PX, tz - PZ) < 180) return false;
    if (Math.hypot(tx - CX, tz - CZ) < 115) return false;
    if (Math.hypot(tx - SWX, tz - SWZ) < 84) return false;
    // Roadside hamlets, fuel stations & new field compounds
    if (Math.hypot(tx + 760, tz - 1190) < 48) return false;
    if (Math.hypot(tx + 420, tz - 1210) < 32) return false;
    if (Math.hypot(tx - 840, tz - 1215) < 48) return false;
    if (Math.hypot(tx + 35, tz - 195) < 46) return false;
    if (Math.hypot(tx - 28, tz + 280) < 32) return false;
    if (Math.hypot(tx - 195, tz + 760) < 42) return false;
    if (Math.hypot(tx - 1360, tz + 450) < 48) return false;
    if (Math.hypot(tx - 1340, tz + 1180) < 54) return false;
    if (Math.hypot(tx + 540, tz - 620) < 58) return false;
    if (Math.hypot(tx + 380, tz + 480) < 58) return false;
    if (Math.hypot(tx + 1080, tz + 1080) < 52) return false;
    if (Math.hypot(tx - 760, tz + 1720) < 48) return false;
    return true;
  };

  const poiList = [
    ZC.startSurface,
    ZC.village,
    ZC.freedom,
    ZC.duty,
    ZC.checkpoint,
    ZC.siviyCamp,
    ZC.swamp,
    ZC.factory,
    ZC.tunnels,
    ZC.radarDuga,
    ZC.pripyat,
    ZC.chnpp,
    { x: -540, z: 620 },
    { x: -380, z: -480 },
    { x: -1080, z: -1080 },
    { x: 760, z: -1720 },
  ];

  let pineIdx = 0;
  let deadIdx = 0;
  let birchIdx = 0;
  let rockIdx = 0;
  let logIdx = 0;
  let shrubIdx = 0;
  let tallBushIdx = 0;
  let fernIdx = 0;
  let grassTuftIdx = 0;
  let reedIdx = 0;
  let stumpIdx = 0;
  let attempts = 0;

  while (
    (pineIdx < pineCount ||
      deadIdx < deadTreeCount ||
      birchIdx < birchCount ||
      rockIdx < rockCount ||
      logIdx < logCount ||
      shrubIdx < shrubCount ||
      tallBushIdx < tallBushCount ||
      fernIdx < fernCount ||
      grassTuftIdx < grassTuftCount ||
      reedIdx < reedCount ||
      stumpIdx < stumpCount) &&
    attempts < 62000
  ) {
    attempts++;
    const rx = (Math.sin(attempts * 12.9898) * 43758.5453) % 1;
    const rz = (Math.sin(attempts * 78.233) * 19341.123) % 1;
    const u = rx < 0 ? rx + 1 : rx;
    const v = rz < 0 ? rz + 1 : rz;

    let tx: number;
    let tz: number;

    // Dense wetland reeds & cattails around Swamp shoreline first
    if (reedIdx < reedCount && attempts % 16 === 0) {
      const angle = u * Math.PI * 2;
      const dist = 24 + v * 105;
      tx = SWX + Math.cos(angle) * dist;
      tz = SWZ + Math.sin(angle) * dist;
      const ry = groundHeightAt(tx, tz);
      const rYaw = (attempts * 1.13) % (Math.PI * 2);
      const rSc = 0.8 + (reedIdx % 5) * 0.14;
      dummy.position.set(tx, ry - 0.08, tz);
      dummy.scale.set(rSc, rSc * (0.85 + (reedIdx % 3) * 0.15), rSc);
      dummy.rotation.set(((reedIdx % 3) - 1) * 0.09, rYaw, ((reedIdx % 4) - 1.5) * 0.06);
      dummy.updateMatrix();
      reedMesh.setMatrixAt(reedIdx, dummy.matrix);
      cattailHeadMesh.setMatrixAt(reedIdx, dummy.matrix);
      reedIdx++;
      continue;
    }

    // Place ~45% of vegetation around POI outskirts & highways for dense scenic vistas everywhere
    if (attempts % 9 < 4) {
      const anchor = poiList[attempts % poiList.length];
      const angle = u * Math.PI * 2;
      const dist = 62 + v * 360;
      tx = anchor.x + Math.cos(angle) * dist;
      tz = anchor.z + Math.sin(angle) * dist;
    } else {
      tx = u * 6880 - 3440;
      tz = v * 6880 - 3440;
    }

    if (Math.abs(tx) > 3460 || Math.abs(tz) > 3460) continue;
    if (!isClearSpot(tx, tz)) continue;

    const ty = groundHeightAt(tx, tz);
    const yaw = (attempts * 1.37) % (Math.PI * 2);
    const inRedSector = tx < -650 || tz < -900;
    const roll = attempts % 16;

    if (roll < 4 && pineIdx < pineCount) {
      const sc = 0.9 + (pineIdx % 7) * 0.12;
      dummy.position.set(tx, ty - 0.1, tz);
      dummy.scale.set(sc, sc * (0.94 + (pineIdx % 4) * 0.09), sc);
      dummy.rotation.set(((pineIdx % 3) - 1) * 0.03, yaw, 0);
      dummy.updateMatrix();
      pineTrunks.setMatrixAt(pineIdx, dummy.matrix);
      pineTier1.setMatrixAt(pineIdx, dummy.matrix);
      pineTier2.setMatrixAt(pineIdx, dummy.matrix);
      pineTier3.setMatrixAt(pineIdx, dummy.matrix);
      cColor.setHSL(0.24 + (pineIdx % 4) * 0.02, 0.25, 0.28 + (pineIdx % 3) * 0.04);
      pineTier1.setColorAt(pineIdx, cColor);
      pineTier2.setColorAt(pineIdx, cColor);
      pineTier3.setColorAt(pineIdx, cColor);
      pineIdx++;
    } else if ((inRedSector ? roll < 6 : roll === 4) && deadIdx < deadTreeCount) {
      const sc = 0.85 + (deadIdx % 6) * 0.12;
      dummy.position.set(tx, ty - 0.1, tz);
      dummy.scale.set(sc, sc * (0.9 + (deadIdx % 4) * 0.08), sc);
      dummy.rotation.set(((deadIdx % 5) - 2) * 0.04, yaw, ((deadIdx % 3) - 1) * 0.04);
      dummy.updateMatrix();
      deadTrunks.setMatrixAt(deadIdx, dummy.matrix);
      deadBranchL.setMatrixAt(deadIdx, dummy.matrix);
      deadBranchR.setMatrixAt(deadIdx, dummy.matrix);
      redTufts.setMatrixAt(deadIdx, dummy.matrix);
      cColor.setHSL(0.06 + (deadIdx % 3) * 0.015, 0.45, 0.34 + (deadIdx % 3) * 0.05);
      redTufts.setColorAt(deadIdx, cColor);
      deadIdx++;
    } else if (roll < 7 && birchIdx < birchCount) {
      const sc = 0.88 + (birchIdx % 5) * 0.11;
      dummy.position.set(tx, ty - 0.1, tz);
      dummy.scale.set(sc, sc, sc);
      dummy.rotation.set(0, yaw, 0);
      dummy.updateMatrix();
      birchTrunks.setMatrixAt(birchIdx, dummy.matrix);
      birchBranchL.setMatrixAt(birchIdx, dummy.matrix);
      birchBranchR.setMatrixAt(birchIdx, dummy.matrix);
      birchBranchTop.setMatrixAt(birchIdx, dummy.matrix);
      birchCrownA.setMatrixAt(birchIdx, dummy.matrix);
      birchCrownB.setMatrixAt(birchIdx, dummy.matrix);
      cColor.setHSL(0.16 + (birchIdx % 4) * 0.025, 0.3, 0.34 + (birchIdx % 3) * 0.04);
      birchCrownA.setColorAt(birchIdx, cColor);
      birchCrownB.setColorAt(birchIdx, cColor);
      birchIdx++;
    } else if (roll === 7 && tallBushIdx < tallBushCount) {
      const sc = 0.78 + (tallBushIdx % 5) * 0.16;
      dummy.position.set(tx, ty - 0.08, tz);
      dummy.scale.set(sc, sc * (0.9 + (tallBushIdx % 3) * 0.14), sc);
      dummy.rotation.set(0, yaw, 0);
      dummy.updateMatrix();
      tallBushMesh.setMatrixAt(tallBushIdx, dummy.matrix);
      cColor.setHSL(0.22 + (tallBushIdx % 4) * 0.025, 0.26, 0.29 + (tallBushIdx % 3) * 0.04);
      tallBushMesh.setColorAt(tallBushIdx, cColor);
      tallBushIdx++;
    } else if (roll < 10 && shrubIdx < shrubCount) {
      const sc = 0.75 + (shrubIdx % 5) * 0.2;
      dummy.position.set(tx, ty - 0.05, tz);
      dummy.scale.set(sc, sc, sc);
      dummy.rotation.set(0, yaw, 0);
      dummy.updateMatrix();
      shrubMesh.setMatrixAt(shrubIdx, dummy.matrix);
      cColor.setHSL(0.14 + (shrubIdx % 4) * 0.03, 0.25, 0.3 + (shrubIdx % 3) * 0.04);
      shrubMesh.setColorAt(shrubIdx, cColor);
      shrubIdx++;
    } else if (roll < 12 && fernIdx < fernCount) {
      const sc = 0.8 + (fernIdx % 5) * 0.16;
      dummy.position.set(tx, ty - 0.03, tz);
      dummy.scale.set(sc, sc, sc);
      dummy.rotation.set(0, yaw, 0);
      dummy.updateMatrix();
      fernMesh.setMatrixAt(fernIdx, dummy.matrix);
      cColor.setHSL(0.23 + (fernIdx % 4) * 0.02, 0.32, 0.3 + (fernIdx % 3) * 0.04);
      fernMesh.setColorAt(fernIdx, cColor);
      fernIdx++;
    } else if (roll < 15 && grassTuftIdx < grassTuftCount) {
      const sc = 0.75 + (grassTuftIdx % 6) * 0.16;
      dummy.position.set(tx, ty - 0.03, tz);
      dummy.scale.set(sc, sc * (0.85 + (grassTuftIdx % 4) * 0.15), sc);
      dummy.rotation.set(0, yaw, 0);
      dummy.updateMatrix();
      grassTuftMesh.setMatrixAt(grassTuftIdx, dummy.matrix);
      cColor.setHSL(0.19 + (grassTuftIdx % 5) * 0.02, 0.28, 0.32 + (grassTuftIdx % 3) * 0.04);
      grassTuftMesh.setColorAt(grassTuftIdx, cColor);
      grassTuftIdx++;
    } else if (rockIdx < rockCount && attempts % 3 === 0) {
      const sc = 0.8 + (rockIdx % 5) * 0.3;
      dummy.position.set(tx, ty + 0.2 * sc, tz);
      dummy.scale.set(sc, sc, sc);
      dummy.rotation.set(0.2, yaw, 0.15);
      dummy.updateMatrix();
      rockMesh.setMatrixAt(rockIdx, dummy.matrix);
      rockIdx++;
    } else if (logIdx < logCount && attempts % 4 === 0) {
      const sc = 0.85 + (logIdx % 4) * 0.15;
      dummy.position.set(tx, ty, tz);
      dummy.scale.set(sc, sc, sc);
      dummy.rotation.set(0, yaw, 0);
      dummy.updateMatrix();
      logMesh.setMatrixAt(logIdx, dummy.matrix);
      logIdx++;
    } else if (stumpIdx < stumpCount && attempts % 5 === 0) {
      const sc = 0.8 + (stumpIdx % 4) * 0.18;
      dummy.position.set(tx, ty - 0.05, tz);
      dummy.scale.set(sc, sc, sc);
      dummy.rotation.set(0, yaw, 0);
      dummy.updateMatrix();
      stumpMesh.setMatrixAt(stumpIdx, dummy.matrix);
      stumpIdx++;
    } else if (grassTuftIdx < grassTuftCount) {
      const sc = 0.78 + (grassTuftIdx % 5) * 0.15;
      dummy.position.set(tx, ty - 0.03, tz);
      dummy.scale.set(sc, sc, sc);
      dummy.rotation.set(0, yaw, 0);
      dummy.updateMatrix();
      grassTuftMesh.setMatrixAt(grassTuftIdx, dummy.matrix);
      cColor.setHSL(0.19 + (grassTuftIdx % 5) * 0.02, 0.28, 0.32 + (grassTuftIdx % 3) * 0.04);
      grassTuftMesh.setColorAt(grassTuftIdx, cColor);
      grassTuftIdx++;
    }
  }

  const finalizeInstances = (mesh: THREE.InstancedMesh, count: number) => {
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    scene.add(mesh);
  };

  finalizeInstances(pineTrunks, pineIdx);
  finalizeInstances(pineTier1, pineIdx);
  finalizeInstances(pineTier2, pineIdx);
  finalizeInstances(pineTier3, pineIdx);
  finalizeInstances(deadTrunks, deadIdx);
  finalizeInstances(deadBranchL, deadIdx);
  finalizeInstances(deadBranchR, deadIdx);
  finalizeInstances(redTufts, deadIdx);
  finalizeInstances(birchTrunks, birchIdx);
  finalizeInstances(birchBranchL, birchIdx);
  finalizeInstances(birchBranchR, birchIdx);
  finalizeInstances(birchBranchTop, birchIdx);
  finalizeInstances(birchCrownA, birchIdx);
  finalizeInstances(birchCrownB, birchIdx);
  finalizeInstances(rockMesh, rockIdx);
  finalizeInstances(logMesh, logIdx);
  finalizeInstances(stumpMesh, stumpIdx);
  finalizeInstances(shrubMesh, shrubIdx);
  finalizeInstances(tallBushMesh, tallBushIdx);
  finalizeInstances(fernMesh, fernIdx);
  finalizeInstances(grassTuftMesh, grassTuftIdx);
  finalizeInstances(reedMesh, reedIdx);
  finalizeInstances(cattailHeadMesh, reedIdx);

  // 11. ANOMALIES across 50 km^2 POIs — Upgraded Detailed Multi-Part Models + Expanded Count
  const addAnomaly = (
    id: string,
    kind: WorldAnomaly['kind'],
    ax: number,
    az: number,
    radius = 3.6
  ) => {
    const ay = groundHeightAt(ax, az);
    const grp = new THREE.Group();
    grp.position.set(ax, ay + 0.14, az);

    const color =
      kind === 'electra'
        ? 0x38bdf8
        : kind === 'burner'
          ? 0xf97316
          : kind === 'acid'
            ? 0x4ade80
            : 0xa3e635;
    const altColor =
      kind === 'electra'
        ? 0xe0f2fe
        : kind === 'burner'
          ? 0xfef08a
          : kind === 'acid'
            ? 0xbef264
            : 0xd9f99d;

    const ringMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.48 });
    const innerMat = new THREE.MeshBasicMaterial({ color: altColor, transparent: true, opacity: 0.65 });
    const groundMat = new THREE.MeshBasicMaterial({
      color: kind === 'burner' ? 0x2b1208 : kind === 'acid' ? 0x163814 : 0x0f1f2c,
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
    });
    const spireMat = new THREE.MeshStandardMaterial({
      color,
      emissive: color,
      emissiveIntensity: 0.85,
      roughness: 0.22,
      metalness: 0.4,
      transparent: true,
      opacity: 0.78,
    });
    extraDisposables.push(ringMat, innerMat, groundMat, spireMat);

    // Scorch / acid puddle decal ring
    const patch = new THREE.Mesh(new THREE.CircleGeometry(radius * 0.72, 22), groundMat);
    patch.rotation.x = -Math.PI / 2;
    patch.position.y = -0.05;

    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.65, 0.055, 8, 28), ringMat);
    ring.rotation.x = Math.PI / 2;
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.4, 0.04, 8, 22), innerMat);
    ring2.rotation.x = Math.PI / 2;
    ring2.position.y = 0.55;

    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 1), spireMat);
    core.position.y = kind === 'acid' ? 0.25 : 0.75;

    grp.add(patch, ring, ring2, core);

    if (kind === 'electra') {
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const arc = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 1.35, 5), innerMat);
        arc.position.set(Math.cos(a) * radius * 0.35, 0.7, Math.sin(a) * radius * 0.35);
        arc.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.45;
        grp.add(arc);
      }
    } else if (kind === 'burner') {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const flame = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.95, 6), spireMat);
        flame.position.set(Math.cos(a) * radius * 0.3, 0.45, Math.sin(a) * radius * 0.3);
        grp.add(flame);
      }
    } else if (kind === 'acid') {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.16 + (i % 3) * 0.07, 8, 8), spireMat);
        bubble.position.set(Math.cos(a) * radius * 0.34, 0.14, Math.sin(a) * radius * 0.34);
        grp.add(bubble);
      }
    } else {
      // Vortex tilted gyroscopic gravity rings + swirling debris stones
      const tiltRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.52, 0.045, 8, 24), ringMat);
      tiltRing.position.y = 0.85;
      tiltRing.rotation.set(0.65, 0.3, 0.2);
      grp.add(tiltRing);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        const pebble = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), concreteMat);
        pebble.position.set(Math.cos(a) * radius * 0.38, 0.8 + (i % 2) * 0.4, Math.sin(a) * radius * 0.38);
        grp.add(pebble);
      }
    }

    scene.add(grp);
    anomalies.push({ id, kind, baseX: ax, baseZ: az, x: ax, y: ay, z: az, radius, mesh: grp, cooldown: 0 });
  };

  addAnomaly('a1', 'electra', VX - 28, VZ - 26, 3.4);
  addAnomaly('a2', 'vortex', VX + 28, VZ - 24, 3.4);
  addAnomaly('a3', 'burner', SWX + 42, SWZ + 22, 3.6);
  addAnomaly('a4', 'electra', SWX - 24, SWZ - 26, 3.6);
  addAnomaly('a5', 'electra', TX, TZ, 3.5);
  addAnomaly('a6', 'vortex', FX - 16, FZ + 22, 3.5);
  addAnomaly('a7', 'burner', CX - 12, CZ + 38, 3.8);
  addAnomaly('a8', 'electra', RX - 18, RZ + 6, 3.8);
  addAnomaly('a9', 'electra', RX + 22, RZ - 14, 3.6);
  addAnomaly('a10', 'vortex', 14, -460, 3.6);
  addAnomaly('a11', 'electra', PX + 12, PZ + 18, 3.8);
  addAnomaly('a12', 'burner', PX - 18, PZ - 28, 3.6);
  // Expanded Zone anomalies (26 additional hazards across fields, swamps, kolkhoz, promzone, Pripyat, ChNPP)
  addAnomaly('a13', 'acid', SWX - 10, SWZ + 18, 3.8);
  addAnomaly('a14', 'acid', SWX + 26, SWZ - 20, 3.8);
  addAnomaly('a15', 'acid', SWX + 4, SWZ + 38, 3.5);
  addAnomaly('a16', 'electra', VX - 44, VZ + 14, 3.3);
  addAnomaly('a17', 'burner', -38, 1280, 3.4);
  addAnomaly('a18', 'vortex', 54, 960, 3.5);
  addAnomaly('a19', 'acid', -542, 654, 3.7);
  addAnomaly('a20', 'electra', -510, 588, 3.5);
  addAnomaly('a21', 'burner', -396, -514, 3.7);
  addAnomaly('a22', 'vortex', -354, -440, 3.6);
  addAnomaly('a23', 'acid', FX + 24, FZ + 16, 3.6);
  addAnomaly('a24', 'burner', FX - 26, FZ - 24, 3.8);
  addAnomaly('a25', 'electra', TX + 24, TZ - 12, 3.6);
  addAnomaly('a26', 'acid', FEX + 26, FEZ - 26, 3.6);
  addAnomaly('a27', 'vortex', FEX - 24, FEZ + 22, 3.7);
  addAnomaly('a28', 'electra', -1080, -1042, 3.8);
  addAnomaly('a29', 'burner', -1048, -1090, 3.6);
  addAnomaly('a30', 'acid', 1365, -490, 3.5);
  addAnomaly('a31', 'electra', 1320, -1150, 3.7);
  addAnomaly('a32', 'vortex', 1380, -1204, 3.7);
  addAnomaly('a33', 'burner', 740, -1690, 3.5);
  addAnomaly('a34', 'acid', PX - 46, PZ + 32, 3.8);
  addAnomaly('a35', 'vortex', PX + 44, PZ - 34, 3.9);
  addAnomaly('a36', 'electra', PX - 12, PZ - 54, 3.7);
  addAnomaly('a37', 'acid', CX + 22, CZ + 34, 4.0);
  addAnomaly('a38', 'vortex', CX - 26, CZ + 14, 3.9);

  // 12. RADIATION ZONES
  radZones.push(
    { x: SWX, z: SWZ, radius: 75, intensity: 1.4 },
    { x: FX, z: FZ, radius: 58, intensity: 1.6 },
    { x: TX, z: TZ, radius: 48, intensity: 1.9 },
    { x: RX, z: RZ, radius: 85, intensity: 2.3 },
    { x: PX, z: PZ, radius: 120, intensity: 1.8 },
    { x: CX, z: CZ, radius: 135, intensity: 4.5 }
  );

  // 13. MUTANTS (Strictly outside Safe Start Bunker, Freedom Base, and Duty Base!)
  const spawnMutant = (
    id: string,
    type: WorldMutant['type'],
    zoneTag: string,
    mx: number,
    mz: number
  ) => {
    const my = groundHeightAt(mx, mz);
    const actor = buildMutantModel(type, tex);
    actor.root.position.set(mx, my, mz);
    scene.add(actor.root);

    const stats =
      type === 'blind_dog'
        ? { hp: 65, dmg: 12, spd: 5.8 }
        : type === 'snork'
          ? { hp: 115, dmg: 20, spd: 5.2 }
          : type === 'bloodsucker'
            ? { hp: 150, dmg: 26, spd: 5.6 }
            : type === 'controller'
              ? { hp: 195, dmg: 30, spd: 3.6 }
              : type === 'chimera'
                ? { hp: 230, dmg: 34, spd: 6.4 }
                : { hp: 280, dmg: 38, spd: 3.4 };

    mutants.push({
      id,
      type,
      zoneTag,
      hp: stats.hp,
      maxHp: stats.hp,
      damage: stats.dmg,
      speed: stats.spd,
      homeX: mx,
      homeZ: mz,
      x: mx,
      y: my,
      z: mz,
      yaw: 0,
      alive: true,
      looted: false,
      attackCooldown: 0,
      actor,
    });
  };

  // Village outskirts dogs
  spawnMutant('m_dog1', 'blind_dog', 'village', VX - 32, VZ - 28);
  spawnMutant('m_dog2', 'blind_dog', 'village', VX + 30, VZ - 30);
  // Highway patrol dogs
  spawnMutant('m_road1', 'blind_dog', 'highway', -22, 160);
  spawnMutant('m_road2', 'snork', 'highway', 28, -420);
  // Forest & Swamp
  spawnMutant('m_dog3', 'blind_dog', 'swamp', SWX + 42, SWZ + 35);
  spawnMutant('m_snork1', 'snork', 'swamp', SWX - 38, SWZ - 32);
  spawnMutant('m_forest_ctrl1', 'controller', 'forest', FEX + 28, FEZ - 20);
  spawnMutant('m_forest_chim1', 'chimera', 'forest', SWX - 65, SWZ - 60);
  spawnMutant('m_forest_chim2', 'chimera', 'forest', FEX - 35, FEZ - 42);
  // Checkpoint
  spawnMutant('m_snork2', 'snork', 'checkpoint', KX + 26, KZ - 24);
  // Abandoned Factory (Target for Cobra's Factory Quest!)
  spawnMutant('m_fac1', 'bloodsucker', 'factory', FX - 2, FZ + 14);
  spawnMutant('m_fac2', 'snork', 'factory', FX + 8, FZ - 14);
  spawnMutant('m_fac3', 'snork', 'factory', FX - 16, FZ - 10);
  spawnMutant('m_fac4', 'blind_dog', 'factory', FX + 18, FZ + 12);
  // Tunnels, Radar Duga, Pripyat & CHNPP
  spawnMutant('m_tun1', 'bloodsucker', 'tunnels', TX, TZ - 16);
  spawnMutant('m_radar1', 'controller', 'radar', RX - 18, RZ + 18);
  spawnMutant('m_radar2', 'chimera', 'radar', RX + 24, RZ - 16);
  spawnMutant('m_prip1', 'chimera', 'pripyat', PX + 16, PZ - 22);
  spawnMutant('m_prip2', 'bloodsucker', 'pripyat', PX - 14, PZ + 26);
  spawnMutant('m_prip3', 'controller', 'pripyat', PX - 26, PZ + 12);
  spawnMutant('m_prip4', 'snork', 'pripyat', PX + 26, PZ + 32);
  spawnMutant('m_chnpp1', 'giant', 'chnpp', CX + 8, CZ + 22);
  spawnMutant('m_chnpp2', 'bloodsucker', 'chnpp', CX - 20, CZ + 18);

  // 13a-bis. ADDITIONAL FRIENDLY / NEUTRAL FACTION STALKERS ACROSS THE ZONE
  const addFriendlyNPC = (
    id: string,
    name: string,
    faction: FactionName,
    modelVariant: NpcModelVariant,
    nx: number,
    nz: number,
    yaw: number,
    preferredShelterId: string,
    shelterX: number,
    shelterZ: number,
    shelterSlotIndex = 0,
    patrolPoints?: { x: number; z: number }[]
  ) => {
    const ny = groundHeightAt(nx, nz);
    const actor = buildStalkerNPC(modelVariant, tex);
    actor.root.position.set(nx, ny, nz);
    actor.root.rotation.y = yaw;
    scene.add(actor.root);
    npcs.push({
      id,
      name,
      faction,
      x: nx,
      y: ny,
      z: nz,
      homeX: nx,
      homeY: ny,
      homeZ: nz,
      homeYaw: yaw,
      shelterX,
      shelterY: groundHeightAt(shelterX, shelterZ),
      shelterZ,
      preferredShelterId,
      targetShelterId: null,
      shelterSlotIndex,
      aiState: 'idle',
      passedDoorInside: false,
      navWaypointX: nx,
      navWaypointZ: nz,
      navUseCorner: false,
      patrolPoints,
      patrolIdx: 0,
      patrolPause: 1.5,
      visible: true,
      actor,
    });
  };

  // Village «Кордон» Campfire + Loners (3)
  addCampfire(VX - 3, VZ - 1);
  addFriendlyNPC('vil_veteran', 'Вовк (Одинак)', 'Одинак', 'loner', VX - 5.2, VZ - 1.5, 1.3, 'village_house_sw', VX - 18, VZ + 10, 0);
  addFriendlyNPC('vil_rookie', 'Шустрий-мол. (Одинак)', 'Одинак', 'loner', VX - 1.2, VZ - 2.8, -0.6, 'village_house_sw', VX - 18, VZ + 10, 1);
  addFriendlyNPC('vil_patrol', 'Грім (Одинак)', 'Одинак', 'loner', VX + 11, VZ + 8, 1.5, 'village_house_se', VX + 18, VZ + 4, 0, [
    { x: VX + 11, z: VZ + 8 },
    { x: VX + 11, z: VZ - 12 },
    { x: VX - 6, z: VZ - 12 },
  ]);

  // Extra Freedom Base Stalkers (3)
  addFriendlyNPC('freedom_sniper', 'Макс (Воля)', 'Воля', 'freedom', FBX - 11, FBZ - 12, 0.5, 'freedom_barracks', FBX + 7, FBZ + 8, 2);
  addFriendlyNPC('freedom_medic', 'Айболить (Воля)', 'Воля', 'freedom', FBX + 4.5, FBZ + 3, -0.4, 'freedom_barracks', FBX + 7, FBZ + 8, 0);
  addFriendlyNPC('freedom_guard', 'Гайка (Воля)', 'Воля', 'freedom', FBX + 16.5, FBZ + 1, 1.6, 'freedom_barracks', FBX + 7, FBZ + 8, 1, [
    { x: FBX + 16.5, z: FBZ - 4 },
    { x: FBX + 16.5, z: FBZ + 5 },
  ]);

  // Extra Duty Base Stalkers (3)
  addFriendlyNPC('duty_sergeant', 'Сержант Пліцин (Долг)', 'Долг', 'duty', DBX + 1.5, DBZ - 8, -0.5, 'duty_barracks', DBX + 4, DBZ + 6, 1);
  addFriendlyNPC('duty_guard', 'Штиль (Долг)', 'Долг', 'duty', DBX - 13.5, DBZ - 2, -1.55, 'duty_barracks', DBX + 4, DBZ + 6, 2, [
    { x: DBX - 13.5, z: DBZ - 6 },
    { x: DBX - 13.5, z: DBZ + 2 },
  ]);
  addFriendlyNPC('duty_medic', 'Санінструктор Крук (Долг)', 'Долг', 'duty', DBX + 8.5, DBZ + 2.5, -1.0, 'duty_barracks', DBX + 4, DBZ + 6, 0);

  // Old Military Checkpoint — Military Faction are now HOSTILE («Військові») spawned below via spawnHostile!

  // Swamps & Red Forest — Clear Sky («Чисте Небо», 3) & Ecologist («Вчені», 1) & Loner (1)
  addCampfire(SWX + 61, SWZ - 8);
  addFriendlyNPC('cs_leader', 'Холодний (Чисте Небо)', 'Чисте Небо', 'clear_sky', SWX + 59.5, SWZ - 9.5, 0.9, 'swamp_fisherman_1', SWX + 58, SWZ - 16, 0);
  addFriendlyNPC('cs_scout_1', 'Каланча-мол. (Чисте Небо)', 'Чисте Небо', 'clear_sky', SWX + 35, SWZ + 10, -1.5, 'swamp_fisherman_2', SWX + 68, SWZ + 4, 0, [
    { x: SWX + 47, z: SWZ + 10 },
    { x: SWX + 21, z: SWZ + 10 },
  ]);
  addFriendlyNPC('cs_scout_2', 'Журавель (Чисте Небо)', 'Чисте Небо', 'clear_sky', SWX + 64, SWZ + 2, -0.3, 'swamp_fisherman_2', SWX + 68, SWZ + 4, 0);
  addFriendlyNPC('eco_swamp', 'Проф. Сахаров-мол. (Вчені)', 'Вчені', 'ecologist', SWX + 53, SWZ - 4, -1.1, 'swamp_fisherman_1', SWX + 58, SWZ - 16, 0);
  addFriendlyNPC('loner_forest', 'Клен (Одинак)', 'Одинак', 'loner', FEX + 12, FEZ - 8, -0.8, 'forest_ranger_house', FEX + 20, FEZ - 14, 0);

  // Highway Posts & Hamlets (4)
  addCampfire(-28, 198);
  addFriendlyNPC('road_loner_center', 'Борода (Одинак)', 'Одинак', 'loner', -26, 196, 1.2, 'highway_post_center', -22, 200, 0);
  addFriendlyNPC('road_loner_sw', 'Лис (Одинак)', 'Одинак', 'loner', -751, 1192, -0.5, 'sw_khutir_1', -755, 1185, 0);
  addFriendlyNPC('road_duty_se', 'Прапорщик Громов (Долг)', 'Долг', 'duty', 842, 1212, -1.0, 'se_khutir_1', 835, 1215, 0, [
    { x: 842, z: 1212 },
    { x: 856, z: 1200 },
  ]);
  addFriendlyNPC('road_loner_east', 'Терен (Одинак)', 'Одинак', 'loner', 1362, -450, 0.3, 'east_forest_1', 1355, -445, 0);

  // Factory «Росток-2» — Ecologist (1)
  addFriendlyNPC('eco_factory', 'Д-р Озерський (Вчені)', 'Вчені', 'ecologist', FX - 25, FZ - 14, 1.4, 'factory_dorm_1', FX - 32, FZ - 14, 0);

  // ZGRLS «Дуга» — Ecologist (1) + Mercenary Guard (1)
  addFriendlyNPC('eco_duga', 'Доцент Круглов (Вчені)', 'Вчені', 'ecologist', RX + 14, RZ + 14, -0.4, 'radar_control_station', RX + 8, RZ + 14, 0);
  addFriendlyNPC('merc_duga_1', 'Душман (Найманці)', 'Найманці', 'merc', RX + 2, RZ + 16, 0.7, 'radar_barracks', RX - 24, RZ + 24, 0, [
    { x: RX + 2, z: RZ + 16 },
    { x: RX - 14, z: RZ + 22 },
  ]);

  // Pripyat Outskirts — Mercenaries (2), Ecologist (1), Veteran Loner (1)
  addFriendlyNPC('merc_pripyat_1', 'Вовкодав (Найманці)', 'Найманці', 'merc', PX - 10, PZ + 94, 0.2, 'prip_kpp', PX - 18, PZ + 94, 0);
  addFriendlyNPC('merc_pripyat_2', 'Шакал (Найманці)', 'Найманці', 'merc', PX + 46, PZ - 58, 0.9, 'prip_apt_ne9', PX + 48, PZ - 48, 0, [
    { x: PX + 36, z: PZ - 62 },
    { x: PX + 56, z: PZ - 62 },
  ]);
  addFriendlyNPC('eco_pripyat', 'Аспірант Зорін (Вчені)', 'Вчені', 'ecologist', PX + 76, PZ + 14, -1.5, 'prip_apt_e5', PX + 86, PZ + 14, 0);
  addFriendlyNPC('loner_pripyat', 'Стрілець-ветеран (Одинак)', 'Одинак', 'loner', PX + 44, PZ + 84, -0.3, 'prip_apt_south', PX + 44, PZ + 94, 0);

  // 13a-ter. ARMED HOSTILE FACTIONS («Бандити», «Військові» та «Моноліт»)
  const spawnHostile = (
    id: string,
    name: string,
    faction: 'Бандити' | 'Моноліт' | 'Військові',
    zoneTag: string,
    hx: number,
    hz: number,
    reward: WorldHostileStalker['reward']
  ) => {
    const hy = groundHeightAt(hx, hz);
    const variant: NpcModelVariant =
      faction === 'Моноліт' ? 'monolith' : faction === 'Військові' ? 'military' : 'bandit';
    const actor = buildStalkerNPC(variant, tex);
    actor.root.position.set(hx, hy, hz);
    scene.add(actor.root);
    const maxHp = faction === 'Моноліт' ? 145 : faction === 'Військові' ? 120 : 95;
    hostiles.push({
      id,
      name,
      faction,
      zoneTag,
      hp: maxHp,
      maxHp,
      damage: faction === 'Моноліт' ? 11 : faction === 'Військові' ? 9 : 7,
      fireRate: faction === 'Моноліт' ? 1.15 : faction === 'Військові' ? 1.3 : 1.55,
      range: faction === 'Моноліт' ? 48 : faction === 'Військові' ? 44 : 40,
      homeX: hx,
      homeZ: hz,
      x: hx,
      y: hy,
      z: hz,
      yaw: Math.random() * Math.PI * 2,
      alive: true,
      looted: false,
      attackCooldown: 0.6 + Math.random() * 0.8,
      muzzleTimer: 0,
      actor,
      reward,
    });
  };

  // Bandits («Бандити» — 8 hostile marauders along northern ambushes, tunnels, eastern proms)
  spawnHostile('h_bandit_road1', 'Мародер (Бандити)', 'Бандити', 'road', 18, -508, {
    ammo: 20,
    money: 190,
    itemId: 'bandage',
    itemName: 'Бинт стерильний',
    itemCount: 1,
    itemCategory: 'med',
  });
  spawnHostile('h_bandit_road2', 'Різак (Бандити)', 'Бандити', 'road', 24, -522, {
    ammo: 24,
    money: 210,
    itemId: 'tushonka',
    itemName: 'Тушонка «Сніданок сталкера»',
    itemCount: 1,
    itemCategory: 'food',
  });
  spawnHostile('h_bandit_north1', 'Гопник-стрілець (Бандити)', 'Бандити', 'factory_road', 196, -752, {
    ammo: 26,
    money: 240,
    itemId: 'energy_drink',
    itemName: 'Енергетик «Нон-Стоп Зона»',
    itemCount: 1,
    itemCategory: 'water',
  });
  spawnHostile('h_bandit_north2', 'Бугай (Бандити)', 'Бандити', 'factory_road', 208, -740, {
    ammo: 28,
    vogAmmo: 1,
    money: 280,
    itemId: 'medkit_army',
    itemName: 'Армійська аптечка',
    itemCount: 1,
    itemCategory: 'med',
  });
  spawnHostile('h_bandit_tun1', 'Шниря (Бандити)', 'Бандити', 'tunnels', TX + 14, TZ + 22, {
    ammo: 24,
    money: 230,
    itemId: 'battery_pack',
    itemName: 'Літієва батарея',
    itemCount: 1,
    itemCategory: 'battery',
  });
  spawnHostile('h_bandit_tun2', 'Кабан-бандит (Бандити)', 'Бандити', 'tunnels', TX - 10, TZ + 20, {
    ammo: 30,
    money: 260,
    itemId: 'antirad',
    itemName: 'Антирад',
    itemCount: 1,
    itemCategory: 'rad',
  });
  spawnHostile('h_bandit_east1', 'Кріт (Бандити)', 'Бандити', 'east_prom', 1344, -1178, {
    ammo: 28,
    money: 250,
    itemId: 'bandage',
    itemName: 'Бинт стерильний',
    itemCount: 2,
    itemCategory: 'med',
  });
  spawnHostile('h_bandit_east2', 'Ватажок промзони (Бандити)', 'Бандити', 'east_prom', 1352, -1194, {
    ammo: 34,
    vogAmmo: 1,
    money: 380,
    itemId: 'medkit_army',
    itemName: 'Армійська аптечка',
    itemCount: 1,
    itemCategory: 'med',
  });
  // Extra Bandit ambushes across Kolkhoz, ATP & Ozera
  spawnHostile('h_bandit_kolkhoz1', 'Хряк (Бандити)', 'Бандити', 'kolkhoz', -542, 622, {
    ammo: 24,
    money: 240,
    itemId: 'thermos_tea',
    itemName: 'Термос з гарячим чаєм',
    itemCount: 1,
    itemCategory: 'water',
  });
  spawnHostile('h_bandit_atp1', 'Сява (Бандити)', 'Бандити', 'atp', -376, -478, {
    ammo: 26,
    money: 270,
    itemId: 'chem_warmer',
    itemName: 'Хімічна грілка',
    itemCount: 1,
    itemCategory: 'med',
  });
  spawnHostile('h_bandit_atp2', 'Зуб (Бандити)', 'Бандити', 'atp', -392, -490, {
    ammo: 28,
    vogAmmo: 1,
    money: 310,
    itemId: 'medkit_army',
    itemName: 'Армійська аптечка',
    itemCount: 1,
    itemCategory: 'med',
  });

  // Hostile Military («Військові» — Checkpoint Garrison + Strike Patrols)
  spawnHostile('h_mil_cpt', 'Капітан Бондар (Військові)', 'Військові', 'checkpoint', KX + 2.5, KZ + 4.2, {
    ammo: 36,
    vogAmmo: 2,
    money: 450,
    itemId: 'medkit_army',
    itemName: 'Армійська аптечка',
    itemCount: 1,
    itemCategory: 'med',
  });
  spawnHostile('h_mil_s1', 'Рядовий Степанюк (Військові)', 'Військові', 'checkpoint', KX - 5.8, KZ + 4.8, {
    ammo: 28,
    money: 260,
    itemId: 'irp_ration',
    itemName: 'Сухпайок ІРП-У',
    itemCount: 1,
    itemCategory: 'food',
  });
  spawnHostile('h_mil_s2', 'Єфрейтор Коваль (Військові)', 'Військові', 'checkpoint', KX + 9.8, KZ - 5.5, {
    ammo: 30,
    money: 290,
    itemId: 'antirad',
    itemName: 'Антирад',
    itemCount: 1,
    itemCategory: 'rad',
  });
  spawnHostile('h_mil_patrol1', 'Десантник СОП (Військові)', 'Військові', 'highway', -18, 28, {
    ammo: 32,
    vogAmmo: 1,
    money: 330,
    itemId: 'medkit_army',
    itemName: 'Армійська аптечка',
    itemCount: 1,
    itemCategory: 'med',
  });
  spawnHostile('h_mil_patrol2', 'Спецпризначенець «Беркут» (Військові)', 'Військові', 'east_road', 1384, -456, {
    ammo: 36,
    vogAmmo: 1,
    money: 390,
    itemId: 'thermos_tea',
    itemName: 'Термос з гарячим чаєм',
    itemCount: 1,
    itemCategory: 'water',
  });
  spawnHostile('h_mil_patrol3', 'Командир зачистки (Військові)', 'Військові', 'ozera', 758, -1722, {
    ammo: 40,
    vogAmmo: 2,
    money: 480,
    itemId: 'medkit_science',
    itemName: 'Наукова аптечка',
    itemCount: 1,
    itemCategory: 'med',
  });

  // Monolith («Моноліт» — 8 heavily armed fanatics guarding Duga North, Central Pripyat & ChNPP)
  spawnHostile('h_mono_duga1', 'Вартовий «Дуги» (Моноліт)', 'Моноліт', 'radar', RX - 20, RZ - 34, {
    ammo: 32,
    vogAmmo: 1,
    money: 360,
    itemId: 'antirad',
    itemName: 'Антирад',
    itemCount: 1,
    itemCategory: 'rad',
  });
  spawnHostile('h_mono_duga2', 'Проповідник (Моноліт)', 'Моноліт', 'radar', RX + 12, RZ - 36, {
    ammo: 36,
    money: 410,
    itemId: 'medkit_army',
    itemName: 'Армійська аптечка',
    itemCount: 1,
    itemCategory: 'med',
  });
  spawnHostile('h_mono_prip1', 'Боєць «Моноліту» (ДК)', 'Моноліт', 'pripyat', PX - 14, PZ - 16, {
    ammo: 34,
    vogAmmo: 1,
    money: 420,
    itemId: 'medkit_army',
    itemName: 'Армійська аптечка',
    itemCount: 1,
    itemCategory: 'med',
  });
  spawnHostile('h_mono_prip2', 'Фанатик площі (Моноліт)', 'Моноліт', 'pripyat', PX + 12, PZ - 8, {
    ammo: 32,
    money: 390,
    itemId: 'antirad',
    itemName: 'Антирад',
    itemCount: 1,
    itemCategory: 'rad',
  });
  spawnHostile('h_mono_prip3', 'Штурмовик Парку (Моноліт)', 'Моноліт', 'pripyat', PX + 26, PZ - 2, {
    ammo: 38,
    vogAmmo: 2,
    money: 460,
    itemId: 'medkit_science',
    itemName: 'Наукова аптечка',
    itemCount: 1,
    itemCategory: 'med',
  });
  spawnHostile('h_mono_chnpp1', 'Адепт Саркофагу (Моноліт)', 'Моноліт', 'chnpp', CX - 10, CZ + 22, {
    ammo: 40,
    vogAmmo: 2,
    money: 520,
    itemId: 'radioprotector',
    itemName: 'Радіопротектор «Б-190»',
    itemCount: 1,
    itemCategory: 'rad',
  });
  spawnHostile('h_mono_chnpp2', 'Брат Моноліту (ЧАЕС)', 'Моноліт', 'chnpp', CX + 14, CZ + 24, {
    ammo: 40,
    vogAmmo: 2,
    money: 540,
    itemId: 'medkit_science',
    itemName: 'Наукова аптечка',
    itemCount: 1,
    itemCategory: 'med',
  });
  spawnHostile('h_mono_chnpp3', 'Вартовий градирні (Моноліт)', 'Моноліт', 'chnpp', CX + 28, CZ + 10, {
    ammo: 42,
    vogAmmo: 2,
    money: 580,
    itemId: 'medkit_science',
    itemName: 'Наукова аптечка',
    itemCount: 1,
    itemCategory: 'med',
  });

  // 13b. FALLEN STALKER CORPSES
  const addCorpse = (
    id: string,
    label: string,
    faction: FallenCorpseFaction,
    cx: number,
    cz: number,
    rotY: number,
    reward: WorldCorpse['reward']
  ) => {
    const cy = groundHeightAt(cx, cz);
    const mesh = buildFallenCorpse(faction, tex);
    mesh.position.set(cx, cy, cz);
    mesh.rotation.y = rotY;
    scene.add(mesh);
    corpses.push({
      id,
      label,
      faction,
      x: cx,
      y: cy,
      z: cz,
      looted: false,
      mesh,
      reward,
    });
  };

  addCorpse('c_vil1', 'Загиблий одинак біля авто', 'stalker', VX - 4, VZ + 14, 0.7, {
    ammo: 16,
    weaponId: 'toz34',
    itemId: 'bandage',
    itemName: 'Бинт стерильний',
    itemCount: 2,
  });
  addCorpse('c_swamp1', 'Сталкер біля болота', 'stalker', SWX + 46, SWZ + 16, -1.1, {
    ammo: 18,
    weaponId: 'mosin',
    itemId: 'antirad',
    itemName: 'Антирад',
    itemCount: 1,
  });
  addCorpse('c_chk1', 'Боєць біля блокпоста', 'duty', KX - 6, KZ - 2, 0.4, {
    ammo: 24,
    vogAmmo: 1,
    weaponId: 'ak74m',
    itemId: 'medkit_army',
    itemName: 'Армійська аптечка',
    itemCount: 1,
  });
  addCorpse('c_fac1', 'Розвідник «Волі» у цеху', 'freedom', FX - 4, FZ + 5, 2.2, {
    ammo: 24,
    vogAmmo: 2,
    weaponId: 'saiga12',
    itemId: 'tushonka',
    itemName: 'Тушонка «Сніданок сталкера»',
    itemCount: 1,
  });
  addCorpse('c_tun1', 'Труп діггера в тунелі', 'stalker', TX, TZ + 8, -0.4, {
    ammo: 32,
    weaponId: 'ppsh41',
    itemId: 'battery_pack',
    itemName: 'Літієва батарея',
    itemCount: 2,
  });
  addCorpse('c_radar1', 'Радист біля ЗГРЛС «Дуга»', 'freedom', RX + 14, RZ - 6, 1.1, {
    ammo: 34,
    vogAmmo: 2,
    weaponId: 'scarl',
    itemId: 'medkit_science',
    itemName: 'Наукова аптечка',
    itemCount: 1,
  });
  addCorpse('c_prip1', 'Сталкер у ДК «Енергетик» (Прип’ять)', 'freedom', PX - 24, PZ - 10, 0.5, {
    ammo: 36,
    vogAmmo: 2,
    weaponId: 'g36',
    itemId: 'medkit_science',
    itemName: 'Наукова аптечка',
    itemCount: 1,
  });
  addCorpse('c_chnpp1', 'Сталкер біля Саркофагу', 'freedom', CX - 6, CZ + 24, 1.5, {
    ammo: 30,
    vogAmmo: 2,
    weaponId: 'vss',
    itemId: 'artifact_meduza',
    itemName: 'Артефакт «Медуза»',
    itemCount: 1,
  });
  addCorpse('c_cs_swamp', 'Розвідник «Чистого Неба» на трясовині', 'clear_sky', SWX + 20, SWZ + 28, -0.7, {
    ammo: 24,
    money: 280,
    itemId: 'antirad',
    itemName: 'Антирад',
    itemCount: 2,
  });
  addCorpse('c_eco_fac', 'Загиблий лаборант «Вчених»', 'ecologist', FX + 18, FZ - 16, 1.8, {
    ammo: 15,
    money: 420,
    itemId: 'medkit_science',
    itemName: 'Наукова аптечка',
    itemCount: 1,
  });
  addCorpse('c_merc_prip', 'Найманець біля МСЧ-126', 'merc', PX + 68, PZ + 4, -1.2, {
    ammo: 34,
    vogAmmo: 1,
    weaponId: 'm4a1',
    itemId: 'medkit_army',
    itemName: 'Армійська аптечка',
    itemCount: 1,
  });
  addCorpse('c_mil_road', 'Боєць патруля «Військових»', 'military', 1406, 218, 0.4, {
    ammo: 28,
    money: 260,
    itemId: 'irp_ration',
    itemName: 'Сухпайок ІРП-У',
    itemCount: 1,
    itemCategory: 'food',
  });

  // 14. LOOT CRATES
  const addLoot = (
    id: string,
    label: string,
    lx: number,
    lz: number,
    reward: WorldLoot['reward'],
    customY?: number
  ) => {
    const ly = customY ?? groundHeightAt(lx, lz);
    const grp = new THREE.Group();
    grp.position.set(lx, ly, lz);
    const crate = new THREE.Mesh(
      new THREE.BoxGeometry(0.75, 0.45, 0.55),
      new THREE.MeshStandardMaterial({ color: 0x4b5d3f, roughness: 0.72, metalness: 0.25, map: tex.wood })
    );
    crate.position.y = 0.225;
    crate.castShadow = true;
    const latch = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.58), rustMat);
    latch.position.y = 0.25;
    grp.add(crate, latch);
    scene.add(grp);
    loots.push({ id, label, x: lx, y: ly, z: lz, collected: false, mesh: grp, reward });
  };

  const ammoScale = Math.round(24 * lootMult);
  addLoot('l_bunker', 'Припаси в бункері', 4.2, -3.5, { itemId: 'medkit_army', itemName: 'Армійська аптечка', itemCount: 1, ammo: ammoScale }, BY);
  addLoot('l_vil1', 'Ящик у хаті', VX - 17.5, VZ + 10, { itemId: 'tushonka', itemName: 'Тушонка «Сніданок сталкера»', itemCount: 2, ammo: ammoScale, weaponId: 'akm' });
  addLoot('l_vil2', 'Авто-аптечка', VX + 17.5, VZ + 4, { itemId: 'bandage', itemName: 'Бинт стерильний', itemCount: 2, weaponId: 'mp5' });
  addLoot('l_vil3', 'Схрон на горищі', VX + 20, VZ - 20, { itemId: 'water_bottle', itemName: 'Очищена вода', itemCount: 2, vogAmmo: 2, weaponId: 'mossberg500' });
  addLoot('l_chk1', 'Військовий ящик БТР', KX - 4, KZ + 4, { itemId: 'antirad', itemName: 'Антирад', itemCount: 2, ammo: ammoScale + 12, weaponId: 'fnfal' });
  addLoot('l_swamp1', 'Артефакт «Медуза»', SWX - 18, SWZ - 14, { itemId: 'artifact_meduza', itemName: 'Артефакт «Медуза»', itemCount: 1, weaponId: 'g36' });
  addLoot('l_fac1', 'Склад цеху', FX + 3, FZ, { itemId: 'medkit_army', itemName: 'Армійська аптечка', itemCount: 2, ammo: ammoScale + 16, vogAmmo: 2, weaponId: 'spas12' });
  addLoot('l_tun1', 'Ящик у тунелі', TX, TZ + 2, { itemId: 'battery_pack', itemName: 'Літієва батарея', itemCount: 2, ammo: 20, weaponId: 'asval' });
  addLoot('l_radar1', 'Контейнер підстанції «Дуга»', RX + 8, RZ + 14, { itemId: 'medkit_science', itemName: 'Наукова аптечка', itemCount: 2, ammo: ammoScale + 20, vogAmmo: 2, weaponId: 'an94' });
  addLoot('l_prip1', 'Ящик у ДК «Енергетик»', PX - 28, PZ - 10, { itemId: 'medkit_science', itemName: 'Наукова аптечка', itemCount: 2, ammo: ammoScale + 24, vogAmmo: 2, weaponId: 'mosin' });
  addLoot('l_prip2', 'Припаси біля Колеса огляду', PX + 35, PZ - 8, { itemId: 'antirad', itemName: 'Антирад', itemCount: 3, ammo: ammoScale + 15, weaponId: 'vityaz' });
  addLoot('l_free1', 'Ящик бази «Волі»', FBX + 5, FBZ + 6, { itemId: 'energy_drink', itemName: 'Енергетик «Нон-Стоп Зона»', itemCount: 2, ammo: ammoScale, weaponId: 'svu' });

  // Old Bunker Loot Caches (under Factory at FX, OBY = -28, FZ)
  addLoot('l_old_docs', 'Старі документи «Об’єкту-2»', FX + 4.5, FZ + 3, {
    itemId: 'doc_old_bunker',
    itemName: 'Старі документи',
    itemCount: 1,
    itemCategory: 'document',
    money: 450,
  }, OBY);
  addLoot('l_old_artifact', 'Контейнер із рідкісним артефактом', FX - 4.2, FZ + 4, {
    itemId: 'artifact_pulsar',
    itemName: 'Артефакт «Осколок Пульсара»',
    itemCount: 1,
    itemCategory: 'artifact',
    money: 650,
  }, OBY);
  addLoot('l_old_gear', 'Покинуте спорядження (АК-74М)', FX, FZ - 6.5, {
    weaponId: 'ak74m',
    ammo: 45,
    vogAmmo: 2,
    itemId: 'medkit_science',
    itemName: 'Наукова аптечка',
    itemCount: 1,
    itemCategory: 'med',
  }, OBY);
  addLoot('l_old_notes', 'Записи невідомого дослідника', FX + 4.5, FZ, {
    itemId: 'doc_researcher_notes',
    itemName: 'Записи невідомого дослідника',
    itemCount: 1,
    itemCategory: 'document',
    loreUnlock: 'lore_old_bunker',
  }, OBY);

  // Siviy's 3 Strange Artifacts + Collectible Zone Artifacts (Detailed 3D Models via buildArtifactModel)
  const addStrangeArtifact = (
    id: string,
    label: string,
    ax: number,
    az: number,
    variant: Parameters<typeof buildArtifactModel>[0],
    colorHex: number,
    itemId: string,
    money = 350
  ) => {
    const ay = groundHeightAt(ax, az);
    const grp = buildArtifactModel(variant, colorHex);
    grp.position.set(ax, ay + 0.42, az);
    scene.add(grp);
    loots.push({
      id,
      label,
      x: ax,
      y: ay,
      z: az,
      collected: false,
      mesh: grp,
      reward: {
        itemId,
        itemName: label,
        itemCount: 1,
        itemCategory: 'artifact',
        money,
      },
    });
  };
  addStrangeArtifact('l_strange_1', 'Дивний артефакт «Дзеркало»', SWX - 28, SWZ + 12, 'mirror', 0x38bdf8, 'strange_mirror', 350);
  addStrangeArtifact('l_strange_2', 'Дивний артефакт «Чорна Крапля»', TX + 22, TZ - 18, 'drop', 0xa855f7, 'strange_drop', 350);
  addStrangeArtifact('l_strange_3', 'Дивний артефакт «Свіча»', KX + 24, KZ - 20, 'candle', 0xf59e0b, 'strange_candle', 350);

  // Zone Artifacts near anomaly fields
  addStrangeArtifact('l_art_meduza1', 'Артефакт «Медуза»', VX - 30, VZ - 23, 'meduza', 0x38bdf8, 'artifact_meduza', 250);
  addStrangeArtifact('l_art_pulsar1', 'Артефакт «Осколок Пульсара»', FX - 19, FZ + 24, 'pulsar', 0xa3e635, 'artifact_pulsar', 420);
  addStrangeArtifact('l_art_kolobok1', 'Артефакт «Колобок»', SWX + 44, SWZ + 25, 'soul', 0x4ade80, 'artifact_kolobok', 460);
  addStrangeArtifact('l_art_compass1', 'Артефакт «Компас»', RX - 20, RZ + 9, 'pulsar', 0x22d3ee, 'artifact_compass', 780);
  addStrangeArtifact('l_art_heart1', 'Артефакт «Серце Зони»', CX - 10, CZ + 40, 'fireball', 0xf97316, 'artifact_heart', 900);
  addStrangeArtifact('l_art_flash1', 'Артефакт «Спалах»', -1082, -1040, 'flash', 0x38bdf8, 'artifact_flash', 480);
  addStrangeArtifact('l_art_soul1', 'Артефакт «Душа»', -540, 656, 'soul', 0x86efac, 'artifact_soul', 520);
  addStrangeArtifact('l_art_crystal1', 'Артефакт «Кристал»', -394, -516, 'fireball', 0xf97316, 'artifact_crystal', 540);
  addStrangeArtifact('l_art_meduza2', 'Артефакт «Медуза»', PX + 14, PZ + 21, 'meduza', 0x38bdf8, 'artifact_meduza', 250);
  addStrangeArtifact('l_art_compass2', 'Артефакт «Компас»', PX - 15, PZ - 29, 'pulsar', 0x38bdf8, 'artifact_compass', 780);

  // 14b. HIDDEN STASHES (7 схованок по всій 50-км зоні)
  const addStash = (
    id: string,
    label: string,
    sx: number,
    sz: number,
    reward: WorldLoot['reward'],
    customY?: number
  ) => {
    const sy = customY ?? groundHeightAt(sx, sz);
    const grp = new THREE.Group();
    grp.position.set(sx, sy, sz);
    const pack = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.32, 0.42),
      new THREE.MeshStandardMaterial({ color: 0x3f4c36, roughness: 0.85, map: tex.camoFreedom })
    );
    pack.position.y = 0.16;
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.12), rustMat);
    strap.position.y = 0.22;
    grp.add(pack, strap);
    scene.add(grp);
    stashes.push({
      id,
      label,
      x: sx,
      y: sy,
      z: sz,
      revealed: false,
      collected: false,
      mesh: grp,
      reward,
    });
  };

  addStash('st_village', 'Схрон під старим коренем (Село)', VX - 28, VZ - 14, {
    money: 550,
    ammo: 24,
    itemId: 'medkit_army',
    itemName: 'Армійська аптечка',
    itemCount: 1,
  });
  addStash('st_forest', 'Тайник лісника в Рудому лісі', FEX - 24, FEZ + 18, {
    money: 700,
    ammo: 30,
    vogAmmo: 2,
    itemId: 'radioprotector',
    itemName: 'Радіопротектор «Б-190»',
    itemCount: 1,
    itemCategory: 'rad',
  });
  addStash('st_checkpoint', 'Заначка сержанта біля блокпоста', KX + 12, KZ + 14, {
    money: 600,
    ammo: 32,
    itemId: 'antirad',
    itemName: 'Антирад',
    itemCount: 2,
  });
  addStash('st_factory', 'Секретний рюкзак у цеху', FX + 8, FZ - 7, {
    money: 800,
    ammo: 36,
    itemId: 'medkit_science',
    itemName: 'Наукова аптечка',
    itemCount: 1,
    itemCategory: 'med',
  });
  addStash('st_old_bunker', 'Сейфова заначка Старого бункера', FX - 6.5, FZ + 8, {
    money: 950,
    vogAmmo: 3,
    itemId: 'anomaly_battery',
    itemName: 'Аномальний акумулятор',
    itemCount: 1,
    itemCategory: 'battery',
  }, OBY);
  addStash('st_radar', 'Секретний ящик операторів «Дуги»', RX - 28, RZ - 18, {
    money: 1100,
    ammo: 45,
    vogAmmo: 3,
    weaponId: 'm4a1',
    itemId: 'medkit_science',
    itemName: 'Наукова аптечка',
    itemCount: 1,
    itemCategory: 'med',
  });
  addStash('st_pripyat', 'Схрон під Колесом огляду (Прип’ять)', PX + 32, PZ - 20, {
    money: 1350,
    ammo: 50,
    vogAmmo: 3,
    weaponId: 'an94',
    itemId: 'radioprotector',
    itemName: 'Радіопротектор «Б-190»',
    itemCount: 1,
    itemCategory: 'rad',
  });
  addStash('st_chnpp', 'Схрон прориву біля ЧАЕС', CX - 18, CZ + 18, {
    money: 1200,
    ammo: 45,
    vogAmmo: 2,
    itemId: 'artifact_meduza',
    itemName: 'Артефакт «Медуза»',
    itemCount: 1,
    itemCategory: 'artifact',
  });

  // 15. Rain, Winter Snow & Atmospheric Ash Particle Systems
  const rainCount = 900;
  const rainPos = new Float32Array(rainCount * 3);
  for (let i = 0; i < rainCount; i++) {
    rainPos[i * 3] = (Math.random() - 0.5) * 60;
    rainPos[i * 3 + 1] = Math.random() * 24;
    rainPos[i * 3 + 2] = (Math.random() - 0.5) * 60;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  const rainMat = new THREE.PointsMaterial({
    color: 0xaab8c2,
    size: 0.09,
    transparent: true,
    opacity: 0.45,
  });
  const rainSystem = new THREE.Points(rainGeo, rainMat);
  rainSystem.frustumCulled = false;
  scene.add(rainSystem);

  // Winter Snowfall System (1800 crisp drifting flakes around player)
  const snowCanvas = document.createElement('canvas');
  snowCanvas.width = 32;
  snowCanvas.height = 32;
  const sCtx = snowCanvas.getContext('2d');
  if (sCtx) {
    const grad = sCtx.createRadialGradient(16, 16, 1, 16, 16, 15);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.5, 'rgba(235,244,255,0.85)');
    grad.addColorStop(1, 'rgba(235,244,255,0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 32, 32);
  }
  const snowTex = new THREE.CanvasTexture(snowCanvas);
  const snowCount = 1800;
  const snowPos = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount; i++) {
    snowPos[i * 3] = (Math.random() - 0.5) * 68;
    snowPos[i * 3 + 1] = Math.random() * 26;
    snowPos[i * 3 + 2] = (Math.random() - 0.5) * 68;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snowMat = new THREE.PointsMaterial({
    color: 0xf1f7ff,
    size: 0.34,
    map: snowTex,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
  });
  const snowSystem = new THREE.Points(snowGeo, snowMat);
  snowSystem.frustumCulled = false;
  snowSystem.visible = false;
  scene.add(snowSystem);
  extraDisposables.push(snowTex, snowGeo, snowMat);

  const ashCount = 320;
  const ashPos = new Float32Array(ashCount * 3);
  for (let i = 0; i < ashCount; i++) {
    ashPos[i * 3] = (Math.random() - 0.5) * 70;
    ashPos[i * 3 + 1] = Math.random() * 12;
    ashPos[i * 3 + 2] = (Math.random() - 0.5) * 70;
  }
  const ashGeo = new THREE.BufferGeometry();
  ashGeo.setAttribute('position', new THREE.BufferAttribute(ashPos, 3));
  const ashMat = new THREE.PointsMaterial({
    color: 0xd6cdb8,
    size: 0.11,
    transparent: true,
    opacity: 0.42,
  });
  const ashSystem = new THREE.Points(ashGeo, ashMat);
  ashSystem.frustumCulled = false;
  scene.add(ashSystem);

  let appliedSeason: SeasonId | null = null;
  const setSeasonVisuals = (season: SeasonId) => {
    if (appliedSeason === season) return;
    appliedSeason = season;

    if (season === 'winter') {
      terrainMat.map = tex.terrainSnow;
      terrainMat.color.setHex(0xffffff);
      terrainMat.roughness = 0.86;
      terrainMat.bumpScale = 0.14;
      terrainMat.needsUpdate = true;

      dirtTrailMat.map = trailSnowTex;
      dirtTrailMat.color.setHex(0xd6e2ec);
      dirtTrailMat.needsUpdate = true;

      asphaltMat.color.setHex(0x88949e);
      pineLeafMat.color.setHex(0x9cb5a8);
      birchCrownA.visible = false;
      birchCrownB.visible = false;
      redTufts.visible = false;
      shrubMesh.visible = false;
      tallBushMesh.visible = false;
      fernMesh.visible = false;
      grassTuftMesh.visible = false;
      reedMat.color.setHex(0x8e8368);
      cattailMat.color.setHex(0x4e3c2c);
      rockMat.color.setHex(0xc8d2da);
      swampWaterMat.color.setHex(0xa8becd);
      swampWaterMat.roughness = 0.08;
    } else if (season === 'autumn') {
      terrainMat.map = tex.terrain;
      terrainMat.color.setHex(0x9a7d55);
      terrainMat.roughness = 0.95;
      terrainMat.bumpScale = 0.12;
      terrainMat.needsUpdate = true;

      dirtTrailMat.map = trailTex;
      dirtTrailMat.color.setHex(0x5b4a36);
      dirtTrailMat.needsUpdate = true;

      asphaltMat.color.setHex(0x3b3e3d);
      pineLeafMat.color.setHex(0x36472a);
      birchLeafMat.color.setHex(0xb88635);
      redLeafMat.color.setHex(0x944322);
      shrubMat.color.setHex(0x75522b);
      tallBushMat.color.setHex(0x7d5328);
      fernMat.color.setHex(0x7a622a);
      grassTuftMat.color.setHex(0x85753d);
      reedMat.color.setHex(0x8c7b45);
      cattailMat.color.setHex(0x4a3423);
      birchCrownA.visible = true;
      birchCrownB.visible = true;
      redTufts.visible = true;
      shrubMesh.visible = true;
      tallBushMesh.visible = true;
      fernMesh.visible = true;
      grassTuftMesh.visible = true;
      rockMat.color.setHex(0x565a53);
      swampWaterMat.color.setHex(0x212c24);
      swampWaterMat.roughness = 0.12;
    } else if (season === 'spring') {
      terrainMat.map = tex.terrain;
      terrainMat.color.setHex(0x7e9468);
      terrainMat.roughness = 0.95;
      terrainMat.bumpScale = 0.12;
      terrainMat.needsUpdate = true;

      dirtTrailMat.map = trailTex;
      dirtTrailMat.color.setHex(0x575041);
      dirtTrailMat.needsUpdate = true;

      asphaltMat.color.setHex(0x3b3e3d);
      pineLeafMat.color.setHex(0x2e4526);
      birchLeafMat.color.setHex(0x72853e);
      redLeafMat.color.setHex(0x6c4c2c);
      shrubMat.color.setHex(0x556433);
      tallBushMat.color.setHex(0x536b32);
      fernMat.color.setHex(0x4c702d);
      grassTuftMat.color.setHex(0x647e39);
      reedMat.color.setHex(0x567238);
      cattailMat.color.setHex(0x4a3423);
      birchCrownA.visible = true;
      birchCrownB.visible = true;
      redTufts.visible = true;
      shrubMesh.visible = true;
      tallBushMesh.visible = true;
      fernMesh.visible = true;
      grassTuftMesh.visible = true;
      rockMat.color.setHex(0x565a53);
      swampWaterMat.color.setHex(0x1f3028);
      swampWaterMat.roughness = 0.12;
    } else {
      terrainMat.map = tex.terrain;
      terrainMat.color.setHex(0x868c74);
      terrainMat.roughness = 0.95;
      terrainMat.bumpScale = 0.12;
      terrainMat.needsUpdate = true;

      dirtTrailMat.map = trailTex;
      dirtTrailMat.color.setHex(0x5c5546);
      dirtTrailMat.needsUpdate = true;

      asphaltMat.color.setHex(0x3b3e3d);
      pineLeafMat.color.setHex(0x2a3b24);
      birchLeafMat.color.setHex(0x5c6334);
      redLeafMat.color.setHex(0x733b22);
      shrubMat.color.setHex(0x4c4a2b);
      tallBushMat.color.setHex(0x415229);
      fernMat.color.setHex(0x3a5425);
      grassTuftMat.color.setHex(0x4e5c31);
      reedMat.color.setHex(0x485c32);
      cattailMat.color.setHex(0x4a3423);
      birchCrownA.visible = true;
      birchCrownB.visible = true;
      redTufts.visible = true;
      shrubMesh.visible = true;
      tallBushMesh.visible = true;
      fernMesh.visible = true;
      grassTuftMesh.visible = true;
      rockMat.color.setHex(0x565a53);
      swampWaterMat.color.setHex(0x1e2c22);
      swampWaterMat.roughness = 0.12;
    }
  };
  setSeasonVisuals('summer');

  return {
    colliders,
    shelterZones,
    surfaceZones,
    sleepZones,
    campfireCoords,
    npcs,
    hostiles,
    dogs,
    mutants,
    corpses,
    anomalies,
    loots,
    stashes,
    radZones,
    hatches,
    campfireLights,
    beaconMeshes,
    chnppGlowGroup,
    siviyNoteMesh,
    rainSystem,
    snowSystem,
    ashSystem,
    playerDog,
    bunkerStashBox,
    setSeasonVisuals,
    dispose: () => {
      terrainGeo.dispose();
      terrainMat.dispose();
      concreteMat.dispose();
      brickMat.dispose();
      rustMat.dispose();
      woodMat.dispose();
      asphaltMat.dispose();
      radSignMat.dispose();
      barkMat.dispose();
      birchBarkMat.dispose();
      deadWoodMat.dispose();
      pineLeafMat.dispose();
      birchLeafMat.dispose();
      redLeafMat.dispose();
      rockMat.dispose();
      shrubMat.dispose();
      tallBushMat.dispose();
      fernMat.dispose();
      grassTuftMat.dispose();
      reedMat.dispose();
      cattailMat.dispose();
      pineTrunkGeo.dispose();
      pineTier1Geo.dispose();
      pineTier2Geo.dispose();
      pineTier3Geo.dispose();
      deadTrunkGeo.dispose();
      deadBranchLGeo.dispose();
      deadBranchRGeo.dispose();
      redTuftGeo.dispose();
      birchTrunkGeo.dispose();
      birchBranchLGeo.dispose();
      birchBranchRGeo.dispose();
      birchBranchTopGeo.dispose();
      birchCanopyA.dispose();
      birchCanopyB.dispose();
      rockGeo.dispose();
      logGeo.dispose();
      stumpGeo.dispose();
      shrubGeo.dispose();
      tallBushGeo.dispose();
      fernGeo.dispose();
      grassTuftGeo.dispose();
      reedGeo.dispose();
      cattailHeadGeo.dispose();
      rainGeo.dispose();
      rainMat.dispose();
      ashGeo.dispose();
      ashMat.dispose();
      dirtTrailMat.dispose();
      for (const item of extraDisposables) {
        item.dispose();
      }
    },
  };
}
