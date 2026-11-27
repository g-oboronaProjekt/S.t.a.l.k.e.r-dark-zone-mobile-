import * as THREE from 'three';

export interface ZoneTexturePack {
  terrain: THREE.CanvasTexture;
  terrainSnow: THREE.CanvasTexture;
  terrainBump: THREE.CanvasTexture;
  concrete: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  brick: THREE.CanvasTexture;
  rustMetal: THREE.CanvasTexture;
  asphalt: THREE.CanvasTexture;
  wood: THREE.CanvasTexture;
  bark: THREE.CanvasTexture;
  gunMetal: THREE.CanvasTexture;
  polymer: THREE.CanvasTexture;
  camoFreedom: THREE.CanvasTexture;
  armorDuty: THREE.CanvasTexture;
  mutantSkin: THREE.CanvasTexture;
  radSign: THREE.CanvasTexture;
  bloodSplat: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(size = 512): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

// Deterministic pseudo-random for crisp repeatable textures
function seededRandom(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function configureTex(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  maxAniso: number,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAniso;
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createZoneTexturePack(renderer: THREE.WebGLRenderer): ZoneTexturePack {
  const maxAniso = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
  const rand = seededRandom(19860426);

  // 1. Terrain (mud, moss, dry autumn grass)
  const [terrC, terrCtx] = makeCanvas(512);
  const [terrBC, terrBCtx] = makeCanvas(512);
  terrCtx.fillStyle = '#363b2a';
  terrCtx.fillRect(0, 0, 512, 512);
  terrBCtx.fillStyle = '#808080';
  terrBCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6000; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 1 + rand() * 6;
    const v = rand();
    terrCtx.fillStyle =
      v < 0.35
        ? 'rgba(42, 36, 26, 0.32)'
        : v < 0.7
          ? 'rgba(65, 74, 45, 0.28)'
          : 'rgba(92, 84, 55, 0.22)';
    terrCtx.beginPath();
    terrCtx.arc(x, y, r, 0, Math.PI * 2);
    terrCtx.fill();

    const bv = Math.floor(100 + rand() * 70);
    terrBCtx.fillStyle = `rgba(${bv},${bv},${bv},0.35)`;
    terrBCtx.fillRect(x, y, r, r);
  }
  // Grass blades
  for (let i = 0; i < 1800; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    terrCtx.strokeStyle = rand() > 0.5 ? 'rgba(72, 82, 44, 0.45)' : 'rgba(104, 92, 54, 0.35)';
    terrCtx.lineWidth = 1;
    terrCtx.beginPath();
    terrCtx.moveTo(x, y);
    terrCtx.lineTo(x + (rand() - 0.5) * 4, y - 4 - rand() * 6);
    terrCtx.stroke();
  }

  // 1b. Winter Snow Terrain (clean snow cover with wind-drifts & ice crystals)
  const [snowTerrC, snowTerrCtx] = makeCanvas(512);
  snowTerrCtx.fillStyle = '#edf3f8';
  snowTerrCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4200; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const r = 1.5 + rand() * 9;
    const v = rand();
    snowTerrCtx.fillStyle =
      v < 0.45
        ? 'rgba(255, 255, 255, 0.48)'
        : v < 0.85
          ? 'rgba(216, 229, 242, 0.34)'
          : 'rgba(176, 192, 206, 0.16)';
    snowTerrCtx.beginPath();
    snowTerrCtx.arc(x, y, r, 0, Math.PI * 2);
    snowTerrCtx.fill();
  }
  for (let i = 0; i < 650; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    snowTerrCtx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    snowTerrCtx.lineWidth = 1.2;
    snowTerrCtx.beginPath();
    snowTerrCtx.moveTo(x, y);
    snowTerrCtx.lineTo(x + 8 + rand() * 14, y + (rand() - 0.5) * 3);
    snowTerrCtx.stroke();
  }

  // 2. Concrete (Soviet weathered concrete slabs)
  const [concC, concCtx] = makeCanvas(512);
  const [concBC, concBCtx] = makeCanvas(512);
  concCtx.fillStyle = '#6f736e';
  concCtx.fillRect(0, 0, 512, 512);
  concBCtx.fillStyle = '#808080';
  concBCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4500; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const sz = 1 + rand() * 5;
    const shade = Math.floor(85 + rand() * 48);
    concCtx.fillStyle = `rgba(${shade}, ${shade + 2}, ${shade - 2}, 0.28)`;
    concCtx.fillRect(x, y, sz, sz);
    const bShade = Math.floor(95 + rand() * 65);
    concBCtx.fillStyle = `rgba(${bShade},${bShade},${bShade},0.25)`;
    concBCtx.fillRect(x, y, sz, sz);
  }
  // Slab seams & moisture stains
  concCtx.strokeStyle = 'rgba(35, 38, 34, 0.55)';
  concCtx.lineWidth = 3;
  concCtx.strokeRect(2, 2, 254, 254);
  concCtx.strokeRect(256, 256, 254, 254);
  concBCtx.strokeStyle = 'rgba(20,20,20,0.7)';
  concBCtx.lineWidth = 3;
  concBCtx.strokeRect(2, 2, 254, 254);
  concBCtx.strokeRect(256, 256, 254, 254);
  // Cracks
  for (let c = 0; c < 12; c++) {
    let cx = rand() * 512;
    let cy = rand() * 512;
    concCtx.strokeStyle = 'rgba(34, 36, 33, 0.48)';
    concCtx.lineWidth = 1.2;
    concCtx.beginPath();
    concCtx.moveTo(cx, cy);
    for (let s = 0; s < 8; s++) {
      cx += (rand() - 0.5) * 24;
      cy += (rand() - 0.5) * 24;
      concCtx.lineTo(cx, cy);
    }
    concCtx.stroke();
  }

