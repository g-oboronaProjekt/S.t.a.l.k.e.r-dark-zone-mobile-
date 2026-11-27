import * as THREE from 'three';
import { WEAPONS, sanitizeAttachmentsForWeapon } from '../data/gameData';
import { GrenadeId, MeleeId, WeaponAttachments, WeaponId } from '../types/game';
import { ZoneTexturePack } from './textures';

export interface ViewWeaponRig {
  root: THREE.Group;
  weaponPivot: THREE.Group;
  magGroup: THREE.Group;
  magExtGroup: THREE.Group;
  boltGroup: THREE.Group;
  muzzlePoint: THREE.Object3D;
  muzzleFlash: THREE.Mesh;
  dovetailGroup: THREE.Group;
  opticSpcuGroup: THREE.Group;
  opticAcogGroup: THREE.Group;
  opticKobraGroup: THREE.Group;
  opticNightGroup: THREE.Group;
  opticOkp7Group: THREE.Group;
  suppressorGroup: THREE.Group;
  compensatorGroup: THREE.Group;
  heavySuppGroup: THREE.Group;
  glGroup: THREE.Group;
  gripGroup: THREE.Group;
  laserGroup: THREE.Group;
  flashlightGroup: THREE.Group;
  setAttachments: (att: WeaponAttachments) => void;
}

export interface ArticulatedActor {
  root: THREE.Group;
  head: THREE.Object3D;
  leftArm?: THREE.Object3D;
  rightArm?: THREE.Object3D;
  leftLeg: THREE.Object3D;
  rightLeg: THREE.Object3D;
  backLeftLeg?: THREE.Object3D;
  backRightLeg?: THREE.Object3D;
  tailPivot?: THREE.Object3D;
  muzzleFlash?: THREE.Mesh;
}

export type NpcModelVariant =
  | 'loner'
  | 'freedom'
  | 'duty'
  | 'cobra'
  | 'siviy'
  | 'clear_sky'
  | 'ecologist'
  | 'military'
  | 'merc'
  | 'bandit'
  | 'monolith';

export type ArtifactVariant =
  | 'meduza'
  | 'pulsar'
  | 'mirror'
  | 'drop'
  | 'candle'
  | 'fireball'
  | 'soul'
  | 'flash';

function makeMat(
  color: number,
  roughness: number,
  metalness: number,
  map?: THREE.Texture
): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    map: map ?? null,
  });
}

export function buildArtifactModel(
  variant: ArtifactVariant,
  overrideColor?: number
): THREE.Group {
  const group = new THREE.Group();

  const palette: Record<ArtifactVariant, { core: number; accent: number; ring: number }> = {
    meduza: { core: 0x38bdf8, accent: 0xbae6fd, ring: 0x0ea5e9 },
    pulsar: { core: 0x22d3ee, accent: 0xfef08a, ring: 0x06b6d4 },
    mirror: { core: 0xc4b5fd, accent: 0xf8fafc, ring: 0x8b5cf6 },
    drop: { core: 0x991b1b, accent: 0xf97316, ring: 0x450a0a },
    candle: { core: 0xf59e0b, accent: 0xfef3c7, ring: 0xea580c },
    fireball: { core: 0xef4444, accent: 0xfacc15, ring: 0xdc2626 },
    soul: { core: 0x4ade80, accent: 0xd9f99d, ring: 0x16a34a },
    flash: { core: 0x60a5fa, accent: 0xe0f2fe, ring: 0x2563eb },
  };
  const pal = palette[variant];
  const coreColor = overrideColor ?? pal.core;

  const coreMat = new THREE.MeshStandardMaterial({
    color: coreColor,
    emissive: coreColor,
    emissiveIntensity: 2.1,
    roughness: 0.14,
    metalness: 0.35,
  });
  const shellMat = new THREE.MeshStandardMaterial({
    color: pal.accent,
    emissive: pal.ring,
    emissiveIntensity: 0.85,
    roughness: 0.22,
    metalness: 0.65,
    transparent: true,
    opacity: 0.86,
  });
  const ringMat = new THREE.MeshStandardMaterial({
    color: pal.ring,
    emissive: pal.ring,
    emissiveIntensity: 1.4,
    roughness: 0.28,
    metalness: 0.72,
  });

  // Core geometry differs cleanly per artifact family
  let coreGeo: THREE.BufferGeometry;
  if (variant === 'meduza' || variant === 'soul') {
    coreGeo = new THREE.DodecahedronGeometry(0.18, 0);
  } else if (variant === 'drop') {
    coreGeo = new THREE.OctahedronGeometry(0.2, 1);
  } else if (variant === 'candle') {
    coreGeo = new THREE.ConeGeometry(0.13, 0.36, 7);
  } else if (variant === 'mirror') {
    coreGeo = new THREE.OctahedronGeometry(0.22, 0);
  } else {
    coreGeo = new THREE.IcosahedronGeometry(0.19, 1);
  }
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.castShadow = true;
  group.add(coreMesh);

  // Outer faceted crystal spurs / tendril nodes
  const orbitGroup = new THREE.Group();
  const spurCount = variant === 'meduza' ? 6 : variant === 'fireball' ? 8 : 5;
  for (let i = 0; i < spurCount; i++) {
    const ang = (i / spurCount) * Math.PI * 2;
    const spur = new THREE.Mesh(
      variant === 'meduza'
        ? new THREE.CapsuleGeometry(0.035, 0.18, 4, 6)
        : new THREE.OctahedronGeometry(0.068, 0),
      shellMat
    );
    const rad = variant === 'fireball' ? 0.24 : 0.28;
    spur.position.set(
      Math.cos(ang) * rad,
      Math.sin(ang * 2) * 0.08,
      Math.sin(ang) * rad
    );
    spur.rotation.set(ang * 0.6, ang, Math.PI * 0.35);
    orbitGroup.add(spur);
  }
  group.add(orbitGroup);

  // Twin tilted anomalous gyro-rings
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.018, 8, 28), ringMat);
  ringA.rotation.set(Math.PI / 3, 0.4, 0);
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.014, 8, 24), shellMat);
  ringB.rotation.set(-Math.PI / 2.6, -0.5, 0.4);
  group.add(ringA, ringB);

  // Soft volumetric glow halo
  const halo = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 12, 12),
    new THREE.MeshBasicMaterial({
      color: coreColor,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    })
  );
  group.add(halo);

  group.userData.isArtifact = true;
  group.userData.coreMesh = coreMesh;
  group.userData.orbitGroup = orbitGroup;
  group.userData.ringA = ringA;
  group.userData.ringB = ringB;
  return group;
}

export function buildGrenadeModel(kind: GrenadeId): THREE.Group {
  const group = new THREE.Group();
  const darkMetal = makeMat(0x2a2d30, 0.42, 0.8);
  const brass = makeMat(0xb8943a, 0.35, 0.85);
  const oliveF1 = makeMat(0x3a472a, 0.68, 0.18);
  const oliveRgd = makeMat(0x4a5934, 0.56, 0.25);
  const rgnCap = makeMat(0x1f2224, 0.72, 0.15);

  if (kind === 'f1') {
    // Segmented F-1 "Pineapple" defensive grenade
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), oliveF1);
    body.scale.set(0.88, 1.24, 0.88);
    group.add(body);
    // Waffle rib rings
    for (let r = -1; r <= 1; r++) {
      const band = new THREE.Mesh(
        new THREE.TorusGeometry(0.048 - Math.abs(r) * 0.006, 0.006, 5, 10),
        oliveF1
      );
      band.rotation.x = Math.PI / 2;
      band.position.y = r * 0.025;
      group.add(band);
    }
    for (let v = 0; v < 4; v++) {
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.005, 4, 10), oliveF1);
      rib.scale.set(0.88, 1.24, 0.88);
      rib.rotation.y = (v * Math.PI) / 4;
      group.add(rib);
    }
  } else if (kind === 'rgd5') {
    // Smooth RGD-5 offensive grenade with crimped seam
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 10), oliveRgd);
    body.scale.set(0.9, 1.18, 0.9);
    const seam = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.004, 6, 16), oliveRgd);
    seam.rotation.x = Math.PI / 2;
    group.add(body, seam);
  } else {
    // RGN-6 compact percussion grenade
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.049, 12, 10), oliveRgd);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.05, 0.028, 12), rgnCap);
    collar.position.y = 0.028;
    group.add(body, collar);
  }

  // UZRG-M fuse assembly + spoon lever + safety pin ring
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.042, 10), brass);
  neck.position.y = 0.075;
  const fuseHead = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.018, 0.032), darkMetal);
  fuseHead.position.y = 0.095;
  const spoon = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.088, 0.007), oliveRgd);
  spoon.position.set(0, 0.048, 0.046);
  spoon.rotation.x = -0.2;
  const pinRing = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.0025, 6, 12), brass);
  pinRing.position.set(0.022, 0.092, 0);
  pinRing.rotation.y = Math.PI / 2;
  group.add(neck, fuseHead, spoon, pinRing);

  return group;
}

