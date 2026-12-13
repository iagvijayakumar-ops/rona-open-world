import * as THREE from 'three';

export interface ProceduralTextures {
  asphalt: THREE.CanvasTexture;
  asphaltRoughness: THREE.CanvasTexture;
  asphaltEmissive: THREE.CanvasTexture;
  sidewalk: THREE.CanvasTexture;
  glassTower: THREE.CanvasTexture;
  glassTowerEmissive: THREE.CanvasTexture;
  civicFacade: THREE.CanvasTexture;
  silkFacade: THREE.CanvasTexture;
  silkFacadeEmissive: THREE.CanvasTexture;
  oldRonaFacade: THREE.CanvasTexture;
  woodFloor: THREE.CanvasTexture;
  plasterWall: THREE.CanvasTexture;
  marbleFloor: THREE.CanvasTexture;
  turbineFloor: THREE.CanvasTexture;
  fabricBump: THREE.CanvasTexture;
  billboards: THREE.CanvasTexture[];
  verticalBillboards: THREE.CanvasTexture[];
  skyDay: THREE.CanvasTexture;
  skyDusk: THREE.CanvasTexture;
  skyNight: THREE.CanvasTexture;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finishTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
  isColor = true
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextures {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));

  // 1. 60% DOMINANT — Grounded Wet Asphalt Road Albedo (#121722) + Subtle Puddle Roughness + Clear Retro Markings
  const [ac, actx] = makeCanvas(512, 512);
  const [arc, arctx] = makeCanvas(512, 512);
  const [aec, aectx] = makeCanvas(512, 512);

  actx.fillStyle = '#141925';
  actx.fillRect(0, 0, 512, 512);
  // Dry asphalt base roughness ~0.78 (rgb 200)
  arctx.fillStyle = 'rgb(200,200,200)';
  arctx.fillRect(0, 0, 512, 512);
  aectx.fillStyle = '#000000';
  aectx.fillRect(0, 0, 512, 512);

  // Subtle shoulder curb-edge bands so road boundaries stay unmistakable even in rain/flooding
  actx.fillStyle = '#252e40';
  actx.fillRect(0, 0, 18, 512);
  actx.fillRect(494, 0, 18, 512);

  // Crisp off-white solid shoulder lines (grounded retro contrast, non-blinding)
  actx.fillStyle = '#cbd5e1';
  actx.fillRect(22, 0, 8, 512);
  actx.fillRect(482, 0, 8, 512);
  aectx.fillStyle = '#475569';
  aectx.fillRect(23, 0, 6, 512);
  aectx.fillRect(483, 0, 6, 512);

  // Micro asphalt grain
  for (let i = 0; i < 4200; i++) {
    const x = 32 + ((i * 73) % 448);
    const y = (i * 197 + Math.floor(i / 7)) % 512;
    const v = 16 + (i % 15);
    actx.fillStyle = `rgb(${v},${v + 5},${v + 13})`;
    actx.fillRect(x, y, 2, 2);
  }

  // Restrained reflective rain puddle streaks (roughness ~0.16 => rgb 40)
  for (let p = 0; p < 12; p++) {
    const px = ((p * 89 + 52) % 400) + 56;
    const py = ((p * 137 + 20) % 480) + 16;
    const rx = 22 + (p % 4) * 14;
    const ry = 55 + (p % 3) * 32;
    const rg = arctx.createRadialGradient(px, py, 6, px, py, ry);
    rg.addColorStop(0, 'rgb(38,38,38)');
    rg.addColorStop(0.6, 'rgb(64,64,64)');
    rg.addColorStop(1, 'rgba(200,200,200,0)');
    arctx.fillStyle = rg;
    arctx.beginPath();
    arctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
    arctx.fill();

    // Subtle darker wet sheen in albedo
    actx.fillStyle = 'rgba(7, 11, 20, 0.34)';
    actx.beginPath();
    actx.ellipse(px, py, rx * 0.85, ry * 0.85, 0, 0, Math.PI * 2);
    actx.fill();
  }

  // Double Warm Amber (#E0A82E) center line + Clean Off-White (#D8DEE9) dashed lane dividers
  actx.fillStyle = '#E0A82E';
  actx.fillRect(247, 0, 6, 512);
  actx.fillRect(259, 0, 6, 512);
  aectx.fillStyle = '#7A5912';
  aectx.fillRect(248, 0, 4, 512);
  aectx.fillRect(260, 0, 4, 512);

  actx.fillStyle = '#D8DEE9';
  aectx.fillStyle = '#526075';
  for (let y = 16; y < 512; y += 64) {
    actx.fillRect(136, y, 6, 32);
    actx.fillRect(370, y, 6, 32);
    aectx.fillRect(137, y, 4, 32);
    aectx.fillRect(371, y, 4, 32);
  }
  const asphalt = finishTexture(ac, aniso, 1, 12);
  const asphaltRoughness = finishTexture(arc, aniso, 1, 12, false);
  const asphaltEmissive = finishTexture(aec, aniso, 1, 12);

  // 2. Dark Slate Concrete Sidewalks (#161D30) + Hazard Yellow/Black Curb Trim (#FFB703 / #090B10)
  const [sc, sctx] = makeCanvas(256, 256);
  sctx.fillStyle = '#161D30';
  sctx.fillRect(0, 0, 256, 256);
  sctx.strokeStyle = '#0C1222';
  sctx.lineWidth = 2;
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      const shade = 20 + ((x * 7 + y * 13) % 10);
      sctx.fillStyle = `rgb(${shade},${shade + 7},${shade + 22})`;
      sctx.fillRect(x + 1, y + 1, 30, 30);
      sctx.strokeRect(x, y, 32, 32);
    }
  }
  // Subtle hazard curb border strip along tile edge
  sctx.fillStyle = '#090B10';
  sctx.fillRect(0, 0, 256, 8);
  sctx.fillStyle = '#FFB703';
  for (let x = 0; x < 256; x += 32) {
    sctx.fillRect(x, 0, 14, 6);
  }
  const sidewalk = finishTexture(sc, aniso, 32, 32);

  // 3. 30% SECONDARY — Tech Sector Obsidian-Blue Glass Skyscrapers (#0F172A) + 80% dark / 15% warm amber / 5% electric cyan window emissive
  const [gc, gctx] = makeCanvas(512, 512);
  const [gec, gectx] = makeCanvas(512, 512);
  gctx.fillStyle = '#0F172A';
  gctx.fillRect(0, 0, 512, 512);
  gectx.fillStyle = '#000000';
  gectx.fillRect(0, 0, 512, 512);

  for (let row = 0; row < 20; row++) {
    for (let col = 0; col < 10; col++) {
      const x = col * 51 + 5;
      const y = row * 25 + 4;
      const hash = ((row * 37 + col * 71 + 19) * 13) % 100;
      if (hash < 5) {
        // 5% Electric Cyan (#00F5D4)
        gctx.fillStyle = '#00F5D4';
        gectx.fillStyle = '#00F5D4';
      } else if (hash < 20) {
        // 15% Warm Amber (#FFBE0B)
        gctx.fillStyle = '#FFBE0B';
        gectx.fillStyle = '#FFBE0B';
      } else {
        // 80% Dark reflective obsidian glass
        gctx.fillStyle = hash % 2 === 0 ? '#111c33' : '#0b1324';
        gectx.fillStyle = '#000000';
      }
      gctx.fillRect(x, y, 40, 17);
      gectx.fillRect(x, y, 40, 17);
    }
  }
  gctx.strokeStyle = '#070b14';
  gctx.lineWidth = 4;
  for (let r = 0; r <= 512; r += 25) {
    gctx.beginPath();
    gctx.moveTo(0, r);
    gctx.lineTo(512, r);
    gctx.stroke();
  }
  const glassTower = finishTexture(gc, aniso, 1, 2);
  const glassTowerEmissive = finishTexture(gec, aniso, 1, 2);

  // 4. Civic Plaza Dark Obsidian-Slate Concrete Facade
  const [cc, cctx] = makeCanvas(512, 512);
  cctx.fillStyle = '#182032';
  cctx.fillRect(0, 0, 512, 512);
  for (let row = 0; row < 8; row++) {
    cctx.fillStyle = '#111827';
    cctx.fillRect(0, row * 64, 512, 8);
    for (let col = 0; col < 6; col++) {
      const x = col * 85 + 16;
      const y = row * 64 + 16;
      const lit = (row * 5 + col * 11) % 7 === 0;
      cctx.fillStyle = lit ? '#FFBE0B' : '#0b1220';
      cctx.fillRect(x, y, 52, 38);
    }
  }
  const civicFacade = finishTexture(cc, aniso, 1, 1);

  // 5. Silk Grid & Old Rona Deep Weathered Plum-Slate Concrete (#1C192B) + Emissive Window/Neon Accents
  const [skc, skctx] = makeCanvas(512, 512);
  const [skec, skectx] = makeCanvas(512, 512);
  skctx.fillStyle = '#1C192B';
  skctx.fillRect(0, 0, 512, 512);
  skectx.fillStyle = '#000000';
  skectx.fillRect(0, 0, 512, 512);

  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 6; col++) {
      const x = col * 85 + 12;
      const y = row * 42 + 8;
      const hash = ((row * 29 + col * 53 + 7) * 17) % 100;
      if (hash < 6) {
        skctx.fillStyle = '#FF2A85';
        skectx.fillStyle = '#FF2A85';
      } else if (hash < 20) {
        skctx.fillStyle = '#FFB703';
        skectx.fillStyle = '#FFB703';
      } else if (hash < 25) {
        skctx.fillStyle = '#00F5D4';
        skectx.fillStyle = '#00F5D4';
      } else {
        skctx.fillStyle = '#110f1d';
        skectx.fillStyle = '#000000';
      }
      skctx.fillRect(x, y, 58, 24);
      skectx.fillRect(x, y, 58, 24);
    }
  }
  // Vertical neon corner accent line
  skctx.fillStyle = '#00F5D4';
  skctx.fillRect(0, 0, 6, 512);
  skectx.fillStyle = '#00F5D4';
  skectx.fillRect(0, 0, 6, 512);
  const silkFacade = finishTexture(skc, aniso, 1, 1);
  const silkFacadeEmissive = finishTexture(skec, aniso, 1, 1);

  // 6. Old Rona Deep Plum-Terracotta Night Stucco
  const [orc, orctx] = makeCanvas(256, 256);
  orctx.fillStyle = '#241b2c';
  orctx.fillRect(0, 0, 256, 256);
  orctx.fillStyle = '#3b242c';
  orctx.fillRect(0, 0, 256, 16);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const x = col * 84 + 18;
      const y = row * 78 + 30;
      const lit = (row + col) % 3 === 0;
      orctx.fillStyle = '#120d17';
      orctx.fillRect(x - 4, y - 4, 52, 46);
      orctx.fillStyle = lit ? '#FFBE0B' : '#181426';
      orctx.fillRect(x, y, 44, 38);
    }
  }
  const oldRonaFacade = finishTexture(orc, aniso, 1, 1);

  // 7. Interior Teak Wood Flooring
  const [wc, wctx] = makeCanvas(512, 512);
  wctx.fillStyle = '#5c3c24';
  wctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y += 32) {
    const tone = 82 + ((y * 5) % 18);
    wctx.fillStyle = `rgb(${tone},${Math.round(tone * 0.64)},${Math.round(tone * 0.38)})`;
    wctx.fillRect(0, y + 1, 512, 30);
    wctx.fillStyle = '#331f11';
    wctx.fillRect(0, y, 512, 2);
  }
  const woodFloor = finishTexture(wc, aniso, 3, 3);

  // 8. Interior Dark Warm Plaster Wall
  const [pc, pctx] = makeCanvas(256, 256);
  pctx.fillStyle = '#2b2a38';
  pctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) {
    const v = 38 + (i % 14);
    pctx.fillStyle = `rgb(${v},${v + 2},${v + 12})`;
    pctx.fillRect((i * 53) % 256, (i * 97) % 256, 2, 2);
  }
  const plasterWall = finishTexture(pc, aniso, 2, 1);

  // 9. Apex Tower Dark Polished Marble Floor
  const [mc, mctx] = makeCanvas(512, 512);
  mctx.fillStyle = '#182032';
  mctx.fillRect(0, 0, 512, 512);
  mctx.strokeStyle = '#27344f';
  mctx.lineWidth = 3;
  for (let i = 0; i <= 512; i += 128) {
    mctx.beginPath();
    mctx.moveTo(i, 0);
    mctx.lineTo(i, 512);
    mctx.stroke();
    mctx.beginPath();
    mctx.moveTo(0, i);
    mctx.lineTo(512, i);
    mctx.stroke();
  }
  const marbleFloor = finishTexture(mc, aniso, 3, 3);

  // 10. Pump House Industrial Concrete & Hazard Grating
  const [tc, tctx] = makeCanvas(512, 512);
  tctx.fillStyle = '#182032';
  tctx.fillRect(0, 0, 512, 512);
  tctx.strokeStyle = '#28344c';
  tctx.lineWidth = 2;
  for (let i = 0; i < 512; i += 32) {
    tctx.strokeRect(i, 0, 32, 512);
    tctx.strokeRect(0, i, 512, 32);
  }
  tctx.fillStyle = '#FFB703';
  tctx.fillRect(0, 0, 512, 16);
  tctx.fillStyle = '#090B10';
  for (let x = 0; x < 512; x += 32) {
    tctx.fillRect(x, 0, 16, 16);
  }
  const turbineFloor = finishTexture(tc, aniso, 3, 3);

  // 11. Subtle Cloth/Skin Micro-Bump Texture
  const [fc, fctx] = makeCanvas(128, 128);
  fctx.fillStyle = '#808080';
  fctx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 2) {
    for (let x = 0; x < 128; x += 2) {
      const g = 112 + ((x * 13 + y * 29) % 32);
      fctx.fillStyle = `rgb(${g},${g},${g})`;
      fctx.fillRect(x, y, 2, 2);
    }
  }
  const fabricBump = finishTexture(fc, aniso, 4, 4, false);

  // 12. 10% ACCENT — Holographic Kannada + Kanji Neon Horizontal & Vertical Billboards!
  const billboardDefs = [
    { top: 'RONA // ರೋಣ', sub: 'ネオ・ベンガルール · TECH SECTOR', bg: '#060c1a', accent: '#00F5D4' },
    { top: 'SILK GRID · ಸಿಲ್ಕ್ ಗ್ರಿಡ್', sub: 'シルク・バザール · 24H NIGHT MARKET', bg: '#19061a', accent: '#FF2A85' },
    { top: 'CYBER-DECK · ಸೈಬರ್', sub: 'サイバーデッキ · DARK-NET NODE', bg: '#120826', accent: '#9B5DE5' },
    { top: 'APEX CORP · ಅಪೆಕ್ಸ್', sub: '高層金融センター · FLOOR 14', bg: '#08121f', accent: '#FFB703' },
  ];
  const billboards = billboardDefs.map((b) => {
    const [bc, bctx] = makeCanvas(512, 256);
    bctx.fillStyle = b.bg;
    bctx.fillRect(0, 0, 512, 256);
    bctx.strokeStyle = b.accent;
    bctx.lineWidth = 10;
    bctx.strokeRect(8, 8, 496, 240);
    bctx.fillStyle = b.accent;
    bctx.font = 'bold 46px sans-serif';
    bctx.textAlign = 'center';
    bctx.fillText(b.top, 256, 120);
    bctx.fillStyle = '#f8fafc';
    bctx.font = 'bold 22px monospace';
    bctx.fillText(b.sub, 256, 182);
    return finishTexture(bc, aniso, 1, 1);
  });

  const vertDefs = [
    { lines: ['RONA', 'ರೋಣ', '電脳', 'GRID'], bg: '#070c1c', accent: '#00F5D4' },
    { lines: ['SILK', 'ಸಿಲ್ಕ್', '市場', '24H'], bg: '#1c0618', accent: '#FF2A85' },
    { lines: ['APEX', 'CORP', '高層', 'F-14'], bg: '#130829', accent: '#9B5DE5' },
  ];
  const verticalBillboards = vertDefs.map((v) => {
    const [vc, vctx] = makeCanvas(192, 512);
    vctx.fillStyle = v.bg;
    vctx.fillRect(0, 0, 192, 512);
    vctx.strokeStyle = v.accent;
    vctx.lineWidth = 8;
    vctx.strokeRect(6, 6, 180, 500);
    vctx.fillStyle = v.accent;
    vctx.font = 'bold 46px sans-serif';
    vctx.textAlign = 'center';
    v.lines.forEach((ln, idx) => {
      vctx.fillStyle = idx % 2 === 0 ? v.accent : '#ffffff';
      vctx.fillText(ln, 96, 110 + idx * 105);
    });
    return finishTexture(vc, aniso, 1, 1);
  });

  // 13. Sky Dome Gradient Textures (Deep Midnight Indigo Cyberpunk Default, Dusk, Day)
  const makeSkyTex = (stops: [number, string][], sunGlow?: string) => {
    const [kc, kctx] = makeCanvas(512, 512);
    const grad = kctx.createLinearGradient(0, 0, 0, 512);
    stops.forEach(([pos, col]) => grad.addColorStop(pos, col));
    kctx.fillStyle = grad;
    kctx.fillRect(0, 0, 512, 512);
    if (sunGlow) {
      const rg = kctx.createRadialGradient(340, 210, 8, 340, 210, 120);
      rg.addColorStop(0, sunGlow);
      rg.addColorStop(0.35, 'rgba(255,236,196,0.45)');
      rg.addColorStop(1, 'rgba(255,236,196,0)');
      kctx.fillStyle = rg;
      kctx.fillRect(0, 0, 512, 512);
    }
    return finishTexture(kc, 1, 1, 1);
  };

  const skyDay = makeSkyTex(
    [
      [0.0, '#1d5ec4'],
      [0.35, '#60a5fa'],
      [0.52, '#fde68a'],
      [1.0, '#64748b'],
    ],
    'rgba(255,252,235,0.9)'
  );

  const skyDusk = makeSkyTex(
    [
      [0.0, '#120b2e'],
      [0.35, '#4c1d95'],
      [0.5, '#db2777'],
      [0.58, '#f59e0b'],
      [1.0, '#090d1c'],
    ],
    'rgba(255,180,100,0.85)'
  );

  const skyNight = makeSkyTex([
    [0.0, '#04060d'],
    [0.35, '#060811'],
    [0.49, '#0d1226'],
    [0.55, '#191233'],
    [1.0, '#060811'],
  ]);

  return {
    asphalt,
    asphaltRoughness,
    asphaltEmissive,
    sidewalk,
    glassTower,
    glassTowerEmissive,
    civicFacade,
    silkFacade,
    silkFacadeEmissive,
    oldRonaFacade,
    woodFloor,
    plasterWall,
    marbleFloor,
    turbineFloor,
    fabricBump,
    billboards,
    verticalBillboards,
    skyDay,
    skyDusk,
    skyNight,
  };
}


