import * as THREE from 'three';
import { GLTFLoader, GLTF } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { ProceduralTextures, VehicleRig } from './proceduralAssets';

export type HumanActionState =
  | 'normal'
  | 'phone'
  | 'punch1'
  | 'punch2'
  | 'punch3'
  | 'block'
  | 'dodge'
  | 'hit'
  | 'surrender'
  | 'ko'
  | 'cower'
  | 'talk';

export interface AnimatedHuman {
  root: THREE.Group;
  model: THREE.Object3D;
  mixer?: THREE.AnimationMixer;
  actions?: {
    idle?: THREE.AnimationAction;
    walk?: THREE.AnimationAction;
    run?: THREE.AnimationAction;
    action?: THREE.AnimationAction;
  };
  currentClip: 'idle' | 'walk' | 'run' | 'action';
  holoMapGroup?: THREE.Group;
  cuffLight?: THREE.MeshStandardMaterial;
  setOutfitVariant?: (idx: number) => void;
  updateAnimation: (
    dt: number,
    speed: number,
    holdingPhone?: boolean,
    actionState?: HumanActionState,
    actionProgress?: number,
    onFootstep?: (sprinting: boolean) => void
  ) => void;
}

export interface CC0AssetBank {
  characters: Record<string, GLTF>;
  vehicles: Record<string, GLTF>;
  roads: Record<string, GLTF>;
  buildings: Record<string, GLTF>;
  nature: Record<string, GLTF>;
  interior: Record<string, GLTF>;
}

const CHARACTER_FILES = ['Soldier.glb', 'Xbot.glb', 'Michelle.glb'];

const VEHICLE_FILES = [
  'sedan-sports.glb',
  'hatchback-sports.glb',
  'taxi.glb',
  'police.glb',
  'suv-luxury.glb',
  'suv.glb',
  'sedan.glb',
  'delivery.glb',
  'truck.glb',
  'van.glb',
  'race.glb',
];

const ROAD_FILES = [
  'road-bridge.glb',
  'road-slant.glb',
  'bridge-pillar-wide.glb',
  'light-curved.glb',
  'light-curved-double.glb',
  'traffic-light.glb',
  'sign-highway-wide.glb',
  'construction-barrier.glb',
];

const BUILDING_FILES = [
  'building-skyscraper-a.glb',
  'building-skyscraper-b.glb',
  'building-skyscraper-c.glb',
  'building-skyscraper-d.glb',
  'building-skyscraper-e.glb',
  'building-a.glb',
  'building-b.glb',
  'building-c.glb',
  'building-d.glb',
  'building-e.glb',
  'building-f.glb',
  'building-g.glb',
  'building-h.glb',
  'building-type-a.glb',
  'building-type-b.glb',
  'building-type-c.glb',
  'building-type-d.glb',
  'building-type-e.glb',
  'building-type-f.glb',
  'ind-building-a.glb',
  'ind-building-c.glb',
  'ind-building-e.glb',
  'ind-building-g.glb',
  'shipping-container-a.glb',
  'shipping-container-b.glb',
  'detail-tank-large.glb',
];

const NATURE_FILES = [
  'tree_detailed.glb',
  'tree_detailed_dark.glb',
  'tree_oak.glb',
  'tree_oak_dark.glb',
  'plant_bushDetailed.glb',
  'plant_bushLarge.glb',
];

const INTERIOR_FILES = [
  'desk.glb',
  'computerScreen.glb',
  'computerKeyboard.glb',
  'chairDesk.glb',
  'laptop.glb',
  'loungeSofaCorner.glb',
  'loungeSofaLong.glb',
  'tableCoffeeGlass.glb',
  'rugRectangle.glb',
  'ceilingFan.glb',
  'bedDouble.glb',
  'bookcaseClosedDoors.glb',
  'kitchenCabinet.glb',
  'kitchenFridgeLarge.glb',
  'kitchenCoffeeMachine.glb',
  'table.glb',
  'chairCushion.glb',
  'sideTable.glb',
  'pottedPlant.glb',
  'lampRoundFloor.glb',
  'televisionModern.glb',
];

// Grounded, realistic streetwear palettes for Raka (zero flashy neon suits!)
export const GROUNDED_RAKA_OUTFITS = [
  { name: 'Charcoal Leather Street Jacket', jacket: 0x1e222b, tee: 0x333945, pants: 0x181f2c, trim: 0x3b4454 },
  { name: 'Olive Field Parka', jacket: 0x263128, tee: 0x23252a, pants: 0x1a1e24, trim: 0x4b5648 },
  { name: 'Burgundy Moto Jacket', jacket: 0x3d1c24, tee: 0x1d1f26, pants: 0x151820, trim: 0x5c343d },
  { name: 'Indigo Denim Runner', jacket: 0x1d2b44, tee: 0x3d434e, pants: 0x14171f, trim: 0x455a7c },
];

let cachedBankPromise: Promise<CC0AssetBank> | null = null;

export function loadCC0AssetBank(): Promise<CC0AssetBank> {
  if (cachedBankPromise) return cachedBankPromise;

  const loader = new GLTFLoader();

  const loadFolder = async (folder: string, files: string[]): Promise<Record<string, GLTF>> => {
    const out: Record<string, GLTF> = {};
    await Promise.all(
      files.map(async (file) => {
        const key = file.replace(/\.glb$/i, '');
        try {
          const gltf = await loader.loadAsync(`/assets/models/${folder}/${file}`);
          out[key] = gltf;
        } catch (err) {
          console.warn(`[CC0AssetLoader] Skipped ${folder}/${file}:`, err);
        }
      })
    );
    return out;
  };

  cachedBankPromise = Promise.all([
    loadFolder('characters', CHARACTER_FILES),
    loadFolder('vehicles', VEHICLE_FILES),
    loadFolder('roads_flyovers', ROAD_FILES),
    loadFolder('buildings', BUILDING_FILES),
    loadFolder('trees_nature', NATURE_FILES),
    loadFolder('interior_props', INTERIOR_FILES),
  ]).then(([characters, vehicles, roads, buildings, nature, interior]) => ({
    characters,
    vehicles,
    roads,
    buildings,
    nature,
    interior,
  }));

  return cachedBankPromise;
}

// Shared soft contact shadow texture for grounded characters & vehicles
let cachedContactShadowTex: THREE.CanvasTexture | null = null;
function getContactShadowTexture(): THREE.CanvasTexture {
  if (cachedContactShadowTex) return cachedContactShadowTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, 'rgba(0,0,0,0.55)');
  g.addColorStop(0.55, 'rgba(0,0,0,0.22)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  cachedContactShadowTex = new THREE.CanvasTexture(c);
  return cachedContactShadowTex;
}

export function cloneStaticGLB(
  gltf: GLTF | undefined,
  scale: number | [number, number, number],
  castShadow = true,
  receiveShadow = true
): THREE.Group | null {
  if (!gltf) return null;
  const wrapper = new THREE.Group();
  const clone = gltf.scene.clone(true);

  if (Array.isArray(scale)) {
    clone.scale.set(scale[0], scale[1], scale[2]);
  } else {
    clone.scale.setScalar(scale);
  }

  clone.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      m.castShadow = castShadow;
      m.receiveShadow = receiveShadow;
    }
  });

  clone.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(clone);
  if (isFinite(box.min.y)) {
    clone.position.y -= box.min.y;
  }

  wrapper.add(clone);
  return wrapper;
}

export type CyberpunkBuildingStyle = 'tech' | 'silk' | 'civic' | 'old_rona' | 'industrial';