export function buildViewWeapon(
  weaponId: WeaponId,
  tex: ZoneTexturePack
): ViewWeaponRig {
  const root = new THREE.Group();
  const weaponPivot = new THREE.Group();
  root.add(weaponPivot);

  const gunMetal = makeMat(0x2e3237, 0.34, 0.86, tex.gunMetal);
  const darkSteel = makeMat(0x1a1c20, 0.28, 0.9, tex.gunMetal);
  const brightSteel = makeMat(0x6c7279, 0.26, 0.92, tex.gunMetal);
  const polymer = makeMat(0x1c1e21, 0.76, 0.08, tex.polymer);
  const plumPolymer = makeMat(0x2d1f26, 0.65, 0.1, tex.polymer);
  const bakelite = makeMat(0x71361c, 0.52, 0.06);
  const wood = makeMat(0x5e3c22, 0.7, 0.04, tex.wood);
  const laminateWood = makeMat(0x704728, 0.64, 0.05, tex.wood);
  const brass = makeMat(0xc59b38, 0.32, 0.88);
  const shellRed = makeMat(0x992323, 0.58, 0.08);
  const sleeveMat = makeMat(0x3a4232, 0.88, 0.02, tex.camoFreedom);
  const gloveMat = makeMat(0x1d1d1b, 0.84, 0.05);

  const magGroup = new THREE.Group();
  const magExtGroup = new THREE.Group();
  const boltGroup = new THREE.Group();
  const dovetailGroup = new THREE.Group();
  const opticSpcuGroup = new THREE.Group();
  const opticAcogGroup = new THREE.Group();
  const opticKobraGroup = new THREE.Group();
  const opticNightGroup = new THREE.Group();
  const opticOkp7Group = new THREE.Group();
  const suppressorGroup = new THREE.Group();
  const compensatorGroup = new THREE.Group();
  const heavySuppGroup = new THREE.Group();
  const glGroup = new THREE.Group();
  const gripGroup = new THREE.Group();
  const laserGroup = new THREE.Group();
  const flashlightGroup = new THREE.Group();
  const muzzlePoint = new THREE.Object3D();

  // First-person stalker forearms & tactile gloves
  const rightArm = new THREE.Group();
  const rSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.36, 10), sleeveMat);
  rSleeve.rotation.x = Math.PI / 2;
  rSleeve.position.set(0.11, -0.14, 0.24);
  rSleeve.rotation.y = -0.35;
  const rGlove = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.072, 0.09), gloveMat);
  rGlove.position.set(0.015, -0.085, 0.08);
  rightArm.add(rSleeve, rGlove);
  weaponPivot.add(rightArm);

  const leftArm = new THREE.Group();
  const lSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.046, 0.38, 10), sleeveMat);
  lSleeve.rotation.x = Math.PI / 2;
  lSleeve.position.set(-0.14, -0.14, 0.05);
  lSleeve.rotation.y = 0.52;
  const lGlove = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.065, 0.095), gloveMat);
  lGlove.position.set(-0.01, -0.055, -0.14);
  leftArm.add(lSleeve, lGlove);
  weaponPivot.add(leftArm);

  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: 0.72,
  });
  const nvLensMat = new THREE.MeshPhysicalMaterial({
    color: 0x4ade80,
    emissive: 0x166534,
    emissiveIntensity: 0.9,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.78,
  });

  if (weaponId === 'pm') {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.036, 0.185), darkSteel);
    frame.position.set(0, -0.01, -0.045);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.108, 0.049), bakelite);
    grip.position.set(0, -0.072, 0.02);
    grip.rotation.x = 0.24;
    const gripMedallion = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.038, 8), darkSteel);
    gripMedallion.rotation.z = Math.PI / 2;
    gripMedallion.position.set(0, -0.068, 0.02);
    const triggerGuard = new THREE.Mesh(new THREE.TorusGeometry(0.017, 0.0038, 6, 12), darkSteel);
    triggerGuard.position.set(0, -0.036, -0.025);
    triggerGuard.rotation.y = Math.PI / 2;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.17, 12), brightSteel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.014, -0.055);

    const slide = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.034, 0.19), gunMetal);
    slide.position.set(0, 0.017, -0.045);
    const ejectorPort = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.012, 0.034), darkSteel);
    ejectorPort.position.set(0.016, 0.024, -0.04);
    for (let s = 0; s < 5; s++) {
      const serr = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.022, 0.004), darkSteel);
      serr.position.set(0, 0.017, 0.015 + s * 0.007);
      boltGroup.add(serr);
    }
    const rearSight = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.009, 0.011), darkSteel);
    rearSight.position.set(0, 0.036, 0.038);
    const frontSight = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.009, 0.011), darkSteel);
    frontSight.position.set(0, 0.036, -0.125);
    boltGroup.add(slide, ejectorPort, rearSight, frontSight);

    const mag = new THREE.Mesh(new THREE.BoxGeometry(0.023, 0.095, 0.037), darkSteel);
    mag.position.set(0, -0.074, 0.022);
    mag.rotation.x = 0.24;
    const magFloor = new THREE.Mesh(new THREE.BoxGeometry(0.027, 0.012, 0.042), polymer);
    magFloor.position.set(0, -0.12, 0.034);
    magFloor.rotation.x = 0.24;
    magGroup.add(mag, magFloor);

    const suppTube = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.15, 14), darkSteel);
    suppTube.rotation.x = Math.PI / 2;
    suppTube.position.set(0, 0.015, -0.215);
    suppressorGroup.add(suppTube);

    const heavyTube = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.18, 16), gunMetal);
    heavyTube.rotation.x = Math.PI / 2;
    heavyTube.position.set(0, 0.015, -0.23);
    heavySuppGroup.add(heavyTube);

    const laserBox = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 0.048), darkSteel);
    laserBox.position.set(0, -0.028, -0.095);
    const laserBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0014, 0.0014, 4.5, 6),
      new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.45 })
    );
    laserBeam.rotation.x = Math.PI / 2;
    laserBeam.position.set(0, -0.028, -2.35);
    laserGroup.add(laserBox, laserBeam);

    const flBox = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.01, 0.056, 10), darkSteel);
    flBox.rotation.x = Math.PI / 2;
    flBox.position.set(0, -0.03, -0.095);
    const flLens = new THREE.Mesh(
      new THREE.CircleGeometry(0.009, 10),
      new THREE.MeshBasicMaterial({ color: 0xfff8dc })
    );
    flLens.position.set(0, -0.03, -0.124);
    flashlightGroup.add(flBox, flLens);

    muzzlePoint.position.set(0, 0.016, -0.15);
    weaponPivot.add(
      frame,
      grip,
      gripMedallion,
      triggerGuard,
      barrel,
      boltGroup,
      magGroup,
      suppressorGroup,
      heavySuppGroup,
      laserGroup,
      flashlightGroup,
      muzzlePoint
    );
  } else if (weaponId === 'obrez') {
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.075, 0.16), wood);
    grip.position.set(0, -0.042, 0.09);
    grip.rotation.x = 0.38;
    const gripCap = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.068, 0.024), darkSteel);
    gripCap.position.set(0, -0.076, 0.16);
    gripCap.rotation.x = 0.38;

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.056, 0.13), gunMetal);
    receiver.position.set(0, -0.005, -0.015);
    const triggerGuard = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 12), darkSteel);
    triggerGuard.position.set(0, -0.045, 0.015);
    triggerGuard.rotation.y = Math.PI / 2;
    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.012, 0.055), darkSteel);
    lever.position.set(0, 0.028, 0.025);

    const hammerL = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.028, 0.018), darkSteel);
    hammerL.position.set(-0.016, 0.032, 0.025);
    hammerL.rotation.x = -0.35;
    const hammerR = hammerL.clone();
    hammerR.position.x = 0.016;
    boltGroup.add(hammerL, hammerR);

    magGroup.position.set(0, -0.006, -0.08);
    const barrelL = new THREE.Mesh(new THREE.CylinderGeometry(0.0135, 0.0145, 0.36, 14), darkSteel);
    barrelL.rotation.x = Math.PI / 2;
    barrelL.position.set(-0.0145, 0.02, -0.175);
    const barrelR = new THREE.Mesh(new THREE.CylinderGeometry(0.0135, 0.0145, 0.36, 14), darkSteel);
    barrelR.rotation.x = Math.PI / 2;
    barrelR.position.set(0.0145, 0.02, -0.175);
    const centerRib = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.012, 0.35), gunMetal);
    centerRib.position.set(0, 0.03, -0.175);
    const frontBead = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 8), brass);
    frontBead.position.set(0, 0.039, -0.34);
    const forend = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.036, 0.17), wood);
    forend.position.set(0, -0.004, -0.12);

    const shellL = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.055, 10), shellRed);
    shellL.rotation.x = Math.PI / 2;
    shellL.position.set(-0.0145, 0.02, 0.018);
    const shellR = shellL.clone();
    shellR.position.x = 0.0145;
    const brassL = new THREE.Mesh(new THREE.CylinderGeometry(0.0115, 0.0115, 0.014, 10), brass);
    brassL.rotation.x = Math.PI / 2;
    brassL.position.set(-0.0145, 0.02, 0.045);
    const brassR = brassL.clone();
    brassR.position.x = 0.0145;

    magGroup.add(barrelL, barrelR, centerRib, frontBead, forend, shellL, shellR, brassL, brassR);

    muzzlePoint.position.set(0, 0.016, -0.45);
    weaponPivot.add(
      grip,
      gripCap,
      receiver,
      triggerGuard,
      lever,
      boltGroup,
      magGroup,
      muzzlePoint
    );
  } else if (weaponId === 'toz34') {
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.088, 0.25), wood);
    stock.position.set(0, -0.025, 0.2);
    stock.rotation.x = 0.08;
    const buttPad = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.1, 0.022), gloveMat);
    buttPad.position.set(0, -0.036, 0.33);
    const receiver = new THREE.Mesh(
      new THREE.BoxGeometry(0.044, 0.064, 0.13),
      makeMat(0x8a8f94, 0.3, 0.85, tex.gunMetal)
    );
    receiver.position.set(0, -0.005, -0.015);
    const triggerGuard = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 12), darkSteel);
    triggerGuard.position.set(0, -0.045, 0.015);
    triggerGuard.rotation.y = Math.PI / 2;
    const topLever = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.014, 0.055), darkSteel);
    topLever.position.set(0, 0.032, 0.02);
    boltGroup.add(topLever);

    magGroup.position.set(0, -0.006, -0.08);
    const barrelTop = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.014, 0.56, 14), darkSteel);
    barrelTop.rotation.x = Math.PI / 2;
    barrelTop.position.set(0, 0.028, -0.275);
    const barrelBot = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.014, 0.56, 14), darkSteel);
    barrelBot.rotation.x = Math.PI / 2;
    barrelBot.position.set(0, 0.001, -0.275);
    const ventRib = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.01, 0.55), gunMetal);
    ventRib.position.set(0, 0.043, -0.275);
    const frontBead = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 8), brass);
    frontBead.position.set(0, 0.051, -0.54);
    const forend = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.038, 0.22), wood);
    forend.position.set(0, -0.01, -0.13);

    const shellTop = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.055, 10), shellRed);
    shellTop.rotation.x = Math.PI / 2;
    shellTop.position.set(0, 0.028, 0.018);
    const shellBot = shellTop.clone();
    shellBot.position.y = 0.001;
    magGroup.add(barrelTop, barrelBot, ventRib, frontBead, forend, shellTop, shellBot);

    muzzlePoint.position.set(0, 0.022, -0.65);
    weaponPivot.add(
      stock,
      buttPad,
      receiver,
      triggerGuard,
      boltGroup,
      magGroup,
      muzzlePoint
    );
  } else {
    // High-detail Rifles, SMGs, Box/Pump Shotguns & Snipers (especially AS Val, VSS, SVU)
    const isWood =
      weaponId === 'akm' ||
      weaponId === 'aks74u' ||
      weaponId === 'ppsh41' ||
      weaponId === 'mosin' ||
      weaponId === 'vss' ||
      weaponId === 'mossberg500';
    const isIntegralSupp = weaponId === 'vss' || weaponId === 'asval' || weaponId === 'svu';
    const isValOrVss = weaponId === 'asval' || weaponId === 'vss';
    const isBullpup = weaponId === 'svu';
    const isSniper = isValOrVss || weaponId === 'svu' || weaponId === 'mosin';
    const isShotgun = weaponId === 'saiga12' || weaponId === 'spas12' || weaponId === 'mossberg500';
    const isSMG = weaponId === 'vityaz' || weaponId === 'mp5' || weaponId === 'uzi' || weaponId === 'ppsh41';
    const isAkPlatform = Boolean(WEAPONS[weaponId].supportsGp25);
    const railType = WEAPONS[weaponId].railType;

    const tanFde = makeMat(0xa6926c, 0.55, 0.22, tex.gunMetal);
    const recLen =
      weaponId === 'mosin'
        ? 0.22
        : weaponId === 'uzi'
          ? 0.18
          : weaponId === 'aks74u'
            ? 0.22
            : weaponId === 'scarl'
              ? 0.28
              : weaponId === 'svu'
                ? 0.32
                : weaponId === 'ppsh41'
                  ? 0.24
                  : 0.255;
    const recMat =
      weaponId === 'scarl'
        ? tanFde
        : weaponId === 'fnfal' || weaponId === 'g36' || weaponId === 'mp5' || weaponId === 'm4a1' || isValOrVss
          ? darkSteel
          : gunMetal;

    // Chamfered lower + upper receiver body
    const receiver = new THREE.Mesh(
      new THREE.BoxGeometry(0.046, 0.064, recLen),
      weaponId === 'svu' ? polymer : recMat
    );
    receiver.position.set(0, 0, isBullpup ? -0.04 : -0.02);
    weaponPivot.add(receiver);

    // Milled receiver side pockets + selector lever (AK / Val / VSS / SVU / Saiga)
    if (railType === 'dovetail') {
      const sidePlate = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.022, 0.11), darkSteel);
      sidePlate.position.set(-0.025, 0.004, -0.015);
      const selectorLever = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.012, 0.085), brightSteel);
      selectorLever.position.set(0.025, 0.006, 0.01);
      selectorLever.rotation.x = 0.08;
      const selectorTab = new THREE.Mesh(new THREE.BoxGeometry(0.011, 0.012, 0.016), brightSteel);
      selectorTab.position.set(0.027, 0.004, 0.05);
      weaponPivot.add(sidePlate, selectorLever, selectorTab);
    }

    // Upper Dust Cover / Picatinny Rail / Carry Handle + Ribbed AK/Val Cover
    if (weaponId === 'g36') {
      const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.022, 0.28), polymer);
      bridge.position.set(0, 0.062, -0.08);
      const pillarF = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.03, 0.03), polymer);
      pillarF.position.set(0, 0.042, -0.2);
      const pillarR = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.03, 0.03), polymer);
      pillarR.position.set(0, 0.042, 0.04);
      const topRail = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.007, 0.25), darkSteel);
      topRail.position.set(0, 0.075, -0.08);
      weaponPivot.add(bridge, pillarF, pillarR, topRail);
    } else if (weaponId === 'm4a1' || weaponId === 'scarl') {
      const upper = new THREE.Mesh(
        new THREE.BoxGeometry(0.044, 0.024, recLen + 0.025),
        weaponId === 'scarl' ? tanFde : darkSteel
      );
      upper.position.set(0, 0.036, -0.03);
      const picRail = new THREE.Mesh(
        new THREE.BoxGeometry(0.026, 0.01, weaponId === 'scarl' ? 0.37 : 0.23),
        darkSteel
      );
      picRail.position.set(0, 0.052, weaponId === 'scarl' ? -0.115 : -0.03);
      for (let i = 0; i < 9; i++) {
        const slot = new THREE.Mesh(new THREE.BoxGeometry(0.027, 0.004, 0.008), gunMetal);
        slot.position.set(0, 0.058, 0.05 - i * 0.024);
        weaponPivot.add(slot);
      }
      weaponPivot.add(upper, picRail);
    } else if (weaponId === 'fnfal') {
      const cover = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.02, 0.23), darkSteel);
      cover.position.set(0, 0.038, -0.02);
      const picRail = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.008, 0.18), darkSteel);
      picRail.position.set(0, 0.05, -0.02);
      const carryGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.09, 8), polymer);
      carryGrip.rotation.x = Math.PI / 2;
      carryGrip.position.set(0.035, 0.055, -0.07);
      weaponPivot.add(cover, picRail, carryGrip);
    } else if (weaponId === 'svu') {
      // SVU sculpted bullpup top cover + raised cheek shroud + rear iron aperture
      const svuUpper = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.026, 0.34), gunMetal);
      svuUpper.position.set(0, 0.041, -0.06);
      const svuRearSight = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 0.026), darkSteel);
      svuRearSight.position.set(0, 0.062, -0.18);
      weaponPivot.add(svuUpper, svuRearSight);
    } else {
      const dustCover = new THREE.Mesh(
        new THREE.BoxGeometry(0.042, 0.022, recLen - 0.02),
        isValOrVss ? gunMetal : isWood ? gunMetal : polymer
      );
      dustCover.position.set(0, 0.038, -0.02);
      weaponPivot.add(dustCover);
      // Stamped stiffening ribs on AK/Val dust cover + rear iron tangent sight
      if (railType === 'dovetail') {
        for (let r = 0; r < 3; r++) {
          const rib = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.005, 0.01), darkSteel);
          rib.position.set(0, 0.049, 0.04 - r * 0.032);
          weaponPivot.add(rib);
        }
        const tangentRear = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.016, 0.04), darkSteel);
        tangentRear.position.set(0, 0.052, -0.11);
        weaponPivot.add(tangentRear);
      }
    }

    // Stock Architecture
    if (weaponId === 'asval') {
      // Iconic AS "Val" triangular folding tubular steel stock
      const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.06, 10), darkSteel);
      hinge.position.set(0, 0.0, 0.115);
      const topTube = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.24, 10), darkSteel);
      topTube.rotation.x = Math.PI / 2;
      topTube.position.set(0, 0.018, 0.23);
      const botTube = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.245, 10), darkSteel);
      botTube.rotation.x = Math.PI / 2 - 0.24;
      botTube.position.set(0, -0.036, 0.225);
      const diagStrut = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.11, 8), darkSteel);
      diagStrut.rotation.x = 0.65;
      diagStrut.position.set(0, -0.01, 0.245);
      const buttPlate = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.11, 0.026), polymer);
      buttPlate.position.set(0, -0.025, 0.345);
      const rubberPad = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.115, 0.012), gloveMat);
      rubberPad.position.set(0, -0.025, 0.36);
      weaponPivot.add(hinge, topTube, botTube, diagStrut, buttPlate, rubberPad);
    } else if (weaponId === 'vss') {
      // Signature VSS Vintorez skeletonized laminate wood Dragunov stock
      const wristNeck = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.055, 0.075), laminateWood);
      wristNeck.position.set(0, -0.048, 0.12);
      wristNeck.rotation.x = 0.28;
      const topBeam = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.03, 0.21), laminateWood);
      topBeam.position.set(0, 0.004, 0.225);
      const cheekRest = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.022, 0.11), gloveMat);
      cheekRest.position.set(0, 0.024, 0.22);
      const botBeam = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.028, 0.215), laminateWood);
      botBeam.position.set(0, -0.068, 0.225);
      botBeam.rotation.x = -0.14;
      const buttWood = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.112, 0.042), laminateWood);
      buttWood.position.set(0, -0.032, 0.328);
      const rubberPad = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.116, 0.018), gloveMat);
      rubberPad.position.set(0, -0.032, 0.354);
      weaponPivot.add(wristNeck, topBeam, cheekRest, botBeam, buttWood, rubberPad);
    } else if (weaponId === 'svu') {
      // SVU Bullpup padded buttplate & ergonomic cheek rest
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.032, 0.16), polymer);
      cheek.position.set(0, 0.038, 0.055);
      const rearHousing = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.066, 0.085), darkSteel);
      rearHousing.position.set(0, 0.0, 0.11);
      const buttPad = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.12, 0.036), gloveMat);
      buttPad.position.set(0, -0.022, 0.155);
      weaponPivot.add(cheek, rearHousing, buttPad);
    } else if (
      weaponId === 'vityaz' ||
      weaponId === 'g36' ||
      weaponId === 'uzi' ||
      weaponId === 'aks74u'
    ) {
      const topBar = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 8), darkSteel);
      topBar.rotation.x = Math.PI / 2;
      topBar.position.set(0, 0.01, 0.2);
      const botBar = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.22, 8), darkSteel);
      botBar.rotation.x = Math.PI / 2 - 0.14;
      botBar.position.set(0, -0.04, 0.2);
      const buttPlate = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.1, 0.024), polymer);
      buttPlate.position.set(0, -0.02, 0.31);
      weaponPivot.add(topBar, botBar, buttPlate);
    } else if (weaponId === 'm4a1') {
      const bufferTube = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 10), darkSteel);
      bufferTube.rotation.x = Math.PI / 2;
      bufferTube.position.set(0, 0.01, 0.19);
      const craneBody = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.095, 0.14), polymer);
      craneBody.position.set(0, -0.018, 0.26);
      weaponPivot.add(bufferTube, craneBody);
    } else if (weaponId === 'scarl') {
      const scarStock = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.082, 0.23), tanFde);
      scarStock.position.set(0, -0.014, 0.21);
      const cheek = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.026, 0.14), polymer);
      cheek.position.set(0, 0.034, 0.19);
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.105, 0.026), gloveMat);
      pad.position.set(0, -0.026, 0.325);
      weaponPivot.add(scarStock, cheek, pad);
    } else if (weaponId === 'spas12') {
      const topFold = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.014, 0.26), darkSteel);
      topFold.position.set(0, 0.052, 0.04);
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.007, 6, 10, Math.PI), darkSteel);
      hook.rotation.y = Math.PI / 2;
      hook.position.set(0, 0.052, 0.17);
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.09, 0.05), polymer);
      grip.position.set(0, -0.065, 0.08);
      grip.rotation.x = 0.35;
      weaponPivot.add(topFold, hook, grip);
    } else if (weaponId === 'mp5') {
      const rodL = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.22, 8), darkSteel);
      rodL.rotation.x = Math.PI / 2;
      rodL.position.set(-0.024, 0.004, 0.19);
      const rodR = rodL.clone();
      rodR.position.x = 0.024;
      const pad = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.1, 0.024), polymer);
      pad.position.set(0, -0.015, 0.3);
      weaponPivot.add(rodL, rodR, pad);
    } else {
      const stockMat =
        weaponId === 'akm' ||
        weaponId === 'ppsh41' ||
        weaponId === 'mosin' ||
        weaponId === 'mossberg500'
          ? wood
          : polymer;
      const stock = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.088, 0.25), stockMat);
      stock.position.set(0, -0.02, 0.21);
      stock.rotation.x = 0.07;
      const buttPad = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.105, 0.022), gloveMat);
      buttPad.position.set(0, -0.028, 0.33);
      weaponPivot.add(stock, buttPad);
    }

    // Pistol Grip (AS Val has signature plum/dark polymer grip; AKM/74 bakelite)
    if (
      weaponId !== 'mosin' &&
      weaponId !== 'ppsh41' &&
      weaponId !== 'mossberg500' &&
      weaponId !== 'spas12' &&
      weaponId !== 'vss'
    ) {
      const gripMat =
        weaponId === 'ak74m' || weaponId === 'akm' || weaponId === 'aks74u'
          ? bakelite
          : weaponId === 'asval'
            ? plumPolymer
            : polymer;
      const grip = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.105, 0.044), gripMat);
      grip.position.set(0, -0.072, isBullpup ? -0.055 : 0.065);
      grip.rotation.x = 0.25;
      weaponPivot.add(grip);
    }
    const triggerGuard = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.026, 0.05), darkSteel);
    triggerGuard.position.set(0, -0.045, isBullpup ? -0.095 : 0.02);
    weaponPivot.add(triggerGuard);

    // Handguard / Shroud / Pump Forend
    if (weaponId === 'ppsh41') {
      const woodBody = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.054, 0.24), wood);
      woodBody.position.set(0, -0.012, -0.14);
      const shroud = new THREE.Mesh(new THREE.CylinderGeometry(0.023, 0.025, 0.3, 12), gunMetal);
      shroud.rotation.x = Math.PI / 2;
      shroud.position.set(0, 0.014, -0.29);
      for (let v = 0; v < 5; v++) {
        const vent = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.01, 10), darkSteel);
        vent.rotation.x = Math.PI / 2;
        vent.position.set(0, 0.014, -0.2 - v * 0.044);
        weaponPivot.add(vent);
      }
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.042, 0.045), darkSteel);
      snout.position.set(0, 0.014, -0.45);
      snout.rotation.x = 0.25;
      weaponPivot.add(woodBody, shroud, snout);
    } else if (weaponId === 'spas12') {
      const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.05, 0.3), darkSteel);
      shroud.position.set(0, 0.014, -0.29);
      const pump = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.042, 0.18), polymer);
      pump.position.set(0, -0.024, -0.27);
      const underTube = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.38, 10), gunMetal);
      underTube.rotation.x = Math.PI / 2;
      underTube.position.set(0, -0.016, -0.34);
      weaponPivot.add(shroud, pump, underTube);
    } else if (weaponId === 'mossberg500') {
      const underTube = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 10), gunMetal);
      underTube.rotation.x = Math.PI / 2;
      underTube.position.set(0, -0.016, -0.35);
      const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.18, 12), wood);
      pump.rotation.x = Math.PI / 2;
      pump.position.set(0, -0.018, -0.28);
      weaponPivot.add(underTube, pump);
    } else if (weaponId === 'mosin') {
      const fullWood = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.052, 0.46), wood);
      fullWood.position.set(0, -0.008, -0.32);
      const band1 = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.056, 0.018), darkSteel);
      band1.position.set(0, -0.006, -0.26);
      const band2 = band1.clone();
      band2.position.z = -0.46;
      weaponPivot.add(fullWood, band1, band2);
    } else if (isValOrVss) {
      // AS Val / VSS ribbed plum/polymer handguard collar around the suppressor base
      const valHg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.027, 0.028, 0.145, 14),
        weaponId === 'asval' ? plumPolymer : polymer
      );
      valHg.rotation.x = Math.PI / 2;
      valHg.position.set(0, 0.01, -0.21);
      weaponPivot.add(valHg);
      for (let r = 0; r < 4; r++) {
        const ribRing = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.003, 6, 14), darkSteel);
        ribRing.position.set(0, 0.01, -0.155 - r * 0.036);
        weaponPivot.add(ribRing);
      }
    } else if (weaponId === 'svu') {
      // SVU vented polymer shroud forward of bullpup receiver
      const svuHg = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.056, 0.22), polymer);
      svuHg.position.set(0, 0.005, -0.29);
      weaponPivot.add(svuHg);
      for (let s = 0; s < 4; s++) {
        const ventSlot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.01, 0.016), darkSteel);
        ventSlot.position.set(0, 0.012, -0.22 - s * 0.042);
        weaponPivot.add(ventSlot);
      }
    } else if (weaponId !== 'uzi') {
      const hgMat =
        weaponId === 'akm' || weaponId === 'aks74u'
          ? wood
          : weaponId === 'scarl'
            ? tanFde
            : weaponId === 'fnfal' || weaponId === 'mp5' || weaponId === 'g36'
              ? polymer
              : darkSteel;
      const hgLen = weaponId === 'aks74u' ? 0.14 : isSMG ? 0.15 : 0.22;
      const handguard = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.054, hgLen), hgMat);
      handguard.position.set(0, 0.002, weaponId === 'aks74u' ? -0.18 : -0.22);
      weaponPivot.add(handguard);
      if (weaponId === 'akm' || weaponId === 'aks74u' || weaponId === 'ak74m' || weaponId === 'an94') {
        const upperTube = new THREE.Mesh(
          new THREE.CylinderGeometry(0.017, 0.017, hgLen - 0.02, 10),
          weaponId === 'akm' || weaponId === 'aks74u' ? wood : darkSteel
        );
        upperTube.rotation.x = Math.PI / 2;
        upperTube.position.set(0, 0.028, weaponId === 'aks74u' ? -0.18 : -0.22);
        weaponPivot.add(upperTube);
      }
    }

    // Barrel + Integral Suppressor / Gas Block / Muzzle Hardware
    const barrelLen =
      weaponId === 'aks74u'
        ? 0.2
        : weaponId === 'm4a1'
          ? 0.33
          : weaponId === 'scarl'
            ? 0.35
            : isValOrVss
              ? 0.42
              : weaponId === 'svu'
                ? 0.36
                : isSniper
                  ? 0.46
                  : isShotgun
                    ? 0.42
                    : isSMG
                      ? 0.18
                      : weaponId === 'fnfal'
                        ? 0.42
                        : 0.36;
    const barrelRad = isValOrVss ? 0.0245 : isShotgun ? 0.015 : 0.011;
    const barrel = new THREE.Mesh(
      new THREE.CylinderGeometry(barrelRad, barrelRad, barrelLen, 16),
      darkSteel
    );
    barrel.rotation.x = Math.PI / 2;
    const barrelCenterZ = -0.14 - barrelLen / 2;
    barrel.position.set(0, 0.014, barrelCenterZ);
    weaponPivot.add(barrel);

    const muzzleZ = -0.14 - barrelLen;
    if (isValOrVss) {
      // Multi-baffle ported suppressor jacket + front/rear sight blocks on AS Val / VSS
      const suppCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.0265, 0.0265, 0.025, 16), gunMetal);
      suppCollar.rotation.x = Math.PI / 2;
      suppCollar.position.set(0, 0.014, -0.3);
      const frontClamp = new THREE.Mesh(new THREE.CylinderGeometry(0.0268, 0.0268, 0.022, 16), darkSteel);
      frontClamp.rotation.x = Math.PI / 2;
      frontClamp.position.set(0, 0.014, muzzleZ + 0.032);
      const frontPost = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.03, 0.016), darkSteel);
      frontPost.position.set(0, 0.044, muzzleZ + 0.032);
      const frontRing = new THREE.Mesh(new THREE.TorusGeometry(0.009, 0.0024, 6, 12), darkSteel);
      frontRing.position.set(0, 0.056, muzzleZ + 0.032);
      const muzzleBore = new THREE.Mesh(new THREE.CircleGeometry(0.012, 12), darkSteel);
      muzzleBore.position.set(0, 0.014, muzzleZ - 0.001);
      muzzleBore.rotation.y = Math.PI;
      weaponPivot.add(suppCollar, frontClamp, frontPost, frontRing, muzzleBore);
      // Barrel gas ports along suppressor top
      for (let p = 0; p < 5; p++) {
        const port = new THREE.Mesh(new THREE.CylinderGeometry(0.0032, 0.0032, 0.051, 8), brightSteel);
        port.rotation.z = Math.PI / 2;
        port.position.set(0, 0.02, -0.34 - p * 0.034);
        weaponPivot.add(port);
      }
    } else if (weaponId === 'svu') {
      // Signature SVU oversized multi-chamber tactical suppressor / brake
      const svuBrake = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.025, 0.18, 16), darkSteel);
      svuBrake.rotation.x = Math.PI / 2;
      svuBrake.position.set(0, 0.014, muzzleZ - 0.06);
      const brakeRing = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.031, 0.02, 16), gunMetal);
      brakeRing.rotation.x = Math.PI / 2;
      brakeRing.position.set(0, 0.014, muzzleZ + 0.02);
      const frontSight = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.034, 0.018), darkSteel);
      frontSight.position.set(0, 0.042, muzzleZ + 0.02);
      weaponPivot.add(svuBrake, brakeRing, frontSight);
      for (let g = 0; g < 3; g++) {
        const gill = new THREE.Mesh(new THREE.BoxGeometry(0.058, 0.014, 0.012), gunMetal);
        gill.position.set(0, 0.014, muzzleZ - 0.02 - g * 0.038);
        weaponPivot.add(gill);
      }
    } else if (weaponId === 'aks74u') {
      const booster = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.013, 0.055, 12), darkSteel);
      booster.rotation.x = Math.PI / 2;
      booster.position.set(0, 0.014, muzzleZ - 0.01);
      const frontSight = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.032, 0.018), darkSteel);
      frontSight.position.set(0, 0.032, muzzleZ + 0.04);
      weaponPivot.add(booster, frontSight);
    } else if (!isIntegralSupp && weaponId !== 'ppsh41') {
      // Gas block + Front Sight A-Frame
      if (!isShotgun && !isSMG && weaponId !== 'mosin') {
        const gasBlock = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.038, 0.028), darkSteel);
        gasBlock.position.set(0, 0.022, muzzleZ + 0.14);
        weaponPivot.add(gasBlock);
      }
      const frontSight = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.034, 0.018), darkSteel);
      frontSight.position.set(0, 0.033, muzzleZ + 0.05);
      weaponPivot.add(frontSight);
      if (weaponId === 'mp5') {
        const hood = new THREE.Mesh(new THREE.TorusGeometry(0.013, 0.003, 6, 12), darkSteel);
        hood.position.set(0, 0.044, muzzleZ + 0.05);
        weaponPivot.add(hood);
      }
    }

    // Bolt / Charging Handle
    const boltCarrier = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.022, 0.092), brightSteel);
    boltCarrier.position.set(0.024, 0.02, isBullpup ? -0.06 : -0.02);
    const chargingKnob = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.03, 8), darkSteel);
    chargingKnob.rotation.z = Math.PI / 2;
    chargingKnob.position.set(
      0.037,
      weaponId === 'mosin' ? 0.036 : 0.02,
      weaponId === 'mosin' ? 0.03 : isBullpup ? -0.04 : 0.01
    );
    boltGroup.add(boltCarrier, chargingKnob);
    weaponPivot.add(boltGroup);

    // Magazines (Standard vs Extended!)
    const addStandardAndExtMag = () => {
      if (weaponId === 'ppsh41') {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.042, 20), darkSteel);
        drum.rotation.x = Math.PI / 2;
        drum.position.set(0, -0.095, -0.08);
        const drumBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.048, 12), gunMetal);
        drumBoss.rotation.x = Math.PI / 2;
        drumBoss.position.set(0, -0.095, -0.08);
        magGroup.add(drum, drumBoss);
      } else if (weaponId === 'uzi') {
        const uziMag = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.16, 0.036), darkSteel);
        uziMag.position.set(0, -0.13, 0.06);
        magGroup.add(uziMag);
        const uziExt = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.07, 0.036), gunMetal);
        uziExt.position.set(0, -0.23, 0.06);
        magExtGroup.add(uziExt);
      } else if (!isShotgun || weaponId === 'saiga12') {
        const magZ = isBullpup ? 0.03 : -0.085;
        const magH =
          weaponId === 'saiga12'
            ? 0.18
            : weaponId === 'svu' || weaponId === 'vss'
              ? 0.11
              : weaponId === 'asval'
                ? 0.155
                : weaponId === 'mosin'
                  ? 0.04
                  : 0.16;
        const magW = weaponId === 'saiga12' ? 0.038 : isSMG ? 0.024 : 0.032;
        const magD = weaponId === 'saiga12' ? 0.078 : isSMG ? 0.038 : 0.06;
        const magMat =
          weaponId === 'ak74m' || weaponId === 'aks74u'
            ? bakelite
            : weaponId === 'asval' || weaponId === 'vss'
              ? plumPolymer
              : weaponId === 'scarl'
                ? tanFde
                : weaponId === 'g36'
                  ? makeMat(0x2e353b, 0.3, 0.2)
                  : isWood && weaponId !== 'akm'
                    ? darkSteel
                    : polymer;
        const magBody = new THREE.Mesh(new THREE.BoxGeometry(magW, magH, magD), magMat);
        magBody.position.set(weaponId === 'an94' ? 0.018 : 0, -0.04 - magH / 2, magZ);
        if (weaponId === 'an94') magBody.rotation.z = 0.22;
        const magTilt =
          weaponId === 'akm' ||
          weaponId === 'ak74m' ||
          weaponId === 'aks74u' ||
          weaponId === 'vityaz' ||
          weaponId === 'mp5'
            ? -0.25
            : -0.08;
        magBody.rotation.x = magTilt;
        magGroup.add(magBody);

        // Ribbed mag extension attachment (shown when mag === 'extended')
        if (WEAPONS[weaponId].supportsMagExtended) {
          const extBody = new THREE.Mesh(
            new THREE.BoxGeometry(magW * 0.98, 0.075, magD * 0.96),
            darkSteel
          );
          extBody.position.set(
            weaponId === 'an94' ? 0.022 : 0,
            -0.04 - magH - 0.032,
            magZ - Math.sin(magTilt) * 0.055
          );
          extBody.rotation.x = magTilt;
          const basePad = new THREE.Mesh(
            new THREE.BoxGeometry(magW * 1.12, 0.016, magD * 1.08),
            gunMetal
          );
          basePad.position.set(
            weaponId === 'an94' ? 0.024 : 0,
            -0.04 - magH - 0.07,
            magZ - Math.sin(magTilt) * 0.075
          );
          basePad.rotation.x = magTilt;
          magExtGroup.add(extBody, basePad);
        }
      }
    };
    addStandardAndExtMag();
    magGroup.add(magExtGroup);
    weaponPivot.add(magGroup);

    // 1. Dovetail-to-Picatinny Mount (Ластівчин хвіст)
    const railBaseY = weaponId === 'g36' ? 0.08 : 0.058;
    if (railType === 'dovetail') {
      const sideArm = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.058, 0.085), darkSteel);
      sideArm.position.set(-0.027, 0.032, -0.02);
      const bridgeTop = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.012, 0.13), darkSteel);
      bridgeTop.position.set(-0.008, 0.06, -0.02);
      const upperRail = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.01, 0.125), gunMetal);
      upperRail.position.set(0, 0.068, -0.02);
      dovetailGroup.add(sideArm, bridgeTop, upperRail);
      weaponPivot.add(dovetailGroup);
    }

    // 2a. Optic: СПЦУ / ПСО-1
    if (railType === 'dovetail') {
      const spcuMat = makeMat(0x4a5248, 0.42, 0.65, tex.gunMetal);
      const spcuClamp = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.062, 0.075), spcuMat);
      spcuClamp.position.set(-0.024, 0.036, -0.01);
      const spcuBridge = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.014, 0.065), spcuMat);
      spcuBridge.position.set(-0.012, 0.068, -0.01);
      const spcuTube = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.017, 0.19, 16), spcuMat);
      spcuTube.rotation.x = Math.PI / 2;
      spcuTube.position.set(0, 0.084, -0.025);
      const spcuEyecup = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.018, 0.045, 14), gloveMat);
      spcuEyecup.rotation.x = Math.PI / 2;
      spcuEyecup.position.set(0, 0.084, 0.08);
      const spcuTurret = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.016, 10), darkSteel);
      spcuTurret.position.set(0, 0.104, -0.02);
      const spcuLens = new THREE.Mesh(new THREE.CircleGeometry(0.016, 14), lensMat);
      spcuLens.position.set(0, 0.084, 0.06);
      opticSpcuGroup.add(spcuClamp, spcuBridge, spcuTube, spcuEyecup, spcuTurret, spcuLens);
      weaponPivot.add(opticSpcuGroup);
    }

    // 2b-e. Picatinny & Rail Optics: ACOG, Kobra, Night Vision 1PN93, OKP-7
    if (railType === 'picatinny' || railType === 'dovetail') {
      const acogY = railType === 'dovetail' ? 0.094 : railBaseY + 0.022;
      const acogMount = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.02, 0.078), darkSteel);
      acogMount.position.set(0, acogY - 0.014, -0.02);
      const acogBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.021, 0.018, 0.135, 16),
        makeMat(0x1f2226, 0.38, 0.78)
      );
      acogBody.rotation.x = Math.PI / 2;
      acogBody.position.set(0, acogY + 0.006, -0.025);
      const acogFiber = new THREE.Mesh(
        new THREE.CylinderGeometry(0.0045, 0.0045, 0.06, 8),
        new THREE.MeshBasicMaterial({ color: 0xff3b2f })
      );
      acogFiber.rotation.x = Math.PI / 2;
      acogFiber.position.set(0, acogY + 0.028, -0.02);
      const acogLens = new THREE.Mesh(new THREE.CircleGeometry(0.017, 14), lensMat);
      acogLens.position.set(0, acogY + 0.006, 0.044);
      opticAcogGroup.add(acogMount, acogBody, acogFiber, acogLens);
      weaponPivot.add(opticAcogGroup);

      // Kobra / EOTech
      const kolY = railType === 'dovetail' ? 0.086 : railBaseY + 0.014;
      const kolBase = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.016, 0.062), darkSteel);
      kolBase.position.set(0, kolY - 0.008, -0.02);
      const kolWallL = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.026, 0.044), darkSteel);
      kolWallL.position.set(-0.013, kolY + 0.01, -0.02);
      const kolWallR = kolWallL.clone();
      kolWallR.position.x = 0.013;
      const kolTop = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.004, 0.044), darkSteel);
      kolTop.position.set(0, kolY + 0.024, -0.02);
      const kolGlass = new THREE.Mesh(
        new THREE.PlaneGeometry(0.022, 0.02),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.25, side: THREE.DoubleSide })
      );
      kolGlass.position.set(0, kolY + 0.011, -0.02);
      const kolDot = new THREE.Mesh(
        new THREE.SphereGeometry(0.0022, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0xff2b2b })
      );
      kolDot.position.set(0, kolY + 0.011, -0.02);
      opticKobraGroup.add(kolBase, kolWallL, kolWallR, kolTop, kolGlass, kolDot);
      weaponPivot.add(opticKobraGroup);

      // Night Vision Scope 1PN93 (ПНБ 3×)
      const nvY = railType === 'dovetail' ? 0.09 : railBaseY + 0.024;
      const nvArm = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.032, 0.095), darkSteel);
      nvArm.position.set(railType === 'dovetail' ? -0.014 : 0, nvY - 0.015, -0.02);
      const nvTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.027, 0.023, 0.21, 16),
        makeMat(0x283226, 0.5, 0.65)
      );
      nvTube.rotation.x = Math.PI / 2;
      nvTube.position.set(0, nvY + 0.012, -0.035);
      const nvEyecup = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.02, 0.055, 14), gloveMat);
      nvEyecup.rotation.x = Math.PI / 2;
      nvEyecup.position.set(0, nvY + 0.012, 0.088);
      const nvLens = new THREE.Mesh(new THREE.CircleGeometry(0.02, 14), nvLensMat);
      nvLens.position.set(0, nvY + 0.012, 0.068);
      const nvBatteryCap = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.032, 10), gunMetal);
      nvBatteryCap.position.set(0.024, nvY + 0.006, -0.02);
      nvBatteryCap.rotation.z = Math.PI / 2;
      opticNightGroup.add(nvArm, nvTube, nvEyecup, nvLens, nvBatteryCap);
      weaponPivot.add(opticNightGroup);

      // OKP-7 Low-Profile Reflex Sight (Зелена марка)
      const okpBase = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.014, 0.068), darkSteel);
      okpBase.position.set(0, kolY - 0.008, -0.02);
      const okpArm = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.025, 0.018), darkSteel);
      okpArm.position.set(-0.012, kolY + 0.008, -0.018);
      const okpArc = new THREE.Mesh(
        new THREE.TorusGeometry(0.015, 0.0024, 6, 16, Math.PI * 1.15),
        darkSteel
      );
      okpArc.position.set(0, kolY + 0.01, -0.018);
      okpArc.rotation.z = -0.25;
      const okpReticle = new THREE.Mesh(
        new THREE.SphereGeometry(0.0022, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x4ade80 })
      );
      okpReticle.position.set(0, kolY + 0.011, -0.018);
      opticOkp7Group.add(okpBase, okpArm, okpArc, okpReticle);
      weaponPivot.add(opticOkp7Group);
    }

    // 3a. Standard Suppressor
    const suppZ = muzzleZ - 0.11;
    const suppTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.021, 0.021, 0.2, 16),
      makeMat(0x202326, 0.45, 0.78, tex.gunMetal)
    );
    suppTube.rotation.x = Math.PI / 2;
    suppTube.position.set(0, 0.014, suppZ);
    suppressorGroup.add(suppTube);
    weaponPivot.add(suppressorGroup);

    // 3b. Compensator (ДГК «Шторм»)
    const compBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.016, 0.014, 0.068, 12),
      darkSteel
    );
    compBody.rotation.x = Math.PI / 2;
    compBody.position.set(0, 0.014, muzzleZ - 0.032);
    const compCollar = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.026, 0.014), gunMetal);
    compCollar.position.set(0, 0.014, muzzleZ - 0.045);
    compensatorGroup.add(compBody, compCollar);
    weaponPivot.add(compensatorGroup);

    // 3c. Heavy Tactical Suppressor АТГ-2
    const heavyTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0255, 0.024, 0.24, 18),
      makeMat(0x282c2a, 0.4, 0.78, tex.gunMetal)
    );
    heavyTube.rotation.x = Math.PI / 2;
    heavyTube.position.set(0, 0.014, muzzleZ - 0.125);
    const heatWrap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0268, 0.0268, 0.12, 16),
      makeMat(0x3a352a, 0.85, 0.05)
    );
    heatWrap.rotation.x = Math.PI / 2;
    heatWrap.position.set(0, 0.014, muzzleZ - 0.1);
    heavySuppGroup.add(heavyTube, heatWrap);
    weaponPivot.add(heavySuppGroup);

    // 4a. Underbarrel: GP-25 (ONLY on AK platform rifles!)
    if (isAkPlatform) {
      const glZ = weaponId === 'aks74u' ? -0.22 : -0.26;
      const glTube = new THREE.Mesh(
        new THREE.CylinderGeometry(0.022, 0.022, 0.21, 14),
        makeMat(0x2a2d30, 0.42, 0.82, tex.gunMetal)
      );
      glTube.rotation.x = Math.PI / 2;
      glTube.position.set(0, -0.044, glZ);
      const glGrip = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.06, 0.032), polymer);
      glGrip.position.set(0, -0.082, glZ + 0.08);
      glGroup.add(glTube, glGrip);
      weaponPivot.add(glGroup);
    }

    // 4b. Underbarrel: Tactical Foregrip (Руків’я РК-1)
    const attachZ = weaponId === 'aks74u' ? -0.18 : -0.22;
    const foreGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.014, 0.092, 10), polymer);
    foreGrip.position.set(0, -0.068, attachZ);
    const foreMount = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.016, 0.045), darkSteel);
    foreMount.position.set(0, -0.025, attachZ);
    gripGroup.add(foreGrip, foreMount);
    weaponPivot.add(gripGroup);

    // 4c. Side: Laser Sight (ЛЦВ)
    const laserBox = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.022, 0.068), darkSteel);
    laserBox.position.set(0.032, 0.008, attachZ);
    const laserBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0014, 0.0014, 5.0, 6),
      new THREE.MeshBasicMaterial({ color: 0xff2222, transparent: true, opacity: 0.42 })
    );
    laserBeam.rotation.x = Math.PI / 2;
    laserBeam.position.set(0.032, 0.008, attachZ - 2.55);
    laserGroup.add(laserBox, laserBeam);
    weaponPivot.add(laserGroup);

    // 4d. Underbarrel/Side: Tactical Flashlight «Клещ-2»
    const flClamp = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.022, 0.04), darkSteel);
    flClamp.position.set(-0.03, 0.002, attachZ);
    const flBody = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.013, 0.082, 12), gunMetal);
    flBody.rotation.x = Math.PI / 2;
    flBody.position.set(-0.034, 0.002, attachZ - 0.015);
    const flHead = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.015, 0.022, 12), darkSteel);
    flHead.rotation.x = Math.PI / 2;
    flHead.position.set(-0.034, 0.002, attachZ - 0.06);
    const flLens = new THREE.Mesh(
      new THREE.CircleGeometry(0.015, 12),
      new THREE.MeshBasicMaterial({ color: 0xfff8dc })
    );
    flLens.position.set(-0.034, 0.002, attachZ - 0.072);
    flLens.rotation.y = Math.PI;
    flashlightGroup.add(flClamp, flBody, flHead, flLens);
    weaponPivot.add(flashlightGroup);

    muzzlePoint.position.set(0, 0.014, muzzleZ - (weaponId === 'svu' ? 0.14 : 0.04));
    weaponPivot.add(muzzlePoint);
  }

  const flashMat = new THREE.MeshBasicMaterial({
    color: 0xffb74d,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const muzzleFlash = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.22, 6), flashMat);
  muzzleFlash.rotation.x = -Math.PI / 2;
  muzzleFlash.position.copy(muzzlePoint.position);
  weaponPivot.add(muzzleFlash);

  const setAttachments = (att: WeaponAttachments) => {
    const clean = sanitizeAttachmentsForWeapon(weaponId, att);
    const isIntSupp = Boolean(WEAPONS[weaponId].integratedSuppressor);

    dovetailGroup.visible = clean.dovetailMount;
    opticSpcuGroup.visible = clean.optic === 'spcu';
    opticAcogGroup.visible = clean.optic === 'acog';
    opticKobraGroup.visible = clean.optic === 'kobra';
    opticNightGroup.visible = clean.optic === 'night';
    opticOkp7Group.visible = clean.optic === 'okp7';
    suppressorGroup.visible = clean.muzzle === 'suppressor' && !isIntSupp;
    compensatorGroup.visible = clean.muzzle === 'compensator' && !isIntSupp;
    heavySuppGroup.visible = clean.muzzle === 'heavy_supp' && !isIntSupp;
    glGroup.visible = clean.underbarrel === 'gp25';
    gripGroup.visible = clean.underbarrel === 'grip';
    laserGroup.visible = clean.underbarrel === 'laser';
    flashlightGroup.visible = clean.underbarrel === 'flashlight';
    magExtGroup.visible = clean.mag === 'extended';

    const baseZ = muzzlePoint.position.z;
    muzzleFlash.position.z =
      clean.muzzle === 'heavy_supp' && !isIntSupp
        ? baseZ - 0.24
        : clean.muzzle === 'suppressor' && !isIntSupp
          ? baseZ - 0.18
          : clean.muzzle === 'compensator' && !isIntSupp
            ? baseZ - 0.06
            : baseZ;
  };

  return {
    root,
    weaponPivot,
    magGroup,
    magExtGroup,
    boltGroup,
    muzzlePoint,
    muzzleFlash,
    dovetailGroup,
    opticSpcuGroup,
    opticAcogGroup,
    opticKobraGroup,
    opticNightGroup,
    opticOkp7Group,
    suppressorGroup,
    compensatorGroup,
    heavySuppGroup,
    glGroup,
    gripGroup,
    laserGroup,
    flashlightGroup,
    setAttachments,
  };
}