/* ============================================================================
 * 1. SMOOTH ANATOMICALLY PROPORTIONED 3D HUMANOIDS (ZERO BLOCKY ROBLOX CUBES!)
 * ========================================================================== */

export interface RiggedCharacter {
  root: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  leftArm: THREE.Group;
  leftForearm: THREE.Group;
  rightArm: THREE.Group;
  rightForearm: THREE.Group;
  leftLeg: THREE.Group;
  leftShin: THREE.Group;
  rightLeg: THREE.Group;
  rightShin: THREE.Group;
  holoMapGroup?: THREE.Group;
  cuffLight?: THREE.MeshStandardMaterial;
  setOutfitVariant?: (idx: number) => void;
}

interface HumanoidSpec {
  heightScale?: number;
  skinColor: number;
  topColor: number;
  accentColor: number;
  pantsColor: number;
  shoeColor: number;
  hairColor: number;
  hairStyle: 'styled' | 'swept' | 'bun' | 'helmet' | 'short';
  isSaree?: boolean;
  isArmored?: boolean;
  hasHoloDeck?: boolean;
  hasGoldCuff?: boolean;
  hasCarbine?: boolean;
  bumpMap?: THREE.Texture;
}

export const RAKA_OUTFIT_PALETTES = [
  { name: 'Obsidian Cyan Tech-Jacket', top: 0x121624, accent: 0x00f5d4, pants: 0x0d111c },
  { name: 'Bengaluru Amber Runner', top: 0x2a1c0e, accent: 0xffb703, pants: 0x121624 },
  { name: 'Magenta Syndicate Coat', top: 0x221226, accent: 0xff2a85, pants: 0x0d101c },
  { name: 'Koramangala Cobalt Bomber', top: 0x1e3a8a, accent: 0x38bdf8, pants: 0x27272a },
];