interface GroundedCityMatBank {
  techBody: THREE.MeshStandardMaterial;
  techTrim: THREE.MeshStandardMaterial;
  silkBody: THREE.MeshStandardMaterial;
  civicBody: THREE.MeshStandardMaterial;
  oldRonaBody: THREE.MeshStandardMaterial;
  indBody: THREE.MeshStandardMaterial;
  windowAmber: THREE.MeshStandardMaterial;
  windowCool: THREE.MeshStandardMaterial;
  windowDark: THREE.MeshStandardMaterial;
  roofDark: THREE.MeshStandardMaterial;
  concreteDark: THREE.MeshStandardMaterial;
  lampAmber: THREE.MeshStandardMaterial;
  foliageBase: THREE.MeshStandardMaterial;
  foliageMid: THREE.MeshStandardMaterial;
  trunkDark: THREE.MeshStandardMaterial;
  planterConcrete: THREE.MeshStandardMaterial;
}

const matBankCache = new WeakMap<ProceduralTextures, GroundedCityMatBank>();

function getGroundedCityMatBank(textures: ProceduralTextures): GroundedCityMatBank {
  const cached = matBankCache.get(textures);
  if (cached) return cached;

  // Grounded, realistic architectural materials — restrained emissive windows, zero glowing plastic walls!
  const bank: GroundedCityMatBank = {
    techBody: new THREE.MeshStandardMaterial({
      color: 0xdbe3ee,
      map: textures.glassTower,
      emissive: 0xfff5e4,
      emissiveMap: textures.glassTowerEmissive,
      emissiveIntensity: 0.72,
      metalness: 0.75,
      roughness: 0.24,
    }),
    techTrim: new THREE.MeshStandardMaterial({
      color: 0x111620,
      metalness: 0.65,
      roughness: 0.38,
    }),
    silkBody: new THREE.MeshStandardMaterial({
      color: 0xd8dce4,
      map: textures.silkFacade,
      emissive: 0xfff0d6,
      emissiveMap: textures.silkFacadeEmissive,
      emissiveIntensity: 0.62,
      metalness: 0.2,
      roughness: 0.76,
    }),
    civicBody: new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      map: textures.civicFacade,
      metalness: 0.28,
      roughness: 0.62,
    }),
    oldRonaBody: new THREE.MeshStandardMaterial({
      color: 0xdcd6cc,
      map: textures.oldRonaFacade,
      emissive: 0x1f170d,
      emissiveIntensity: 0.22,
      metalness: 0.14,
      roughness: 0.84,
    }),
    indBody: new THREE.MeshStandardMaterial({
      color: 0x1a202c,
      metalness: 0.45,
      roughness: 0.62,
    }),
    windowAmber: new THREE.MeshStandardMaterial({
      color: 0xe6b667,
      emissive: 0xd99b43,
      emissiveIntensity: 0.9,
      roughness: 0.22,
      metalness: 0.35,
    }),
    windowCool: new THREE.MeshStandardMaterial({
      color: 0x8cc3d4,
      emissive: 0x5ca4b8,
      emissiveIntensity: 0.85,
      roughness: 0.22,
      metalness: 0.35,
    }),
    windowDark: new THREE.MeshStandardMaterial({
      color: 0x0c111b,
      metalness: 0.85,
      roughness: 0.16,
    }),
    roofDark: new THREE.MeshStandardMaterial({
      color: 0x12161f,
      metalness: 0.38,
      roughness: 0.72,
    }),
    concreteDark: new THREE.MeshStandardMaterial({
      color: 0x1c222e,
      metalness: 0.15,
      roughness: 0.8,
    }),
    lampAmber: new THREE.MeshStandardMaterial({
      color: 0xffd28a,
      emissive: 0xffa630,
      emissiveIntensity: 1.65,
      roughness: 0.2,
    }),
    foliageBase: new THREE.MeshStandardMaterial({
      color: 0x153526,
      roughness: 0.86,
      metalness: 0.04,
    }),
    foliageMid: new THREE.MeshStandardMaterial({
      color: 0x1e4a35,
      roughness: 0.8,
      metalness: 0.05,
    }),
    trunkDark: new THREE.MeshStandardMaterial({
      color: 0x261f1a,
      roughness: 0.92,
      metalness: 0.03,
    }),
    planterConcrete: new THREE.MeshStandardMaterial({
      color: 0x1d2330,
      roughness: 0.82,
      metalness: 0.12,
    }),
  };

  matBankCache.set(textures, bank);
  return bank;
}

/**
 * Clone a Kenney City Kit building `.glb` with grounded dark architectural PBR materials
 * (zero loud neon corner strips or blown-out glow!).
 */
export function cloneCyberpunkBuilding(
  gltf: GLTF | undefined,
  scale: number | [number, number, number],
  style: CyberpunkBuildingStyle,
  textures: ProceduralTextures,
  seed = 0,
  _addNeonTrim = false
): THREE.Group | null {
  const wrapper = cloneStaticGLB(gltf, scale, true, true);
  if (!wrapper) return null;

  const mats = getGroundedCityMatBank(textures);
  let meshIdx = 0;

  wrapper.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      const origMats = Array.isArray(m.material) ? m.material : [m.material];
      const nextMats = origMats.map((om, subIdx) => {
        const name = `${om?.name || ''} ${m.name || ''}`.toLowerCase();
        const std = om as THREE.MeshStandardMaterial;
        const isGlassOrWindow =
          /window|glass|pane|screen/i.test(name) ||
          (std?.color && std.color.b > std.color.r + 0.12 && std.color.b > 0.45);
        const isRoofOrDark =
          /roof|metal|dark|frame|trim|door/i.test(name) ||
          (std?.color && std.color.r + std.color.g + std.color.b < 0.7);

        if (isGlassOrWindow) {
          const roll = (seed * 7 + meshIdx * 3 + subIdx) % 10;
          if (roll === 0) return mats.windowCool;
          if (roll === 1 || roll === 2) return mats.windowAmber;
          return mats.windowDark;
        }
        if (isRoofOrDark) {
          return style === 'tech' ? mats.techTrim : mats.roofDark;
        }
        if (style === 'tech') return mats.techBody;
        if (style === 'silk') return mats.silkBody;
        if (style === 'civic') return mats.civicBody;
        if (style === 'old_rona') return mats.oldRonaBody;
        return mats.indBody;
      });
      m.material = Array.isArray(m.material) ? nextMats : nextMats[0];
      meshIdx++;
    }
  });

  return wrapper;
}

/**
 * Clone Kenney Road/Flyover/Lamp/Traffic-Light `.glb` props with realistic dark concrete
 * and subtle warm sodium streetlight bulbs (zero flashy neon viaduct stripes!).
 */
export function cloneCyberpunkRoadProp(
  gltf: GLTF | undefined,
  scale: number | [number, number, number],
  kind: 'flyover' | 'pillar' | 'lamp' | 'traffic_light' | 'sign' | 'barrier',
  textures: ProceduralTextures,
  _accentSeed = 0
): THREE.Group | null {
  const wrapper = cloneStaticGLB(gltf, scale, kind !== 'lamp', true);
  if (!wrapper) return null;

  const mats = getGroundedCityMatBank(textures);

  wrapper.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      const origMats = Array.isArray(m.material) ? m.material : [m.material];
      const nextMats = origMats.map((om) => {
        const name = `${om?.name || ''} ${m.name || ''}`.toLowerCase();
        if (/light|lamp|glow|bulb/i.test(name)) {
          return mats.lampAmber;
        }
        return mats.concreteDark;
      });
      m.material = Array.isArray(m.material) ? nextMats : nextMats[0];
    }
  });

  wrapper.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(wrapper);
  const d = box.max.z - box.min.z;
  const cx = (box.min.x + box.max.x) * 0.5;
  const cz = (box.min.z + box.max.z) * 0.5;

  if (kind === 'lamp') {
    const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.16, 0.32), mats.lampAmber);
    bulb.position.set(cx, box.max.y - 0.16, cz + (d > 1.2 ? d * 0.25 : 0));
    wrapper.add(bulb);
  } else if (kind === 'traffic_light') {
    const red = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0xe11d48, emissiveIntensity: 1.5 })
    );
    const green = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 8),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 1.5 })
    );
    red.position.set(cx, box.max.y - 0.65, cz);
    green.position.set(cx, box.max.y - 1.15, cz);
    wrapper.add(red, green);
  }

  return wrapper;
}