export function buildMeleeWeapon(meleeId: MeleeId, tex: ZoneTexturePack): THREE.Group {
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  root.add(pivot);

  const steel = makeMat(0x9aa0a6, 0.26, 0.92, tex.gunMetal);
  const darkIron = makeMat(0x2d3033, 0.55, 0.78);
  const handleWood = makeMat(0x523926, 0.78, 0.05, tex.wood);
  const rubberGrip = makeMat(0x1b1c1e, 0.85, 0.04, tex.polymer);
  const sleeveMat = makeMat(0x3a4232, 0.88, 0.02, tex.camoFreedom);
  const gloveMat = makeMat(0x1d1d1b, 0.84, 0.05);

  const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.34, 10), sleeveMat);
  sleeve.rotation.x = Math.PI / 2;
  sleeve.position.set(0.08, -0.13, 0.2);
  const glove = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.072, 0.095), gloveMat);
  glove.position.set(0.01, -0.07, 0.04);
  pivot.add(sleeve, glove);

  if (meleeId === 'machete') {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.14, 0.04), handleWood);
    handle.position.set(0, -0.02, 0.02);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.02, 0.06), darkIron);
    guard.position.set(0, 0.05, 0.015);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.38, 0.058), steel);
    blade.position.set(0, 0.24, 0.0);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.034, 0.09, 4), steel);
    tip.scale.set(0.25, 1, 0.95);
    tip.position.set(0, 0.46, 0.0);
    pivot.add(handle, guard, blade, tip);
  } else if (meleeId === 'shovel') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 0.42, 10), handleWood);
    shaft.position.set(0, 0.08, 0.01);
    const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.021, 0.07, 10), darkIron);
    ferrule.position.set(0, 0.28, 0.01);
    const spade = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.19, 0.012), steel);
    spade.position.set(0, 0.39, 0.01);
    const spadeEdge = new THREE.Mesh(new THREE.ConeGeometry(0.082, 0.07, 4), steel);
    spadeEdge.scale.set(1.25, 1, 0.14);
    spadeEdge.rotation.y = Math.PI / 4;
    spadeEdge.position.set(0, 0.51, 0.01);
    pivot.add(shaft, ferrule, spade, spadeEdge);
  } else {
    const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.016, 0.025, 10), darkIron);
    pommel.position.set(0, -0.09, 0.02);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.018, 0.12, 10), rubberGrip);
    grip.position.set(0, -0.02, 0.02);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.012, 0.068), darkIron);
    guard.position.set(0, 0.045, 0.02);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.19, 0.032), steel);
    blade.position.set(0, 0.145, 0.02);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.06, 4), steel);
    tip.scale.set(0.22, 1, 0.8);
    tip.position.set(0, 0.265, 0.02);
    pivot.add(pommel, grip, guard, blade, tip);
  }

  pivot.rotation.set(-0.45, -0.18, 0.12);
  return root;
}

