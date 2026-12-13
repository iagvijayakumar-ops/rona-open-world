import * as THREE from 'three';
import {
  createPixelSpriteTexture,
  createRetroPixelBillboard,
  RetroPixelBillboardHandle,
} from './RetroBillboard';

/**
 * Generates crisp procedural pixel-art sprite textures for RONA's lush tropical Indian flora:
 * 1. Tall Coconut Palm
 * 2. Curved Coastal Palm
 * 3. Massive Banyan Tree (with hanging aerial roots)
 * 4. Spreading Rain Tree / Neem Canopy
 * 5. Flowering Bougainvillea Roadside Bush
 * 6. Dense Tropical Banana / Monstera Plant
 * 7. Lush Roadside Grass & Wildflower Patch
 * 8. Canal / Wetland Reed Cluster
 */
function createTallCoconutPalmTexture(): THREE.DataTexture {
  const rows = [
    '.......gggggg.........',
    '....gggGGGGGGggg......',
    '..ggGGllGGGGllGGgg....',
    '.gGllGGgGGGGgGGllGg...',
    'gGGg...gGddGg...gGGg..',
    'g....ggGddddGgg....g..',
    '...ggGllGddGllGgg.....',
    '..gGGg..gbbg..gGGg....',
    '..gg....bBBb....gg....',
    '........bBBb..........',
    '........bbBb..........',
    '.........bBBb.........',
    '.........bBBb.........',
    '.........bbBb.........',
    '..........bBBb........',
    '..........bBBb........',
    '..........bbBb........',
    '.........bBBb.........',
    '.........bBBb.........',
    '........bBBb..........',
    '........bBBb..........',
    '.......bbBBbb.........',
    '......dddddddd........',
    '......................',
  ];
  return createPixelSpriteTexture(rows, {
    l: '#95f07d',
    G: '#3aa857',
    g: '#1c6940',
    d: '#2c274d',
    B: '#a6714d',
    b: '#613e34',
  });
}

function createCurvedPalmTexture(): THREE.DataTexture {
  const rows = [
    '..........gggggg......',
    '.......gggGGGGGGgg....',
    '.....ggGllGGGGllGGg...',
    '....gGlGGgGGGGgGGlGg..',
    '...gGgg..gGddGg..ggGg.',
    '...g...ggGddddGgg...g.',
    '......gGllGddGllGg....',
    '.....gGGg.gbbg.gGGg...',
    '.....gg...bBBb...gg...',
    '.........bBBb.........',
    '........bBBb..........',
    '.......bbBb...........',
    '......bBBb............',
    '......bBBb............',
    '.....bbBb.............',
    '.....bBBb.............',
    '....bBBb..............',
    '....bbBb..............',
    '...bBBb...............',
    '..bbBBbb..............',
    '.dddddddd.............',
    '......................',
  ];
  return createPixelSpriteTexture(rows, {
    l: '#a1f582',
    G: '#44b55c',
    g: '#207346',
    d: '#2c274d',
    B: '#ad7a53',
    b: '#684437',
  });
}

function createBanyanTreeTexture(): THREE.DataTexture {
  const rows = [
    '.......gggggggggg.......',
    '....gggGGllllllGGggg....',
    '...gGGGllllllllllGGGg...',
    '..gGGllGGGGGGGGGGllGGg..',
    '.gGGllGGGGGGGGGGGGllGGg.',
    '.gGGGGGGGddddddGGGGGGGg.',
    'gGGddGGddGGddGGddGGddGGg',
    'gGddddddddddddddddddddGg',
    '.gddddGGddddddddGGddddg.',
    '..gdddbdddGGGGdddbdddg..',
    '...dddbdddbBBbdddbddd...',
    '......b..bbBBbb..b......',
    '......b.bBBbBBbb.b......',
    '......b.bBBbBBbb.b......',
    '.....bbbbbBBbBBbbbb.....',
    '....dddddddddddddddd....',
  ];
  return createPixelSpriteTexture(rows, {
    l: '#7fe072',
    G: '#2d944e',
    g: '#1a593b',
    d: '#28234a',
    B: '#875742',
    b: '#52322b',
  });
}