let sharedOrganicLeafMat: THREE.MeshStandardMaterial | null = null;
let sharedOrganicBarkMat: THREE.MeshStandardMaterial | null = null;

function createColoredIcosahedron(radius: number, seed: number, yNormOffset = 0): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, 1);
  const pos = geo.getAttribute('position');
  const colors = new Float32Array(pos.count * 3);
  const deep = new THREE.Color('#1B4332');
  const mid = new THREE.Color('#2D6A4F');
  const top = new THREE.Color('#52B788');
  const c = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const ny = pos.getY(i) / Math.max(0.01, radius) + yNormOffset;
    const t = THREE.MathUtils.clamp((ny + 1) * 0.5, 0, 1);
    if (t < 0.5) {
      c.copy(deep).lerp(mid, t * 2);
    } else {
      c.copy(mid).lerp(top, (t - 0.5) * 2);
    }
    const jitter = 0.92 + (((i + seed) * 17) % 16) * 0.01;
    colors[i * 3] = Math.min(1, c.r * jitter);
    colors[i * 3 + 1] = Math.min(1, c.g * jitter);
    colors[i * 3 + 2] = Math.min(1, c.b * jitter);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

/**
 * Build layered organic trees (tapered bark trunk + branch forks + 14 overlapping
 * vertex-colored IcosahedronGeometry foliage puffs) inside matte concrete planters.
 */
export function cloneCyberpunkFoliage(
  _gltf: GLTF | undefined,
  scale: number,
  textures: ProceduralTextures,
  isBush = false,
  seed = 0
): THREE.Group | null {
  const mats = getGroundedCityMatBank(textures);
  if (!sharedOrganicLeafMat) {
    sharedOrganicLeafMat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.78,
      metalness: 0.04,
      flatShading: true,
    });
  }
  if (!sharedOrganicBarkMat) {
    sharedOrganicBarkMat = new THREE.MeshStandardMaterial({
      color: 0x3f2e21,
      roughness: 0.92,
      metalness: 0.04,
    });
  }

  const wrapper = new THREE.Group();
  const s = isBush ? Math.max(0.65, scale * 0.34) : Math.max(0.85, scale / 5.6);
  const planterRadius = isBush ? 1.0 : 1.25;
  const planterH = isBush ? 0.3 : 0.42;

  const planter = new THREE.Mesh(
    new THREE.BoxGeometry(planterRadius * 2, planterH, planterRadius * 2),
    mats.planterConcrete
  );
  planter.position.y = planterH * 0.5;
  planter.receiveShadow = true;
  planter.castShadow = true;
  wrapper.add(planter);

  if (isBush) {
    const puffCount = 4;
    for (let i = 0; i < puffCount; i++) {
      const ang = (i / puffCount) * Math.PI * 2 + seed * 0.6;
      const r = (0.38 + (i % 2) * 0.14) * s;
      const mesh = new THREE.Mesh(createColoredIcosahedron(r, seed + i), sharedOrganicLeafMat);
      mesh.position.set(Math.cos(ang) * 0.32 * s, planterH + r * 0.65, Math.sin(ang) * 0.32 * s);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      wrapper.add(mesh);
    }
    return wrapper;
  }

  // Tapered bark trunk + 3 branch forks
  const trunkH = 2.8 * s;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14 * s, 0.25 * s, trunkH, 8),
    sharedOrganicBarkMat
  );
  trunk.position.y = planterH + trunkH * 0.5;
  trunk.castShadow = true;
  trunk.receiveShadow = true;
  wrapper.add(trunk);

  for (let b = 0; b < 3; b++) {
    const bAng = (b / 3) * Math.PI * 2 + seed * 0.8;
    const branch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06 * s, 0.11 * s, 1.3 * s, 6),
      sharedOrganicBarkMat
    );
    branch.position.set(
      Math.cos(bAng) * 0.38 * s,
      planterH + trunkH * 0.82,
      Math.sin(bAng) * 0.38 * s
    );
    branch.rotation.z = -Math.cos(bAng) * 0.55;
    branch.rotation.x = Math.sin(bAng) * 0.55;
    branch.castShadow = true;
    wrapper.add(branch);
  }

  // 14 overlapping IcosahedronGeometry foliage puffs for lush organic canopy
  const canopyBaseY = planterH + trunkH * 0.92;
  const puffCount = 14;
  for (let i = 0; i < puffCount; i++) {
    const layer = i < 6 ? 0 : i < 11 ? 1 : 2;
    const ang = ((i * 2.39996) + seed * 0.7) % (Math.PI * 2);
    const radSpread = layer === 0 ? 1.05 * s : layer === 1 ? 0.68 * s : 0.22 * s;
    const yOff = layer === 0 ? 0.15 * s : layer === 1 ? 0.85 * s : 1.45 * s;
    const puffR = (0.72 + ((i + seed) % 4) * 0.13 - layer * 0.08) * s;
    const puff = new THREE.Mesh(
      createColoredIcosahedron(puffR, seed + i * 3, layer * 0.25),
      sharedOrganicLeafMat
    );
    puff.position.set(
      Math.cos(ang) * radSpread,
      canopyBaseY + yOff,
      Math.sin(ang) * radSpread
    );
    puff.castShadow = true;
    puff.receiveShadow = true;
    wrapper.add(puff);
  }

  return wrapper;
}

/**
 * Build a grounded futuristic Street Food / Cyber-Kiosk Stall (10-part composite prop)
 * to populate sidewalks with authentic living city life.
 */
export function createStreetVendorStall(seed = 0): THREE.Group {
  const g = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.58, metalness: 0.45 });
  const counterMat = new THREE.MeshStandardMaterial({ color: 0x2c3340, roughness: 0.68, metalness: 0.25 });
  const awningColor = [0x7f1d1d, 0x1e3a5f, 0x78350f, 0x14532d][seed % 4];
  const awningMat = new THREE.MeshStandardMaterial({ color: awningColor, roughness: 0.82 });
  const warmLampMat = new THREE.MeshStandardMaterial({
    color: 0xffd79b,
    emissive: 0xff9e2c,
    emissiveIntensity: 1.5,
  });

  // Base counter
  const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.05, 1.4), counterMat);
  counter.position.set(0, 0.525, 0);
  counter.castShadow = true;
  counter.receiveShadow = true;
  g.add(counter);

  // Back frame & posts
  const postGeo = new THREE.BoxGeometry(0.1, 2.5, 0.1);
  [
    [-1.5, -0.6],
    [1.5, -0.6],
    [-1.5, 0.6],
    [1.5, 0.6],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(postGeo, metalMat);
    post.position.set(px, 1.25, pz);
    post.castShadow = true;
    g.add(post);
  });

  // Slanted canopy roof
  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 1.9), awningMat);
  roof.position.set(0, 2.52, 0.1);
  roof.rotation.x = 0.14;
  roof.castShadow = true;
  g.add(roof);

  // Subtle warm under-canopy work light
  const lamp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 0.14), warmLampMat);
  lamp.position.set(0, 2.38, 0.25);
  g.add(lamp);

  // Two street stools in front of counter
  const stoolMat = new THREE.MeshStandardMaterial({ color: 0x333a47, roughness: 0.65, metalness: 0.4 });
  [-0.75, 0.75].forEach((sx) => {
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.08, 12), stoolMat);
    seat.position.set(sx, 0.56, 1.15);
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.54, 8), metalMat);
    leg.position.set(sx, 0.27, 1.15);
    g.add(seat, leg);
  });

  return g;
}

/**
 * Build a composite 12-part Cyberpunk Street Motorcycle (`VehicleRig`) with steering front fork,
 * spinning rubber wheels, sculpted dark fairing, dual exhausts, headlight, and taillight.
 */