export function buildDogModel(variant: 'terrier' | 'spaniel'): ArticulatedActor {
  const root = new THREE.Group();
  const isTerrier = variant === 'terrier';

  const coatColor = isTerrier ? 0x18181b : 0xf4f2ed;
  const accentColor = isTerrier ? 0x2f2822 : 0xdcd5c9;
  const pawColor = isTerrier ? 0xf3f4f6 : 0xffffff;
  const coatMat = makeMat(coatColor, 0.88, 0.02);
  const accentMat = makeMat(accentColor, 0.85, 0.02);
  const pawMat = makeMat(pawColor, 0.82, 0.02);
  const noseMat = makeMat(0x111111, 0.25, 0.1);
  const eyeMat = makeMat(0x1f140d, 0.12, 0.15);
  const collarMat = makeMat(isTerrier ? 0xb91c1c : 0x2563eb, 0.55, 0.1);

  const scale = isTerrier ? 0.74 : 1.05;

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.14 * scale, 0.34 * scale, 6, 12), coatMat);
  torso.rotation.x = Math.PI / 2;
  torso.position.set(0, 0.29 * scale, 0);
  torso.castShadow = true;
  root.add(torso);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.145 * scale, 10, 10), accentMat);
  chest.position.set(0, 0.3 * scale, 0.14 * scale);
  root.add(chest);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.105 * scale, 0.018 * scale, 8, 16), collarMat);
  collar.rotation.x = Math.PI / 2 - 0.35;
  collar.position.set(0, 0.37 * scale, 0.19 * scale);
  root.add(collar);

  const head = new THREE.Group();
  head.position.set(0, 0.44 * scale, 0.24 * scale);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.125 * scale, 12, 12), coatMat);
  skull.castShadow = true;
  const muzzle = new THREE.Mesh(
    new THREE.BoxGeometry(0.095 * scale, 0.08 * scale, 0.12 * scale),
    isTerrier ? accentMat : coatMat
  );
  muzzle.position.set(0, -0.025 * scale, 0.105 * scale);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.024 * scale, 8, 8), noseMat);
  nose.position.set(0, -0.005 * scale, 0.165 * scale);

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.016 * scale, 8, 8), eyeMat);
  eyeL.position.set(0.048 * scale, 0.028 * scale, 0.095 * scale);
  const eyeR = eyeL.clone();
  eyeR.position.x = -eyeL.position.x;

  head.add(skull, muzzle, nose, eyeL, eyeR);

  if (isTerrier) {
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.04 * scale, 0.095 * scale, 6), coatMat);
    earL.position.set(0.068 * scale, 0.12 * scale, 0.01 * scale);
    earL.rotation.z = -0.22;
    const earR = earL.clone();
    earR.position.x = -earL.position.x;
    earR.rotation.z = 0.22;
    head.add(earL, earR);
  } else {
    const earL = new THREE.Mesh(new THREE.CapsuleGeometry(0.042 * scale, 0.13 * scale, 6, 8), accentMat);
    earL.position.set(0.115 * scale, -0.045 * scale, 0.0);
    earL.rotation.z = 0.18;
    const earR = earL.clone();
    earR.position.x = -earL.position.x;
    earR.rotation.z = -0.18;
    head.add(earL, earR);
  }
  root.add(head);

  const makeLeg = (x: number, z: number) => {
    const legPivot = new THREE.Group();
    legPivot.position.set(x * scale, 0.22 * scale, z * scale);
    const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.038 * scale, 0.032 * scale, 0.16 * scale, 8), coatMat);
    upper.position.y = -0.08 * scale;
    upper.castShadow = true;
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.042 * scale, 8, 8), pawMat);
    paw.scale.set(1, 0.65, 1.25);
    paw.position.set(0, -0.185 * scale, 0.015 * scale);
    legPivot.add(upper, paw);
    root.add(legPivot);
    return legPivot;
  };

  const leftLeg = makeLeg(0.085, 0.13);
  const rightLeg = makeLeg(-0.085, 0.13);
  const backLeftLeg = makeLeg(0.085, -0.15);
  const backRightLeg = makeLeg(-0.085, -0.15);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.34 * scale, -0.22 * scale);
  const tailMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.025 * scale, 0.13 * scale, 4, 8), coatMat);
  tailMesh.rotation.x = -0.75;
  tailMesh.position.set(0, 0.06 * scale, -0.05 * scale);
  tailPivot.add(tailMesh);
  root.add(tailPivot);

  return {
    root,
    head,
    leftLeg,
    rightLeg,
    backLeftLeg,
    backRightLeg,
    tailPivot,
  };
}