function createRainNeemTreeTexture(): THREE.DataTexture {
  const rows = [
    '.....gggggggggggg.....',
    '...ggGGllllllllGGgg...',
    '..gGllGGGGGGGGGGllGg..',
    '.gGllGGffGGGGffGGllGg.',
    'gGGGGGGGGGGGGGGGGGGGGg',
    'gGGddGGGGddddGGGGddGGg',
    '.gddddddddddddddddddg.',
    '..ggddddddddddddddgg..',
    '.....ddddbBBbdddd.....',
    '........bbBBbb........',
    '........bBBbBb........',
    '........bBBbBb........',
    '.......bbBBbBbb.......',
    '......dddddddddd......',
  ];
  return createPixelSpriteTexture(rows, {
    l: '#8ef078',
    G: '#3ca85b',
    g: '#1f6a42',
    d: '#2b254d',
    f: '#ffd23f',
    B: '#805743',
    b: '#4c322b',
  });
}

function createBougainvilleaBushTexture(): THREE.DataTexture {
  const rows = [
    '....gggggggg....',
    '..ggGllffllGgg..',
    '.gGllffGGffllGg.',
    'gGGffGGGGGGffGGg',
    'gGGddffGGffddGGg',
    'gddddddddddddddg',
    '.dddddddddddddd.',
    '................',
  ];
  return createPixelSpriteTexture(rows, {
    l: '#8be878',
    G: '#359b56',
    g: '#1d5e3d',
    d: '#2a244c',
    f: '#ff4fd8',
  });
}

function createTropicalPlantTexture(): THREE.DataTexture {
  const rows = [
    '..gg........gg..',
    '.gGlg..gg..glGg.',
    '.gGGlggGlgGGgGg.',
    '..gGGlGllGGgGg..',
    '...gGGdGGdGGg...',
    '....gddGGddg....',
    '.....dddddd.....',
    '................',
  ];
  return createPixelSpriteTexture(rows, {
    l: '#9cf07c',
    G: '#38a85c',
    g: '#1b6642',
    d: '#2a264d',
  });
}

function createGrassPatchTexture(): THREE.DataTexture {
  const rows = [
    '....l.......y...',
    '..g.G..l..g.G.l.',
    '.gG.Gg.G.gG.GgG.',
    '.dGgdGgGgdGgdGG.',
    'dddddddddddddddd',
  ];
  return createPixelSpriteTexture(rows, {
    l: '#a4f57f',
    G: '#47b05c',
    g: '#247345',
    d: '#2a254d',
    y: '#ffd23f',
  });
}

function createWetlandReedsTexture(): THREE.DataTexture {
  const rows = [
    '..b....b.....b..',
    '..G..b.G..b..G..',
    '.gG..G.Gg.G.gG..',
    '.gGg.G.Gg.G.gGg.',
    '.dGGgGgGGgGgGGd.',
    '..dddddddddddd..',
  ];
  return createPixelSpriteTexture(rows, {
    G: '#4ca66b',
    g: '#246b50',
    b: '#b58453',
    d: '#23284a',
  });
}

type FloraKind =
  | 'palm'
  | 'palm_curved'
  | 'banyan'
  | 'neem'
  | 'bush'
  | 'tropical'
  | 'grass'
  | 'reeds';

interface FloraPlacement {
  x: number;
  z: number;
  kind: FloraKind;
  scale: number;
  tier: 0 | 1 | 2; // 0 = always (low), 1 = medium+, 2 = high
  phase: number;
}