export function createCyberpunkMotorcycleRig(bodyTint = 0x991b1b): VehicleRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const paintMat = new THREE.MeshStandardMaterial({ color: bodyTint, metalness: 0.68, roughness: 0.24 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x181c24, metalness: 0.72, roughness: 0.36 });
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.85, metalness: 0.05 });
  const tireMat = new THREE.MeshStandardMaterial({ color: 0x0c0e12, roughness: 0.88 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.22 });
  const exhaustMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.88, roughness: 0.24 });

  const makeMotoWheel = (zPos: number, radius = 0.36) => {
    const steerPivot = new THREE.Group();
    steerPivot.position.set(0, radius, zPos);
    const spinGroup = new THREE.Group();

    const tire = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.07, 0.085, 10, 20), tireMat);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.58, radius * 0.58, 0.14, 14), rimMat);
    hub.rotation.z = Math.PI / 2;
    spinGroup.add(tire, hub);
    steerPivot.add(spinGroup);
    root.add(steerPivot);
    return { steerPivot, spinGroup };
  };

  const frontW = makeMotoWheel(0.86, 0.36);
  const rearW = makeMotoWheel(-0.82, 0.38);

  // Chassis, fuel tank, engine block, tail cowling & seat
  const engine = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.4, 0.68), frameMat);
  engine.position.set(0, 0.54, 0.02);
  engine.castShadow = true;

  const tank = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.72), paintMat);
  tank.position.set(0, 0.88, 0.24);
  tank.rotation.x = 0.14;
  tank.castShadow = true;

  const frontCowl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.38, 0.52), paintMat);
  frontCowl.position.set(0, 0.88, 0.74);
  frontCowl.rotation.x = -0.35;
  frontCowl.castShadow = true;

  const windScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.34, 0.26, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x0b1220, metalness: 0.9, roughness: 0.12 })
  );
  windScreen.position.set(0, 1.12, 0.72);
  windScreen.rotation.x = -0.58;

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 0.78), seatMat);
  seat.position.set(0, 0.78, -0.36);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.18, 0.45), paintMat);
  tail.position.set(0, 0.88, -0.84);
  tail.rotation.x = 0.24;

  // Front Forks + Handlebars
  const forkGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.78, 8);
  const forkL = new THREE.Mesh(forkGeo, exhaustMat);
  forkL.position.set(-0.14, 0.68, 0.74);
  forkL.rotation.x = -0.32;
  const forkR = forkL.clone();
  forkR.position.x = 0.14;

  const handlebar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.72, 8), frameMat);
  handlebar.rotation.z = Math.PI / 2;
  handlebar.position.set(0, 1.04, 0.56);

  // Exhaust Pipe
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.85, 10), exhaustMat);
  pipe.rotation.x = Math.PI / 2 - 0.15;
  pipe.position.set(0.23, 0.45, -0.55);

  // Headlight & Crimson Taillight
  const headlight = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.11, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xe2e8f0, emissiveIntensity: 2.0 })
  );
  headlight.position.set(0, 0.86, 1.02);

  const brakeMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0xe11d48,
    emissiveIntensity: 1.5,
  });
  const taillight = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.08), brakeMat);
  taillight.position.set(0, 0.9, -1.06);

  // Foot pegs, rear swingarm & grip ends for grounded rider alignment
  const pegMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.8 });
  const pegGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.14, 8);
  pegGeo.rotateZ(Math.PI / 2);
  const pegL = new THREE.Mesh(pegGeo, pegMat);
  pegL.position.set(-0.27, 0.38, -0.22);
  const pegR = new THREE.Mesh(pegGeo, pegMat);
  pegR.position.set(0.27, 0.38, -0.22);

  const swingarm = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.08, 0.72), pegMat);
  swingarm.position.set(0, 0.42, -0.58);

  const handlebarGroup = new THREE.Group();
  handlebarGroup.position.set(0, 1.04, 0.56);
  handlebar.position.set(0, 0, 0);
  const gripMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.85, metalness: 0.1 });
  const gripGeo = new THREE.CylinderGeometry(0.026, 0.026, 0.16, 10);
  gripGeo.rotateZ(Math.PI / 2);
  const gripL = new THREE.Mesh(gripGeo, gripMat);
  gripL.position.set(-0.34, 0, -0.02);
  const gripR = new THREE.Mesh(gripGeo, gripMat);
  gripR.position.set(0.34, 0, -0.02);
  handlebarGroup.add(handlebar, gripL, gripR);

  // Dedicated rider seat anchor attached to bodyGroup so Raka leans & pitches with the bike
  const riderSeat = new THREE.Group();
  riderSeat.name = 'motorcycle_rider_seat';
  riderSeat.position.set(0, 0.12, -0.32);

  // Ground contact shadow
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 2.3),
    new THREE.MeshBasicMaterial({ map: getContactShadowTexture(), transparent: true, depthWrite: false })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.045;
  root.add(shadowPlane);

  bodyGroup.add(
    engine,
    tank,
    frontCowl,
    windScreen,
    seat,
    tail,
    forkL,
    forkR,
    handlebarGroup,
    pipe,
    pegL,
    pegR,
    swingarm,
    headlight,
    taillight,
    riderSeat
  );

  return {
    root,
    bodyGroup,
    wheels: [frontW.spinGroup, rearW.spinGroup],
    frontWheels: [frontW.steerPivot],
    brakeLights: [brakeMat],
    riderSeat,
    handlebarGroup,
  };
}

/**
 * Build a suspension-ready VehicleRig from a real Kenney Car Kit `.glb` model with grounded
 * realistic automotive finishes (zero neon underglow!) + crisp headlights, brake lights & police lightbars.
 */