export function createSmoothHumanoid(spec: HumanoidSpec): RiggedCharacter {
  const root = new THREE.Group();
  const s = spec.heightScale ?? 1.0;

  const skinMat = new THREE.MeshStandardMaterial({
    color: spec.skinColor,
    roughness: 0.62,
    metalness: 0.02,
  });
  const topMat = new THREE.MeshStandardMaterial({
    color: spec.topColor,
    roughness: spec.isArmored ? 0.35 : 0.72,
    metalness: spec.isArmored ? 0.45 : 0.08,
    bumpMap: spec.bumpMap,
    bumpScale: 0.015,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: spec.accentColor,
    roughness: 0.32,
    metalness: 0.25,
    emissive: spec.hasHoloDeck ? new THREE.Color(spec.accentColor) : new THREE.Color(0x000000),
    emissiveIntensity: spec.hasHoloDeck ? 0.25 : 0,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: spec.pantsColor,
    roughness: 0.78,
    metalness: 0.04,
    bumpMap: spec.bumpMap,
    bumpScale: 0.012,
  });
  const shoeMat = new THREE.MeshStandardMaterial({
    color: spec.shoeColor,
    roughness: 0.48,
    metalness: 0.12,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: spec.hairColor,
    roughness: 0.68,
    metalness: 0.05,
  });

  // Hips / Pelvis (smooth sculpted core)
  const hips = new THREE.Group();
  hips.position.y = 0.94 * s;
  root.add(hips);

  const pelvisMesh = new THREE.Mesh(new THREE.SphereGeometry(0.155, 16, 12), pantsMat);
  pelvisMesh.scale.set(1.12, 0.78, 0.85);
  pelvisMesh.castShadow = true;
  hips.add(pelvisMesh);

  // Draped saree lower pleat silhouette for Mother / saree civilians
  if (spec.isSaree) {
    const skirtPts = [
      new THREE.Vector2(0.145, 0.06),
      new THREE.Vector2(0.175, -0.18),
      new THREE.Vector2(0.205, -0.52),
      new THREE.Vector2(0.23, -0.86),
    ];
    const skirtGeo = new THREE.LatheGeometry(skirtPts, 20);
    const skirtMesh = new THREE.Mesh(skirtGeo, topMat);
    skirtMesh.castShadow = true;
    hips.add(skirtMesh);

    // Gold zari hem border
    const hem = new THREE.Mesh(new THREE.CylinderGeometry(0.228, 0.233, 0.07, 20, 1, true), accentMat);
    hem.position.y = -0.82;
    hips.add(hem);
  }

  // Sculpted Torso using LatheGeometry (athletic taper from waist -> chest -> collar)
  const torso = new THREE.Group();
  torso.position.y = 0.06;
  hips.add(torso);

  const torsoPts = spec.isSaree
    ? [
        new THREE.Vector2(0.135, 0.0),
        new THREE.Vector2(0.132, 0.14),
        new THREE.Vector2(0.165, 0.34),
        new THREE.Vector2(0.16, 0.46),
        new THREE.Vector2(0.085, 0.51),
      ]
    : [
        new THREE.Vector2(0.148, 0.0),
        new THREE.Vector2(0.142, 0.15),
        new THREE.Vector2(0.195, 0.38),
        new THREE.Vector2(0.185, 0.5),
        new THREE.Vector2(0.095, 0.55),
      ];
  const torsoMesh = new THREE.Mesh(new THREE.LatheGeometry(torsoPts, 18), topMat);
  torsoMesh.scale.set(1.06, 1.0, 0.72);
  torsoMesh.castShadow = true;
  torso.add(torsoMesh);

  // Jacket collar / lapels / saree pallu drape / tactical chest rig
  if (spec.isSaree) {
    // Graceful diagonal draped pallu over left shoulder
    const pallu = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.46, 8, 12), accentMat);
    pallu.position.set(-0.04, 0.28, 0.085);
    pallu.rotation.z = 0.46;
    pallu.rotation.x = 0.12;
    pallu.scale.set(1.3, 1.0, 0.35);
    torso.add(pallu);
  } else if (spec.isArmored) {
    const chestPlate = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.2, 8, 12), accentMat);
    chestPlate.position.set(0, 0.34, 0.065);
    chestPlate.scale.set(1.15, 1.0, 0.5);
    torso.add(chestPlate);
  } else {
    // Layered tech-jacket collar & glowing subtle trim seam
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.098, 0.026, 8, 18), topMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.52;
    torso.add(collar);

    const trim = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.42, 6, 8), accentMat);
    trim.position.set(0, 0.28, 0.138);
    torso.add(trim);
  }

  // Sculpted Neck & Head
  const head = new THREE.Group();
  head.position.y = 0.56;
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.066, 0.11, 14), skinMat);
  neck.position.y = 0.04;
  head.add(neck);

  // Cranium + tapered jawline (smooth ellipsoids, zero cubes!)
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.118, 20, 16), skinMat);
  cranium.position.y = 0.185;
  cranium.scale.set(0.94, 1.08, 1.02);
  cranium.castShadow = true;
  head.add(cranium);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.084, 14, 12), skinMat);
  jaw.position.set(0, 0.118, 0.026);
  jaw.scale.set(0.88, 0.85, 0.92);
  head.add(jaw);

  // Subtle nose bridge & eyes so characters read vividly in cutscenes
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 8), skinMat);
  nose.position.set(0, 0.165, 0.116);
  nose.scale.set(0.75, 1.25, 1.0);
  head.add(nose);

  const eyeMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.15 });
  const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), eyeMat);
  leftEye.position.set(-0.04, 0.185, 0.104);
  const rightEye = leftEye.clone();
  rightEye.position.x = 0.04;
  head.add(leftEye, rightEye);

  // Hair / Helmet Sculpt
  if (spec.hairStyle === 'helmet') {
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.136, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.65),
      topMat
    );
    helmet.position.y = 0.2;
    head.add(helmet);
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.7,
      roughness: 0.15,
      metalness: 0.8,
    });
    const visor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.128, 0.126, 0.055, 18, 1, true, -Math.PI * 0.35, Math.PI * 0.7),
      visorMat
    );
    visor.position.set(0, 0.19, 0.01);
    head.add(visor);
  } else {
    const hairCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.124, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
      hairMat
    );
    hairCap.position.set(0, 0.2, -0.008);
    hairCap.scale.set(0.98, 1.05, 1.04);
    head.add(hairCap);

    if (spec.hairStyle === 'styled') {
      const crest = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.11, 8, 10), hairMat);
      crest.position.set(0.015, 0.295, 0.025);
      crest.rotation.x = Math.PI * 0.44;
      crest.rotation.z = -0.18;
      head.add(crest);
    } else if (spec.hairStyle === 'bun') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 12), hairMat);
      bun.position.set(0, 0.19, -0.135);
      head.add(bun);
    } else if (spec.hairStyle === 'swept') {
      const sideSweep = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), hairMat);
      sideSweep.position.set(0, 0.275, 0.01);
      sideSweep.scale.set(1.25, 0.45, 1.15);
      head.add(sideSweep);
    }
  }

  // Helper to build smooth articulated arm (deltoid + upper arm + elbow + forearm + hand)
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.215, 0.46, 0);
    torso.add(shoulder);

    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.068, 12, 10), topMat);
    shoulder.add(deltoid);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.21, 8, 12), topMat);
    upperArm.position.y = -0.145;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const forearm = new THREE.Group();
    forearm.position.y = -0.29;
    shoulder.add(forearm);

    const lowerMesh = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.044, 0.2, 8, 12),
      spec.isSaree ? skinMat : topMat
    );
    lowerMesh.position.y = -0.125;
    lowerMesh.castShadow = true;
    forearm.add(lowerMesh);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 10), skinMat);
    hand.position.y = -0.255;
    hand.scale.set(0.88, 1.15, 0.65);
    forearm.add(hand);

    return { shoulder, forearm };
  };

  const leftA = buildArm(-1);
  const rightA = buildArm(1);

  // Raka's Wrist Cyber-Deck + 3D Miniature Holographic City Map (Shot 3 of Opening Cinematic!)
  let holoMapGroup: THREE.Group | undefined;
  if (spec.hasHoloDeck) {
    const deckMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    });
    const wristBand = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.048, 0.08, 14), deckMat);
    wristBand.position.y = -0.19;
    rightA.forearm.add(wristBand);

    // 3D Holographic Miniature RONA City Map projecting above Raka's wrist!
    holoMapGroup = new THREE.Group();
    holoMapGroup.position.set(0, -0.24, 0.24);
    holoMapGroup.visible = false;

    const holoBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.46, 0.42, 0.02, 32),
      new THREE.MeshBasicMaterial({ color: 0x06b6d4, transparent: true, opacity: 0.28 })
    );
    holoMapGroup.add(holoBase);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.012, 8, 40),
      new THREE.MeshBasicMaterial({ color: 0x67e8f9 })
    );
    ring.rotation.x = Math.PI / 2;
    holoMapGroup.add(ring);

    const miniTowerMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.72,
      wireframe: false,
    });
    const stageColors = [0x22d3ee, 0xf59e0b, 0x38bdf8, 0xf43f5e, 0xa855f7];
    const miniNodes = [
      { x: 0, z: 0, h: 0.16 },
      { x: 0.22, z: -0.2, h: 0.34 },
      { x: -0.22, z: -0.18, h: 0.22 },
      { x: 0.24, z: 0.2, h: 0.14 },
      { x: -0.22, z: 0.22, h: 0.12 },
    ];
    miniNodes.forEach((n, i) => {
      const t = new THREE.Mesh(new THREE.BoxGeometry(0.075, n.h, 0.075), miniTowerMat);
      t.position.set(n.x, n.h / 2 + 0.02, n.z);
      holoMapGroup!.add(t);

      const beacon = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.036, 0),
        new THREE.MeshBasicMaterial({ color: stageColors[i] })
      );
      beacon.position.set(n.x, n.h + 0.09, n.z);
      holoMapGroup!.add(beacon);
    });

    rightA.forearm.add(holoMapGroup);
  }

  // Mayor Shenoy's Blinking Gold Covert STF Cuff
  let cuffLight: THREE.MeshStandardMaterial | undefined;
  if (spec.hasGoldCuff) {
    cuffLight = new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
      metalness: 0.85,
      roughness: 0.18,
    });
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.012, 8, 16), cuffLight);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.2;
    leftA.forearm.add(cuff);
  }

  // STF Non-Lethal Stun Carbine
  if (spec.hasCarbine) {
    const gunMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.32 });
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.56, 10), gunMat);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, -0.24, 0.2);
    const muzzleGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    muzzleGlow.position.set(0, -0.24, 0.48);
    rightA.forearm.add(barrel, muzzleGlow);
  }

  // Helper to build smooth articulated leg (thigh + knee + shin + sculpted sneaker)
  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.1, -0.04, 0);
    hips.add(hip);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.31, 8, 12), pantsMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    hip.add(thigh);

    const shin = new THREE.Group();
    shin.position.y = -0.43;
    hip.add(shin);

    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.32, 8, 12), pantsMat);
    calf.position.y = -0.21;
    calf.castShadow = true;
    shin.add(calf);

    const shoe = new THREE.Mesh(new THREE.CapsuleGeometry(0.056, 0.12, 8, 10), shoeMat);
    shoe.rotation.x = Math.PI / 2;
    shoe.position.set(0, -0.43, 0.048);
    shoe.scale.set(1.0, 1.0, 0.72);
    shoe.castShadow = true;
    shin.add(shoe);

    return { hip, shin };
  };

  const leftL = buildLeg(-1);
  const rightL = buildLeg(1);

  root.scale.setScalar(s);

  const setOutfitVariant = (idx: number) => {
    const p = RAKA_OUTFIT_PALETTES[idx % RAKA_OUTFIT_PALETTES.length];
    topMat.color.setHex(p.top);
    accentMat.color.setHex(p.accent);
    accentMat.emissive.setHex(p.accent);
    pantsMat.color.setHex(p.pants);
  };

  return {
    root,
    hips,
    torso,
    head,
    leftArm: leftA.shoulder,
    leftForearm: leftA.forearm,
    rightArm: rightA.shoulder,
    rightForearm: rightA.forearm,
    leftLeg: leftL.hip,
    leftShin: leftL.shin,
    rightLeg: rightL.hip,
    rightShin: rightL.shin,
    holoMapGroup,
    cuffLight,
    setOutfitVariant,
  };
}