  // 3. Weathered Soviet Brick
  const [brickC, brickCtx] = makeCanvas(512);
  brickCtx.fillStyle = '#534f48'; // mortar
  brickCtx.fillRect(0, 0, 512, 512);
  const rows = 16;
  const cols = 8;
  const bh = 512 / rows;
  const bw = 512 / cols;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const bx = c * bw + offset;
      const by = r * bh;
      const red = Math.floor(110 + rand() * 38);
      const green = Math.floor(54 + rand() * 22);
      const blue = Math.floor(42 + rand() * 18);
      brickCtx.fillStyle = `rgb(${red},${green},${blue})`;
      brickCtx.fillRect(bx + 2, by + 2, bw - 4, bh - 4);
      if (rand() < 0.25) {
        brickCtx.fillStyle = 'rgba(30,32,28,0.28)';
        brickCtx.fillRect(bx + 2, by + 2, bw - 4, bh - 4);
      }
    }
  }

  // 4. Rusted Corrugated Metal
  const [rustC, rustCtx] = makeCanvas(512);
  rustCtx.fillStyle = '#4a4e4f';
  rustCtx.fillRect(0, 0, 512, 512);
  for (let x = 0; x < 512; x += 16) {
    const grad = rustCtx.createLinearGradient(x, 0, x + 16, 0);
    grad.addColorStop(0, 'rgba(30,32,34,0.45)');
    grad.addColorStop(0.5, 'rgba(130,138,140,0.2)');
    grad.addColorStop(1, 'rgba(30,32,34,0.45)');
    rustCtx.fillStyle = grad;
    rustCtx.fillRect(x, 0, 16, 512);
  }
  for (let i = 0; i < 900; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const w = 3 + rand() * 14;
    const h = 8 + rand() * 35;
    rustCtx.fillStyle =
      rand() > 0.35 ? 'rgba(122, 58, 28, 0.36)' : 'rgba(84, 38, 18, 0.32)';
    rustCtx.fillRect(x, y, w, h);
  }

  // 5. Asphalt road
  const [aspC, aspCtx] = makeCanvas(512);
  aspCtx.fillStyle = '#2d3030';
  aspCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 6500; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const g = Math.floor(32 + rand() * 34);
    aspCtx.fillStyle = `rgb(${g},${g + 1},${g})`;
    aspCtx.fillRect(x, y, 2, 2);
  }
  // Faded dashed center line
  aspCtx.fillStyle = 'rgba(190, 175, 110, 0.45)';
  aspCtx.fillRect(248, 30, 14, 180);
  aspCtx.fillRect(248, 290, 14, 180);

  // 6. Weathered Wood planks
  const [woodC, woodCtx] = makeCanvas(512);
  woodCtx.fillStyle = '#52402d';
  woodCtx.fillRect(0, 0, 512, 512);
  for (let p = 0; p < 8; p++) {
    const py = p * 64;
    woodCtx.fillStyle = `rgb(${68 + Math.floor(rand() * 24)}, ${52 + Math.floor(rand() * 18)}, ${36 + Math.floor(rand() * 12)})`;
    woodCtx.fillRect(0, py + 2, 512, 60);
    for (let g = 0; g < 18; g++) {
      woodCtx.strokeStyle = 'rgba(28, 20, 14, 0.32)';
      woodCtx.beginPath();
      woodCtx.moveTo(0, py + rand() * 60);
      woodCtx.lineTo(512, py + rand() * 60);
      woodCtx.stroke();
    }
  }

  // 7. Tree Bark
  const [barkC, barkCtx] = makeCanvas(256);
  barkCtx.fillStyle = '#3a2d22';
  barkCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 450; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    barkCtx.fillStyle = rand() > 0.4 ? 'rgba(25, 18, 13, 0.55)' : 'rgba(78, 63, 47, 0.4)';
    barkCtx.fillRect(x, y, 3 + rand() * 4, 18 + rand() * 35);
  }

  // 8. Parkerized Gun Metal
  const [gunC, gunCtx] = makeCanvas(256);
  gunCtx.fillStyle = '#25282c';
  gunCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1800; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const v = Math.floor(28 + rand() * 26);
    gunCtx.fillStyle = `rgba(${v},${v + 2},${v + 5},0.35)`;
    gunCtx.fillRect(x, y, 3, 1);
  }

  // 9. Tactical Polymer
  const [polyC, polyCtx] = makeCanvas(256);
  polyCtx.fillStyle = '#1b1d1e';
  polyCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2000; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const v = Math.floor(18 + rand() * 20);
    polyCtx.fillStyle = `rgb(${v},${v},${v})`;
    polyCtx.fillRect(x, y, 2, 2);
  }

  // 10. Freedom Camo
  const [freeC, freeCtx] = makeCanvas(256);
  freeCtx.fillStyle = '#414f35';
  freeCtx.fillRect(0, 0, 256, 256);
  const freeColors = ['#2d3823', '#566544', '#6d6245', '#20261b'];
  for (let i = 0; i < 260; i++) {
    freeCtx.fillStyle = freeColors[Math.floor(rand() * freeColors.length)];
    freeCtx.beginPath();
    freeCtx.ellipse(rand() * 256, rand() * 256, 6 + rand() * 14, 4 + rand() * 10, rand() * Math.PI, 0, Math.PI * 2);
    freeCtx.fill();
  }

  // 11. Duty Armor (charcoal + red)
  const [dutyC, dutyCtx] = makeCanvas(256);
  dutyCtx.fillStyle = '#1e1f22';
  dutyCtx.fillRect(0, 0, 256, 256);
  dutyCtx.fillStyle = '#7c1e1e';
  dutyCtx.fillRect(0, 96, 256, 44);
  for (let i = 0; i < 600; i++) {
    dutyCtx.fillStyle = 'rgba(255,255,255,0.04)';
    dutyCtx.fillRect(rand() * 256, rand() * 256, 3, 3);
  }

  // 12. Mutant Skin
  const [mutC, mutCtx] = makeCanvas(256);
  mutCtx.fillStyle = '#4e3b36';
  mutCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    mutCtx.fillStyle = rand() > 0.5 ? 'rgba(92, 52, 46, 0.35)' : 'rgba(32, 24, 22, 0.45)';
    mutCtx.beginPath();
    mutCtx.arc(rand() * 256, rand() * 256, 2 + rand() * 6, 0, Math.PI * 2);
    mutCtx.fill();
  }

  // 13. Radiation Warning Sign
  const [radC, radCtx] = makeCanvas(256);
  radCtx.fillStyle = '#c9a227';
  radCtx.fillRect(0, 0, 256, 256);
  radCtx.strokeStyle = '#141414';
  radCtx.lineWidth = 14;
  radCtx.strokeRect(10, 10, 236, 236);
  radCtx.fillStyle = '#141414';
  radCtx.beginPath();
  radCtx.arc(128, 118, 18, 0, Math.PI * 2);
  radCtx.fill();
  for (let a = 0; a < 3; a++) {
    const startAngle = (a * Math.PI * 2) / 3 - Math.PI / 6;
    radCtx.beginPath();
    radCtx.moveTo(128, 118);
    radCtx.arc(128, 118, 68, startAngle, startAngle + Math.PI / 3);
    radCtx.closePath();
    radCtx.fill();
  }
  radCtx.fillStyle = '#c9a227';
  radCtx.beginPath();
  radCtx.arc(128, 118, 25, 0, Math.PI * 2);
  radCtx.fill();
  radCtx.fillStyle = '#141414';
  radCtx.beginPath();
  radCtx.arc(128, 118, 14, 0, Math.PI * 2);
  radCtx.fill();
  radCtx.font = 'bold 26px sans-serif';
  radCtx.textAlign = 'center';
  radCtx.fillText('НЕБЕЗПЕКА', 128, 222);

  // 14. Organic Blood Splat Pool Decal
  const [bloodC, bloodCtx] = makeCanvas(256);
  bloodCtx.clearRect(0, 0, 256, 256);
  const bGrad = bloodCtx.createRadialGradient(128, 128, 12, 128, 128, 108);
  bGrad.addColorStop(0, 'rgba(92, 6, 8, 0.96)');
  bGrad.addColorStop(0.42, 'rgba(116, 10, 12, 0.85)');
  bGrad.addColorStop(0.74, 'rgba(72, 6, 8, 0.45)');
  bGrad.addColorStop(1, 'rgba(55, 4, 6, 0)');
  bloodCtx.fillStyle = bGrad;
  bloodCtx.beginPath();
  bloodCtx.arc(128, 128, 108, 0, Math.PI * 2);
  bloodCtx.fill();
  for (let i = 0; i < 34; i++) {
    const ang = rand() * Math.PI * 2;
    const dist = 36 + rand() * 76;
    const r = 4 + rand() * 16;
    bloodCtx.fillStyle = rand() > 0.35 ? 'rgba(98, 8, 10, 0.78)' : 'rgba(64, 5, 7, 0.72)';
    bloodCtx.beginPath();
    bloodCtx.ellipse(
      128 + Math.cos(ang) * dist,
      128 + Math.sin(ang) * dist,
      r * (0.7 + rand() * 0.8),
      r * (0.5 + rand() * 0.7),
      ang,
      0,
      Math.PI * 2
    );
    bloodCtx.fill();
  }
  const bloodTex = new THREE.CanvasTexture(bloodC);
  bloodTex.colorSpace = THREE.SRGBColorSpace;
  bloodTex.needsUpdate = true;

  const pack: ZoneTexturePack = {
    terrain: configureTex(terrC, 46, 46, maxAniso, true),
    terrainSnow: configureTex(snowTerrC, 46, 46, maxAniso, true),
    terrainBump: configureTex(terrBC, 46, 46, maxAniso, false),
    concrete: configureTex(concC, 2, 2, maxAniso, true),
    concreteBump: configureTex(concBC, 2, 2, maxAniso, false),
    brick: configureTex(brickC, 2, 2, maxAniso, true),
    rustMetal: configureTex(rustC, 2, 2, maxAniso, true),
    asphalt: configureTex(aspC, 1, 18, maxAniso, true),
    wood: configureTex(woodC, 2, 2, maxAniso, true),
    bark: configureTex(barkC, 1, 3, maxAniso, true),
    gunMetal: configureTex(gunC, 1, 1, maxAniso, true),
    polymer: configureTex(polyC, 1, 1, maxAniso, true),
    camoFreedom: configureTex(freeC, 2, 2, maxAniso, true),
    armorDuty: configureTex(dutyC, 1, 1, maxAniso, true),
    mutantSkin: configureTex(mutC, 2, 2, maxAniso, true),
    radSign: configureTex(radC, 1, 1, maxAniso, true),
    bloodSplat: bloodTex,
    dispose: () => {
      pack.terrain.dispose();
      pack.terrainSnow.dispose();
      pack.terrainBump.dispose();
      pack.concrete.dispose();
      pack.concreteBump.dispose();
      pack.brick.dispose();
      pack.rustMetal.dispose();
      pack.asphalt.dispose();
      pack.wood.dispose();
      pack.bark.dispose();
      pack.gunMetal.dispose();
      pack.polymer.dispose();
      pack.camoFreedom.dispose();
      pack.armorDuty.dispose();
      pack.mutantSkin.dispose();
      pack.radSign.dispose();
      pack.bloodSplat.dispose();
    },
  };

  return pack;
}