export function createGLBVehicleRig(
  bank: CC0AssetBank,
  modelKey: string,
  scale: number,
  options?: {
    bodyTint?: number;
    isCyberCab?: boolean;
    isPolice?: boolean;
    isFloodRig?: boolean;
  }
): VehicleRig | null {
  const gltf = bank.vehicles[modelKey];
  if (!gltf) return null;

  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const srcClone = gltf.scene.clone(true);
  const wheels: THREE.Group[] = [];
  const frontWheels: THREE.Group[] = [];
  const wheelNodes: THREE.Object3D[] = [];

  srcClone.traverse((child) => {
    if (/^wheel-/i.test(child.name)) {
      wheelNodes.push(child);
    }
  });

  srcClone.updateMatrixWorld(true);
  for (const wNode of wheelNodes) {
    const worldPos = new THREE.Vector3();
    wNode.getWorldPosition(worldPos);
    worldPos.multiplyScalar(scale);

    if (wNode.parent) {
      wNode.parent.remove(wNode);
    }

    const steerPivot = new THREE.Group();
    steerPivot.position.copy(worldPos);

    const spinGroup = new THREE.Group();
    wNode.position.set(0, 0, 0);
    wNode.scale.multiplyScalar(scale);
    wNode.traverse((c) => {
      if ((c as THREE.Mesh).isMesh) {
        const wm = c as THREE.Mesh;
        wm.castShadow = true;
        wm.receiveShadow = true;
        if (wm.material && !Array.isArray(wm.material)) {
          const mat = (wm.material as THREE.MeshStandardMaterial).clone();
          if (/tire|rubber|dark/i.test(mat.name)) {
            mat.color.setHex(0x0c0e13);
            mat.roughness = 0.86;
          } else {
            mat.color.setHex(0x475569);
            mat.metalness = 0.82;
            mat.roughness = 0.28;
          }
          wm.material = mat;
        }
      }
    });
    spinGroup.add(wNode);
    steerPivot.add(spinGroup);
    root.add(steerPivot);

    wheels.push(spinGroup);
    if (/front/i.test(wNode.name)) {
      frontWheels.push(steerPivot);
    }
  }

  srcClone.scale.setScalar(scale);
  srcClone.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const nextMats = mats.map((orig) => {
        const mat = (orig as THREE.MeshStandardMaterial).clone();
        const mName = `${mat.name || ''} ${mesh.name || ''}`.toLowerCase();
        const isWindow = /window|glass/i.test(mName);
        const isDarkTrim = /dark|plastic|bumper|grill|interior/i.test(mName);
        const isLight = /light|lamp/i.test(mName);

        if (isWindow) {
          mat.color.setHex(0x0a0f1a);
          mat.metalness = 0.88;
          mat.roughness = 0.12;
          return mat;
        }
        if (isLight) {
          mat.color.setHex(0xf1f5f9);
          mat.emissive = new THREE.Color(0xe2e8f0);
          mat.emissiveIntensity = 1.65;
          return mat;
        }
        if (isDarkTrim) {
          mat.color.setHex(0x11151e);
          mat.metalness = 0.45;
          mat.roughness = 0.48;
          return mat;
        }

        if (options?.isCyberCab) {
          if (/roof|top|stripe|accent|sign/i.test(mName)) {
            mat.color.setHex(0x12151e);
          } else {
            mat.color.setHex(0xdca01e); // Realistic Bengaluru taxi yellow
          }
          mat.metalness = 0.48;
          mat.roughness = 0.32;
        } else if (options?.isPolice) {
          if (/white|door|stripe|accent/i.test(mName)) {
            mat.color.setHex(0xd8e0ea);
            mat.metalness = 0.35;
            mat.roughness = 0.32;
          } else {
            mat.color.setHex(0x0b0e15);
            mat.metalness = 0.58;
            mat.roughness = 0.32;
          }
        } else if (options?.bodyTint) {
          mat.color.setHex(options.bodyTint);
          mat.metalness = 0.62;
          mat.roughness = 0.26;
        } else {
          if (mat.color.r + mat.color.g + mat.color.b > 1.8) {
            mat.color.setHex(0x273244);
          }
          mat.metalness = 0.55;
          mat.roughness = 0.3;
        }
        return mat;
      });
      mesh.material = Array.isArray(mesh.material) ? nextMats : nextMats[0];
    }
  });
  bodyGroup.add(srcClone);

  bodyGroup.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(bodyGroup);
  const width = Math.max(1.5, box.max.x - box.min.x);
  const height = Math.max(1.1, box.max.y - box.min.y);
  const minZ = isFinite(box.min.z) ? box.min.z : -1.8;
  const maxZ = isFinite(box.max.z) ? box.max.z : 1.8;

  // Ground contact shadow beneath vehicle
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 1.18, (maxZ - minZ) * 1.12),
    new THREE.MeshBasicMaterial({ map: getContactShadowTexture(), transparent: true, depthWrite: false })
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.045;
  root.add(shadowPlane);

  // Realistic twin warm-white LED headlights (calibrated for subtle halation, no blown-out bloom)
  const headLightMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xeef6ff,
    emissiveIntensity: 1.9,
    roughness: 0.12,
  });
  const hlGeo = new THREE.BoxGeometry(width * 0.22, 0.1, 0.08);
  const hlLeft = new THREE.Mesh(hlGeo, headLightMat);
  hlLeft.position.set(-width * 0.3, box.min.y + height * 0.42, maxZ + 0.02);
  const hlRight = new THREE.Mesh(hlGeo, headLightMat);
  hlRight.position.set(width * 0.3, box.min.y + height * 0.42, maxZ + 0.02);
  bodyGroup.add(hlLeft, hlRight);

  // Realistic red brake/taillight bar
  const brakeMat = new THREE.MeshStandardMaterial({
    color: 0xdc2626,
    emissive: 0xdc2626,
    emissiveIntensity: 1.35,
    roughness: 0.15,
  });
  const brakeBar = new THREE.Mesh(new THREE.BoxGeometry(width * 0.78, 0.1, 0.08), brakeMat);
  brakeBar.position.set(0, box.min.y + height * 0.45, minZ - 0.02);
  bodyGroup.add(brakeBar);

  if (options?.isCyberCab) {
    const canopyCap = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.72, 0.12, (maxZ - minZ) * 0.44),
      new THREE.MeshStandardMaterial({ color: 0x11151d, metalness: 0.55, roughness: 0.3 })
    );
    canopyCap.position.set(0, box.max.y - 0.04, -0.1);
    const taxiSign = new THREE.Mesh(
      new THREE.BoxGeometry(0.64, 0.16, 0.24),
      new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.4,
      })
    );
    taxiSign.position.set(0, box.max.y + 0.1, 0.05);
    bodyGroup.add(canopyCap, taxiSign);
  }

  let redLight: THREE.MeshStandardMaterial | undefined;
  let blueLight: THREE.MeshStandardMaterial | undefined;

  if (options?.isPolice) {
    redLight = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 2.6 });
    blueLight = new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x2563eb, emissiveIntensity: 2.6 });
    const rl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.22), redLight);
    rl.position.set(-0.28, box.max.y + 0.06, 0);
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.22), blueLight);
    bl.position.set(0.28, box.max.y + 0.06, 0);
    bodyGroup.add(rl, bl);
  }

  if (options?.isFloodRig) {
    bodyGroup.position.y += 0.32;
    const armorMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.42,
      metalness: 0.65,
    });
    const skirtL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, (maxZ - minZ) * 0.84), armorMat);
    skirtL.position.set(-width * 0.52, box.min.y + 0.14, 0);
    const skirtR = skirtL.clone();
    skirtR.position.x = width * 0.52;
    const roofBar = new THREE.Mesh(
      new THREE.BoxGeometry(width * 0.68, 0.12, 0.18),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, emissive: 0xe2e8f0, emissiveIntensity: 1.85 })
    );
    roofBar.position.set(0, box.max.y + 0.08, maxZ * 0.28);
    bodyGroup.add(skirtL, skirtR, roofBar);
  }

  return { root, bodyGroup, wheels, frontWheels, brakeLights: [brakeMat], redLight, blueLight };
}

/**
 * REDESIGNED MAIN CHARACTER (RAKA) — Natural, proportionate, realistic 1.81m human figure
 * with sculpted facial features, short-cropped cyberpunk fade hair, open matte street jacket over tee,
 * slim cargo pants, leather boots, grounded contact shadow, and fluid locomotion + combat/block/dodge/arrest animations.
 */
