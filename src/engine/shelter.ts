export type ShelterKind =
  | 'bunker'
  | 'house'
  | 'factory'
  | 'tunnel'
  | 'booth'
  | 'canopy';

export type ShelterProtection = 'full' | 'partial';

export interface ShelterPoint {
  x: number;
  z: number;
}

export interface ShelterZone {
  id: string;
  name: string;
  kind: ShelterKind;
  protection: ShelterProtection;
  cx: number;
  cz: number;
  halfW: number;
  halfD: number;
  rotY: number;
  minY: number;
  maxY: number;
  doorOutside: ShelterPoint;
  doorInside: ShelterPoint;
  slots: ShelterPoint[];
}

export interface ShelterRecognitionResult {
  inShelter: boolean;
  shelter: ShelterZone | null;
  protection: ShelterProtection | null;
  damageMultiplier: number;
}

export interface NearestShelterResult {
  shelter: ShelterZone;
  distance: number;
  targetX: number;
  targetZ: number;
}

export type NpcShelterAiState =
  | 'idle'
  | 'seeking_perimeter'
  | 'seeking_door'
  | 'entering_shelter'
  | 'sheltered'
  | 'exiting_shelter'
  | 'returning_home';

/**
 * Forward Y-rotation (Three.js right-handed R_y(rotY)):
 * worldX = cx + lx * cos(rotY) + lz * sin(rotY)
 * worldZ = cz - lx * sin(rotY) + lz * cos(rotY)
 */
export function localToWorldXZ(
  lx: number,
  lz: number,
  cx: number,
  cz: number,
  rotY: number
): ShelterPoint {
  if (rotY === 0) {
    return { x: cx + lx, z: cz + lz };
  }
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  return {
    x: cx + lx * cos + lz * sin,
    z: cz - lx * sin + lz * cos,
  };
}

/**
 * Inverse Y-rotation R_y(-rotY):
 * lx = dx * cos(rotY) - dz * sin(rotY)
 * lz = dx * sin(rotY) + dz * cos(rotY)
 */
export function worldToLocalXZ(
  wx: number,
  wz: number,
  cx: number,
  cz: number,
  rotY: number,
  out: ShelterPoint
): ShelterPoint {
  const dx = wx - cx;
  const dz = wz - cz;
  if (rotY === 0) {
    out.x = dx;
    out.z = dz;
    return out;
  }
  const cos = Math.cos(rotY);
  const sin = Math.sin(rotY);
  out.x = dx * cos - dz * sin;
  out.z = dx * sin + dz * cos;
  return out;
}

export function createHouseShelter(
  id: string,
  name: string,
  cx: number,
  cz: number,
  gy: number,
  rotY: number
): ShelterZone {
  return {
    id,
    name,
    kind: 'house',
    protection: 'full',
    cx,
    cz,
    halfW: 3.65,
    halfD: 3.35,
    rotY,
    minY: gy - 0.6,
    maxY: gy + 3.85,
    doorOutside: localToWorldXZ(0, 5.1, cx, cz, rotY),
    doorInside: localToWorldXZ(0, 1.85, cx, cz, rotY),
    slots: [
      localToWorldXZ(-0.1, -1.45, cx, cz, rotY),
      localToWorldXZ(0.45, 0.35, cx, cz, rotY),
      localToWorldXZ(-1.55, 1.05, cx, cz, rotY),
      localToWorldXZ(1.85, 1.35, cx, cz, rotY),
    ],
  };
}

export function isPointInsideShelter(
  x: number,
  y: number,
  z: number,
  sz: ShelterZone
): boolean {
  if (y < sz.minY || y > sz.maxY) return false;
  const dx = x - sz.cx;
  const dz = z - sz.cz;
  let lx = dx;
  let lz = dz;
  if (sz.rotY !== 0) {
    const cos = Math.cos(sz.rotY);
    const sin = Math.sin(sz.rotY);
    lx = dx * cos - dz * sin;
    lz = dx * sin + dz * cos;
  }
  return Math.abs(lx) <= sz.halfW && Math.abs(lz) <= sz.halfD;
}

export function recognizeShelterAt(
  x: number,
  y: number,
  z: number,
  shelters: ShelterZone[],
  out?: ShelterRecognitionResult
): ShelterRecognitionResult {
  const res: ShelterRecognitionResult = out ?? {
    inShelter: false,
    shelter: null,
    protection: null,
    damageMultiplier: 1,
  };
  let best: ShelterZone | null = null;
  let bestArea = Infinity;

  for (let i = 0; i < shelters.length; i++) {
    const sz = shelters[i];
    if (!isPointInsideShelter(x, y, z, sz)) continue;
    const area = sz.halfW * sz.halfD;
    if (!best) {
      best = sz;
      bestArea = area;
    } else if (sz.protection === 'full' && best.protection === 'partial') {
      best = sz;
      bestArea = area;
    } else if (sz.protection === best.protection && area < bestArea) {
      best = sz;
      bestArea = area;
    }
  }

  if (!best) {
    res.inShelter = false;
    res.shelter = null;
    res.protection = null;
    res.damageMultiplier = 1;
  } else {
    res.inShelter = true;
    res.shelter = best;
    res.protection = best.protection;
    res.damageMultiplier = best.protection === 'full' ? 0 : 0.35;
  }
  return res;
}