export function buildStalkerNPC(
  faction: NpcModelVariant,
  tex: ZoneTexturePack
): ArticulatedActor {
  const root = new THREE.Group();

  const outfitTex =
    faction === 'duty' || faction === 'merc' || faction === 'bandit'
      ? tex.armorDuty
      : faction === 'ecologist'
        ? undefined
        : tex.camoFreedom;

  const outfitColor =
    faction === 'duty'
      ? 0x262629
      : faction === 'cobra'
        ? 0x3b4d30
        : faction === 'siviy'
          ? 0x564b3c
          : faction === 'loner'
            ? 0x6b5b43
            : faction === 'clear_sky'
              ? 0x3f6b8a
              : faction === 'ecologist'
                ? 0xd9621e
                : faction === 'military'
                  ? 0x455232
                  : faction === 'merc'
                    ? 0x2a394e
                    : faction === 'bandit'
                      ? 0x231f1e
                      : faction === 'monolith'
                        ? 0x9aa3a8
                        : 0x4b5c3b;

  const vestColor =
    faction === 'duty'
      ? 0x7c1d1d
      : faction === 'siviy'
        ? 0x3a3228
        : faction === 'loner'
          ? 0x3b3f2f
          : faction === 'clear_sky'
            ? 0x223342
            : faction === 'ecologist'
              ? 0xcbd5e1
              : faction === 'military'
                ? 0x2a3122
                : faction === 'merc'
                  ? 0x161b22
                  : faction === 'bandit'
                    ? 0x181615
                    : faction === 'monolith'
                      ? 0x475569
                      : 0x2b3324;

  const suitMat = makeMat(
    outfitColor,
    faction === 'ecologist' ? 0.42 : 0.82,
    faction === 'ecologist' ? 0.18 : 0.08,
    outfitTex
  );
  const vestMat = makeMat(vestColor, 0.65, 0.16);
  const skinMat = makeMat(0xc69f84, 0.72, 0.02);
  const bootMat = makeMat(0x1b1c1e, 0.75, 0.1);
  const maskMat = makeMat(0x232628, 0.55, 0.25);
  const gunMat = makeMat(0x232629, 0.38, 0.85, tex.gunMetal);

  const makeLeg = (x: number) => {
    const leg = new THREE.Group();
    leg.position.set(x, 0.88, 0);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.42, 6, 10), suitMat);
    thigh.position.y = -0.32;
    thigh.castShadow = true;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.18, 0.26), bootMat);
    boot.position.set(0, -0.78, 0.04);
    boot.castShadow = true;
    leg.add(thigh, boot);
    root.add(leg);
    return leg;
  };

  const leftLeg = makeLeg(-0.14);
  const rightLeg = makeLeg(0.14);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.62, 0.28), suitMat);
  torso.position.set(0, 1.19, 0);
  torso.castShadow = true;
  root.add(torso);

  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.49, 0.42, 0.32), vestMat);
  plate.position.set(0, 1.24, 0);
  plate.castShadow = true;
  root.add(plate);

  if (faction === 'duty' || faction === 'clear_sky' || faction === 'monolith' || faction === 'ecologist') {
    const badgeMat = makeMat(
      faction === 'duty'
        ? 0x991b1b
        : faction === 'clear_sky'
          ? 0x38bdf8
          : faction === 'ecologist'
            ? 0xf59e0b
            : 0x67e8f9,
      0.5,
      0.2
    );
    const shL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.22), badgeMat);
    shL.position.set(-0.27, 1.44, 0);
    const shR = shL.clone();
    shR.position.x = 0.27;
    root.add(shL, shR);
  }

  const backpack = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.44, 0.22),
    makeMat(
      faction === 'ecologist'
        ? 0x94a3b8
        : faction === 'monolith'
          ? 0x64748b
          : 0x3a3d2e,
      0.78,
      faction === 'ecologist' ? 0.35 : 0.06
    )
  );
  backpack.position.set(0, 1.22, -0.24);
  backpack.castShadow = true;
  root.add(backpack);

  const head = new THREE.Group();
  head.position.set(0, 1.62, 0);
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), skinMat);
  cranium.castShadow = true;
  head.add(cranium);

  if (faction === 'cobra') {
    const beret = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.14, 0.07, 14), makeMat(0x2e4a27, 0.82, 0.05));
    beret.position.set(0.02, 0.095, 0);
    beret.rotation.z = -0.2;
    const beard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.14), makeMat(0x28221e, 0.85, 0));
    beard.position.set(0, -0.06, 0.04);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.045, 0.05), makeMat(0x111315, 0.2, 0.6));
    visor.position.set(0, 0.02, 0.12);
    head.add(beret, beard, visor);
  } else if (faction === 'siviy') {
    const silverMat = makeMat(0xcbd5e1, 0.78, 0.02);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), silverMat);
    hair.rotation.x = -0.22;
    const beard = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 8), silverMat);
    beard.rotation.x = Math.PI;
    beard.position.set(0, -0.1, 0.09);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 0.04), silverMat);
    brow.position.set(0, 0.035, 0.125);
    head.add(hair, beard, brow);
  } else if (faction === 'ecologist') {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.175, 14, 12), vestMat);
    const domeVisor = new THREE.Mesh(
      new THREE.SphereGeometry(0.135, 12, 10),
      makeMat(0xeab308, 0.12, 0.75)
    );
    domeVisor.position.set(0, 0.01, 0.065);
    head.add(shell, domeVisor);
  } else if (faction === 'military') {
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.162, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
      makeMat(0x343f26, 0.68, 0.22)
    );
    helmet.position.y = 0.01;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.05, 0.05), makeMat(0x1f2937, 0.2, 0.5));
    visor.position.set(0, 0.02, 0.125);
    const mask = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.11, 10), maskMat);
    mask.rotation.x = Math.PI / 2;
    mask.position.set(0, -0.045, 0.115);
    head.add(helmet, visor, mask);
  } else if (faction === 'bandit') {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.155, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.72), suitMat);
    hood.rotation.x = -0.3;
    const faceMask = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.11, 0.16), makeMat(0x6b6661, 0.88, 0.02));
    faceMask.position.set(0, -0.045, 0.05);
    head.add(hood, faceMask);
  } else if (faction === 'monolith') {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 12), suitMat);
    const glowVisor = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.055, 0.06),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    glowVisor.position.set(0, 0.02, 0.128);
    const resp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 10), maskMat);
    resp.rotation.x = Math.PI / 2;
    resp.position.set(0, -0.05, 0.125);
    head.add(hood, glowVisor, resp);
  } else {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.155, 12, 12, 0, Math.PI * 2, 0, Math.PI * 0.72), suitMat);
    hood.rotation.x = -0.3;
    const respirator = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.11, 10), maskMat);
    respirator.rotation.x = Math.PI / 2;
    respirator.position.set(0, -0.04, 0.12);
    const goggleColor =
      faction === 'clear_sky'
        ? 0x38bdf8
        : faction === 'merc'
          ? 0x60a5fa
          : faction === 'duty'
            ? 0x994444
            : 0x526b6e;
    const goggleL = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.03, 10),
      makeMat(goggleColor, 0.18, 0.45)
    );
    goggleL.rotation.x = Math.PI / 2;
    goggleL.position.set(-0.048, 0.025, 0.125);
    const goggleR = goggleL.clone();
    goggleR.position.x = 0.048;
    head.add(hood, respirator, goggleL, goggleR);
  }
  root.add(head);

  const leftArm = new THREE.Group();
  leftArm.position.set(-0.29, 1.42, 0);
  const lArmMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.42, 6, 8), suitMat);
  lArmMesh.position.set(0, -0.2, 0.12);
  lArmMesh.rotation.x = -0.8;
  leftArm.add(lArmMesh);
  root.add(leftArm);

  const rightArm = new THREE.Group();
  rightArm.position.set(0.29, 1.42, 0);
  const rArmMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.42, 6, 8), suitMat);
  rArmMesh.position.set(0, -0.2, 0.12);
  rArmMesh.rotation.x = -0.85;
  const rifleBody = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.55), gunMat);
  rifleBody.position.set(-0.14, -0.26, 0.34);
  rifleBody.rotation.y = -0.45;
  const rifleBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.35, 8), gunMat);
  rifleBarrel.rotation.x = Math.PI / 2;
  rifleBarrel.position.set(-0.28, -0.25, 0.62);
  rifleBarrel.rotation.z = 0.45;
  const muzzleFlash = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 6, 6),
    new THREE.MeshBasicMaterial({ color: faction === 'monolith' ? 0x38bdf8 : 0xffaa33 })
  );
  muzzleFlash.position.set(-0.36, -0.25, 0.8);
  muzzleFlash.visible = false;
  rightArm.add(rArmMesh, rifleBody, rifleBarrel, muzzleFlash);
  root.add(rightArm);

  return {
    root,
    head,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    muzzleFlash,
  };
}