export function createRealisticPlayerHuman(fabricBump?: THREE.Texture): AnimatedHuman {
  const root = new THREE.Group();
  const model = new THREE.Group();
  root.add(model);

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc28962, roughness: 0.62, metalness: 0.02 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0x996249, roughness: 0.55 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x16161a, roughness: 0.85, metalness: 0.04 });
  const jacketMat = new THREE.MeshStandardMaterial({
    color: GROUNDED_RAKA_OUTFITS[0].jacket,
    roughness: 0.68,
    metalness: 0.08,
    bumpMap: fabricBump,
    bumpScale: 0.008,
  });
  const teeMat = new THREE.MeshStandardMaterial({
    color: GROUNDED_RAKA_OUTFITS[0].tee,
    roughness: 0.84,
    bumpMap: fabricBump,
    bumpScale: 0.005,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: GROUNDED_RAKA_OUTFITS[0].trim,
    roughness: 0.45,
    metalness: 0.25,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: GROUNDED_RAKA_OUTFITS[0].pants,
    roughness: 0.82,
    bumpMap: fabricBump,
    bumpScale: 0.008,
  });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x141519, roughness: 0.58, metalness: 0.1 });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x121317, roughness: 0.5, metalness: 0.2 });
  const buckleMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.78, roughness: 0.3 });

  // Grounded radial contact shadow
  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.92, 0.92),
    new THREE.MeshBasicMaterial({ map: getContactShadowTexture(), transparent: true, depthWrite: false })
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.025;
  root.add(contactShadow);

  // Pelvis / Hips root (0.94m height)
  const hips = new THREE.Group();
  hips.position.y = 0.94;
  model.add(hips);

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.148, 0.15, 16), pantsMat);
  pelvis.scale.set(1.04, 1.0, 0.72);
  pelvis.castShadow = true;
  pelvis.receiveShadow = true;
  hips.add(pelvis);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.151, 0.151, 0.04, 16), beltMat);
  belt.scale.set(1.04, 1.0, 0.73);
  belt.position.y = 0.06;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.044, 0.02), buckleMat);
  buckle.position.set(0, 0.06, 0.112);
  hips.add(belt, buckle);

  // Athletic Tapered Torso (open street jacket over dark crew-neck tee)
  const torso = new THREE.Group();
  torso.position.y = 0.075;
  hips.add(torso);

  const teePts = [
    new THREE.Vector2(0.142, 0.0),
    new THREE.Vector2(0.138, 0.16),
    new THREE.Vector2(0.175, 0.36),
    new THREE.Vector2(0.168, 0.49),
    new THREE.Vector2(0.088, 0.54),
  ];
  const teeMesh = new THREE.Mesh(new THREE.LatheGeometry(teePts, 20), teeMat);
  teeMesh.scale.set(1.05, 1.0, 0.72);
  teeMesh.castShadow = true;
  teeMesh.receiveShadow = true;
  torso.add(teeMesh);

  // Open jacket sides & back panel
  const jacketBack = new THREE.Mesh(new THREE.CylinderGeometry(0.178, 0.152, 0.5, 18, 1, false, Math.PI * 0.2, Math.PI * 1.6), jacketMat);
  jacketBack.scale.set(1.08, 1.0, 0.76);
  jacketBack.position.y = 0.255;
  jacketBack.rotation.y = Math.PI;
  jacketBack.castShadow = true;
  torso.add(jacketBack);

  // Structured jacket lapels & standing collar
  [-1, 1].forEach((side) => {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.44, 0.045), jacketMat);
    lapel.position.set(side * 0.115, 0.27, 0.105);
    lapel.rotation.y = -side * 0.26;
    lapel.castShadow = true;
    torso.add(lapel);

    const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.015), trimMat);
    pocket.position.set(side * 0.125, 0.14, 0.118);
    pocket.rotation.y = -side * 0.28;
    torso.add(pocket);
  });

  const jacketCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.098, 0.108, 0.07, 16, 1, true, Math.PI * 0.22, Math.PI * 1.56),
    jacketMat
  );
  jacketCollar.position.y = 0.535;
  jacketCollar.rotation.y = Math.PI;
  torso.add(jacketCollar);

  // Natural Sculpted Neck, Head & Detailed Human Face
  const head = new THREE.Group();
  head.position.y = 0.55;
  torso.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 0.11, 14), skinMat);
  neck.position.y = 0.045;
  neck.castShadow = true;
  head.add(neck);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.112, 22, 18), skinMat);
  cranium.position.y = 0.185;
  cranium.scale.set(0.92, 1.08, 1.0);
  cranium.castShadow = true;
  head.add(cranium);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), skinMat);
  jaw.position.set(0, 0.116, 0.025);
  jaw.scale.set(0.84, 0.82, 0.9);
  head.add(jaw);

  // Ears
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), skinMat);
    ear.position.set(side * 0.102, 0.175, -0.005);
    ear.scale.set(0.45, 1.15, 0.72);
    head.add(ear);
  });

  // Nose bridge & tip
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.015, 0.042, 8), skinMat);
  nose.position.set(0, 0.168, 0.11);
  nose.rotation.x = Math.PI * 0.36;
  head.add(nose);

  // Expressive Eyes (sclera + dark iris + subtle eyebrows)
  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xeaeaea, roughness: 0.25 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x1a1412, roughness: 0.15 });
  [-1, 1].forEach((side) => {
    const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), scleraMat);
    eyeWhite.position.set(side * 0.038, 0.188, 0.096);
    eyeWhite.scale.set(1.15, 0.72, 0.6);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 8), irisMat);
    iris.position.set(side * 0.038, 0.188, 0.103);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.008, 0.012), hairMat);
    brow.position.set(side * 0.038, 0.208, 0.101);
    brow.rotation.z = -side * 0.08;
    head.add(eyeWhite, iris, brow);
  });

  // Subtle mouth contour
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.007, 0.008), lipMat);
  mouth.position.set(0, 0.132, 0.098);
  head.add(mouth);

  // Natural short-cropped textured hair with subtle taper fade
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.118, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat
  );
  hairCap.position.set(0, 0.195, -0.008);
  hairCap.scale.set(0.96, 1.06, 1.03);
  head.add(hairCap);

  const hairTop = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.09, 8, 12), hairMat);
  hairTop.position.set(0.01, 0.292, 0.018);
  hairTop.rotation.x = Math.PI * 0.45;
  hairTop.rotation.z = -0.14;
  head.add(hairTop);

  const backFade = new THREE.Mesh(
    new THREE.SphereGeometry(0.112, 16, 10, Math.PI * 0.65, Math.PI * 0.7, Math.PI * 0.35, Math.PI * 0.42),
    hairMat
  );
  backFade.position.set(0, 0.19, -0.01);
  head.add(backFade);

  // Articulated Arms (shoulders -> upper arm -> elbow -> forearm -> realistic hand)
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.215, 0.46, 0);
    torso.add(shoulder);

    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.064, 12, 10), jacketMat);
    shoulder.add(deltoid);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.21, 8, 12), jacketMat);
    upperArm.position.y = -0.145;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const forearm = new THREE.Group();
    forearm.position.y = -0.285;
    shoulder.add(forearm);

    const lowerMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.19, 8, 12), jacketMat);
    lowerMesh.position.y = -0.12;
    lowerMesh.castShadow = true;
    forearm.add(lowerMesh);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.041, 0.039, 0.035, 12), trimMat);
    cuff.position.y = -0.215;
    forearm.add(cuff);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.082, 0.068), skinMat);
    hand.position.set(0, -0.265, 0.01);
    hand.castShadow = true;
    forearm.add(hand);

    return { shoulder, forearm };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Realistic burner phone prop in right hand (only visible when checking phone!)
  const phoneMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.062, 0.12, 0.012),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25, metalness: 0.6 })
  );
  phoneMesh.position.set(0, -0.27, 0.055);
  phoneMesh.rotation.x = -0.5;
  phoneMesh.visible = false;
  rightArm.forearm.add(phoneMesh);

  // Subtle holographic mini-map ONLY for Intro Cutscene Shot 3 (stays hidden in gameplay!)
  const holoMapGroup = new THREE.Group();
  holoMapGroup.position.set(0.28, 1.32, 0.42);
  holoMapGroup.visible = false;
  const holoBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.38, 0.015, 28),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.26 })
  );
  holoMapGroup.add(holoBase);
  root.add(holoMapGroup);

  // Articulated Legs (hip -> thigh -> knee -> calf -> laced street boot)
  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.098, -0.04, 0);
    hips.add(hip);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.066, 0.31, 8, 12), pantsMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.43;
    hip.add(knee);

    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.31, 8, 12), pantsMat);
    calf.position.y = -0.2;
    calf.castShadow = true;
    knee.add(calf);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.095, 0.23), bootMat);
    boot.position.set(0, -0.42, 0.045);
    boot.castShadow = true;
    knee.add(boot);

    return { hip, knee };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  let walkPhase = 0;
  let lastFootSide = 1;
  let idleTime = 0;

  const setOutfitVariant = (idx: number) => {
    const p = GROUNDED_RAKA_OUTFITS[idx % GROUNDED_RAKA_OUTFITS.length];
    jacketMat.color.setHex(p.jacket);
    teeMat.color.setHex(p.tee);
    pantsMat.color.setHex(p.pants);
    trimMat.color.setHex(p.trim);
  };

  const damp = (curr: number, target: number, lambda: number, dt: number) =>
    THREE.MathUtils.damp(curr, target, lambda, dt);

  const updateAnimation = (
    dt: number,
    speed: number,
    holdingPhone = false,
    actionState: HumanActionState = 'normal',
    actionProgress = 0,
    onFootstep?: (sprinting: boolean) => void
  ) => {
    idleTime += dt;
    const isMoving = speed > 0.35;
    const isSprint = speed > 6.2;
    phoneMesh.visible = holdingPhone || actionState === 'phone';

    // Target joint angles
    let hipY = 0.94;
    let torsoPitch = 0;
    let torsoYaw = 0;
    let torsoRoll = 0;
    let headYaw = Math.sin(idleTime * 0.7) * 0.08;
    let headPitch = 0;

    let lArmX = 0.06;
    let lArmZ = 0.08;
    let lForeX = -0.18;
    let rArmX = 0.06;
    let rArmZ = -0.08;
    let rForeX = -0.18;

    let lLegX = 0;
    let lKneeX = 0.04;
    let rLegX = 0;
    let rKneeX = 0.04;

    if (actionState === 'surrender') {
      // Arrest surrender kneel with hands raised behind head
      hipY = 0.62;
      torsoPitch = 0.08;
      headPitch = 0.25;
      lArmX = -2.45;
      lArmZ = 0.42;
      lForeX = -1.25;
      rArmX = -2.45;
      rArmZ = -0.42;
      rForeX = -1.25;
      lLegX = -1.15;
      lKneeX = 2.05;
      rLegX = -1.05;
      rKneeX = 1.95;
    } else if (actionState === 'block') {
      // Boxer defensive guard
      hipY = 0.88;
      torsoPitch = 0.12;
      torsoYaw = -0.28;
      lArmX = -1.15;
      lArmZ = -0.25;
      lForeX = -1.55;
      rArmX = -1.25;
      rArmZ = 0.22;
      rForeX = -1.65;
      lLegX = -0.22;
      lKneeX = 0.38;
      rLegX = 0.22;
      rKneeX = 0.28;
    } else if (actionState === 'dodge') {
      // Quick low crouch sidestep
      hipY = 0.78;
      torsoPitch = 0.38;
      torsoRoll = Math.sin(actionProgress * Math.PI) * 0.32;
      lArmX = -0.6;
      rArmX = -0.6;
      lForeX = -1.1;
      rForeX = -1.1;
      lLegX = -0.35;
      lKneeX = 0.68;
      rLegX = 0.2;
      rKneeX = 0.45;
    } else if (actionState === 'hit') {
      // Stagger recoil
      const recoil = Math.sin(actionProgress * Math.PI);
      torsoPitch = -0.34 * recoil;
      headPitch = -0.28 * recoil;
      lArmX = -0.4 * recoil;
      rArmX = -0.4 * recoil;
    } else if (actionState === 'punch1' || actionState === 'punch2' || actionState === 'punch3') {
      // Crisp 3-hit street brawler combo (Jab -> Cross -> Heavy Hook)
      const ext = Math.sin(Math.min(1, actionProgress) * Math.PI);
      hipY = 0.9;
      torsoPitch = 0.16 * ext;
      if (actionState === 'punch1') {
        torsoYaw = 0.45 * ext;
        lArmX = -1.48 * ext;
        lForeX = -0.15;
        rArmX = -0.85;
        rForeX = -1.45;
      } else if (actionState === 'punch2') {
        torsoYaw = -0.55 * ext;
        rArmX = -1.55 * ext;
        rForeX = -0.12;
        lArmX = -0.85;
        lForeX = -1.45;
      } else {
        // Heavy right hook
        torsoYaw = -0.78 * ext;
        rArmX = -1.35 * ext;
        rArmZ = -0.45 * ext;
        rForeX = -0.95 * ext;
        lArmX = -0.9;
        lForeX = -1.4;
      }
      lLegX = -0.24;
      lKneeX = 0.32;
      rLegX = 0.26;
      rKneeX = 0.25;
    } else if (isMoving) {
      const freq = isSprint ? 11.2 : 7.4;
      walkPhase += dt * freq;
      const stride = Math.sin(walkPhase);
      const lift = Math.cos(walkPhase);

      // Trigger realistic footstep SFX at exact ground plant zero-crossings
      if (onFootstep && Math.sign(stride) !== 0 && Math.sign(stride) !== lastFootSide) {
        lastFootSide = Math.sign(stride);
        onFootstep(isSprint);
      }

      const legAmp = isSprint ? 0.88 : 0.56;
      const armAmp = isSprint ? 0.82 : 0.46;

      hipY = 0.94 + Math.abs(lift) * (isSprint ? 0.055 : 0.032) - (isSprint ? 0.04 : 0.01);
      torsoPitch = isSprint ? 0.24 : 0.07;
      torsoYaw = -stride * (isSprint ? 0.14 : 0.08);
      torsoRoll = stride * (isSprint ? 0.04 : 0.02);

      lLegX = stride * legAmp;
      rLegX = -stride * legAmp;
      lKneeX = Math.max(0.05, -lift * (isSprint ? 1.15 : 0.65) + 0.18);
      rKneeX = Math.max(0.05, lift * (isSprint ? 1.15 : 0.65) + 0.18);

      lArmX = -stride * armAmp;
      rArmX = stride * armAmp;
      lForeX = isSprint ? -1.18 : -0.35 - Math.max(0, -stride) * 0.32;
      rForeX = isSprint ? -1.18 : -0.35 - Math.max(0, stride) * 0.32;
    } else {
      // Natural calm idle breathing & slight weight shift
      hipY = 0.94 + Math.sin(idleTime * 2.1) * 0.008;
      torsoRoll = Math.sin(idleTime * 0.9) * 0.018;
      lArmZ = 0.07 + Math.sin(idleTime * 2.1) * 0.012;
      rArmZ = -0.07 - Math.sin(idleTime * 2.1) * 0.012;
    }

    if ((holdingPhone || actionState === 'phone') && actionState === 'normal') {
      rArmX = -0.78;
      rArmZ = 0.12;
      rForeX = -1.15;
      headPitch = 0.24;
      headYaw = 0.08;
    }

    const lam = 16;
    hips.position.y = damp(hips.position.y, hipY, lam, dt);
    torso.rotation.x = damp(torso.rotation.x, torsoPitch, lam, dt);
    torso.rotation.y = damp(torso.rotation.y, torsoYaw, lam, dt);
    torso.rotation.z = damp(torso.rotation.z, torsoRoll, lam, dt);
    head.rotation.y = damp(head.rotation.y, headYaw, 8, dt);
    head.rotation.x = damp(head.rotation.x, headPitch, 10, dt);

    leftArm.shoulder.rotation.x = damp(leftArm.shoulder.rotation.x, lArmX, lam, dt);
    leftArm.shoulder.rotation.z = damp(leftArm.shoulder.rotation.z, lArmZ, lam, dt);
    leftArm.forearm.rotation.x = damp(leftArm.forearm.rotation.x, lForeX, lam, dt);

    rightArm.shoulder.rotation.x = damp(rightArm.shoulder.rotation.x, rArmX, lam, dt);
    rightArm.shoulder.rotation.z = damp(rightArm.shoulder.rotation.z, rArmZ, lam, dt);
    rightArm.forearm.rotation.x = damp(rightArm.forearm.rotation.x, rForeX, lam, dt);

    leftLeg.hip.rotation.x = damp(leftLeg.hip.rotation.x, lLegX, lam, dt);
    leftLeg.knee.rotation.x = damp(leftLeg.knee.rotation.x, lKneeX, lam, dt);

    rightLeg.hip.rotation.x = damp(rightLeg.hip.rotation.x, rLegX, lam, dt);
    rightLeg.knee.rotation.x = damp(rightLeg.knee.rotation.x, rKneeX, lam, dt);
  };

  return {
    root,
    model,
    currentClip: 'idle',
    holoMapGroup,
    setOutfitVariant,
    updateAnimation,
  };
}