function getVerticalLayer(y: number): 'old_bunker' | 'start_bunker' | 'surface' {
  if (y <= -21) return 'old_bunker';
  if (y < -5) return 'start_bunker';
  return 'surface';
}

export function findNearestShelter(
  x: number,
  y: number,
  z: number,
  shelters: ShelterZone[],
  preferFull = true
): NearestShelterResult | null {
  const layer = getVerticalLayer(y);
  let bestFull: ShelterZone | null = null;
  let bestFullDist = Infinity;
  let bestAny: ShelterZone | null = null;
  let bestAnyDist = Infinity;

  for (let i = 0; i < shelters.length; i++) {
    const sz = shelters[i];
    const szLayer = getVerticalLayer((sz.minY + sz.maxY) * 0.5);
    if (szLayer !== layer) continue;

    const inside = isPointInsideShelter(x, y, z, sz);
    const d = inside
      ? 0
      : Math.hypot(x - sz.doorOutside.x, z - sz.doorOutside.z);

    if (d < bestAnyDist) {
      bestAny = sz;
      bestAnyDist = d;
    }
    if (sz.protection === 'full' && d < bestFullDist) {
      bestFull = sz;
      bestFullDist = d;
    }
  }

  const chosen = preferFull && bestFull ? bestFull : bestAny;
  if (!chosen) return null;
  const dist = preferFull && bestFull ? bestFullDist : bestAnyDist;
  const insideChosen = dist === 0;
  return {
    shelter: chosen,
    distance: dist,
    targetX: insideChosen ? x : chosen.doorOutside.x,
    targetZ: insideChosen ? z : chosen.doorOutside.z,
  };
}

const _tmpLocalA: ShelterPoint = { x: 0, z: 0 };
const _tmpLocalB: ShelterPoint = { x: 0, z: 0 };

/**
 * Checks whether segment (ax, az) -> (bx, bz) intersects the shelter's
 * oriented rectangle (expanded by `margin`). Used so NPCs steer around
 * side/back walls to reach the doorway instead of walking through walls.
 */
export function doesSegmentCrossShelterBox(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  sz: ShelterZone,
  margin = 0.65
): boolean {
  worldToLocalXZ(ax, az, sz.cx, sz.cz, sz.rotY, _tmpLocalA);
  worldToLocalXZ(bx, bz, sz.cx, sz.cz, sz.rotY, _tmpLocalB);

  const minX = -(sz.halfW + margin);
  const maxX = sz.halfW + margin;
  const minZ = -(sz.halfD + margin);
  const maxZ = sz.halfD + margin;

  // Slab / Liang-Barsky 2D segment-vs-AABB test in shelter local space
  const dx = _tmpLocalB.x - _tmpLocalA.x;
  const dz = _tmpLocalB.z - _tmpLocalA.z;
  let t0 = 0;
  let t1 = 1;

  const clips: Array<[number, number]> = [
    [-dx, _tmpLocalA.x - minX],
    [dx, maxX - _tmpLocalA.x],
    [-dz, _tmpLocalA.z - minZ],
    [dz, maxZ - _tmpLocalA.z],
  ];

  for (let i = 0; i < 4; i++) {
    const p = clips[i][0];
    const q = clips[i][1];
    if (Math.abs(p) < 1e-6) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
    }
  }
  return t0 <= t1;
}

/**
 * Computes an exterior corner waypoint beside the doorway face so an NPC
 * behind or beside a closed building walks cleanly around the corner to `doorOutside`.
 */
export function computePerimeterCornerForShelter(
  fromX: number,
  fromZ: number,
  sz: ShelterZone
): ShelterPoint {
  worldToLocalXZ(fromX, fromZ, sz.cx, sz.cz, sz.rotY, _tmpLocalA);
  worldToLocalXZ(
    sz.doorOutside.x,
    sz.doorOutside.z,
    sz.cx,
    sz.cz,
    sz.rotY,
    _tmpLocalB
  );

  const sideSign = _tmpLocalA.x >= 0 ? 1 : -1;
  const doorFaceZ =
    Math.abs(_tmpLocalB.z) >= Math.abs(_tmpLocalB.x)
      ? (_tmpLocalB.z >= 0 ? sz.halfD + 1.55 : -(sz.halfD + 1.55))
      : _tmpLocalB.z;
  const sideX = sideSign * (sz.halfW + 1.55);

  return localToWorldXZ(sideX, doorFaceZ, sz.cx, sz.cz, sz.rotY);
}
