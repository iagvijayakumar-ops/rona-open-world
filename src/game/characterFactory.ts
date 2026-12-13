import * as THREE from 'three';
import { DetectiveCapePhysics } from './capePhysics';
import { AnimatedHuman, HumanActionState } from './cc0AssetLoader';

export interface WardrobeConfig {
  outfitId: 'classic' | 'cyber' | 'stealth';
  coatHex: string;
  capeStyle: 'full' | 'half' | 'none';
  accessory: 'none' | 'glasses' | 'visor';
}

export interface RakaOutfitPreset {
  id: 'classic' | 'cyber' | 'stealth';
  name: string;
  description: string;
  coatHex: string;
  capeHex: string;
  shirtHex: string;
  pantsHex: string;
  trimHex: string;
  accentGlowHex: string;
}

export const RAKA_WARDROBE_PRESETS: RakaOutfitPreset[] = [
  {
    id: 'classic',
    name: 'Classic Detective Trench',
    description: 'Matte charcoal obsidian trench coat (#181A20), dark henley, leather cross-body strap & left-draped cape.',
    coatHex: '#181A20',
    capeHex: '#14161c',
    shirtHex: '#222630',
    pantsHex: '#161922',
    trimHex: '#525866',
    accentGlowHex: '#94a3b8',
  },
  {
    id: 'cyber',
    name: 'Neon Cyber-Trench',
    description: 'Midnight obsidian tech-trench with crisp cyan collar piping and tactical cape lining.',
    coatHex: '#101828',
    capeHex: '#0b1322',
    shirtHex: '#162032',
    pantsHex: '#0f172a',
    trimHex: '#0ea5e9',
    accentGlowHex: '#00f5d4',
  },
  {
    id: 'stealth',
    name: 'Stealth Noir Coat',
    description: 'Low-profile matte black detective trench engineered for night surveillance and infiltration.',
    coatHex: '#121318',
    capeHex: '#0d0e13',
    shirtHex: '#181a20',
    pantsHex: '#0e1014',
    trimHex: '#52525b',
    accentGlowHex: '#38bdf8',
  },
];

export type CivilianVariantName =
  | 'Office Commuter'
  | 'Auto Driver'
  | 'Street Vendor'
  | 'Student'
  | 'Shopkeeper'
  | 'Delivery Rider'
  | 'Tech Worker'
  | 'Elderly Citizen'
  | 'Tourist'
  | 'Security Personnel';

interface CivilianArchetypeSpec {
  variant: CivilianVariantName;
  gender: 'm' | 'f';
  height: number;
  skin: number;
  hair: number;
  top: number;
  pants: number;
  accent: number;
  hasBackpack?: boolean;
  hasApron?: boolean;
  hasCap?: boolean;
  hasTie?: boolean;
  hasShawl?: boolean;
  isSaree?: boolean;
}

export const CIVILIAN_ARCHETYPES: CivilianArchetypeSpec[] = [
  { variant: 'Office Commuter', gender: 'm', height: 1.76, skin: 0xc68e68, hair: 0x18161a, top: 0xdbeafe, pants: 0x1e293b, accent: 0x1d4ed8, hasTie: true },
  { variant: 'Auto Driver', gender: 'm', height: 1.72, skin: 0xa86f4c, hair: 0x151417, top: 0xb09a72, pants: 0x4b4337, accent: 0xf59e0b },
  { variant: 'Street Vendor', gender: 'm', height: 1.7, skin: 0x9d6442, hair: 0x1d1b1f, top: 0x7c2d12, pants: 0x292524, accent: 0xe5e7eb, hasApron: true },
  { variant: 'Student', gender: 'f', height: 1.66, skin: 0xc9926c, hair: 0x171419, top: 0x4f46e5, pants: 0x1e293b, accent: 0x0f172a, hasBackpack: true },
  { variant: 'Shopkeeper', gender: 'm', height: 1.74, skin: 0xb67d58, hair: 0x2c2a30, top: 0xf5f5f4, pants: 0x334155, accent: 0x78350f },
  { variant: 'Delivery Rider', gender: 'm', height: 1.75, skin: 0xb37854, hair: 0x17161a, top: 0xea580c, pants: 0x1f2937, accent: 0xfacc15, hasBackpack: true, hasCap: true },
  { variant: 'Tech Worker', gender: 'f', height: 1.69, skin: 0xc89370, hair: 0x1e191e, top: 0x0f766e, pants: 0x1e293b, accent: 0x38bdf8, hasBackpack: true },
  { variant: 'Elderly Citizen', gender: 'f', height: 1.61, skin: 0xb5805e, hair: 0xcbd5e1, top: 0x9d174d, pants: 0x4c1d95, accent: 0xd97706, isSaree: true, hasShawl: true },
  { variant: 'Tourist', gender: 'm', height: 1.78, skin: 0xd7a583, hair: 0x4a3425, top: 0x0284c7, pants: 0x78716c, accent: 0xfbbf24, hasCap: true },
  { variant: 'Security Personnel', gender: 'm', height: 1.82, skin: 0xa66e4c, hair: 0x141418, top: 0x1e3a5f, pants: 0x0f172a, accent: 0xfbbf24, hasCap: true },
];

let sharedShadowTex: THREE.CanvasTexture | null = null;
function getSoftContactShadowTex(): THREE.CanvasTexture {
  if (sharedShadowTex) return sharedShadowTex;
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 4, 32, 32, 30);
  g.addColorStop(0, 'rgba(0,0,0,0.52)');
  g.addColorStop(0.65, 'rgba(0,0,0,0.2)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  sharedShadowTex = new THREE.CanvasTexture(c);
  return sharedShadowTex;
}

export type JumpPhase = 'grounded' | 'takeoff' | 'rising' | 'apex' | 'falling' | 'landing';