export function createPlayerCharacter(bumpMap?: THREE.Texture): RiggedCharacter {
  return createSmoothHumanoid({
    heightScale: 1.03,
    skinColor: 0xc68652,
    topColor: RAKA_OUTFIT_PALETTES[0].top,
    accentColor: RAKA_OUTFIT_PALETTES[0].accent,
    pantsColor: RAKA_OUTFIT_PALETTES[0].pants,
    shoeColor: 0xf8fafc,
    hairColor: 0x16141a,
    hairStyle: 'styled',
    hasHoloDeck: true,
    bumpMap,
  });
}

export function createMayorShenoy(bumpMap?: THREE.Texture): RiggedCharacter {
  return createSmoothHumanoid({
    heightScale: 1.02,
    skinColor: 0xc08253,
    topColor: 0xf1ece1,
    accentColor: 0xca8a04,
    pantsColor: 0x1e293b,
    shoeColor: 0x291a10,
    hairColor: 0xd1d5db,
    hairStyle: 'swept',
    hasGoldCuff: true,
    bumpMap,
  });
}

export function createMotherCharacter(bumpMap?: THREE.Texture): RiggedCharacter {
  return createSmoothHumanoid({
    heightScale: 0.94,
    skinColor: 0xc58555,
    topColor: 0x9f1239,
    accentColor: 0xf59e0b,
    pantsColor: 0x881337,
    shoeColor: 0x451a03,
    hairColor: 0x4b5563,
    hairStyle: 'bun',
    isSaree: true,
    bumpMap,
  });
}

export function createSTFOfficer(isCommander = false, bumpMap?: THREE.Texture): RiggedCharacter {
  return createSmoothHumanoid({
    heightScale: isCommander ? 1.06 : 1.03,
    skinColor: 0xb87b4b,
    topColor: 0x1e293b,
    accentColor: isCommander ? 0xef4444 : 0x38bdf8,
    pantsColor: 0x0f172a,
    shoeColor: 0x090d16,
    hairColor: 0x111827,
    hairStyle: isCommander ? 'short' : 'helmet',
    isArmored: true,
    hasCarbine: true,
    bumpMap,
  });
}

export function createCivilianCharacter(seed: number, bumpMap?: THREE.Texture): RiggedCharacter {
  const skins = [0xc98a5b, 0xb57649, 0xd8a074, 0x9c613b];
  const tops = [0x0284c7, 0x059669, 0xd97706, 0x7c3aed, 0xe11d48, 0x334155, 0x0d9488, 0xb91c1c];
  const accents = [0xfde047, 0x38bdf8, 0xf472b6, 0xfbbf24];
  const isSaree = seed % 4 === 1;
  return createSmoothHumanoid({
    heightScale: 0.92 + (seed % 5) * 0.03,
    skinColor: skins[seed % skins.length],
    topColor: tops[seed % tops.length],
    accentColor: accents[seed % accents.length],
    pantsColor: seed % 2 === 0 ? 0x1e293b : 0x374151,
    shoeColor: 0x1f2937,
    hairColor: seed % 7 === 0 ? 0x9ca3af : 0x171717,
    hairStyle: isSaree ? 'bun' : seed % 2 === 0 ? 'styled' : 'short',
    isSaree,
    bumpMap,
  });
}

/* ============================================================================
 * 2. SUSPENSION-READY HIGH-DETAIL VEHICLES (CHASSIS + 4 INDEPENDENT WHEELS)
 * ========================================================================== */

export interface VehicleRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  wheels: THREE.Group[];
  frontWheels: THREE.Group[];
  brakeLights: THREE.MeshStandardMaterial[];
  redLight?: THREE.MeshStandardMaterial;
  blueLight?: THREE.MeshStandardMaterial;
  riderSeat?: THREE.Group;
  handlebarGroup?: THREE.Group;
}

function makeWheel(radius: number, width: number, rimColor = 0xd1d5db): THREE.Group {
  const g = new THREE.Group();
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.82, metalness: 0.05 });
  const rimMat = new THREE.MeshStandardMaterial({ color: rimColor, roughness: 0.25, metalness: 0.85 });

  const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 20), tireMat);
  tire.rotation.z = Math.PI / 2;
  tire.castShadow = true;
  g.add(tire);

  const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, width + 0.02, 14), rimMat);
  rim.rotation.z = Math.PI / 2;
  g.add(rim);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.2, radius * 0.2, width + 0.04, 10), tireMat);
  hub.rotation.z = Math.PI / 2;
  g.add(hub);

  return g;
}