export function buildMutantModel(
  type: 'blind_dog' | 'bloodsucker' | 'snork' | 'giant' | 'controller' | 'chimera',
  tex: ZoneTexturePack
): ArticulatedActor {
  const root = new THREE.Group();
  const hideMat = makeMat(
    type === 'bloodsucker'
      ? 0x6b4541
      : type === 'snork'
        ? 0x5c5b46
        : type === 'giant'
          ? 0x513b36
          : type === 'controller'
            ? 0x807b6b
            : type === 'chimera'
              ? 0x2b2022
              : 0x59453b,
    0.76,
    0.05,
    tex.mutantSkin
  );
  const scarMat = makeMat(0x7c2d2d, 0.55, 0.06);
  const boneMat = makeMat(0xd6ccb6, 0.6, 0.06);
  const darkMetal = makeMat(0x252824, 0.62, 0.35);
  const eyeColor =
    type === 'bloodsucker' || type === 'chimera'
      ? 0xff3b1f
      : type === 'controller'
        ? 0x38bdf8
        : type === 'snork'
          ? 0xa3e635
          : type === 'giant'
            ? 0xf59e0b
            : 0xcbd5e1;
  const eyeGlow = new THREE.MeshStandardMaterial({
    color: eyeColor,
    emissive: eyeColor,
    emissiveIntensity: 1.9,
    roughness: 0.2,
  });

  if (type === 'blind_dog' || type === 'chimera') {
    const chScale = type === 'chimera' ? 1.54 : 1.04;
    // Muscular chest + narrow waist (two-segment predator torso)
    const chest = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.2 * chScale, 0.3 * chScale, 6, 12),
      hideMat
    );
    chest.rotation.x = Math.PI / 2 - 0.12;
    chest.position.set(0, 0.48 * chScale, 0.14 * chScale);
    chest.castShadow = true;

    const pelvis = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.155 * chScale, 0.28 * chScale, 6, 10),
      hideMat
    );
    pelvis.rotation.x = Math.PI / 2 + 0.1;
    pelvis.position.set(0, 0.42 * chScale, -0.18 * chScale);
    pelvis.castShadow = true;
    root.add(chest, pelvis);

    // Dorsal spinal crests + exposed rib cages
    for (let r = 0; r < 5; r++) {
      const rib = new THREE.Mesh(
        new THREE.TorusGeometry(0.185 * chScale, 0.015 * chScale, 5, 12, Math.PI),
        boneMat
      );
      rib.position.set(0, 0.45 * chScale, (-0.18 + r * 0.1) * chScale);
      const dorsal = new THREE.Mesh(
        new THREE.ConeGeometry(0.022 * chScale, 0.1 * chScale, 5),
        boneMat
      );
      dorsal.position.set(0, 0.65 * chScale, (-0.18 + r * 0.1) * chScale);
      dorsal.rotation.x = -0.35;
      root.add(rib, dorsal);
    }

    const head = new THREE.Group();
    head.position.set(0, 0.54 * chScale, 0.38 * chScale);
    if (type === 'chimera') {
      // Twin mutated predator skulls with curved bone horns & fangs
      [-0.14, 0.14].forEach((hx, idx) => {
        const sk = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), hideMat);
        sk.scale.set(0.95, 0.9, 1.25);
        sk.position.set(hx, 0, 0);
        const snout = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.2), hideMat);
        snout.position.set(hx, -0.02, 0.13);
        const jw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.18), scarMat);
        jw.position.set(hx, -0.09, 0.11);
        jw.rotation.x = 0.2;
        const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.026, 6, 6), eyeGlow);
        e1.position.set(hx - 0.048, 0.045, 0.16);
        const e2 = e1.clone();
        e2.position.x = hx + 0.048;
        const horn = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.18, 6), boneMat);
        horn.position.set(hx + (idx === 0 ? -0.08 : 0.08), 0.14, -0.02);
        horn.rotation.set(-0.5, 0, idx === 0 ? 0.35 : -0.35);
        const fangL = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.055, 5), boneMat);
        fangL.rotation.x = Math.PI;
        fangL.position.set(hx - 0.042, -0.065, 0.2);
        const fangR = fangL.clone();
        fangR.position.x = hx + 0.042;
        head.add(sk, snout, jw, e1, e2, horn, fangL, fangR);
      });
    } else {
      // Blind dog scarred snout, eyeless scar tissue & sharp teeth
      const skull = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), hideMat);
      skull.scale.set(0.92, 0.9, 1.22);
      const snout = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.19), hideMat);
      snout.position.set(0, -0.025, 0.12);
      const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.055, 0.17), scarMat);
      jaw.position.set(0, -0.085, 0.1);
      jaw.rotation.x = 0.18;
      const scarL = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.016, 0.03), scarMat);
      scarL.position.set(-0.06, 0.035, 0.13);
      scarL.rotation.z = 0.3;
      const scarR = scarL.clone();
      scarR.position.x = 0.06;
      scarR.rotation.z = -0.3;
      const earL = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.11, 5), hideMat);
      earL.position.set(-0.085, 0.1, -0.03);
      earL.rotation.z = 0.45;
      const earR = earL.clone();
      earR.position.x = 0.085;
      earR.rotation.z = -0.45;
      head.add(skull, snout, jaw, scarL, scarR, earL, earR);
    }
    root.add(head);

    const makeDogLeg = (x: number, z: number) => {
      const p = new THREE.Group();
      p.position.set(x * chScale, 0.39 * chScale, z * chScale);
      const upper = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.052 * chScale, 0.18 * chScale, 5, 8),
        hideMat
      );
      upper.position.y = -0.09 * chScale;
      upper.rotation.x = z > 0 ? -0.15 : 0.25;
      const lower = new THREE.Mesh(
        new THREE.CylinderGeometry(0.034 * chScale, 0.025 * chScale, 0.22 * chScale, 6),
        hideMat
      );
      lower.position.set(0, -0.26 * chScale, z > 0 ? -0.02 * chScale : -0.05 * chScale);
      lower.castShadow = true;
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.022 * chScale, 0.06 * chScale, 4), boneMat);
      claw.rotation.x = Math.PI / 2;
      claw.position.set(0, -0.36 * chScale, (z > 0 ? 0.02 : -0.01) * chScale);
      p.add(upper, lower, claw);
      root.add(p);
      return p;
    };
    const leftLeg = makeDogLeg(0.14, 0.24);
    const rightLeg = makeDogLeg(-0.14, 0.24);
    const backLeftLeg = makeDogLeg(0.14, -0.25);
    const backRightLeg = makeDogLeg(-0.14, -0.25);

    const tailPivot = new THREE.Group();
    tailPivot.position.set(0, 0.48 * chScale, -0.35 * chScale);
    const tail = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014 * chScale, 0.03 * chScale, 0.34 * chScale, 6),
      hideMat
    );
    tail.rotation.x = -0.95;
    tail.position.set(0, 0.1 * chScale, -0.11 * chScale);
    tailPivot.add(tail);
    root.add(tailPivot);

    return { root, head, leftLeg, rightLeg, backLeftLeg, backRightLeg, tailPivot };
  }

  // Bipedal / Hunched Mutants: Bloodsucker, Snork, Giant, Controller
  const s =
    type === 'giant'
      ? 1.52
      : type === 'controller'
        ? 1.2
        : type === 'snork'
          ? 0.94
          : 1.1;
  const makeLeg = (x: number, isVestigial = false) => {
    const leg = new THREE.Group();
    leg.position.set(x * s, 0.85 * s, 0);
    const rad = isVestigial ? 0.075 * s : type === 'giant' ? 0.16 * s : 0.105 * s;
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(rad, 0.32 * s, 6, 10), hideMat);
    thigh.position.set(0, -0.24 * s, 0.04 * s);
    thigh.rotation.x = type === 'snork' ? -0.35 : -0.12;
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(rad * 0.78, 0.34 * s, 5, 8), hideMat);
    shin.position.set(0, -0.56 * s, -0.02 * s);
    shin.castShadow = true;
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16 * s, 0.1 * s, 0.24 * s), boneMat);
    foot.position.set(0, -0.78 * s, 0.05 * s);
    leg.add(thigh, shin, foot);
    root.add(leg);
    return leg;
  };
  const leftLeg = makeLeg(-0.18, false);
  const rightLeg = makeLeg(0.18, type === 'giant');

  const torsoMat =
    type === 'snork'
      ? makeMat(0x3f4730, 0.88, 0.04, tex.camoFreedom)
      : type === 'controller'
        ? makeMat(0x3b352d, 0.9, 0.03)
        : hideMat;
  const torso = new THREE.Mesh(
    new THREE.CapsuleGeometry(type === 'giant' ? 0.36 * s : 0.24 * s, 0.44 * s, 6, 12),
    torsoMat
  );
  torso.position.set(0, 1.2 * s, 0.06 * s);
  torso.rotation.x = type === 'snork' ? 0.56 : type === 'controller' ? 0.14 : 0.28;
  torso.castShadow = true;
  root.add(torso);

  // Exposed spine vertebrae on Bloodsucker & Snork
  if (type === 'bloodsucker' || type === 'snork') {
    for (let v = 0; v < 5; v++) {
      const vert = new THREE.Mesh(new THREE.ConeGeometry(0.03 * s, 0.09 * s, 5), boneMat);
      vert.position.set(0, (1.02 + v * 0.11) * s, (-0.16 + v * 0.04) * s);
      vert.rotation.x = -1.1;
      root.add(vert);
    }
  }

  const head = new THREE.Group();
  head.position.set(0, type === 'giant' ? 1.46 * s : 1.62 * s, type === 'snork' ? 0.28 * s : 0.18 * s);
  const skull = new THREE.Mesh(
    new THREE.SphereGeometry(type === 'controller' ? 0.24 * s : type === 'giant' ? 0.22 * s : 0.165 * s, 12, 12),
    hideMat
  );
  if (type === 'controller') skull.scale.set(1.16, 1.32, 1.2);
  skull.castShadow = true;
  head.add(skull);

  if (type === 'bloodsucker') {
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), eyeGlow);
    eyeL.position.set(-0.058, 0.035, 0.145);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.058;
    head.add(eyeL, eyeR);
    // Segmented curved mouth tentacles
    for (let t = 0; t < 6; t++) {
      const tentGroup = new THREE.Group();
      tentGroup.position.set((t - 2.5) * 0.028, -0.05, 0.13);
      const seg1 = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.015, 0.14, 6), scarMat);
      seg1.position.y = -0.07;
      seg1.rotation.x = 0.35;
      const seg2 = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.12, 6), hideMat);
      seg2.position.set(0, -0.17, 0.045);
      seg2.rotation.x = Math.PI - 0.15;
      tentGroup.add(seg1, seg2);
      head.add(tentGroup);
    }
  } else if (type === 'controller') {
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), eyeGlow);
    eyeL.position.set(-0.075, 0.01, 0.225);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.075;
    head.add(eyeL, eyeR);
    // Pulsing cranial psi-bulges
    for (let b = 0; b < 5; b++) {
      const node = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), eyeGlow);
      node.position.set((b % 2 === 0 ? -1 : 1) * 0.1, 0.15 + (b % 3) * 0.05, -0.08 + b * 0.04);
      head.add(node);
    }
  } else if (type === 'snork') {
    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.165, 12, 10), darkMetal);
    const lensL = new THREE.Mesh(new THREE.CircleGeometry(0.042, 10), eyeGlow);
    lensL.position.set(-0.058, 0.03, 0.162);
    const lensR = lensL.clone();
    lensR.position.x = 0.058;
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.1, 10), darkMetal);
    snout.rotation.x = Math.PI / 2;
    snout.position.set(0, -0.04, 0.16);
    const hose = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.34, 8), darkMetal);
    hose.position.set(0, -0.17, 0.14);
    hose.rotation.x = 0.48;
    head.add(mask, lensL, lensR, snout, hose);
  } else {
    // Pseudogiant heavy skull ridge & gaping maw
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.32 * s, 0.1 * s, 0.18 * s), hideMat);
    brow.position.set(0, 0.06 * s, 0.12 * s);
    const maw = new THREE.Mesh(new THREE.BoxGeometry(0.24 * s, 0.12 * s, 0.14 * s), scarMat);
    maw.position.set(0, -0.09 * s, 0.15 * s);
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.025 * s, 6, 6), eyeGlow);
    eyeL.position.set(-0.07 * s, 0.02 * s, 0.2 * s);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.07 * s;
    head.add(brow, maw, eyeL, eyeR);
  }
  root.add(head);

  const makeArm = (x: number) => {
    const arm = new THREE.Group();
    const armThick = type === 'giant' ? 0.145 * s : 0.08 * s;
    arm.position.set(x * s, 1.44 * s, 0.08 * s);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(armThick, 0.34 * s, 6, 8), hideMat);
    upper.position.set(0, -0.18 * s, 0.1 * s);
    upper.rotation.x = -0.65;
    const fore = new THREE.Mesh(
      new THREE.CapsuleGeometry(armThick * (type === 'giant' ? 1.15 : 0.85), 0.34 * s, 6, 8),
      hideMat
    );
    fore.position.set(0, -0.44 * s, 0.28 * s);
    fore.rotation.x = -0.95;
    fore.castShadow = true;
    arm.add(upper, fore);

    for (let c = -1; c <= 1; c++) {
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.022 * s, 0.13 * s, 5), boneMat);
      claw.position.set(c * 0.036 * s, -0.58 * s, 0.44 * s);
      claw.rotation.x = Math.PI * 0.72;
      arm.add(claw);
    }
    root.add(arm);
    return arm;
  };
  const leftArm = makeArm(type === 'giant' ? -0.44 : -0.32);
  const rightArm = makeArm(type === 'giant' ? 0.44 : 0.32);

  return { root, head, leftArm, rightArm, leftLeg, rightLeg };
}