export interface MotorcycleRideState {
  active: boolean;
  steer: number; // -1..1
  throttle: number; // -1..1
  braking: boolean;
  speed: number; // m/s
  leanRoll: number; // radians
}

export interface ExtendedHuman extends AnimatedHuman {
  applyWardrobe?: (cfg: WardrobeConfig) => void;
  updateMotion?: (opts: {
    dt: number;
    elapsed: number;
    speed: number;
    verticalVel?: number;
    angularVel?: number;
    holdingPhone?: boolean;
    isCrouching?: boolean;
    jumpPhase?: JumpPhase;
    ridingMoto?: MotorcycleRideState;
    actionState?: HumanActionState;
    actionProgress?: number;
    onFootstep?: (sprinting: boolean) => void;
  }) => void;
  variantLabel?: string;
}

/**
 * Shared articulated human anatomy helper with smooth face, sculpted hair, hands, boots,
 * and zero-blocky realistic proportions.
 */
function buildHumanHead(
  skinMat: THREE.Material,
  hairMat: THREE.Material,
  opts: {
    style: 'raka_tousled' | 'mayor_silver' | 'mother_bun' | 'short_crop' | 'long_bob' | 'cap';
    glasses?: 'rimless' | 'none';
    capMat?: THREE.Material;
    seriousBrows?: boolean;
  }
): THREE.Group {
  const head = new THREE.Group();

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.105, 14), skinMat);
  neck.position.y = 0.045;
  neck.castShadow = true;
  head.add(neck);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.108, 22, 18), skinMat);
  cranium.position.y = 0.184;
  cranium.scale.set(0.9, 1.08, 0.99);
  cranium.castShadow = true;
  head.add(cranium);

  const jaw = new THREE.Mesh(new THREE.SphereGeometry(0.078, 16, 12), skinMat);
  jaw.position.set(0, 0.114, 0.025);
  jaw.scale.set(0.82, 0.8, 0.9);
  head.add(jaw);

  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), skinMat);
    ear.position.set(side * 0.098, 0.175, -0.004);
    ear.scale.set(0.45, 1.15, 0.72);
    head.add(ear);
  });

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.04, 8), skinMat);
  nose.position.set(0, 0.167, 0.107);
  nose.rotation.x = Math.PI * 0.36;
  head.add(nose);

  const scleraMat = new THREE.MeshStandardMaterial({ color: 0xececec, roughness: 0.25 });
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x1a1412, roughness: 0.15 });
  const lipMat = new THREE.MeshStandardMaterial({ color: 0x996249, roughness: 0.55 });

  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 8), scleraMat);
    eye.position.set(side * 0.036, 0.187, 0.093);
    eye.scale.set(1.15, 0.72, 0.6);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 8, 8), irisMat);
    iris.position.set(side * 0.036, 0.187, 0.1);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.033, 0.0075, 0.012), hairMat);
    brow.position.set(side * 0.036, 0.207, 0.099);
    brow.rotation.z = opts.seriousBrows ? -side * 0.16 : -side * 0.06;
    head.add(eye, iris, brow);
  });

  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.0065, 0.008), lipMat);
  mouth.position.set(0, 0.131, 0.096);
  head.add(mouth);

  // Distinct hairstyles
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.114, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.57),
    hairMat
  );
  hairCap.position.set(0, 0.194, -0.008);
  hairCap.scale.set(0.95, 1.06, 1.03);
  head.add(hairCap);

  if (opts.style === 'raka_tousled') {
    // Dark tousled detective sweep (4 sculpted overlapping locks)
    const locks: [number, number, number, number, number, number][] = [
      [0.018, 0.288, 0.022, Math.PI * 0.44, -0.22, 0.042],
      [-0.038, 0.276, 0.032, Math.PI * 0.42, 0.28, 0.036],
      [0.052, 0.262, -0.015, Math.PI * 0.48, -0.35, 0.035],
      [0.0, 0.275, -0.045, Math.PI * 0.55, 0.08, 0.042],
    ];
    locks.forEach(([x, y, z, rx, rz, rad]) => {
      const tuft = new THREE.Mesh(new THREE.CapsuleGeometry(rad, 0.075, 6, 10), hairMat);
      tuft.position.set(x, y, z);
      tuft.rotation.set(rx, 0, rz);
      head.add(tuft);
    });
  } else if (opts.style === 'mayor_silver') {
    const silverStreakMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.72 });
    const sweep = new THREE.Mesh(new THREE.CapsuleGeometry(0.046, 0.085, 6, 10), hairMat);
    sweep.position.set(0, 0.284, -0.005);
    sweep.rotation.x = Math.PI * 0.48;
    head.add(sweep);
    [-1, 1].forEach((s) => {
      const temple = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.055, 0.06), silverStreakMat);
      temple.position.set(s * 0.095, 0.215, 0.015);
      head.add(temple);
    });
    // Mustache for distinguished fictional politician silhouette
    const stache = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.011, 0.012), silverStreakMat);
    stache.position.set(0, 0.145, 0.099);
    head.add(stache);
  } else if (opts.style === 'mother_bun' || opts.style === 'long_bob') {
    const backHair = new THREE.Mesh(new THREE.SphereGeometry(0.096, 16, 12), hairMat);
    backHair.position.set(0, 0.165, -0.052);
    backHair.scale.set(1.02, 1.12, 0.82);
    head.add(backHair);
    if (opts.style === 'mother_bun') {
      const bun = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), hairMat);
      bun.position.set(0, 0.155, -0.135);
      const gajra = new THREE.Mesh(
        new THREE.TorusGeometry(0.046, 0.009, 6, 14),
        new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.7 })
      );
      gajra.position.set(0, 0.155, -0.11);
      head.add(bun, gajra);
      // Traditional bindi dot
      const bindi = new THREE.Mesh(
        new THREE.SphereGeometry(0.006, 8, 6),
        new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.4 })
      );
      bindi.position.set(0, 0.208, 0.104);
      head.add(bindi);
    }
  } else if (opts.style === 'cap' && opts.capMat) {
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.118, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), opts.capMat);
    crown.position.set(0, 0.205, 0);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.014, 0.11), opts.capMat);
    brim.position.set(0, 0.215, 0.11);
    brim.rotation.x = 0.08;
    head.add(crown, brim);
  }

  if (opts.glasses === 'rimless') {
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      transparent: true,
      opacity: 0.35,
      metalness: 0.85,
      roughness: 0.1,
    });
    const wireMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.9, roughness: 0.2 });
    [-1, 1].forEach((side) => {
      const lens = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.026, 0.006), glassMat);
      lens.position.set(side * 0.037, 0.186, 0.112);
      head.add(lens);
    });
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.005, 0.006), wireMat);
    bridge.position.set(0, 0.19, 0.113);
    head.add(bridge);
  }

  return head;
}