export function createSportInterceptor(bodyColor = 0xe11d48): VehicleRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const paintMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.22,
    metalness: 0.72,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.08,
    metalness: 0.9,
  });
  const carbonMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.4 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef9c3, emissiveIntensity: 1.4 });
  const brakeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.7 });

  // Sculpted low-slung chassis
  const lower = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.56, 4.55), paintMat);
  lower.position.y = 0.6;
  lower.castShadow = true;
  lower.receiveShadow = true;
  bodyGroup.add(lower);

  // Sloped front hood wedge
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.28, 1.55), paintMat);
  hood.position.set(0, 0.88, 1.25);
  hood.rotation.x = 0.14;
  hood.castShadow = true;
  bodyGroup.add(hood);

  // Aerodynamic tapered cabin
  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.54, 1.95), glassMat);
  cabin.position.set(0, 1.12, -0.15);
  cabin.castShadow = true;
  bodyGroup.add(cabin);

  const roofCap = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.09, 1.35), paintMat);
  roofCap.position.set(0, 1.4, -0.22);
  bodyGroup.add(roofCap);

  // Side aero skirts & rear diffuser
  const skirtL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 2.4), carbonMat);
  skirtL.position.set(-1.02, 0.36, 0);
  const skirtR = skirtL.clone();
  skirtR.position.x = 1.02;
  bodyGroup.add(skirtL, skirtR);

  // Rear GT Wing Spoiler
  const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.06, 0.34), carbonMat);
  wingBlade.position.set(0, 1.24, -2.05);
  wingBlade.rotation.x = -0.12;
  const strutL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.18), carbonMat);
  strutL.position.set(-0.62, 1.04, -2.02);
  const strutR = strutL.clone();
  strutR.position.x = 0.62;
  bodyGroup.add(wingBlade, strutL, strutR);

  // Sleek LED headlights & full-width rear lightbar
  const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.1, 0.08), headMat);
  hlL.position.set(-0.68, 0.72, 2.27);
  const hlR = hlL.clone();
  hlR.position.x = 0.68;
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.11, 0.08), brakeMat);
  tailBar.position.set(0, 0.78, -2.27);
  bodyGroup.add(hlL, hlR, tailBar);

  // 4 Independent Wheels
  const wheelCoords: [number, number, boolean][] = [
    [-0.98, 1.4, true],
    [0.98, 1.4, true],
    [-0.98, -1.35, false],
    [0.98, -1.35, false],
  ];
  const wheels: THREE.Group[] = [];
  const frontWheels: THREE.Group[] = [];
  wheelCoords.forEach(([wx, wz, isFront]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.4, wz);
    const w = makeWheel(0.4, 0.28, 0xf1f5f9);
    pivot.add(w);
    root.add(pivot);
    wheels.push(w);
    if (isFront) frontWheels.push(pivot);
  });

  return { root, bodyGroup, wheels, frontWheels, brakeLights: [brakeMat] };
}

export function createHatchbackCar(bodyColor = 0x3b82f6): VehicleRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const paintMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.28, metalness: 0.55 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.85 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 1.2 });
  const brakeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.65 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.68, 3.85), paintMat);
  body.position.y = 0.68;
  body.castShadow = true;
  bodyGroup.add(body);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.62, 2.2), glassMat);
  cabin.position.set(0, 1.28, -0.24);
  cabin.castShadow = true;
  bodyGroup.add(cabin);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, 2.05), paintMat);
  roof.position.set(0, 1.6, -0.24);
  bodyGroup.add(roof);

  const hlL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.08), headMat);
  hlL.position.set(-0.62, 0.78, 1.93);
  const hlR = hlL.clone();
  hlR.position.x = 0.62;
  const blL = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.08), brakeMat);
  blL.position.set(-0.62, 0.82, -1.93);
  const blR = blL.clone();
  blR.position.x = 0.62;
  bodyGroup.add(hlL, hlR, blL, blR);

  const wheels: THREE.Group[] = [];
  const frontWheels: THREE.Group[] = [];
  (
    [
      [-0.9, 1.2, true],
      [0.9, 1.2, true],
      [-0.9, -1.2, false],
      [0.9, -1.2, false],
    ] as [number, number, boolean][]
  ).forEach(([wx, wz, isFront]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.36, wz);
    const w = makeWheel(0.36, 0.24);
    pivot.add(w);
    root.add(pivot);
    wheels.push(w);
    if (isFront) frontWheels.push(pivot);
  });

  return { root, bodyGroup, wheels, frontWheels, brakeLights: [brakeMat] };
}

export function createAutoRickshaw(): VehicleRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const yellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35, metalness: 0.2 });
  const greenMat = new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.45, metalness: 0.15 });
  const canopyMat = new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.8 });
  const neonTrim = new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.9 });
  const brakeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.7 });

  const base = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.62, 2.55), greenMat);
  base.position.y = 0.56;
  base.castShadow = true;
  bodyGroup.add(base);

  const frontShield = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.95, 0.42), yellowMat);
  frontShield.position.set(0, 0.98, 1.05);
  frontShield.rotation.x = -0.15;
  frontShield.castShadow = true;
  bodyGroup.add(frontShield);

  const roof = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.74, 2.3, 12, 1, false, 0, Math.PI), canopyMat);
  roof.rotation.z = Math.PI / 2;
  roof.rotation.y = Math.PI / 2;
  roof.position.set(0, 1.48, -0.05);
  roof.scale.set(1.0, 0.52, 1.0);
  bodyGroup.add(roof);

  const trim = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 2.58), neonTrim);
  trim.position.y = 0.88;
  bodyGroup.add(trim);

  const headLight = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 12, 10),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 1.5 })
  );
  headLight.position.set(0, 0.78, 1.32);
  bodyGroup.add(headLight);

  const bl = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.08), brakeMat);
  bl.position.set(0, 0.62, -1.29);
  bodyGroup.add(bl);

  const wheels: THREE.Group[] = [];
  const frontWheels: THREE.Group[] = [];
  (
    [
      [0, 1.12, true],
      [-0.66, -0.92, false],
      [0.66, -0.92, false],
    ] as [number, number, boolean][]
  ).forEach(([wx, wz, isFront]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.28, wz);
    const w = makeWheel(0.28, 0.18, 0xfacc15);
    pivot.add(w);
    root.add(pivot);
    wheels.push(w);
    if (isFront) frontWheels.push(pivot);
  });

  return { root, bodyGroup, wheels, frontWheels, brakeLights: [brakeMat] };
}

export function createFloodHeavyRig(): VehicleRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const armorMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.65 });
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.1,
    roughness: 0.2,
  });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x09111f, roughness: 0.1, metalness: 0.9 });
  const brakeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.8 });

  // Lifted high-clearance chassis for 1.2m floodwater clearance
  const hull = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.05, 5.1), armorMat);
  hull.position.y = 1.28;
  hull.castShadow = true;
  bodyGroup.add(hull);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.18, 0.78, 3.2), armorMat);
  cab.position.set(0, 2.15, -0.35);
  cab.castShadow = true;
  bodyGroup.add(cab);

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.56, 0.12), glassMat);
  windshield.position.set(0, 2.15, 1.26);
  windshield.rotation.x = -0.15;
  bodyGroup.add(windshield);

  // Cyan hover hydro-skirts & roof floodlight bar
  const skirtL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 4.6), accentMat);
  skirtL.position.set(-1.24, 0.78, 0);
  const skirtR = skirtL.clone();
  skirtR.position.x = 1.24;
  const lightBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.14, 0.22),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xe0f2fe, emissiveIntensity: 1.8 })
  );
  lightBar.position.set(0, 2.62, 1.05);
  const tailBar = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 0.1), brakeMat);
  tailBar.position.set(0, 1.35, -2.56);
  bodyGroup.add(skirtL, skirtR, lightBar, tailBar);

  const wheels: THREE.Group[] = [];
  const frontWheels: THREE.Group[] = [];
  (
    [
      [-1.18, 1.68, true],
      [1.18, 1.68, true],
      [-1.18, -1.62, false],
      [1.18, -1.62, false],
    ] as [number, number, boolean][]
  ).forEach(([wx, wz, isFront]) => {
    const pivot = new THREE.Group();
    pivot.position.set(wx, 0.62, wz);
    const w = makeWheel(0.62, 0.42, 0x38bdf8);
    pivot.add(w);
    root.add(pivot);
    wheels.push(w);
    if (isFront) frontWheels.push(pivot);
  });

  return { root, bodyGroup, wheels, frontWheels, brakeLights: [brakeMat] };
}

export function createPoliceSUV(): VehicleRig {
  const rig = createHatchbackCar(0x0f172a);
  rig.root.scale.set(1.16, 1.15, 1.18);

  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(1.9, 0.14, 3.88),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
  );
  stripe.position.y = 0.78;
  rig.bodyGroup.add(stripe);

  const redLight = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 1.8 });
  const blueLight = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 1.8 });

  const rl = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.24), redLight);
  rl.position.set(-0.32, 1.72, -0.15);
  const bl = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.14, 0.24), blueLight);
  bl.position.set(0.32, 1.72, -0.15);
  rig.bodyGroup.add(rl, bl);

  rig.redLight = redLight;
  rig.blueLight = blueLight;
  return rig;
}

export function createCityBus(color = 0x0284c7): THREE.Group {
  const g = new THREE.Group();
  const paint = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.25 });
  const glass = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.12, metalness: 0.85 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.35, 7.8), paint);
  body.position.y = 1.65;
  body.castShadow = true;
  g.add(body);

  const win = new THREE.Mesh(new THREE.BoxGeometry(2.54, 0.9, 6.8), glass);
  win.position.y = 2.05;
  g.add(win);

  const hl = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.2, 0.1),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfef08a, emissiveIntensity: 1.2 })
  );
  hl.position.set(0, 0.95, 3.91);
  g.add(hl);

  (
    [
      [-1.2, 2.4],
      [1.2, 2.4],
      [-1.2, -2.4],
      [1.2, -2.4],
    ] as [number, number][]
  ).forEach(([wx, wz]) => {
    const w = makeWheel(0.48, 0.3);
    w.position.set(wx, 0.48, wz);
    g.add(w);
  });
  return g;
}

/* ============================================================================
 * 3. STREET PROPS (TREES & STREET LAMPS)
 * ========================================================================== */

export function createPalmTree(): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4f35, roughness: 0.9 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.72, side: THREE.DoubleSide });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 6.2, 8), trunkMat);
  trunk.position.y = 3.1;
  trunk.castShadow = true;
  g.add(trunk);

  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.ConeGeometry(0.68, 2.8, 5), leafMat);
    frond.position.set(Math.cos(ang) * 1.1, 6.15, Math.sin(ang) * 1.1);
    frond.rotation.z = -Math.cos(ang) * 1.18;
    frond.rotation.x = Math.sin(ang) * 1.18;
    frond.scale.set(0.55, 1.0, 0.25);
    g.add(frond);
  }
  return g;
}