export type FallenCorpseFaction =
  | 'stalker'
  | 'freedom'
  | 'duty'
  | 'clear_sky'
  | 'ecologist'
  | 'military'
  | 'merc'
  | 'bandit'
  | 'monolith';

export function buildFallenCorpse(
  faction: FallenCorpseFaction,
  tex: ZoneTexturePack
): THREE.Group {
  const root = new THREE.Group();

  const suitTex =
    faction === 'duty' || faction === 'merc' || faction === 'bandit'
      ? tex.armorDuty
      : faction === 'ecologist'
        ? undefined
        : tex.camoFreedom;
  const suitColor =
    faction === 'duty'
      ? 0x262629
      : faction === 'freedom'
        ? 0x455437
        : faction === 'clear_sky'
          ? 0x3f6b8a
          : faction === 'ecologist'
            ? 0xd9621e
            : faction === 'military'
              ? 0x455232
              : faction === 'merc'
                ? 0x2a394e
                : faction === 'bandit'
                  ? 0x231f1e
                  : faction === 'monolith'
                    ? 0x9aa3a8
                    : 0x4d4a3f;
  const vestColor =
    faction === 'duty'
      ? 0x6b1c1c
      : faction === 'ecologist'
        ? 0xcbd5e1
        : faction === 'clear_sky'
          ? 0x223342
          : faction === 'merc'
            ? 0x161b22
            : 0x2a2f26;

  const suitMat = makeMat(suitColor, 0.85, 0.06, suitTex);
  const vestMat = makeMat(vestColor, 0.72, 0.14);
  const bootMat = makeMat(0x18191b, 0.8, 0.1);
  const packMat = makeMat(0x3a3d2e, 0.88, 0.05);
  const maskMat = makeMat(0x222526, 0.55, 0.25);

  const body = new THREE.Group();
  body.position.y = 0.16;

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.24, 0.58), suitMat);
  torso.castShadow = true;
  torso.receiveShadow = true;
  body.add(torso);

  const rig = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.27, 0.38), vestMat);
  rig.position.set(0, 0.01, 0.04);
  rig.castShadow = true;
  body.add(rig);

  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.18, 0.36), packMat);
  pack.position.set(0.24, -0.02, -0.05);
  pack.rotation.z = -0.35;
  pack.castShadow = true;
  body.add(pack);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.135, 10, 10), suitMat);
  head.position.set(0.03, 0.01, 0.42);
  head.castShadow = true;
  const mask = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.1, 8), maskMat);
  mask.position.set(0.06, 0.07, 0.46);
  mask.rotation.z = -0.4;
  body.add(head, mask);

  const legL = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.44, 5, 8), suitMat);
  legL.rotation.x = Math.PI / 2;
  legL.rotation.z = 0.16;
  legL.position.set(-0.15, -0.02, -0.52);
  legL.castShadow = true;

  const legR = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.44, 5, 8), suitMat);
  legR.rotation.x = Math.PI / 2;
  legR.rotation.z = -0.24;
  legR.position.set(0.18, -0.02, -0.5);
  legR.castShadow = true;

  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.22), bootMat);
  bootL.position.set(-0.22, 0.01, -0.84);
  const bootR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.22), bootMat);
  bootR.position.set(0.26, 0.01, -0.82);

  const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.4, 5, 8), suitMat);
  armL.rotation.x = Math.PI / 2;
  armL.rotation.z = 0.62;
  armL.position.set(-0.34, -0.03, 0.12);
  armL.castShadow = true;

  const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.4, 5, 8), suitMat);
  armR.rotation.x = Math.PI / 2;
  armR.rotation.z = -0.48;
  armR.position.set(0.32, -0.03, 0.04);
  armR.castShadow = true;

  body.add(legL, legR, bootL, bootR, armL, armR);
  root.add(body);
  return root;
}