function seededRand(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Generates dense, district-aware Indian tropical vegetation placements anchored cleanly
 * on sidewalks, park strips, canal banks, Old Rona gardens, Shady Ward overgrown corners,
 * and Karnataka Countryside plantations — never blocking road corridors or doorways.
 */
function buildDistrictFloraPlacements(): FloraPlacement[] {
  const list: FloraPlacement[] = [];
  const push = (x: number, z: number, kind: FloraKind, scale: number, tier: 0 | 1 | 2) => {
    // Never place directly on a 14m road lane (road centers every 60m)
    const rx = Math.abs((((x + 30) % 60) + 60) % 60 - 30);
    const rz = Math.abs((((z + 30) % 60) + 60) % 60 - 30);
    if (rx < 7.8 || rz < 7.8) return;
    // Keep Safehouse & Mother's House & Pump House immediate doorways clear
    if (Math.hypot(x + 18, z + 18) < 6.5) return;
    if (Math.hypot(x + 145, z - 138) < 6.5) return;
    if (Math.hypot(x - 148, z - 134) < 6.5) return;

    list.push({
      x,
      z,
      kind,
      scale,
      tier,
      phase: (Math.abs(x * 0.13 + z * 0.17) % (Math.PI * 2)),
    });
  };

  // 1. Hand-curated hero palms, banyans, bougainvillea & roadside tropical flora
  const curated: [number, number, FloraKind, number, 0 | 1 | 2][] = [
    // Silk Grid & Central Plaza
    [-16, -26, 'palm', 1.12, 0],
    [16, -26, 'palm_curved', 1.08, 0],
    [-18, 24, 'banyan', 1.18, 0],
    [18, 24, 'palm', 1.1, 0],
    [-38, -18, 'bush', 1.05, 0],
    [38, -18, 'tropical', 1.05, 0],
    [-38, 18, 'neem', 1.08, 0],
    [38, 18, 'banyan', 1.12, 0],
    [-12, -12, 'bush', 0.95, 1],
    [12, 12, 'tropical', 1.0, 1],
    [-46, -46, 'palm_curved', 1.15, 0],
    [46, 46, 'neem', 1.12, 0],

    // Old Rona (Dense tropical residential, Banyans, Coconut Palms & Bougainvillea)
    [-72, 46, 'banyan', 1.24, 0],
    [-88, 68, 'palm', 1.16, 0],
    [-112, 96, 'tropical', 1.12, 0],
    [-132, 122, 'palm_curved', 1.1, 0],
    [-158, 132, 'banyan', 1.22, 0],
    [-124, 146, 'bush', 1.15, 0],
    [-104, 132, 'neem', 1.18, 0],
    [-138, 166, 'palm', 1.15, 0],
    [-168, 168, 'palm_curved', 1.2, 1],
    [-82, 136, 'bush', 1.1, 1],
    [-92, 168, 'grass', 1.2, 1],
    [-114, 168, 'reeds', 1.15, 1],

    // East Canal, Dockside & Flooded Wetland Banks
    [76, 48, 'palm', 1.12, 0],
    [96, 82, 'reeds', 1.25, 0],
    [128, 112, 'palm_curved', 1.15, 0],
    [162, 122, 'banyan', 1.15, 0],
    [136, 148, 'reeds', 1.2, 0],
    [104, 142, 'reeds', 1.18, 1],
    [168, 96, 'tropical', 1.15, 1],

    // Shady Ward Overgrown Industrial Alleys (SE)
    [172, 172, 'banyan', 1.2, 0],
    [198, 168, 'tropical', 1.2, 0],
    [212, 196, 'palm_curved', 1.18, 0],
    [174, 206, 'bush', 1.2, 1],
    [206, 214, 'grass', 1.3, 1],

    // Koramangala-9 & Downtown Boulevard (Manicured Avenue Palms & Rain Trees)
    [72, -56, 'palm', 1.18, 0],
    [102, -86, 'palm', 1.16, 0],
    [126, -108, 'tropical', 1.05, 0],
    [162, -116, 'palm_curved', 1.2, 0],
    [112, -144, 'bush', 1.05, 0],
    [82, -114, 'neem', 1.14, 1],
    [138, -76, 'palm', 1.15, 1],

    // Civic Plaza & Political District (Grand Rain Trees & Bougainvillea Gardens)
    [-72, -54, 'neem', 1.18, 0],
    [-102, -88, 'palm', 1.12, 0],
    [-130, -114, 'banyan', 1.22, 0],
    [-156, -138, 'palm_curved', 1.16, 0],
    [-86, -134, 'bush', 1.12, 0],
    [-116, -158, 'neem', 1.15, 1],
  ];

  for (const [x, z, kind, scale, tier] of curated) {
    push(x, z, kind, scale, tier);
  }

  // 2. Avenue Sidewalk Lining Palms, Neem Trees, Bushes & Grass across the core 360m x 360m city
  let idx = 1;
  for (let gx = -180; gx <= 180; gx += 60) {
    for (let gz = -180; gz <= 180; gz += 60) {
      // 4 sidewalk corners around every intersection
      const offsets: [number, number][] = [
        [10.5, 10.5],
        [-10.5, 10.5],
        [10.5, -10.5],
        [-10.5, -10.5],
      ];
      for (const [ox, oz] of offsets) {
        idx++;
        const px = gx + ox;
        const pz = gz + oz;
        const r = seededRand(idx * 17.3);
        const tier: 0 | 1 | 2 = idx % 3 === 0 ? 0 : idx % 3 === 1 ? 1 : 2;
        const isOldRona = px < -60 && pz > 40;
        const isCanal = px > 60 && pz > 40;

        let kind: FloraKind = 'palm';
        if (isCanal && r < 0.36) kind = 'reeds';
        else if (isOldRona && r < 0.3) kind = 'banyan';
        else if (r < 0.34) kind = 'palm';
        else if (r < 0.56) kind = 'palm_curved';
        else if (r < 0.72) kind = 'neem';
        else if (r < 0.86) kind = 'bush';
        else kind = 'tropical';

        const sc = 0.92 + seededRand(idx * 31.7) * 0.32;
        push(px, pz, kind, sc, tier);

        // Add subtle roadside grass/shrub undergrowth on medium/high density
        if (seededRand(idx * 43.1) > 0.45) {
          push(
            px + (seededRand(idx * 7.1) - 0.5) * 4.5,
            pz + (seededRand(idx * 9.3) - 0.5) * 4.5,
            isCanal ? 'reeds' : seededRand(idx * 11.7) > 0.5 ? 'grass' : 'bush',
            0.85 + seededRand(idx * 5.9) * 0.35,
            2
          );
        }
      }
    }
  }

  // 3. Lush Karnataka Countryside & Flood Control Dam Plantation Belt (z: 205..365, x: -300..-65)
  for (let i = 0; i < 68; i++) {
    const r1 = seededRand(900 + i * 13.7);
    const r2 = seededRand(1200 + i * 29.1);
    const r3 = seededRand(1500 + i * 7.3);
    const x = -295 + r1 * 225;
    const z = 208 + r2 * 155;
    const kind: FloraKind =
      r3 < 0.28
        ? 'palm'
        : r3 < 0.5
          ? 'palm_curved'
          : r3 < 0.68
            ? 'banyan'
            : r3 < 0.8
              ? 'neem'
              : r3 < 0.9
                ? 'tropical'
                : 'reeds';
    const tier: 0 | 1 | 2 = i % 3 === 0 ? 0 : i % 3 === 1 ? 1 : 2;
    push(x, z, kind, 1.05 + seededRand(2000 + i) * 0.45, tier);
  }

  return list;
}

interface AmbientFlitter {
  mesh: THREE.Mesh;
  baseX: number;
  baseY: number;
  baseZ: number;
  radius: number;
  speed: number;
  phase: number;
}

/**
 * Manages dense, animated camera-facing 2D pixel-art tropical vegetation & ambient
 * butterflies/fireflies across RONA's exterior districts and Karnataka countryside.
 */
export class RetroVegetationSystem {
  public readonly group = new THREE.Group();
  private textures: Record<FloraKind, THREE.DataTexture>;
  private handles: { handle: RetroPixelBillboardHandle; tier: 0 | 1 | 2; phase: number; baseX: number }[] = [];
  private flitters: AmbientFlitter[] = [];
  private flitterGeo: THREE.PlaneGeometry;
  private flitterMats: THREE.MeshBasicMaterial[];
  private active = false;

  constructor(scene: THREE.Scene, getGroundY: (x: number, z: number) => number) {
    this.group.name = 'RetroPixelVegetationGroup';
    this.textures = {
      palm: createTallCoconutPalmTexture(),
      palm_curved: createCurvedPalmTexture(),
      banyan: createBanyanTreeTexture(),
      neem: createRainNeemTreeTexture(),
      bush: createBougainvilleaBushTexture(),
      tropical: createTropicalPlantTexture(),
      grass: createGrassPatchTexture(),
      reeds: createWetlandReedsTexture(),
    };

    const sizeMap: Record<FloraKind, [number, number]> = {
      palm: [5.8, 7.6],
      palm_curved: [5.6, 7.2],
      banyan: [7.2, 6.0],
      neem: [6.4, 5.2],
      bush: [2.7, 1.6],
      tropical: [2.5, 2.3],
      grass: [2.4, 1.1],
      reeds: [2.6, 2.1],
    };

    const spots = buildDistrictFloraPlacements();
    for (let i = 0; i < spots.length; i++) {
      const spot = spots[i];
      const [w, h] = sizeMap[spot.kind];
      const handle = createRetroPixelBillboard(this.textures[spot.kind], {
        width: w * spot.scale,
        height: h * spot.scale,
        alphaTest: 0.5,
        lockFullPlane: false,
        pivotBottom: true,
      });
      const gy = getGroundY(spot.x, spot.z);
      handle.mesh.position.set(spot.x, gy, spot.z);
      handle.mesh.userData.retroNoFade = true;
      this.group.add(handle.mesh);
      this.handles.push({ handle, tier: spot.tier, phase: spot.phase, baseX: spot.x });
    }

    // Lightweight animated pixel butterflies (day) / golden fireflies (night) near greenery
    this.flitterGeo = new THREE.PlaneGeometry(0.32, 0.24);
    this.flitterMats = [
      new THREE.MeshBasicMaterial({ color: 0xffd23f, side: THREE.DoubleSide }),
      new THREE.MeshBasicMaterial({ color: 0x2ce8f5, side: THREE.DoubleSide }),
      new THREE.MeshBasicMaterial({ color: 0xff70b8, side: THREE.DoubleSide }),
    ];
    this.flitterMats.forEach((m) => (m.userData.retroSkipMaterial = true));

    for (let i = 0; i < 24; i++) {
      const spot = spots[(i * 7) % spots.length];
      if (!spot) break;
      const mat = this.flitterMats[i % this.flitterMats.length];
      const mesh = new THREE.Mesh(this.flitterGeo, mat);
      mesh.userData.retroSkipMaterial = true;
      mesh.userData.isRetroBillboard = true;
      const gy = getGroundY(spot.x, spot.z) + 1.4 + (i % 4) * 0.45;
      mesh.position.set(spot.x, gy, spot.z);
      this.group.add(mesh);
      this.flitters.push({
        mesh,
        baseX: spot.x,
        baseY: gy,
        baseZ: spot.z,
        radius: 1.6 + (i % 3) * 0.9,
        speed: 1.1 + (i % 5) * 0.35,
        phase: i * 1.17,
      });
    }

    this.group.visible = false;
    scene.add(this.group);
  }

  public setEnabled(enabled: boolean): void {
    this.active = enabled;
    this.group.visible = enabled;
  }

  public update(
    camera: THREE.Camera,
    lightLevel: number,
    shadowTintHex: string,
    elapsedSec = 0,
    windStrength = 1.0,
    density: 'low' | 'medium' | 'high' = 'high'
  ): void {
    if (!this.active) return;
    const maxTier = density === 'low' ? 0 : density === 'medium' ? 1 : 2;
    const swayAmp = 0.032 * windStrength;

    for (let i = 0; i < this.handles.length; i++) {
      const item = this.handles[i];
      const vis = item.tier <= maxTier;
      item.handle.mesh.visible = vis;
      if (!vis) continue;
      item.handle.alignToCamera(camera);
      // Subtle wind-responsive foliage sway (stronger in monsoon rain!)
      const sway = Math.sin(elapsedSec * (1.7 + windStrength * 0.5) + item.phase) * swayAmp;
      item.handle.mesh.rotation.z = sway;
      item.handle.setLightLevel(lightLevel);
      item.handle.material.uniforms.uShadowTint.value.set(shadowTintHex);
    }

    // Animate ambient pixel butterflies / fireflies
    const showFlitters = density !== 'low';
    for (let i = 0; i < this.flitters.length; i++) {
      const f = this.flitters[i];
      f.mesh.visible = showFlitters;
      if (!showFlitters) continue;
      const t = elapsedSec * f.speed + f.phase;
      f.mesh.position.set(
        f.baseX + Math.cos(t) * f.radius,
        f.baseY + Math.sin(t * 2.1) * 0.45,
        f.baseZ + Math.sin(t * 0.85) * f.radius
      );
      f.mesh.lookAt(camera.position);
      f.mesh.scale.x = 0.55 + Math.abs(Math.sin(elapsedSec * 14 + f.phase)) * 0.65;
    }
  }

  public dispose(scene: THREE.Scene): void {
    scene.remove(this.group);
    for (let i = 0; i < this.handles.length; i++) {
      this.handles[i].handle.dispose();
    }
    this.handles = [];
    this.flitters = [];
    this.flitterGeo.dispose();
    this.flitterMats.forEach((m) => m.dispose());
    Object.values(this.textures).forEach((t) => t.dispose());
  }
}