export function createStreetLamp(): { group: THREE.Group; bulbMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.13, 7.6, 8), poleMat);
  pole.position.y = 3.8;
  group.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.1, 0.1), poleMat);
  arm.position.set(0.8, 7.5, 0);
  group.add(arm);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0xfde68a,
    emissiveIntensity: 0.4,
  });
  const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.24), bulbMat);
  bulb.position.set(1.45, 7.42, 0);
  group.add(bulb);

  return { group, bulbMat };
}

/* ============================================================================
 * 4. FOUR COMPLETE, FURNISHED, MULTI-ROOM ENTERABLE 3D INTERIORS
 * ========================================================================== */

export interface InteriorHotspot {
  id: string;
  label: string;
  localPos: THREE.Vector3;
  radius: number;
}

export interface SafehouseInteriorRig {
  group: THREE.Group;
  origin: THREE.Vector3;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  spawnLocal: THREE.Vector3;
  ceilingFan: THREE.Group;
  placeholderProps: THREE.Group;
  blueprintLeds: Record<'emp' | 'rig' | 'keys' | 'saferoom', THREE.MeshStandardMaterial>;
  hotspots: InteriorHotspot[];
}

export function buildSafehouseInterior(textures: ProceduralTextures, origin: THREE.Vector3): SafehouseInteriorRig {
  const group = new THREE.Group();
  group.position.copy(origin);
  const placeholderProps = new THREE.Group();
  group.add(placeholderProps);

  const floorMat = new THREE.MeshStandardMaterial({ map: textures.woodFloor, roughness: 0.58 });
  const wallMat = new THREE.MeshStandardMaterial({ map: textures.plasterWall, roughness: 0.82 });
  const slateWall = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72 });
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.65 });
  const fabricMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.28,
    roughness: 0.08,
    metalness: 0.4,
  });

  // Main Floor (16m wide × 12m deep, including 3m open sunlit panoramic balcony on +Z)
  const floor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.25, 12), floorMat);
  floor.position.set(0, -0.125, 0);
  floor.receiveShadow = true;
  group.add(floor);

  // Ceiling over indoor rooms (z from -6 to +3; balcony z=+3..+6 stays open to sunlight!)
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(16, 0.25, 9.2), wallMat);
  ceiling.position.set(0, 4.1, -1.4);
  group.add(ceiling);

  // Back Wall (-Z), Left Wall (-X), Right Wall (+X)
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 4.1, 0.28), slateWall);
  backWall.position.set(0, 2.05, -6);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.1, 9.2), wallMat);
  leftWall.position.set(-8, 2.05, -1.4);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.1, 9.2), wallMat);
  rightWall.position.set(8, 2.05, -1.4);
  group.add(backWall, leftWall, rightWall);

  // Slatted teak room divider between Living/Ops Room (left/center) & Bedroom/Kitchenette (right, x=+2..+8)
  for (let i = 0; i < 6; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 4.0, 0.24), woodMat);
    slat.position.set(2.2, 2.0, -5.6 + i * 0.72);
    group.add(slat);
  }

  // Balcony Glass Railings (+Z open to real 3D sunlit RONA skyline!)
  const balcRail = new THREE.Mesh(new THREE.BoxGeometry(16, 1.12, 0.08), glassMat);
  balcRail.position.set(0, 0.56, 5.95);
  const topRail = new THREE.Mesh(
    new THREE.BoxGeometry(16, 0.08, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.3 })
  );
  topRail.position.set(0, 1.14, 5.95);
  const sideRailL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.12, 3.0), glassMat);
  sideRailL.position.set(-7.95, 0.56, 4.5);
  const sideRailR = sideRailL.clone();
  sideRailR.position.x = 7.95;
  group.add(balcRail, topRail, sideRailL, sideRailR);

  // Sliding glass balcony doorway pillars (wide open passage from x=-3..+3)
  const slideFrameL = new THREE.Mesh(new THREE.BoxGeometry(4.8, 4.0, 0.14), glassMat);
  slideFrameL.position.set(-5.6, 2.0, 3.15);
  const slideFrameR = new THREE.Mesh(new THREE.BoxGeometry(4.8, 4.0, 0.14), glassMat);
  slideFrameR.position.set(5.6, 2.0, 3.15);
  group.add(slideFrameL, slideFrameR);

  // Potted Balcony Palms
  [-6.6, 6.6].forEach((px) => {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.24, 0.55, 12),
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.7 })
    );
    pot.position.set(px, 0.28, 5.2);
    const bush = new THREE.Mesh(
      new THREE.SphereGeometry(0.52, 12, 10),
      new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.7 })
    );
    bush.position.set(px, 0.85, 5.2);
    placeholderProps.add(pot, bush);
  });

  // OPS HACKER DESK (Left-Back) with Dual Glowing Monitors & Ergonomic Chair
  const desk = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.1, 1.15), woodMat);
  desk.position.set(-4.6, 0.82, -4.8);
  desk.castShadow = true;
  const deskLegL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.82, 1.05), slateWall);
  deskLegL.position.set(-5.85, 0.41, -4.8);
  const deskLegR = deskLegL.clone();
  deskLegR.position.x = -3.35;
  placeholderProps.add(desk, deskLegL, deskLegR);

  const screenMat1 = new THREE.MeshStandardMaterial({
    color: 0x0ea5e9,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.2,
  });
  const screenMat2 = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    emissive: 0xec4899,
    emissiveIntensity: 1.0,
  });
  const mon1 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.56, 0.05), screenMat1);
  mon1.position.set(-5.15, 1.24, -5.05);
  mon1.rotation.y = 0.18;
  const mon2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.56, 0.05), screenMat2);
  mon2.position.set(-4.05, 1.24, -5.05);
  mon2.rotation.y = -0.18;
  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.12, 0.62), fabricMat);
  chairSeat.position.set(-4.6, 0.52, -3.75);
  const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.12), fabricMat);
  chairBack.position.set(-4.6, 0.92, -3.48);
  placeholderProps.add(mon1, mon2, chairSeat, chairBack);

  // DYNAMIC KIDNAPPING BLUEPRINT WALLBOARD (Center-Back Wall!)
  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.95, 0.08), woodMat);
  boardFrame.position.set(-0.2, 2.25, -5.82);
  const boardFace = new THREE.Mesh(
    new THREE.BoxGeometry(3.32, 1.78, 0.09),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 })
  );
  boardFace.position.set(-0.2, 2.25, -5.8);
  group.add(boardFrame, boardFace);

  const makeLed = () =>
    new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 1.1,
    });
  const blueprintLeds: Record<'emp' | 'rig' | 'keys' | 'saferoom', THREE.MeshStandardMaterial> = {
    emp: makeLed(),
    rig: makeLed(),
    keys: makeLed(),
    saferoom: makeLed(),
  };
  (['emp', 'rig', 'keys', 'saferoom'] as const).forEach((id, i) => {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const card = new THREE.Mesh(
      new THREE.BoxGeometry(1.25, 0.58, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 })
    );
    card.position.set(-0.95 + col * 1.5, 2.6 - row * 0.75, -5.74);
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), blueprintLeds[id]);
    pin.position.set(-0.95 + col * 1.5, 2.75 - row * 0.75, -5.71);
    group.add(card, pin);
  });

  // L-SHAPED SOFA, RUG & COFFEE TABLE (Living Area)
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(4.4, 0.03, 3.2),
    new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.95 })
  );
  rug.position.set(-2.2, 0.015, 0.2);
  group.add(rug);

  const sofaBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.48, 1.05), fabricMat);
  sofaBase.position.set(-2.2, 0.24, 1.35);
  sofaBase.castShadow = true;
  const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.65, 0.24), fabricMat);
  sofaBack.position.set(-2.2, 0.72, 1.78);
  const sofaSide = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.48, 2.2), fabricMat);
  sofaSide.position.set(-3.4, 0.24, 0.3);
  const cushion1 = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.4, 0.16),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.85 })
  );
  cushion1.position.set(-1.3, 0.65, 1.54);
  const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.08, 0.95), glassMat);
  coffeeTable.position.set(-1.8, 0.44, -0.15);
  const tableBase = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.4, 0.65), woodMat);
  tableBase.position.set(-1.8, 0.2, -0.15);
  placeholderProps.add(sofaBase, sofaBack, sofaSide, cushion1, coffeeTable, tableBase);

  // ROTATING CEILING FAN
  const ceilingFan = new THREE.Group();
  ceilingFan.position.set(-2.2, 3.88, -0.8);
  const fanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.18, 14), woodMat);
  ceilingFan.add(fanHub);
  for (let b = 0; b < 4; b++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.04, 0.22), woodMat);
    const a = (b / 4) * Math.PI * 2;
    blade.position.set(Math.cos(a) * 0.78, -0.02, Math.sin(a) * 0.78);
    blade.rotation.y = -a;
    ceilingFan.add(blade);
  }
  group.add(ceilingFan);

  // BEDROOM AREA (Right-Back: Bed + Wardrobe)
  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.42, 2.6), woodMat);
  bedFrame.position.set(5.4, 0.21, -4.2);
  const mattress = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.26, 2.42),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 })
  );
  mattress.position.set(5.4, 0.54, -4.2);
  const blanket = new THREE.Mesh(
    new THREE.BoxGeometry(2.24, 0.12, 1.55),
    new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.85 })
  );
  blanket.position.set(5.4, 0.68, -3.72);
  const pillow = new THREE.Mesh(
    new THREE.BoxGeometry(1.6, 0.18, 0.48),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.9 })
  );
  pillow.position.set(5.4, 0.74, -5.05);
  placeholderProps.add(bedFrame, mattress, blanket, pillow);

  // Wardrobe (Swap Outfit!)
  const wardrobe = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.55, 2.1), woodMat);
  wardrobe.position.set(7.35, 1.28, -1.2);
  wardrobe.castShadow = true;
  const mirrorPanel = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, 1.85, 0.8),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, metalness: 0.9, roughness: 0.08 })
  );
  mirrorPanel.position.set(6.86, 1.35, -1.2);
  placeholderProps.add(wardrobe, mirrorPanel);

  // KITCHENETTE (Right-Front)
  const counter = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.92, 0.85), slateWall);
  counter.position.set(5.2, 0.46, 1.9);
  const counterTop = new THREE.Mesh(new THREE.BoxGeometry(2.66, 0.08, 0.9), new THREE.MeshStandardMaterial({ color: 0xf1f5f9 }));
  counterTop.position.set(5.2, 0.94, 1.9);
  const fridge = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 2.15, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.65, roughness: 0.28 })
  );
  fridge.position.set(7.1, 1.08, 1.85);
  placeholderProps.add(counter, counterTop, fridge);

  // EXIT DOOR (Left Wall) with glowing green EXIT sign
  const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.55, 1.35), woodMat);
  exitDoor.position.set(-7.82, 1.28, -1.6);
  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.24, 0.62),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.5 })
  );
  exitSign.position.set(-7.78, 2.78, -1.6);
  group.add(exitDoor, exitSign);

  // Warm Interior Lighting (1 warm living light + 1 bedroom lamp)
  const livingLight = new THREE.PointLight(0xffe4b5, 34, 18, 1.4);
  livingLight.position.set(-1.5, 3.6, -1.2);
  const bedLight = new THREE.PointLight(0xffd7a8, 24, 14, 1.5);
  bedLight.position.set(5.2, 3.5, -2.0);
  group.add(livingLight, bedLight);

  return {
    group,
    origin,
    bounds: { minX: -7.2, maxX: 7.1, minZ: -5.2, maxZ: 5.3 },
    spawnLocal: new THREE.Vector3(-1.4, 0, -1.4),
    ceilingFan,
    placeholderProps,
    blueprintLeds,
    hotspots: [
      { id: 'SAFEHOUSE_DESK', label: 'Use Hacker Ops Desk (Cyber-Deck)', localPos: new THREE.Vector3(-4.4, 0, -3.4), radius: 2.3 },
      { id: 'SAFEHOUSE_BED', label: 'Rest / Cycle Time of Day', localPos: new THREE.Vector3(4.5, 0, -3.5), radius: 2.2 },
      { id: 'SAFEHOUSE_WARDROBE', label: 'Wardrobe — Swap Raka’s Outfit', localPos: new THREE.Vector3(6.2, 0, -1.2), radius: 2.1 },
      { id: 'EXIT_TO_CITY', label: 'Exit Safehouse to Silk Grid Street', localPos: new THREE.Vector3(-7.0, 0, -1.6), radius: 2.1 },
    ],
  };
}