/* ============================================================================
 * 1. MAIN PROTAGONIST — RAKA (DETECTIVE TRENCH COAT + LIVE CLOTH CAPE PHYSICS)
 * ========================================================================== */

export function createRakaDetectiveRig(
  fabricBump?: THREE.Texture,
  initialWardrobe?: WardrobeConfig
): ExtendedHuman {
  const root = new THREE.Group();
  const model = new THREE.Group();
  root.add(model);

  const preset0 = RAKA_WARDROBE_PRESETS[0];

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc28962, roughness: 0.62, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x151519, roughness: 0.84, metalness: 0.04 });
  const coatMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(initialWardrobe?.coatHex || preset0.coatHex),
    roughness: 0.68,
    metalness: 0.1,
    bumpMap: fabricBump,
    bumpScale: 0.008,
  });
  const capeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(preset0.capeHex),
    roughness: 0.72,
    metalness: 0.08,
    side: THREE.DoubleSide,
    bumpMap: fabricBump,
    bumpScale: 0.007,
  });
  const shirtMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(preset0.shirtHex), roughness: 0.82 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(preset0.pantsHex), roughness: 0.8 });
  const trimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(preset0.trimHex),
    roughness: 0.36,
    metalness: 0.68,
  });
  const cyanWristMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 1.65,
    roughness: 0.2,
    metalness: 0.5,
  });
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x131418, roughness: 0.52, metalness: 0.15 });
  const beltMat = new THREE.MeshStandardMaterial({ color: 0x14161c, roughness: 0.45, metalness: 0.25 });

  // Grounded contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.98, 0.98),
    new THREE.MeshBasicMaterial({ map: getSoftContactShadowTex(), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.024;
  root.add(shadow);

  // Hips / Pelvis
  const hips = new THREE.Group();
  hips.position.y = 0.95;
  model.add(hips);

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.146, 0.15, 0.15, 16), pantsMat);
  pelvis.scale.set(1.04, 1.0, 0.72);
  pelvis.castShadow = true;
  hips.add(pelvis);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.158, 0.158, 0.044, 16), beltMat);
  belt.scale.set(1.05, 1.0, 0.75);
  belt.position.y = 0.06;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.046, 0.022), trimMat);
  buckle.position.set(0, 0.06, 0.118);
  hips.add(belt, buckle);

  // Torso (Charcoal/Navy Detective Trench Coat with upturned collar, brass clasps & subtle cyan trim)
  const torso = new THREE.Group();
  torso.position.y = 0.075;
  hips.add(torso);

  const innerShirt = new THREE.Mesh(new THREE.CylinderGeometry(0.156, 0.138, 0.5, 16), shirtMat);
  innerShirt.scale.set(1.02, 1.0, 0.7);
  innerShirt.position.y = 0.26;
  torso.add(innerShirt);

  const coatBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.184, 0.156, 0.52, 18, 1, false, Math.PI * 0.18, Math.PI * 1.64),
    coatMat
  );
  coatBody.scale.set(1.08, 1.0, 0.78);
  coatBody.position.y = 0.26;
  coatBody.rotation.y = Math.PI;
  coatBody.castShadow = true;
  coatBody.receiveShadow = true;
  torso.add(coatBody);

  // Upturned Detective Trench Collar + Lapels + Brass Buttons
  const upturnedCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.118, 0.114, 0.115, 18, 1, true, Math.PI * 0.18, Math.PI * 1.64),
    coatMat
  );
  upturnedCollar.position.y = 0.555;
  upturnedCollar.rotation.y = Math.PI;
  upturnedCollar.material = coatMat;
  torso.add(upturnedCollar);

  const collarEdge = new THREE.Mesh(
    new THREE.TorusGeometry(0.115, 0.006, 6, 18, Math.PI * 1.3),
    cyanWristMat
  );
  collarEdge.rotation.x = Math.PI / 2;
  collarEdge.rotation.z = Math.PI * 0.85;
  collarEdge.position.y = 0.608;
  torso.add(collarEdge);

  [-1, 1].forEach((side) => {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.48, 0.048), coatMat);
    lapel.position.set(side * 0.116, 0.27, 0.11);
    lapel.rotation.y = -side * 0.24;
    lapel.castShadow = true;
    torso.add(lapel);

    // Shoulder epaulets with brass clasp
    const epaulet = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.068), coatMat);
    epaulet.position.set(side * 0.19, 0.515, 0.01);
    const clasp = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.014, 8), trimMat);
    clasp.position.set(side * 0.145, 0.526, 0.02);
    torso.add(epaulet, clasp);

    // Double-breasted brass buttons
    [0.16, 0.28, 0.4].forEach((by) => {
      const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.012, 8), trimMat);
      btn.rotation.x = Math.PI / 2;
      btn.position.set(side * 0.095, by, 0.136);
      torso.add(btn);
    });
  });

  // SIGNATURE DYNAMIC CAPE & 3-PANEL COAT TAILS PHYSICS!
  const capePhysics = new DetectiveCapePhysics(capeMat, coatMat);
  capePhysics.capeMesh.position.set(0, 0.52, -0.02);
  torso.add(capePhysics.capeMesh);
  hips.add(capePhysics.leftTailMesh, capePhysics.rightTailMesh, capePhysics.backTailMesh);

  // Head + Refined Dark Frameless Tinted Sunglasses (NO glowing cyan box!)
  const head = buildHumanHead(skinMat, hairMat, {
    style: 'raka_tousled',
    seriousBrows: true,
  });
  head.position.y = 0.55;
  torso.add(head);

  const glassesGroup = new THREE.Group();
  const darkLensMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b0e14,
    metalness: 0.72,
    roughness: 0.08,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.88,
  });
  [-1, 1].forEach((s) => {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.024, 12, 10), darkLensMat);
    l.scale.set(1.1, 0.65, 0.25);
    l.position.set(s * 0.036, 0.187, 0.112);
    glassesGroup.add(l);
  });
  const gBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.026, 6), trimMat);
  gBridge.rotation.z = Math.PI / 2;
  gBridge.position.set(0, 0.191, 0.113);
  glassesGroup.add(gBridge);
  glassesGroup.visible = true;
  head.add(glassesGroup);

  const visorMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.062, 14, 10, -Math.PI * 0.35, Math.PI * 0.7, Math.PI * 0.38, Math.PI * 0.24),
    new THREE.MeshPhysicalMaterial({
      color: 0x0c1320,
      transparent: true,
      opacity: 0.82,
      metalness: 0.8,
      roughness: 0.08,
      clearcoat: 1.0,
    })
  );
  visorMesh.position.set(0, 0.188, 0.065);
  visorMesh.visible = false;
  head.add(visorMesh);

  // Articulated Arms + Glowing Cyan Cyber-Deck Wrist Device on Left Forearm
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.22, 0.46, 0);
    torso.add(shoulder);

    const deltoid = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), coatMat);
    shoulder.add(deltoid);

    const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.049, 0.21, 8, 12), coatMat);
    upperArm.position.y = -0.145;
    upperArm.castShadow = true;
    shoulder.add(upperArm);

    const forearm = new THREE.Group();
    forearm.position.y = -0.285;
    shoulder.add(forearm);

    const lowerMesh = new THREE.Mesh(new THREE.CapsuleGeometry(0.041, 0.19, 8, 12), coatMat);
    lowerMesh.position.y = -0.12;
    lowerMesh.castShadow = true;
    forearm.add(lowerMesh);

    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.042, 0.036, 12), trimMat);
    cuff.position.y = -0.215;
    forearm.add(cuff);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.082, 0.068), skinMat);
    hand.position.set(0, -0.265, 0.01);
    hand.castShadow = true;
    forearm.add(hand);

    if (side === -1) {
      // Glowing Cyan Cyber-Deck Wrist Device
      const deckCase = new THREE.Mesh(
        new THREE.BoxGeometry(0.052, 0.082, 0.056),
        new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.75, roughness: 0.25 })
      );
      deckCase.position.set(-0.016, -0.19, 0.02);
      const deckScreen = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.056, 0.01), cyanWristMat);
      deckScreen.position.set(-0.018, -0.19, 0.05);
      forearm.add(deckCase, deckScreen);
    }

    return { shoulder, forearm };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  const phoneMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.064, 0.124, 0.012),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, emissive: 0x0ea5e9, emissiveIntensity: 0.4, roughness: 0.22, metalness: 0.65 })
  );
  phoneMesh.position.set(0, -0.27, 0.056);
  phoneMesh.rotation.x = -0.5;
  phoneMesh.visible = false;
  rightArm.forearm.add(phoneMesh);

  const holoMapGroup = new THREE.Group();
  holoMapGroup.position.set(0.28, 1.32, 0.42);
  holoMapGroup.visible = false;
  const holoBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.38, 0.015, 28),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.28 })
  );
  holoMapGroup.add(holoBase);
  root.add(holoMapGroup);

  // Articulated Legs
  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.098, -0.04, 0);
    hips.add(hip);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.31, 8, 12), pantsMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.43;
    hip.add(knee);

    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.051, 0.31, 8, 12), pantsMat);
    calf.position.y = -0.2;
    calf.castShadow = true;
    knee.add(calf);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.098, 0.235), bootMat);
    boot.position.set(0, -0.422, 0.045);
    boot.castShadow = true;
    knee.add(boot);

    return { hip, knee };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  const applyWardrobe = (cfg: WardrobeConfig) => {
    const preset = RAKA_WARDROBE_PRESETS.find((p) => p.id === cfg.outfitId) || RAKA_WARDROBE_PRESETS[0];
    const baseCoat = new THREE.Color(cfg.coatHex || preset.coatHex);
    coatMat.color.copy(baseCoat);
    capeMat.color.copy(baseCoat).multiplyScalar(0.86);
    shirtMat.color.set(preset.shirtHex);
    pantsMat.color.set(preset.pantsHex);
    trimMat.color.set(preset.trimHex);
    cyanWristMat.color.set(preset.accentGlowHex);
    cyanWristMat.emissive.set(preset.accentGlowHex);
    capePhysics.setStyle(cfg.capeStyle);
    glassesGroup.visible = cfg.accessory === 'glasses';
    visorMesh.visible = cfg.accessory === 'visor';
  };

  if (initialWardrobe) {
    applyWardrobe(initialWardrobe);
  }

  let walkPhase = 0;
  let lastFootSide = 1;
  let idleTime = 0;

  const damp = (curr: number, target: number, lambda: number, dt: number) =>
    THREE.MathUtils.damp(curr, target, lambda, dt);

  const updateMotion: NonNullable<ExtendedHuman['updateMotion']> = ({
    dt,
    elapsed,
    speed,
    verticalVel = 0,
    angularVel = 0,
    holdingPhone = false,
    isCrouching = false,
    ridingMoto,
    actionState = 'normal',
    actionProgress = 0,
    onFootstep,
  }) => {
    idleTime += dt;
    const isMoving = speed > 0.32;
    const isSprint = speed > 6.2 && !isCrouching;
    const isAirborne = Math.abs(verticalVel) > 0.6;
    phoneMesh.visible = holdingPhone || actionState === 'phone';

    let hipY = isCrouching ? 0.72 : 0.95;
    let torsoPitch = isCrouching ? 0.28 : 0;
    let torsoYaw = 0;
    let torsoRoll = 0;
    let headYaw = Math.sin(idleTime * 0.65) * 0.07;
    let headPitch = isCrouching ? -0.15 : 0;

    let lArmX = 0.05;
    let lArmZ = 0.08;
    let lForeX = -0.18;
    let rArmX = 0.05;
    let rArmZ = -0.08;
    let rForeX = -0.18;

    let lLegX = isCrouching ? -0.45 : 0;
    let lKneeX = isCrouching ? 0.85 : 0.04;
    let rLegX = isCrouching ? -0.35 : 0;
    let rKneeX = isCrouching ? 0.78 : 0.04;

    if (ridingMoto?.active) {
      const steer = ridingMoto.steer ?? 0;
      hipY = 0.78;
      torsoPitch = 0.34;
      torsoRoll = -steer * 0.12;
      headPitch = -0.24;
      headYaw = steer * 0.28;
      lArmX = -1.16 - steer * 0.14;
      lArmZ = 0.16;
      lForeX = -0.34;
      rArmX = -1.16 + steer * 0.14;
      rArmZ = -0.16;
      rForeX = -0.34;
      lLegX = -0.88;
      lKneeX = 1.28;
      rLegX = -0.88;
      rKneeX = 1.28;
    } else if (actionState === 'surrender') {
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
      hipY = 0.88;
      torsoPitch = 0.14;
      torsoYaw = -0.28;
      lArmX = -1.18;
      lArmZ = -0.25;
      lForeX = -1.55;
      rArmX = -1.26;
      rArmZ = 0.22;
      rForeX = -1.65;
      lLegX = -0.22;
      lKneeX = 0.38;
      rLegX = 0.22;
      rKneeX = 0.28;
    } else if (actionState === 'dodge') {
      hipY = 0.76;
      torsoPitch = 0.4;
      torsoRoll = Math.sin(actionProgress * Math.PI) * 0.34;
      lArmX = -0.6;
      rArmX = -0.6;
      lForeX = -1.1;
      rForeX = -1.1;
      lLegX = -0.35;
      lKneeX = 0.68;
      rLegX = 0.2;
      rKneeX = 0.45;
    } else if (actionState === 'hit') {
      const recoil = Math.sin(actionProgress * Math.PI);
      torsoPitch = -0.34 * recoil;
      headPitch = -0.26 * recoil;
      lArmX = -0.4 * recoil;
      rArmX = -0.4 * recoil;
    } else if (actionState === 'punch1' || actionState === 'punch2' || actionState === 'punch3') {
      const ext = Math.sin(Math.min(1, actionProgress) * Math.PI);
      hipY = 0.9;
      torsoPitch = 0.16 * ext;
      if (actionState === 'punch1') {
        torsoYaw = 0.46 * ext;
        lArmX = -1.5 * ext;
        lForeX = -0.15;
        rArmX = -0.85;
        rForeX = -1.45;
      } else if (actionState === 'punch2') {
        torsoYaw = -0.56 * ext;
        rArmX = -1.56 * ext;
        rForeX = -0.12;
        lArmX = -0.85;
        lForeX = -1.45;
      } else {
        torsoYaw = -0.8 * ext;
        rArmX = -1.38 * ext;
        rArmZ = -0.46 * ext;
        rForeX = -0.92 * ext;
        lArmX = -0.9;
        lForeX = -1.4;
      }
      lLegX = -0.24;
      lKneeX = 0.32;
      rLegX = 0.26;
      rKneeX = 0.25;
    } else if (isAirborne) {
      // Dynamic jump / fall pose
      torsoPitch = verticalVel > 0 ? 0.12 : 0.2;
      lArmX = -0.85;
      rArmX = -0.55;
      lForeX = -0.7;
      rForeX = -0.7;
      lLegX = -0.42;
      lKneeX = 0.82;
      rLegX = 0.18;
      rKneeX = 0.48;
    } else if (isMoving) {
      const freq = isSprint ? 11.4 : isCrouching ? 5.6 : 7.4;
      walkPhase += dt * freq;
      const stride = Math.sin(walkPhase);
      const lift = Math.cos(walkPhase);

      if (onFootstep && !isCrouching && Math.sign(stride) !== 0 && Math.sign(stride) !== lastFootSide) {
        lastFootSide = Math.sign(stride);
        onFootstep(isSprint);
      }

      const legAmp = isSprint ? 0.88 : isCrouching ? 0.36 : 0.56;
      const armAmp = isSprint ? 0.84 : isCrouching ? 0.25 : 0.46;

      hipY = (isCrouching ? 0.72 : 0.95) + Math.abs(lift) * (isSprint ? 0.055 : 0.03) - (isSprint ? 0.04 : 0.01);
      torsoPitch = isSprint ? 0.24 : isCrouching ? 0.32 : 0.07;
      torsoYaw = -stride * (isSprint ? 0.15 : 0.08);
      torsoRoll = stride * (isSprint ? 0.04 : 0.02);

      lLegX = (isCrouching ? -0.38 : 0) + stride * legAmp;
      rLegX = (isCrouching ? -0.38 : 0) - stride * legAmp;
      lKneeX = Math.max(0.05, (isCrouching ? 0.72 : 0.18) - lift * (isSprint ? 1.15 : 0.6));
      rKneeX = Math.max(0.05, (isCrouching ? 0.72 : 0.18) + lift * (isSprint ? 1.15 : 0.6));

      lArmX = -stride * armAmp;
      rArmX = stride * armAmp;
      lForeX = isSprint ? -1.18 : -0.35 - Math.max(0, -stride) * 0.3;
      rForeX = isSprint ? -1.18 : -0.35 - Math.max(0, stride) * 0.3;
    } else {
      hipY = (isCrouching ? 0.72 : 0.95) + Math.sin(idleTime * 2.1) * 0.008;
      torsoRoll = Math.sin(idleTime * 0.85) * 0.016;
      lArmZ = 0.07 + Math.sin(idleTime * 2.1) * 0.012;
      rArmZ = -0.07 - Math.sin(idleTime * 2.1) * 0.012;
    }

    if ((holdingPhone || actionState === 'phone') && actionState === 'normal') {
      rArmX = -0.78;
      rArmZ = 0.12;
      rForeX = -1.16;
      lArmX = -0.62;
      lForeX = -1.05;
      headPitch = 0.24;
      headYaw = 0.06;
    }

    const lam = 15;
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

    // Real-time cloth cape + trench coat tails simulation!
    capePhysics.update(
      {
        dt,
        elapsed,
        forwardSpeed: speed,
        verticalVel,
        angularVel,
        isCrouching,
      },
      leftLeg.hip.rotation.x,
      rightLeg.hip.rotation.x
    );
  };

  return {
    root,
    model,
    currentClip: 'idle',
    holoMapGroup,
    applyWardrobe,
    setOutfitVariant: (idx: number) => {
      const p = RAKA_WARDROBE_PRESETS[idx % RAKA_WARDROBE_PRESETS.length];
      applyWardrobe({ outfitId: p.id, coatHex: p.coatHex, capeStyle: 'full', accessory: 'none' });
    },
    updateMotion,
    updateAnimation: (dt, speed, holdingPhone = false, actionState = 'normal', actionProgress = 0, onFootstep) => {
      updateMotion({
        dt,
        elapsed: idleTime + dt,
        speed,
        holdingPhone,
        actionState,
        actionProgress,
        onFootstep,
      });
    },
  };
}