/**
 * Instantiate real rigged, animated 3D NPCs (Mother, Mayor Shenoy, STF Officers, City Civilians)
 * with realistic, muted night streetwear (ZERO glowing joints or sci-fi placeholders!).
 */
export function createAnimatedGLBHuman(
  bank: CC0AssetBank,
  role: 'raka' | 'shenoy' | 'mother' | 'stf' | 'commander' | 'civilian',
  seed = 0,
  fabricBump?: THREE.Texture
): AnimatedHuman | null {
  if (role === 'raka') {
    return createRealisticPlayerHuman(fabricBump);
  }

  const sourceKey =
    role === 'mother' || (role === 'civilian' && seed % 2 === 0)
      ? 'Michelle'
      : role === 'stf' || role === 'commander'
        ? 'Soldier'
        : 'Xbot';

  const gltf = bank.characters[sourceKey] || bank.characters['Michelle'] || bank.characters['Xbot'];
  if (!gltf) return null;

  const root = new THREE.Group();
  const model = SkeletonUtils.clone(gltf.scene);

  // Subtle grounded contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.84),
    new THREE.MeshBasicMaterial({ map: getContactShadowTexture(), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  const targetHeight =
    role === 'mother'
      ? 1.66
      : role === 'commander'
        ? 1.85
        : role === 'shenoy'
          ? 1.79
          : 1.66 + (seed % 5) * 0.04;

  if (sourceKey === 'Soldier') {
    model.rotation.y = Math.PI;
  }

  model.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(model);
  const rawHeight = Math.max(0.01, rawBox.max.y - rawBox.min.y);
  const normScale = targetHeight / rawHeight;
  model.scale.multiplyScalar(normScale);

  model.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(model);
  if (isFinite(scaledBox.min.y)) {
    model.position.y -= scaledBox.min.y;
  }

  // Grounded natural urban clothing palette (denim, charcoal, olive, burgundy, slate, khaki, plum)
  const urbanPalette = [0x263245, 0x3b2328, 0x2a362c, 0x362b3d, 0x252a33, 0x47382b, 0x1e2c3e, 0x38322e];

  model.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;

      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      const cloned = mats.map((m) => {
        const cm = (m as THREE.MeshStandardMaterial).clone();
        if (role === 'shenoy') {
          if (/joints/i.test(cm.name)) {
            cm.color.setHex(0x8a6d3b);
            cm.metalness = 0.4;
          } else {
            cm.color.setHex(0xd4d4d8);
            cm.roughness = 0.58;
          }
        } else if (role === 'mother') {
          cm.color.multiply(new THREE.Color(0.95, 0.8, 0.8));
          cm.roughness = 0.68;
        } else if (role === 'commander' || role === 'stf') {
          if (/visor/i.test(mesh.name)) {
            cm.color.setHex(0x1e293b);
            cm.roughness = 0.18;
            cm.metalness = 0.85;
          } else {
            cm.color.setHex(role === 'commander' ? 0x1e2430 : 0x18202c);
            cm.roughness = 0.55;
            cm.metalness = 0.25;
          }
        } else if (role === 'civilian' && sourceKey === 'Xbot') {
          // Grounded non-glowing dark civilian streetwear
          if (/joints/i.test(cm.name)) {
            cm.color.setHex(0x161a22);
            cm.roughness = 0.78;
          } else {
            cm.color.setHex(urbanPalette[seed % urbanPalette.length]);
            cm.roughness = 0.72;
            cm.metalness = 0.1;
          }
        } else if (role === 'civilian') {
          const tintHues = [
            [0.85, 0.85, 0.9],
            [0.95, 0.78, 0.78],
            [0.78, 0.88, 0.82],
            [0.88, 0.84, 0.75],
            [0.76, 0.78, 0.92],
          ];
          const [r, g, b] = tintHues[seed % tintHues.length];
          cm.color.multiply(new THREE.Color(r, g, b));
          cm.roughness = 0.74;
        }
        return cm;
      });
      mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0];
    }
  });

  root.add(model);

  let cuffLight: THREE.MeshStandardMaterial | undefined;
  if (role === 'shenoy') {
    cuffLight = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      emissive: 0xd97706,
      emissiveIntensity: 1.2,
      metalness: 0.8,
      roughness: 0.22,
    });
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.013, 8, 16), cuffLight);
    let attached = false;
    model.traverse((obj) => {
      if (!attached && /LeftForeArm|LeftHand/i.test(obj.name)) {
        cuff.scale.setScalar(1 / normScale);
        obj.add(cuff);
        attached = true;
      }
    });
    if (!attached) {
      cuff.position.set(-0.28, 1.0, 0.1);
      root.add(cuff);
    }
  }

  const mixer = new THREE.AnimationMixer(model);
  const clipPool =
    gltf.animations.length >= 3
      ? gltf.animations
      : bank.characters['Xbot']?.animations || bank.characters['Soldier']?.animations || gltf.animations;

  const findClip = (re: RegExp) => clipPool.find((c) => re.test(c.name));
  const idleClip = findClip(/^idle$/i) || clipPool[0];
  const walkClip = findClip(/^walk$/i);
  const runClip = findClip(/^run$/i);
  const actionClip = findClip(/agree|sad_pose|sneak/i);

  const actions: NonNullable<AnimatedHuman['actions']> = {
    idle: idleClip ? mixer.clipAction(idleClip) : undefined,
    walk: walkClip ? mixer.clipAction(walkClip) : undefined,
    run: runClip ? mixer.clipAction(runClip) : undefined,
    action: actionClip ? mixer.clipAction(actionClip) : undefined,
  };

  if (actions.idle) {
    actions.idle.play();
  }

  let currentClip: 'idle' | 'walk' | 'run' | 'action' = 'idle';

  const switchClip = (next: 'idle' | 'walk' | 'run' | 'action') => {
    if (next === currentClip) return;
    const prevAction = actions[currentClip];
    const nextAction = actions[next] || actions.idle;
    if (!nextAction || nextAction === prevAction) return;
    nextAction.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
    if (prevAction) {
      prevAction.crossFadeTo(nextAction, 0.22, true);
    }
    currentClip = next;
  };

  const updateAnimation = (
    dt: number,
    speed: number,
    holdingPhone = false,
    actionState: HumanActionState = 'normal',
    actionProgress = 0
  ) => {
    // Visual reaction tilt for knocked-out, hit stagger, cowering, or attacking NPCs
    if (actionState === 'ko') {
      model.rotation.x = THREE.MathUtils.damp(model.rotation.x, -Math.PI / 2, 10, dt);
      model.position.y = THREE.MathUtils.damp(model.position.y, 0.18, 10, dt);
      switchClip('idle');
      mixer.update(dt * 0.2);
      return;
    }

    model.rotation.x = THREE.MathUtils.damp(
      model.rotation.x,
      actionState === 'hit'
        ? -0.32 * Math.sin(actionProgress * Math.PI)
        : actionState === 'punch1'
          ? 0.28 * Math.sin(actionProgress * Math.PI)
          : actionState === 'cower'
            ? 0.22
            : 0,
      14,
      dt
    );
    model.position.y = THREE.MathUtils.damp(
      model.position.y,
      actionState === 'cower' ? -0.18 : 0,
      10,
      dt
    );

    if ((holdingPhone || actionState === 'talk' || actionState === 'cower') && actions.action) {
      switchClip('action');
    } else if (speed > 4.6 && actions.run) {
      switchClip('run');
      actions.run.timeScale = Math.max(0.85, speed / 6.8);
    } else if (speed > 0.35 && actions.walk) {
      switchClip('walk');
      actions.walk.timeScale = Math.max(0.8, speed / 3.4);
    } else {
      switchClip('idle');
    }
    mixer.update(dt);
  };

  return {
    root,
    model,
    mixer,
    actions,
    currentClip,
    cuffLight,
    updateAnimation,
  };
}