export interface SimpleInteriorRig {
  group: THREE.Group;
  origin: THREE.Vector3;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  spawnLocal: THREE.Vector3;
  hotspots: InteriorHotspot[];
  placeholderProps?: THREE.Group;
  turbines?: THREE.Group[];
  mother?: RiggedCharacter;
  shenoy?: RiggedCharacter;
  raghav?: RiggedCharacter;
  stfGuards?: RiggedCharacter[];
  guardCones?: THREE.Mesh[];
  interiorLights?: THREE.PointLight[];
}

export function buildMothersHouseInterior(textures: ProceduralTextures, origin: THREE.Vector3): SimpleInteriorRig {
  const group = new THREE.Group();
  group.position.copy(origin);
  const placeholderProps = new THREE.Group();
  group.add(placeholderProps);

  const floorMat = new THREE.MeshStandardMaterial({ map: textures.woodFloor, roughness: 0.62 });
  const wallMat = new THREE.MeshStandardMaterial({ map: textures.plasterWall, roughness: 0.85 });
  const teakMat = new THREE.MeshStandardMaterial({ color: 0x6b3e26, roughness: 0.62 });
  const sofaMat = new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.85 });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(14, 0.25, 12), floorMat);
  floor.position.y = -0.125;
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(14, 0.25, 12), wallMat);
  ceiling.position.y = 3.9;
  const backW = new THREE.Mesh(new THREE.BoxGeometry(14, 4.0, 0.28), wallMat);
  backW.position.set(0, 2.0, -6);
  const frontW = new THREE.Mesh(new THREE.BoxGeometry(14, 4.0, 0.28), wallMat);
  frontW.position.set(0, 2.0, 6);
  const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.0, 12), wallMat);
  leftW.position.set(-7, 2.0, 0);
  const rightW = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.0, 12), wallMat);
  rightW.position.set(7, 2.0, 0);
  group.add(floor, ceiling, backW, frontW, leftW, rightW);

  // Grilled Sunlight Window (Left Wall)
  const winGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 1.8, 2.8),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfde68a, emissiveIntensity: 0.9 })
  );
  winGlow.position.set(-6.85, 2.1, -1.0);
  group.add(winGlow);

  // Traditional Teak Sofa Set & Side Table with Smartphone / Landline
  const sofa = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 1.0), sofaMat);
  sofa.position.set(-3.2, 0.28, -4.6);
  const sofaB = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.65, 0.22), sofaMat);
  sofaB.position.set(-3.2, 0.78, -5.0);
  const sideTable = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.72, 0.85), teakMat);
  sideTable.position.set(-0.85, 0.36, -4.6);
  const phoneScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.04, 0.32),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.4 })
  );
  phoneScreen.position.set(-0.85, 0.75, -4.6);
  placeholderProps.add(sofa, sofaB, sideTable, phoneScreen);

  // Teak Dining Table & 4 Chairs
  const dining = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.1, 1.4), teakMat);
  dining.position.set(3.2, 0.85, -1.0);
  const diningLeg = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.85, 0.7), teakMat);
  diningLeg.position.set(3.2, 0.42, -1.0);
  placeholderProps.add(dining, diningLeg);

  // Framed Family Photo Wall
  [-3.8, -2.8, -1.8].forEach((fx) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.88, 0.05), teakMat);
    frame.position.set(fx, 2.35, -5.82);
    const pic = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.72, 0.06),
      new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 })
    );
    pic.position.set(fx, 2.35, -5.8);
    group.add(frame, pic);
  });

  // Warm Prayer Niche (Pooja Mandir) with glowing Diya
  const mandir = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.1, 0.8), teakMat);
  mandir.position.set(5.4, 1.05, -5.2);
  const diyaLight = new THREE.PointLight(0xffa726, 18, 9, 1.6);
  diyaLight.position.set(5.4, 1.55, -4.6);
  const diyaFlame = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  diyaFlame.position.set(5.4, 1.42, -4.75);
  group.add(mandir, diyaLight, diyaFlame);

  // Wooden Front Exit Door (+Z)
  const frontDoor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.6, 0.18), teakMat);
  frontDoor.position.set(0, 1.3, 5.82);
  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.6, 0.22, 0.08),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.4 })
  );
  exitSign.position.set(0, 2.8, 5.78);
  group.add(frontDoor, exitSign);

  // 3D Mother Character in Traditional Draped Saree!
  const mother = createMotherCharacter(textures.fabricBump);
  mother.root.position.set(-2.2, 0, -3.2);
  mother.root.rotation.y = 0.45;
  group.add(mother.root);

  const mainLight = new THREE.PointLight(0xffe7c2, 36, 18, 1.4);
  mainLight.position.set(0, 3.4, -0.5);
  group.add(mainLight);

  return {
    group,
    origin,
    bounds: { minX: -6.2, maxX: 6.2, minZ: -5.2, maxZ: 5.2 },
    spawnLocal: new THREE.Vector3(0, 0, 3.8),
    placeholderProps,
    mother,
    hotspots: [
      { id: 'MOTHERS_MIRROR', label: 'Speak with Amma · Household Triage / Forged Warrant', localPos: new THREE.Vector3(-1.4, 0, -3.6), radius: 2.8 },
      { id: 'EXIT_TO_CITY', label: 'Exit to Old Rona Street', localPos: new THREE.Vector3(0, 0, 5.0), radius: 2.2 },
    ],
  };
}