/* ============================================================================
 * 2. MAYOR V. K. SHENOY, RAKA'S MOTHER, ACP RAGHAV, STF & 10 CIVILIAN VARIANTS
 *    (Zero Robotic Xbot Silhouettes — All Articulated Realistic Human Figures!)
 * ========================================================================== */

export function createCharacterRig(
  role: 'shenoy' | 'mother' | 'commander' | 'stf' | 'civilian',
  seed = 0,
  fabricBump?: THREE.Texture
): ExtendedHuman {
  const root = new THREE.Group();
  const model = new THREE.Group();
  root.add(model);

  const arch = CIVILIAN_ARCHETYPES[seed % CIVILIAN_ARCHETYPES.length];

  const skinHex =
    role === 'shenoy'
      ? 0xb88462
      : role === 'mother'
        ? 0xb98260
        : role === 'commander'
          ? 0xa9724e
          : role === 'stf'
            ? 0x9b6848
            : arch.skin;

  const hairHex =
    role === 'shenoy'
      ? 0x333842
      : role === 'mother'
        ? 0x262429
        : role === 'commander' || role === 'stf'
          ? 0x16171c
          : arch.hair;

  const topHex =
    role === 'shenoy'
      ? 0xf5f2eb // Cream/ivory Bandhgala jacket
      : role === 'mother'
        ? 0x8b1e3f // Traditional crimson silk saree
        : role === 'commander'
          ? 0x2b3b52 // Police uniform navy
          : role === 'stf'
            ? 0x171c26 // Tactical vest dark slate
            : arch.top;

  const pantsHex =
    role === 'shenoy'
      ? 0x22262e
      : role === 'mother'
        ? 0x8b1e3f
        : role === 'commander'
          ? 0x1d293b
          : role === 'stf'
            ? 0x131720
            : arch.pants;

  const accentHex =
    role === 'shenoy'
      ? 0xd97706 // Gold-trimmed stole & lapel pin
      : role === 'mother'
        ? 0xd97706 // Gold zari border
        : role === 'commander'
          ? 0xfbbf24 // Authority badge
          : role === 'stf'
            ? 0x38bdf8
            : arch.accent;

  const targetScale =
    role === 'shenoy'
      ? 0.99
      : role === 'mother'
        ? 0.91
        : role === 'commander'
          ? 1.02
          : role === 'stf'
            ? 1.0
            : arch.height / 1.8;

  const skinMat = new THREE.MeshStandardMaterial({ color: skinHex, roughness: 0.64 });
  const hairMat = new THREE.MeshStandardMaterial({ color: hairHex, roughness: 0.82 });
  const topMat = new THREE.MeshStandardMaterial({
    color: topHex,
    roughness: role === 'mother' ? 0.52 : 0.72,
    metalness: role === 'stf' ? 0.24 : 0.05,
    bumpMap: fabricBump,
    bumpScale: 0.006,
  });
  const pantsMat = new THREE.MeshStandardMaterial({ color: pantsHex, roughness: 0.78 });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    roughness: role === 'shenoy' || role === 'mother' || role === 'commander' ? 0.34 : 0.65,
    metalness: role === 'shenoy' || role === 'commander' ? 0.65 : 0.15,
  });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x15161b, roughness: 0.55 });

  // Ground contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.86, 0.86),
    new THREE.MeshBasicMaterial({ map: getSoftContactShadowTex(), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.024;
  root.add(shadow);

  const hips = new THREE.Group();
  hips.position.y = 0.94;
  model.add(hips);

  const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.148, 0.15, 14), pantsMat);
  pelvis.scale.set(1.02, 1.0, 0.72);
  pelvis.castShadow = true;
  hips.add(pelvis);

  const torso = new THREE.Group();
  torso.position.y = 0.075;
  hips.add(torso);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.142, 0.51, 16), topMat);
  chest.scale.set(1.04, 1.0, 0.72);
  chest.position.y = 0.26;
  chest.castShadow = true;
  torso.add(chest);

  // Role-specific clothing & signature silhouettes
  let cuffLight: THREE.MeshStandardMaterial | undefined;

  if (role === 'shenoy') {
    // Bandhgala buttoned high collar + gold-trimmed stole + lapel pin
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.104, 0.075, 16), topMat);
    collar.position.y = 0.53;
    torso.add(collar);
    // Gold stole draped diagonally over left shoulder
    const stoleFront = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.56, 0.022), accentMat);
    stoleFront.position.set(-0.075, 0.26, 0.122);
    stoleFront.rotation.z = -0.14;
    const stoleBack = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.52, 0.022), accentMat);
    stoleBack.position.set(-0.075, 0.28, -0.124);
    const lapelPin = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), accentMat);
    lapelPin.position.set(0.085, 0.39, 0.126);
    torso.add(stoleFront, stoleBack, lapelPin);
  } else if (role === 'mother' || (role === 'civilian' && arch.isSaree)) {
    // Traditional silk saree skirt drape + gold zari pallu across shoulder
    const sareeSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.205, 0.84, 18), topMat);
    sareeSkirt.position.y = -0.42;
    sareeSkirt.castShadow = true;
    const zariHem = new THREE.Mesh(new THREE.CylinderGeometry(0.203, 0.209, 0.075, 18), accentMat);
    zariHem.position.y = -0.8;
    const pallu = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.54, 0.025), accentMat);
    pallu.position.set(-0.06, 0.28, 0.115);
    pallu.rotation.z = -0.22;
    hips.add(sareeSkirt, zariHem);
    torso.add(pallu);
  } else if (role === 'commander') {
    // Police uniform brass badge, belt & shoulder radio
    const badge = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.048, 0.016), accentMat);
    badge.position.set(0.088, 0.38, 0.125);
    const radio = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.085, 0.032),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4 })
    );
    radio.position.set(-0.12, 0.43, 0.09);
    torso.add(badge, radio);
  } else if (role === 'stf') {
    // Dark tactical chest plate + shoulder pads
    const vest = new THREE.Mesh(
      new THREE.BoxGeometry(0.34, 0.38, 0.25),
      new THREE.MeshStandardMaterial({ color: 0x0f141d, roughness: 0.52, metalness: 0.32 })
    );
    vest.position.set(0, 0.3, 0);
    torso.add(vest);
  } else {
    // Civilian variant accessories
    if (arch.hasTie) {
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.32, 0.012), accentMat);
      tie.position.set(0, 0.31, 0.12);
      torso.add(tie);
    }
    if (arch.hasApron) {
      const apron = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.44, 0.02), accentMat);
      apron.position.set(0, 0.16, 0.12);
      torso.add(apron);
    }
    if (arch.hasBackpack) {
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.13), accentMat);
      pack.position.set(0, 0.3, -0.16);
      pack.castShadow = true;
      torso.add(pack);
    }
  }

  // Head
  const headStyle =
    role === 'shenoy'
      ? 'mayor_silver'
      : role === 'mother'
        ? 'mother_bun'
        : role === 'civilian' && arch.hasCap
          ? 'cap'
          : role === 'civilian' && arch.gender === 'f'
            ? 'long_bob'
            : 'short_crop';

  const head = buildHumanHead(skinMat, hairMat, {
    style: headStyle,
    glasses: role === 'shenoy' ? 'rimless' : 'none',
    capMat: accentMat,
    seriousBrows: role === 'commander' || role === 'stf',
  });
  head.position.y = 0.54;
  torso.add(head);

  if (role === 'stf') {
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.126, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62),
      new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.42, metalness: 0.4 })
    );
    helmet.position.set(0, 0.2, 0);
    const visor = new THREE.Mesh(
      new THREE.BoxGeometry(0.15, 0.055, 0.06),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.12, metalness: 0.9 })
    );
    visor.position.set(0, 0.19, 0.092);
    head.add(helmet, visor);
  } else if (role === 'commander') {
    const peakCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.122, 0.112, 0.065, 16),
      topMat
    );
    peakCap.position.set(0, 0.26, 0);
    const capBrim = new THREE.Mesh(
      new THREE.BoxGeometry(0.17, 0.015, 0.1),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35 })
    );
    capBrim.position.set(0, 0.23, 0.11);
    head.add(peakCap, capBrim);
  }

  // Arms
  const buildArm = (side: -1 | 1) => {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.205, 0.45, 0);
    torso.add(shoulder);

    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.044, 0.2, 6, 10), topMat);
    upper.position.y = -0.14;
    upper.castShadow = true;
    shoulder.add(upper);

    const forearm = new THREE.Group();
    forearm.position.y = -0.275;
    shoulder.add(forearm);

    const sleeveMat = role === 'mother' ? skinMat : topMat;
    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.18, 6, 10), sleeveMat);
    lower.position.y = -0.115;
    lower.castShadow = true;
    forearm.add(lower);

    const hand = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.076, 0.06), skinMat);
    hand.position.set(0, -0.25, 0.01);
    forearm.add(hand);

    // Mayor Shenoy's covert gold smart-cuff beacon on left wrist
    if (role === 'shenoy' && side === -1) {
      cuffLight = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        emissive: 0xd97706,
        emissiveIntensity: 1.2,
        metalness: 0.85,
        roughness: 0.2,
      });
      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.046, 0.011, 8, 14), cuffLight);
      cuff.rotation.x = Math.PI / 2;
      cuff.position.y = -0.205;
      forearm.add(cuff);
    }

    return { shoulder, forearm };
  };

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  const phoneProp = new THREE.Mesh(
    new THREE.BoxGeometry(0.056, 0.11, 0.012),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.25 })
  );
  phoneProp.position.set(0, -0.25, 0.05);
  phoneProp.rotation.x = -0.5;
  phoneProp.visible = false;
  rightArm.forearm.add(phoneProp);

  // Legs
  const buildLeg = (side: -1 | 1) => {
    const hip = new THREE.Group();
    hip.position.set(side * 0.092, -0.04, 0);
    hips.add(hip);

    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.31, 6, 10), pantsMat);
    thigh.position.y = -0.21;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.43;
    hip.add(knee);

    const calf = new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.3, 6, 10), pantsMat);
    calf.position.y = -0.2;
    calf.castShadow = true;
    knee.add(calf);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.21), shoeMat);
    shoe.position.set(0, -0.415, 0.04);
    knee.add(shoe);

    return { hip, knee };
  };

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  model.scale.setScalar(targetScale);

  let phase = seed * 0.7;
  let idleClock = seed * 1.1;

  const damp = (curr: number, target: number, lambda: number, dt: number) =>
    THREE.MathUtils.damp(curr, target, lambda, dt);

  const updateAnimation = (
    dt: number,
    speed: number,
    holdingPhone = false,
    actionState: HumanActionState = 'normal',
    actionProgress = 0
  ) => {
    idleClock += dt;
    phoneProp.visible = holdingPhone || actionState === 'phone';

    if (actionState === 'ko') {
      model.rotation.x = damp(model.rotation.x, -Math.PI / 2, 10, dt);
      model.position.y = damp(model.position.y, 0.16, 10, dt);
      return;
    }

    model.rotation.x = damp(model.rotation.x, 0, 12, dt);
    model.position.y = damp(model.position.y, 0, 12, dt);

    let hipY = 0.94;
    let torsoPitch = 0;
    let torsoYaw = 0;
    let lArmX = 0.05;
    let rArmX = 0.05;
    let lForeX = -0.18;
    let rForeX = -0.18;
    let lLegX = 0;
    let rLegX = 0;
    let lKneeX = 0.05;
    let rKneeX = 0.05;

    if (actionState === 'cower') {
      hipY = 0.72;
      torsoPitch = 0.34;
      lArmX = -1.65;
      rArmX = -1.65;
      lForeX = -1.45;
      rForeX = -1.45;
      lLegX = -0.5;
      rLegX = -0.45;
      lKneeX = 0.92;
      rKneeX = 0.88;
    } else if (actionState === 'surrender') {
      hipY = 0.92;
      lArmX = -2.4;
      rArmX = -2.4;
      lForeX = -0.45;
      rForeX = -0.45;
    } else if (actionState === 'hit') {
      torsoPitch = -0.35 * Math.sin(actionProgress * Math.PI);
    } else if (actionState === 'punch1') {
      const ext = Math.sin(actionProgress * Math.PI);
      torsoYaw = -0.45 * ext;
      rArmX = -1.48 * ext;
      rForeX = -0.2;
    } else if (speed > 0.3) {
      const isRun = speed > 4.0;
      phase += dt * (isRun ? 10.5 : 6.6);
      const s = Math.sin(phase);
      const c = Math.cos(phase);
      const legAmp = isRun ? 0.82 : 0.48;
      const armAmp = isRun ? 0.78 : 0.38;

      hipY = 0.94 + Math.abs(c) * (isRun ? 0.045 : 0.025);
      torsoPitch = isRun ? 0.18 : 0.05;
      lLegX = s * legAmp;
      rLegX = -s * legAmp;
      lKneeX = Math.max(0.05, -c * (isRun ? 1.05 : 0.55) + 0.16);
      rKneeX = Math.max(0.05, c * (isRun ? 1.05 : 0.55) + 0.16);
      lArmX = -s * armAmp;
      rArmX = s * armAmp;
      lForeX = isRun ? -1.1 : -0.32;
      rForeX = isRun ? -1.1 : -0.32;
    } else {
      // Natural idle breathing & expressive gestures for Mayor / Mother / Talking citizens
      hipY = 0.94 + Math.sin(idleClock * 2.0) * 0.008;
      if (actionState === 'talk' || role === 'shenoy') {
        const gest = Math.sin(idleClock * 2.4) * 0.32;
        rArmX = -0.45 + gest;
        rForeX = -0.95;
        lArmX = -0.25 - gest * 0.5;
        lForeX = -0.65;
      }
    }

    if (holdingPhone || actionState === 'phone') {
      rArmX = -1.15;
      rForeX = -1.35;
    }

    const lam = 14;
    hips.position.y = damp(hips.position.y, hipY, lam, dt);
    torso.rotation.x = damp(torso.rotation.x, torsoPitch, lam, dt);
    torso.rotation.y = damp(torso.rotation.y, torsoYaw, lam, dt);
    head.rotation.y = damp(head.rotation.y, Math.sin(idleClock * 0.75) * 0.14, 6, dt);

    leftArm.shoulder.rotation.x = damp(leftArm.shoulder.rotation.x, lArmX, lam, dt);
    leftArm.forearm.rotation.x = damp(leftArm.forearm.rotation.x, lForeX, lam, dt);
    rightArm.shoulder.rotation.x = damp(rightArm.shoulder.rotation.x, rArmX, lam, dt);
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
    cuffLight,
    variantLabel: role === 'civilian' ? arch.variant : role,
    updateAnimation,
  };
}