export function buildPumpHouseInterior(textures: ProceduralTextures, origin: THREE.Vector3): SimpleInteriorRig {
  const group = new THREE.Group();
  group.position.copy(origin);

  const floorMat = new THREE.MeshStandardMaterial({ map: textures.turbineFloor, roughness: 0.65, metalness: 0.25 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.72, roughness: 0.35 });
  const hazardMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.4 });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.3, 14), floorMat);
  floor.position.y = -0.15;
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(18, 0.3, 14), wallMat);
  ceiling.position.y = 6.2;
  const backW = new THREE.Mesh(new THREE.BoxGeometry(18, 6.2, 0.35), wallMat);
  backW.position.set(0, 3.1, -7);
  const frontW = new THREE.Mesh(new THREE.BoxGeometry(18, 6.2, 0.35), wallMat);
  frontW.position.set(0, 3.1, 7);
  const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.35, 6.2, 14), wallMat);
  leftW.position.set(-9, 3.1, 0);
  const rightW = new THREE.Mesh(new THREE.BoxGeometry(0.35, 6.2, 14), wallMat);
  rightW.position.set(9, 3.1, 0);
  group.add(floor, ceiling, backW, frontW, leftW, rightW);

  // 3 Giant Rotating Drainage Turbines
  const turbines: THREE.Group[] = [];
  [-5.2, 0, 5.2].forEach((tx) => {
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.9, 2.2, 18), steelMat);
    housing.position.set(tx, 1.1, -4.2);
    group.add(housing);

    const rotor = new THREE.Group();
    rotor.position.set(tx, 2.35, -4.2);
    for (let b = 0; b < 4; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.12, 0.38), hazardMat);
      blade.rotation.y = (b / 4) * Math.PI;
      rotor.add(blade);
    }
    group.add(rotor);
    turbines.push(rotor);
  });

  // Elevated Steel Catwalk & Control Console
  const catwalk = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.2, 2.4), steelMat);
  catwalk.position.set(0, 3.3, -5.4);
  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.15, 1.0), steelMat);
  consoleBox.position.set(0, 0.58, -1.2);
  const consoleGlow = new THREE.Mesh(
    new THREE.BoxGeometry(2.4, 0.32, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.5 })
  );
  consoleGlow.position.set(0, 1.24, -0.82);
  group.add(catwalk, consoleBox, consoleGlow);

  // Approach 1 Prop: Highlighted Courtyard/Wall Substation Transformer Box (Left Wall)
  const transformerBox = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 1.85, 0.75),
    new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.65, roughness: 0.35 })
  );
  transformerBox.position.set(-7.6, 0.95, 2.2);
  const transformerGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.6, 0.5),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.8 })
  );
  transformerGlow.position.set(-6.98, 1.25, 2.2);
  group.add(transformerBox, transformerGlow);

  // Approach 2 Prop: Rear Loading Dock Spoofed Audit Lure Intercom (Right Wall)
  const lureTerminal = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 1.4, 0.55),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.3 })
  );
  lureTerminal.position.set(7.5, 0.7, 2.4);
  const lureGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.1, 0.45, 0.4),
    new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.8 })
  );
  lureGlow.position.set(7.14, 1.0, 2.4);
  group.add(lureTerminal, lureGlow);

  // Mayor Shenoy & 2 STF Guards inside Pump House
  const shenoy = createMayorShenoy(textures.fabricBump);
  shenoy.root.position.set(1.8, 0, -2.0);
  shenoy.root.rotation.y = -0.35;
  const g1 = createSTFOfficer(false, textures.fabricBump);
  g1.root.position.set(-2.6, 0, -1.4);
  g1.root.rotation.y = 0.25;
  const g2 = createSTFOfficer(false, textures.fabricBump);
  g2.root.position.set(3.4, 0, -1.2);
  g2.root.rotation.y = -0.35;

  // Visible 3D Floor Vision Cones attached beneath each Pump House STF guard
  const guardCones: THREE.Mesh[] = [];
  [g1, g2].forEach((guard) => {
    const coneGeo = new THREE.CircleGeometry(5.6, 20, -Math.PI / 5, (Math.PI * 2) / 5);
    coneGeo.rotateX(-Math.PI / 2);
    coneGeo.rotateY(Math.PI / 2);
    const coneMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.y = 0.06;
    guard.root.add(cone);
    guardCones.push(cone);
  });

  group.add(shenoy.root, g1.root, g2.root);

  // Exit Loading Bay Door (+Z)
  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 0.28, 0.1),
    new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.5 })
  );
  exitSign.position.set(0, 3.2, 6.75);
  group.add(exitSign);

  const l1 = new THREE.PointLight(0x38bdf8, 42, 22, 1.3);
  l1.position.set(-4, 5.2, 0);
  const l2 = new THREE.PointLight(0xf59e0b, 38, 22, 1.3);
  l2.position.set(4, 5.2, -1);
  group.add(l1, l2);

  return {
    group,
    origin,
    bounds: { minX: -8.0, maxX: 8.0, minZ: -2.4, maxZ: 6.2 },
    spawnLocal: new THREE.Vector3(0, 0, 4.6),
    turbines,
    shenoy,
    stfGuards: [g1, g2],
    guardCones,
    interiorLights: [l1, l2],
    hotspots: [
      { id: 'PUMP_TRANSFORMER', label: 'Route 1: Substation Breaker Box (Infrastructure Triage)', localPos: new THREE.Vector3(-6.4, 0, 2.2), radius: 2.6 },
      { id: 'PUMP_LURE', label: 'Route 2: Spoofed Audit Lure (Draw Shenoy Solo)', localPos: new THREE.Vector3(6.4, 0, 2.4), radius: 2.6 },
      { id: 'PUMP_ABDUCT', label: 'Route 3 / Capture: EMP Intercept & Secure Mayor Shenoy', localPos: new THREE.Vector3(0.4, 0, -0.4), radius: 2.9 },
      { id: 'EXIT_TO_CITY', label: 'Exit Pump House to Dockside', localPos: new THREE.Vector3(0, 0, 5.8), radius: 2.3 },
    ],
  };
}

export function buildApexFloor14Interior(textures: ProceduralTextures, origin: THREE.Vector3): SimpleInteriorRig {
  const group = new THREE.Group();
  group.position.copy(origin);

  const floorMat = new THREE.MeshStandardMaterial({ map: textures.marbleFloor, roughness: 0.25, metalness: 0.15 });
  const wallMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.22,
    roughness: 0.08,
  });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(18, 0.28, 14), floorMat);
  floor.position.y = -0.14;
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(18, 0.28, 14), wallMat);
  ceiling.position.y = 4.6;
  const backW = new THREE.Mesh(new THREE.BoxGeometry(18, 4.6, 0.28), wallMat);
  backW.position.set(0, 2.3, -7);
  // Floor-to-ceiling panoramic glass overlooking Koramangala-9!
  const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(18, 4.5, 0.14), glassMat);
  frontGlass.position.set(0, 2.25, 6.9);
  const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.6, 14), wallMat);
  leftW.position.set(-9, 2.3, 0);
  const rightW = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.6, 14), wallMat);
  rightW.position.set(9, 2.3, 0);
  group.add(floor, ceiling, backW, frontGlass, leftW, rightW);

  // Server-Rack Corridor (Left Side)
  for (let i = 0; i < 4; i++) {
    const rack = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 2.8, 1.2),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 })
    );
    rack.position.set(-7.6, 1.4, -4.4 + i * 2.1);
    const ledStrip = new THREE.Mesh(
      new THREE.BoxGeometry(0.06, 2.2, 0.12),
      new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? 0x22d3ee : 0x38bdf8 })
    );
    ledStrip.position.set(-7.03, 1.4, -4.4 + i * 2.1);
    group.add(rack, ledStrip);
  }

  // Executive Hostage Restraint Chair (Center)
  const chairMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 });
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.52, 0.9), chairMat);
  seat.position.set(0, 0.26, 1.2);
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.05, 0.16), chairMat);
  back.position.set(0, 0.85, 1.62);
  group.add(seat, back);

  // Mayor Shenoy seated/staged in center + ACP Raghav & STF Breachers by Elevator Lobby (-Z)
  const shenoy = createMayorShenoy(textures.fabricBump);
  shenoy.root.position.set(0, 0.15, 1.1);
  shenoy.root.rotation.y = Math.PI;
  // Pose seated subtly
  shenoy.leftLeg.rotation.x = -1.25;
  shenoy.rightLeg.rotation.x = -1.25;
  shenoy.leftShin.rotation.x = 1.2;
  shenoy.rightShin.rotation.x = 1.2;

  const raghav = createSTFOfficer(true, textures.fabricBump);
  raghav.root.position.set(0, 0, -5.2);
  const stfL = createSTFOfficer(false, textures.fabricBump);
  stfL.root.position.set(-2.0, 0, -5.0);
  const stfR = createSTFOfficer(false, textures.fabricBump);
  stfR.root.position.set(2.0, 0, -5.0);

  // Animated Red Tactical Breach Lasers
  const laserMat = new THREE.MeshBasicMaterial({ color: 0xff1e42, transparent: true, opacity: 0.82 });
  [-1.8, 0, 1.8].forEach((lx) => {
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 6.4, 6), laserMat);
    beam.rotation.x = Math.PI / 2;
    beam.position.set(lx * 0.5, 1.38, -2.0);
    group.add(beam);
  });

  group.add(shenoy.root, raghav.root, stfL.root, stfR.root);

  // Fire-Exit Stairwell Door (Right Wall) — Glowing RED EXIT beacon
  const exitSign = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.34, 0.95),
    new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2.2 })
  );
  exitSign.position.set(8.75, 2.9, 3.2);
  const exitBeaconLight = new THREE.PointLight(0xef4444, 18, 8, 1.5);
  exitBeaconLight.position.set(8.1, 2.8, 3.2);
  group.add(exitSign, exitBeaconLight);

  const l1 = new THREE.PointLight(0x67e8f9, 36, 22, 1.4);
  l1.position.set(0, 4.1, 1.5);
  const l2 = new THREE.PointLight(0xf43f5e, 26, 16, 1.4);
  l2.position.set(0, 3.8, -4.6);
  group.add(l1, l2);

  return {
    group,
    origin,
    bounds: { minX: -6.4, maxX: 8.1, minZ: -4.2, maxZ: 5.9 },
    spawnLocal: new THREE.Vector3(4.5, 0, 3.2),
    shenoy,
    raghav,
    stfGuards: [stfL, stfR],
    hotspots: [
      { id: 'APEX_TREASURY', label: 'Coerce Shenoy (#RN-400) & Dial ₹400-Cr Treasury Line', localPos: new THREE.Vector3(0, 0, 2.5), radius: 2.8 },
      { id: 'EXIT_TO_CITY', label: 'RED EXIT STAIRWELL → Escape to Koramangala-9', localPos: new THREE.Vector3(7.6, 0, 3.2), radius: 2.4 },
    ],
  };
}
