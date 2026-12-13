import * as THREE from 'three';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
import { CC0AssetBank, HumanActionState } from './cc0AssetLoader';
import { DetectiveCapePhysics } from './capePhysics';
import { ExtendedHuman, RAKA_WARDROBE_PRESETS, WardrobeConfig } from './characterFactory';

let sharedHeroShadowTex: THREE.CanvasTexture | null = null;
function getHeroShadowTex(): THREE.CanvasTexture {
  if (sharedHeroShadowTex) return sharedHeroShadowTex;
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
  sharedHeroShadowTex = new THREE.CanvasTexture(c);
  return sharedHeroShadowTex;
}

/**
 * Paint realistic anatomical clothing & skin regions directly onto the Mixamo SkinnedMesh
 * using each vertex's dominant skeletal bone index — zero blocky overlay primitives!
 */
function applyAnatomicalVertexShading(
  skinnedMesh: THREE.SkinnedMesh,
  colors: { skin: THREE.Color; henley: THREE.Color; coat: THREE.Color; pants: THREE.Color; boots: THREE.Color }
) {
  const geo = skinnedMesh.geometry.clone();
  skinnedMesh.geometry = geo;

  const posAttr = geo.getAttribute('position');
  const skinIdxAttr = geo.getAttribute('skinIndex');
  const skinWtAttr = geo.getAttribute('skinWeight');
  const bones = skinnedMesh.skeleton?.bones || [];
  const count = posAttr.count;
  const vColors = new Float32Array(count * 3);
  const tmp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    let bestBoneName = '';
    if (skinIdxAttr && skinWtAttr && bones.length > 0) {
      let bestW = -1;
      for (let k = 0; k < 4; k++) {
        const w =
          k === 0
            ? skinWtAttr.getX(i)
            : k === 1
              ? skinWtAttr.getY(i)
              : k === 2
                ? skinWtAttr.getZ(i)
                : skinWtAttr.getW(i);
        if (w > bestW) {
          bestW = w;
          const bIdx =
            k === 0
              ? skinIdxAttr.getX(i)
              : k === 1
                ? skinIdxAttr.getY(i)
                : k === 2
                  ? skinIdxAttr.getZ(i)
                  : skinIdxAttr.getW(i);
          bestBoneName = bones[bIdx]?.name || '';
        }
      }
    }

    if (/Head|Neck|Hand|Thumb|Index|Middle|Ring|Pinky|Eye/i.test(bestBoneName)) {
      tmp.copy(colors.skin);
    } else if (/Foot|Toe/i.test(bestBoneName)) {
      tmp.copy(colors.boots);
    } else if (/Hips|UpLeg|Leg/i.test(bestBoneName)) {
      tmp.copy(colors.pants);
    } else if (/Shoulder|Arm|ForeArm/i.test(bestBoneName)) {
      tmp.copy(colors.coat);
    } else {
      // Spine / Chest -> dark henley shirt underneath open trench coat
      tmp.copy(colors.henley);
    }

    // Subtle organic ambient-occlusion shade variation by vertex height/normal
    const ny = geo.getAttribute('normal') ? geo.getAttribute('normal').getY(i) : 0;
    const shade = 0.94 + ny * 0.07;
    vColors[i * 3] = Math.min(1, tmp.r * shade);
    vColors[i * 3 + 1] = Math.min(1, tmp.g * shade);
    vColors[i * 3 + 2] = Math.min(1, tmp.b * shade);
  }

  geo.setAttribute('color', new THREE.BufferAttribute(vColors, 3));
}

/**
 * Build Detective Raka's sculpted head details (defined jawline/nose/ears/lips,
 * dark tousled layered hairstyle via curved TubeGeometry ribbons, and sleek
 * dark frameless tinted sunglasses — ZERO glowing cyan rectangles!).
 */
function buildDetectiveHeadAccents(
  skinMat: THREE.MeshStandardMaterial,
  hairMat: THREE.MeshStandardMaterial,
  gunmetalMat: THREE.MeshStandardMaterial
) {
  const headAccent = new THREE.Group();

  // Subtle sculpted anatomical facial accents aligned to Mixamo head local space (meters, ~0.22m head)
  const earGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0.004, -0.022),
      new THREE.Vector2(0.015, -0.012),
      new THREE.Vector2(0.018, 0.005),
      new THREE.Vector2(0.014, 0.022),
      new THREE.Vector2(0.003, 0.026),
    ],
    10
  );
  [-1, 1].forEach((side) => {
    const ear = new THREE.Mesh(earGeo, skinMat);
    ear.position.set(side * 0.088, 0.085, 0.004);
    ear.scale.set(0.45, 1.0, 0.8);
    ear.rotation.y = side * 0.25;
    headAccent.add(ear);
  });

  // Sculpted nose bridge
  const noseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.112, 0.095),
    new THREE.Vector3(0, 0.092, 0.112),
    new THREE.Vector3(0, 0.078, 0.116),
    new THREE.Vector3(0, 0.074, 0.102),
  ]);
  const nose = new THREE.Mesh(new THREE.TubeGeometry(noseCurve, 8, 0.0095, 7, false), skinMat);
  headAccent.add(nose);

  // Subtle sculpted brows & lips
  const lipMat = new THREE.MeshStandardMaterial({ color: 0x99614b, roughness: 0.58 });
  const lipCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.022, 0.052, 0.096),
    new THREE.Vector3(0, 0.054, 0.104),
    new THREE.Vector3(0.022, 0.052, 0.096),
  ]);
  const lips = new THREE.Mesh(new THREE.TubeGeometry(lipCurve, 8, 0.0045, 6, false), lipMat);
  headAccent.add(lips);

  [-1, 1].forEach((side) => {
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.014, 0.116, 0.099),
      new THREE.Vector3(side * 0.036, 0.121, 0.097),
      new THREE.Vector3(side * 0.058, 0.115, 0.084),
    ]);
    const brow = new THREE.Mesh(new THREE.TubeGeometry(browCurve, 6, 0.0042, 6, false), hairMat);
    headAccent.add(brow);
  });

  // Dark, tousled, layered hairstyle built from organic curved hair ribbons (TubeGeometry) + base crown cap
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.104, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.58),
    hairMat
  );
  hairCap.position.set(0, 0.112, -0.01);
  hairCap.scale.set(0.96, 1.06, 1.08);
  hairCap.castShadow = true;
  headAccent.add(hairCap);

  const strandDefs: [number, number, number][][] = [
    // Swept front-left detective fringe locks
    [[0.02, 0.21, -0.01], [0.05, 0.195, 0.06], [0.062, 0.152, 0.096]],
    [[-0.01, 0.215, 0.01], [0.015, 0.205, 0.075], [0.028, 0.162, 0.102]],
    [[-0.04, 0.205, 0.01], [-0.025, 0.188, 0.078], [-0.012, 0.148, 0.102]],
    [[-0.068, 0.19, -0.005], [-0.082, 0.162, 0.045], [-0.086, 0.118, 0.068]],
    [[0.068, 0.192, -0.005], [0.085, 0.162, 0.042], [0.088, 0.12, 0.064]],
    // Crown & layered volume
    [[0.0, 0.222, -0.02], [0.032, 0.218, 0.035], [0.048, 0.185, 0.082]],
    [[-0.025, 0.22, -0.03], [-0.058, 0.202, 0.022], [-0.076, 0.165, 0.062]],
    [[0.035, 0.21, -0.04], [0.078, 0.185, -0.01], [0.092, 0.135, 0.018]],
    // Back tousled layers down to nape
    [[0.0, 0.205, -0.06], [0.008, 0.145, -0.108], [0.0, 0.062, -0.095]],
    [[-0.045, 0.195, -0.055], [-0.062, 0.138, -0.098], [-0.052, 0.064, -0.085]],
    [[0.045, 0.195, -0.055], [0.064, 0.138, -0.098], [0.054, 0.064, -0.085]],
    [[-0.078, 0.172, -0.035], [-0.092, 0.122, -0.058], [-0.078, 0.072, -0.058]],
    [[0.078, 0.172, -0.035], [0.092, 0.122, -0.058], [0.078, 0.072, -0.058]],
  ];

  strandDefs.forEach((pts, idx) => {
    const curve = new THREE.CatmullRomCurve3(pts.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const rad = idx < 5 ? 0.017 : idx < 8 ? 0.02 : 0.022;
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, rad, 7, false), hairMat);
    tube.castShadow = true;
    headAccent.add(tube);
  });

  // Sleek Dark Frameless / Subtly Tinted Aviator-Detective Sunglasses (NO glowing cyan box!)
  const glassesGroup = new THREE.Group();
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b0e14,
    roughness: 0.08,
    metalness: 0.65,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
    transparent: true,
    opacity: 0.88,
  });

  const lensShape = new THREE.Shape();
  lensShape.moveTo(-0.022, 0.012);
  lensShape.quadraticCurveTo(0.0, 0.016, 0.022, 0.01);
  lensShape.quadraticCurveTo(0.025, -0.008, 0.012, -0.014);
  lensShape.quadraticCurveTo(-0.01, -0.016, -0.022, -0.006);
  lensShape.closePath();

  const lensGeo = new THREE.ExtrudeGeometry(lensShape, {
    depth: 0.0025,
    bevelEnabled: true,
    bevelThickness: 0.001,
    bevelSize: 0.001,
    bevelSegments: 2,
  });

  [-1, 1].forEach((side) => {
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.set(side * 0.036, 0.098, 0.106);
    lens.rotation.y = -side * 0.14;
    if (side === -1) lens.scale.x = -1;
    glassesGroup.add(lens);

    // Ultra-thin titanium temple stem wrapping cleanly behind ear
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.058, 0.105, 0.102),
      new THREE.Vector3(side * 0.088, 0.104, 0.05),
      new THREE.Vector3(side * 0.091, 0.101, 0.004),
      new THREE.Vector3(side * 0.086, 0.086, -0.014),
    ]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 8, 0.0018, 5, false), gunmetalMat);
    glassesGroup.add(stem);
  });

  // Hairline nose bridge
  const bridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.015, 0.104, 0.109),
    new THREE.Vector3(0, 0.107, 0.112),
    new THREE.Vector3(0.015, 0.104, 0.109),
  ]);
  const bridge = new THREE.Mesh(new THREE.TubeGeometry(bridgeCurve, 6, 0.0018, 5, false), gunmetalMat);
  glassesGroup.add(bridge);
  headAccent.add(glassesGroup);

  // Subtle smoked tactical wrap-visor option for Wardrobe (dark smoked glass, zero garish cyan block!)
  const tacticalVisorGroup = new THREE.Group();
  const visorCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.068, 0.099, 0.084),
    new THREE.Vector3(-0.032, 0.101, 0.112),
    new THREE.Vector3(0.0, 0.102, 0.118),
    new THREE.Vector3(0.032, 0.101, 0.112),
    new THREE.Vector3(0.068, 0.099, 0.084),
  ]);
  const visorShield = new THREE.Mesh(
    new THREE.TubeGeometry(visorCurve, 14, 0.012, 8, false),
    new THREE.MeshPhysicalMaterial({
      color: 0x0c1320,
      roughness: 0.06,
      metalness: 0.82,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.82,
    })
  );
  visorShield.scale.set(1, 1.15, 0.55);
  tacticalVisorGroup.add(visorShield);
  tacticalVisorGroup.visible = false;
  headAccent.add(tacticalVisorGroup);

  return { headAccent, glassesGroup, tacticalVisorGroup };
}

/**
 * Build Raka's tailored matte charcoal (#181A20) open-front detective trench coat bodice,
 * upturned collar, peaked lapels, and diagonal leather cross-body strap (zero boxes!).
 */
function buildTailoredTrenchTorso(
  coatMat: THREE.MeshStandardMaterial,
  leatherMat: THREE.MeshStandardMaterial,
  gunmetalMat: THREE.MeshStandardMaterial
) {
  const trenchGroup = new THREE.Group();

  // Contoured open-front coat shell wrapping back, flanks & chest edges (leaving open V-front for henley shirt)
  const segU = 18;
  const segV = 8;
  const verts: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const arcStart = Math.PI * 0.15; // open right chest edge
  const arcEnd = Math.PI * 1.85; // wraps smoothly around back to open left chest edge

  for (let j = 0; j <= segV; j++) {
    const v = j / segV; // 0 = waist, 1 = shoulders/collar
    const y = THREE.MathUtils.lerp(-0.26, 0.16, v);
    // Natural athletic V-taper from waist up to chest/shoulders
    const rX = THREE.MathUtils.lerp(0.172, 0.212, Math.pow(v, 0.85));
    const rZ = THREE.MathUtils.lerp(0.132, 0.156, Math.sin(v * Math.PI * 0.72));
    const openSpread = (1 - v * 0.18) * 0.04;

    for (let i = 0; i <= segU; i++) {
      const u = i / segU;
      const ang = THREE.MathUtils.lerp(arcStart + openSpread, arcEnd - openSpread, u);
      const px = Math.sin(ang) * rX;
      const pz = Math.cos(ang) * rZ;
      verts.push(px, y, pz);
      uvs.push(u, v);
    }
  }

  for (let j = 0; j < segV; j++) {
    for (let i = 0; i < segU; i++) {
      const a = j * (segU + 1) + i;
      const b = a + 1;
      const d = a + (segU + 1);
      const e = d + 1;
      indices.push(a, b, d, b, e, d);
    }
  }

  const bodiceGeo = new THREE.BufferGeometry();
  bodiceGeo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  bodiceGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  bodiceGeo.setIndex(indices);
  bodiceGeo.computeVertexNormals();

  const bodice = new THREE.Mesh(bodiceGeo, coatMat);
  bodice.castShadow = true;
  bodice.receiveShadow = true;
  trenchGroup.add(bodice);

  // Sculpted Upturned Detective Trench Collar (curved open-front collar hugging neck)
  const collarGeo = new THREE.CylinderGeometry(0.108, 0.118, 0.095, 20, 2, true, Math.PI * 0.22, Math.PI * 1.56);
  const collar = new THREE.Mesh(collarGeo, coatMat);
  collar.position.set(0, 0.195, -0.008);
  collar.rotation.y = Math.PI;
  collar.castShadow = true;
  trenchGroup.add(collar);

  // Beveled Peaked Lapels framing the open dark henley front
  const lapelShape = new THREE.Shape();
  lapelShape.moveTo(0, 0.16);
  lapelShape.lineTo(0.072, 0.08);
  lapelShape.lineTo(0.052, -0.02);
  lapelShape.lineTo(0.028, -0.24);
  lapelShape.lineTo(-0.012, -0.24);
  lapelShape.lineTo(-0.018, 0.15);
  lapelShape.closePath();

  const lapelGeo = new THREE.ExtrudeGeometry(lapelShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
  });

  [-1, 1].forEach((side) => {
    const lapel = new THREE.Mesh(lapelGeo, coatMat);
    lapel.position.set(side * 0.078, 0.0, 0.138);
    lapel.rotation.y = -side * 0.34;
    if (side === -1) lapel.scale.x = -1;
    lapel.castShadow = true;
    trenchGroup.add(lapel);

    // Subtle matte gunmetal shoulder storm-tab buckle
    const tabCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.115, 0.176, 0.004),
      new THREE.Vector3(side * 0.165, 0.168, 0.002),
      new THREE.Vector3(side * 0.208, 0.148, 0.0),
    ]);
    const tab = new THREE.Mesh(new THREE.TubeGeometry(tabCurve, 6, 0.012, 6, false), coatMat);
    tab.scale.set(1, 0.35, 1.5);
    trenchGroup.add(tab);
  });

  // Diagonal Leather Cross-Body Strap (right shoulder across chest to left hip + back loop)
  const strapCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-0.145, 0.17, 0.015),
      new THREE.Vector3(-0.06, 0.08, 0.156),
      new THREE.Vector3(0.065, -0.06, 0.158),
      new THREE.Vector3(0.176, -0.22, 0.045),
      new THREE.Vector3(0.15, -0.22, -0.115),
      new THREE.Vector3(0.02, -0.05, -0.158),
      new THREE.Vector3(-0.115, 0.11, -0.125),
    ],
    true
  );
  const strap = new THREE.Mesh(new THREE.TubeGeometry(strapCurve, 32, 0.015, 7, true), leatherMat);
  strap.scale.set(1, 1, 0.98);
  strap.castShadow = true;
  trenchGroup.add(strap);

  // Matte gunmetal chest strap clasp
  const clasp = new THREE.Mesh(
    new THREE.TorusGeometry(0.018, 0.0045, 6, 14),
    gunmetalMat
  );
  clasp.position.set(-0.048, 0.068, 0.166);
  clasp.rotation.set(0.1, 0.2, 0.65);
  trenchGroup.add(clasp);

  return trenchGroup;
}

/**
 * REAL RIGGED HUMANOID HERO RAKA (Mixamo Xbot.glb Skeleton + SkinnedMesh +
 * Tailored Open Trench Coat + Left-Draped Cloth Cape Physics + Sculpted Hair & Tinted Sunglasses)
 */
export function createHeroRakaGLBRig(
  bank: CC0AssetBank,
  fabricBump?: THREE.Texture,
  initialWardrobe?: WardrobeConfig
): ExtendedHuman | null {
  const gltf = bank.characters['Xbot'];
  if (!gltf) return null;

  const root = new THREE.Group();
  const model = SkeletonUtils.clone(gltf.scene);

  // Soft grounded contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.96, 0.96),
    new THREE.MeshBasicMaterial({ map: getHeroShadowTex(), transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.024;
  root.add(shadow);

  // Normalize exact hero height to 1.82m with feet planted flush on Y = 0
  model.updateMatrixWorld(true);
  const rawBox = new THREE.Box3().setFromObject(model);
  const rawHeight = Math.max(0.01, rawBox.max.y - rawBox.min.y);
  const targetHeight = 1.82;
  const normScale = targetHeight / rawHeight;
  model.scale.multiplyScalar(normScale);

  model.updateMatrixWorld(true);
  const scaledBox = new THREE.Box3().setFromObject(model);
  if (isFinite(scaledBox.min.y)) {
    model.position.y -= scaledBox.min.y;
  }

  const preset0 = RAKA_WARDROBE_PRESETS[0];
  const coatHex = initialWardrobe?.coatHex || '#181A20';

  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xc68c65,
    roughness: 0.6,
    metalness: 0.02,
  });
  const hairMat = new THREE.MeshStandardMaterial({
    color: 0x141318,
    roughness: 0.8,
    metalness: 0.04,
  });
  const coatMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(coatHex),
    roughness: 0.72,
    metalness: 0.08,
    side: THREE.DoubleSide,
    bumpMap: fabricBump,
    bumpScale: 0.007,
  });
  const capeMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(coatHex).multiplyScalar(0.88),
    roughness: 0.76,
    metalness: 0.06,
    side: THREE.DoubleSide,
    bumpMap: fabricBump,
    bumpScale: 0.006,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x161414,
    roughness: 0.44,
    metalness: 0.16,
  });
  const gunmetalMat = new THREE.MeshStandardMaterial({
    color: 0x525866,
    roughness: 0.34,
    metalness: 0.78,
  });
  const bodySkinnedMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.74,
    metalness: 0.06,
    bumpMap: fabricBump,
    bumpScale: 0.005,
  });

  const bodyPalette = {
    skin: new THREE.Color(0xc68c65),
    henley: new THREE.Color(0x222630),
    coat: new THREE.Color(coatHex),
    pants: new THREE.Color(0x171a22),
    boots: new THREE.Color(0x111216),
  };

  // Paint anatomical skin, henley shirt, sleeves, cargo trousers, and boots onto the real SkinnedMesh!
  const skinnedMeshes: THREE.SkinnedMesh[] = [];
  model.traverse((child) => {
    if ((child as THREE.SkinnedMesh).isSkinnedMesh) {
      const sm = child as THREE.SkinnedMesh;
      sm.castShadow = true;
      sm.receiveShadow = true;
      sm.frustumCulled = false;
      applyAnatomicalVertexShading(sm, bodyPalette);
      sm.material = bodySkinnedMat;
      skinnedMeshes.push(sm);
    }
  });

  root.add(model);

  // Locate key Mixamo skeletal bones for crisp zero-drift attachment & additive procedural blending
  const bones: Record<string, THREE.Object3D> = {};
  model.traverse((obj) => {
    if (obj.name) bones[obj.name] = obj;
  });

  const headBone = bones['mixamorig:Head'];
  const spine1Bone = bones['mixamorig:Spine1'];
  const spine2Bone = bones['mixamorig:Spine2'];
  const hipsBone = bones['mixamorig:Hips'];
  const rightArmBone = bones['mixamorig:RightArm'];
  const rightForeArmBone = bones['mixamorig:RightForeArm'];
  const rightHandBone = bones['mixamorig:RightHand'];
  const leftArmBone = bones['mixamorig:LeftArm'];
  const leftForeArmBone = bones['mixamorig:LeftForeArm'];
  const leftUpLegBone = bones['mixamorig:LeftUpLeg'];
  const rightUpLegBone = bones['mixamorig:RightUpLeg'];
  const leftLegBone = bones['mixamorig:LeftLeg'];
  const rightLegBone = bones['mixamorig:RightLeg'];
  const leftFootBone = bones['mixamorig:LeftFoot'];
  const rightFootBone = bones['mixamorig:RightFoot'];

  // Mixamo Armature has 0.01 scale (cm -> m), so objects added inside bones use 100x local scale
  const boneUnitScale = 100;

  // 1. Head: Sculpted facial details + Dark tousled layered hair + Dark frameless tinted sunglasses
  const { headAccent, glassesGroup, tacticalVisorGroup } = buildDetectiveHeadAccents(
    skinMat,
    hairMat,
    gunmetalMat
  );
  if (headBone) {
    headAccent.scale.setScalar(boneUnitScale);
    headBone.add(headAccent);
  }

  // 2. Torso: Tailored matte charcoal open-front detective trench coat + diagonal leather cross-body strap
  const trenchTorso = buildTailoredTrenchTorso(coatMat, leatherMat, gunmetalMat);
  if (spine2Bone) {
    trenchTorso.scale.setScalar(boneUnitScale);
    trenchTorso.position.set(0, 2, 0);
    spine2Bone.add(trenchTorso);
  }

  // 3. Signature Left-Shoulder Draped Multi-Segment Cape + 3-Panel Sculpted Trench Coat Tails
  const capePhysics = new DetectiveCapePhysics(capeMat, coatMat);
  if (spine2Bone) {
    capePhysics.capeMesh.scale.setScalar(boneUnitScale);
    capePhysics.capeMesh.position.set(0, 17, -1.5);
    spine2Bone.add(capePhysics.capeMesh);
  }
  if (hipsBone) {
    const tailAnchor = new THREE.Group();
    tailAnchor.scale.setScalar(boneUnitScale);
    tailAnchor.position.set(0, 4, 0);
    tailAnchor.add(capePhysics.leftTailMesh, capePhysics.rightTailMesh, capePhysics.backTailMesh);
    hipsBone.add(tailAnchor);
  }

  // 4. Sculpted Laced Boot Welt & Ankle Cuffs on Left & Right Foot Bones
  const bootCuffGeo = new THREE.TorusGeometry(0.052, 0.012, 6, 14);
  [leftFootBone, rightFootBone].forEach((fb) => {
    if (!fb) return;
    const cuff = new THREE.Mesh(bootCuffGeo, leatherMat);
    cuff.scale.setScalar(boneUnitScale);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, 2, 0);
    fb.add(cuff);
  });

  // 5. Sleek Translucent-Glass Phone Prop in Right Hand (visible only during phone/hack actions)
  const phoneProp = new THREE.Mesh(
    new THREE.BoxGeometry(0.068, 0.138, 0.008),
    new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      emissive: 0x94a3b8,
      emissiveIntensity: 0.25,
      roughness: 0.12,
      metalness: 0.8,
      clearcoat: 1.0,
    })
  );
  phoneProp.visible = false;
  if (rightHandBone) {
    phoneProp.scale.setScalar(boneUnitScale);
    phoneProp.position.set(0, 8, 3);
    phoneProp.rotation.set(0.3, 0, -0.2);
    rightHandBone.add(phoneProp);
  }

  // 6. Optional Intro Cutscene Holographic Rona Map Group (hidden during normal play)
  const holoMapGroup = new THREE.Group();
  holoMapGroup.position.set(0.28, 1.32, 0.42);
  holoMapGroup.visible = false;
  const holoBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.38, 0.015, 28),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.26 })
  );
  holoMapGroup.add(holoBase);
  root.add(holoMapGroup);

  // Wardrobe live customization (supports presets, coat colors, cape styles, sunglasses/visor/none)
  const applyWardrobe = (cfg: WardrobeConfig) => {
    const preset = RAKA_WARDROBE_PRESETS.find((p) => p.id === cfg.outfitId) || preset0;
    const baseCoat = new THREE.Color(cfg.coatHex || preset.coatHex || '#181A20');
    coatMat.color.copy(baseCoat);
    capeMat.color.copy(baseCoat).multiplyScalar(0.88);
    capePhysics.setStyle(cfg.capeStyle);

    // Default signature look includes Raka's dark tinted frameless sunglasses unless explicitly hidden
    glassesGroup.visible = cfg.accessory !== 'visor' && cfg.accessory !== 'none';
    tacticalVisorGroup.visible = cfg.accessory === 'visor';

    // Update skinned sleeves & trouser colors smoothly
    bodyPalette.coat.copy(baseCoat);
    bodyPalette.pants.set(preset.pantsHex);
    bodyPalette.henley.set(preset.shirtHex);
    skinnedMeshes.forEach((sm) => applyAnatomicalVertexShading(sm, bodyPalette));
  };

  // Default Raka signature look: matte charcoal #181A20 trench + dark frameless sunglasses + full left cape
  applyWardrobe(
    initialWardrobe || {
      outfitId: 'classic',
      coatHex: '#181A20',
      capeStyle: 'full',
      accessory: 'glasses',
    }
  );

  // Real Skeletal AnimationMixer + Smooth Crossfade Blending
  const mixer = new THREE.AnimationMixer(model);
  const clips = gltf.animations || [];
  const findClip = (re: RegExp) => clips.find((c) => re.test(c.name));

  const idleClip = findClip(/^idle$/i) || clips[0];
  const walkClip = findClip(/^walk$/i);
  const runClip = findClip(/^run$/i);
  const sneakClip = findClip(/sneak/i);
  const agreeClip = findClip(/agree/i);
  const sadClip = findClip(/sad/i);
  const shakeClip = findClip(/headShake/i);

  const actions = {
    idle: idleClip ? mixer.clipAction(idleClip) : undefined,
    walk: walkClip ? mixer.clipAction(walkClip) : undefined,
    run: runClip ? mixer.clipAction(runClip) : undefined,
    sneak: sneakClip ? mixer.clipAction(sneakClip) : undefined,
    agree: agreeClip ? mixer.clipAction(agreeClip) : undefined,
    sad: sadClip ? mixer.clipAction(sadClip) : undefined,
    shake: shakeClip ? mixer.clipAction(shakeClip) : undefined,
  };

  type ClipKey = keyof typeof actions;
  let activeKey: ClipKey = 'idle';
  if (actions.idle) {
    actions.idle.play();
  }

  const crossfadeTo = (nextKey: ClipKey, fadeSec = 0.22) => {
    if (nextKey === activeKey) return;
    const nextAction = actions[nextKey] || actions.idle;
    const prevAction = actions[activeKey];
    if (!nextAction || nextAction === prevAction) return;
    nextAction.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
    if (prevAction) {
      prevAction.crossFadeTo(nextAction, fadeSec, true);
    }
    activeKey = nextKey;
  };

  // Smooth procedural additive state
  let stridePhase = 0;
  let lastFootSign = 1;
  let smoothLeanZ = 0;
  let smoothJumpBend = 0;
  let smoothPhoneBlend = 0;
  let smoothCombatBlend = 0;
  let smoothMotoBlend = 0;
  let smoothLandingDip = 0;

  const updateMotion: NonNullable<ExtendedHuman['updateMotion']> = ({
    dt,
    elapsed,
    speed,
    verticalVel = 0,
    angularVel = 0,
    holdingPhone = false,
    isCrouching = false,
    jumpPhase = 'grounded',
    ridingMoto,
    actionState = 'normal',
    actionProgress = 0,
    onFootstep,
  }) => {
    const safeDt = Math.min(0.05, Math.max(0.001, dt));
    const isRidingMoto = Boolean(ridingMoto?.active);
    const isAirborne =
      !isRidingMoto &&
      (jumpPhase === 'takeoff' ||
        jumpPhase === 'rising' ||
        jumpPhase === 'apex' ||
        jumpPhase === 'falling' ||
        Math.abs(verticalVel) > 0.65);
    const isLanding = !isRidingMoto && jumpPhase === 'landing';
    const isMoving = !isRidingMoto && speed > 0.35;
    const isSprinting = !isRidingMoto && speed > 5.8 && !isCrouching;
    const isPhoneActive = !isRidingMoto && (holdingPhone || actionState === 'phone');

    phoneProp.visible = isPhoneActive;

    // 1. Choose primary skeletal clip with smooth crossfading (zero snapping!)
    if (isRidingMoto) {
      crossfadeTo('idle', 0.14);
      if (actions.idle) actions.idle.timeScale = 0.35;
    } else if (actionState === 'surrender' || actionState === 'cower') {
      crossfadeTo('sad', 0.25);
    } else if (actionState === 'hit') {
      crossfadeTo('shake', 0.14);
    } else if (actionState === 'talk') {
      crossfadeTo('agree', 0.24);
    } else if (isCrouching && actions.sneak) {
      crossfadeTo('sneak', 0.22);
      if (actions.sneak) {
        actions.sneak.timeScale = isMoving ? Math.max(0.75, speed / 3.2) : 0.18;
      }
    } else if (isSprinting && actions.run) {
      crossfadeTo('run', 0.2);
      actions.run.timeScale = Math.max(0.85, Math.min(1.45, speed / 6.7));
    } else if (isMoving && actions.walk) {
      crossfadeTo('walk', 0.22);
      actions.walk.timeScale = Math.max(0.75, Math.min(1.4, speed / 3.35));
    } else {
      crossfadeTo('idle', 0.28);
      if (actions.idle) actions.idle.timeScale = 1.0;
    }

    mixer.update(safeDt);

    // 2. Synchronized velocity-matched footsteps (zero foot sliding feel)
    if (isMoving && !isAirborne && !isRidingMoto && onFootstep) {
      const freq = isSprinting ? 9.6 : isCrouching ? 5.2 : 6.8;
      stridePhase += safeDt * freq;
      const sign = Math.sin(stridePhase) >= 0 ? 1 : -1;
      if (sign !== lastFootSign) {
        lastFootSign = sign;
        onFootstep(isSprinting);
      }
    }

    // 3. Post-mixer smooth additive skeletal bone layering
    smoothMotoBlend = THREE.MathUtils.damp(smoothMotoBlend, isRidingMoto ? 1 : 0, 14, safeDt);
    smoothLandingDip = THREE.MathUtils.damp(smoothLandingDip, isLanding ? 1 : 0, 16, safeDt);

    const targetLeanZ = THREE.MathUtils.clamp(-angularVel * (isSprinting ? 0.14 : 0.07), -0.22, 0.22);
    smoothLeanZ = THREE.MathUtils.damp(smoothLeanZ, isRidingMoto ? 0 : targetLeanZ, 8, safeDt);

    const targetJump = isAirborne ? THREE.MathUtils.clamp(verticalVel * 0.08, -0.28, 0.34) : 0;
    smoothJumpBend = THREE.MathUtils.damp(smoothJumpBend, targetJump, 11, safeDt);

    smoothPhoneBlend = THREE.MathUtils.damp(smoothPhoneBlend, isPhoneActive ? 1 : 0, 10, safeDt);

    const isCombat =
      !isRidingMoto &&
      (actionState === 'punch1' ||
        actionState === 'punch2' ||
        actionState === 'punch3' ||
        actionState === 'block' ||
        actionState === 'dodge');
    smoothCombatBlend = THREE.MathUtils.damp(smoothCombatBlend, isCombat ? 1 : 0, 14, safeDt);

    // 3A. MOTORCYCLE RIDING POSTURE (straddle seat, grip handlebars, dynamic lean & steering)
    if (smoothMotoBlend > 0.01) {
      const m = smoothMotoBlend;
      const steer = ridingMoto?.steer ?? 0;
      const throttle = ridingMoto?.throttle ?? 0;
      const braking = Boolean(ridingMoto?.braking);
      const bikeSpeed = Math.abs(ridingMoto?.speed ?? 0);
      const speedTuck = Math.min(1, bikeSpeed / 24);

      // Forward crouch over tank (deeper tuck at speed, upright brace under braking)
      const torsoForward = 0.34 + speedTuck * 0.2 + (throttle > 0.1 ? 0.08 : 0) - (braking ? 0.14 : 0);
      if (spine1Bone) {
        spine1Bone.rotation.x += torsoForward * 0.58 * m;
        spine1Bone.rotation.z += -steer * 0.12 * m;
      }
      if (spine2Bone) {
        spine2Bone.rotation.x += torsoForward * 0.42 * m;
        spine2Bone.rotation.y += steer * 0.14 * m;
      }
      if (headBone) {
        // Keep eyes level down the road & turn into corners
        headBone.rotation.x -= torsoForward * 0.65 * m;
        headBone.rotation.y += steer * 0.38 * m;
      }

      // Arms extended forward to grip handlebars (override idle arm hang cleanly)
      if (leftArmBone && leftForeArmBone) {
        leftArmBone.rotation.x = THREE.MathUtils.lerp(leftArmBone.rotation.x, 0.36 + steer * 0.14, m);
        leftArmBone.rotation.y = THREE.MathUtils.lerp(leftArmBone.rotation.y, -1.24, m);
        leftArmBone.rotation.z = THREE.MathUtils.lerp(leftArmBone.rotation.z, -0.38, m);
        leftForeArmBone.rotation.x = THREE.MathUtils.lerp(leftForeArmBone.rotation.x, -0.28, m);
        leftForeArmBone.rotation.z = THREE.MathUtils.lerp(leftForeArmBone.rotation.z, -0.42 + steer * 0.12, m);
      }
      if (rightArmBone && rightForeArmBone) {
        rightArmBone.rotation.x = THREE.MathUtils.lerp(rightArmBone.rotation.x, 0.36 - steer * 0.14, m);
        rightArmBone.rotation.y = THREE.MathUtils.lerp(rightArmBone.rotation.y, 1.24, m);
        rightArmBone.rotation.z = THREE.MathUtils.lerp(rightArmBone.rotation.z, 0.38, m);
        rightForeArmBone.rotation.x = THREE.MathUtils.lerp(rightForeArmBone.rotation.x, -0.28, m);
        rightForeArmBone.rotation.z = THREE.MathUtils.lerp(rightForeArmBone.rotation.z, 0.42 + steer * 0.12, m);
      }

      // Legs straddling fuel tank with knees bent onto foot pegs
      if (leftUpLegBone) {
        leftUpLegBone.rotation.x -= 0.94 * m;
        leftUpLegBone.rotation.z -= 0.30 * m;
      }
      if (rightUpLegBone) {
        rightUpLegBone.rotation.x -= 0.94 * m;
        rightUpLegBone.rotation.z += 0.30 * m;
      }
      if (leftLegBone) {
        leftLegBone.rotation.x += 1.32 * m;
      }
      if (rightLegBone) {
        rightLegBone.rotation.x += 1.32 * m;
      }
      if (leftFootBone) {
        leftFootBone.rotation.x -= 0.22 * m;
      }
      if (rightFootBone) {
        rightFootBone.rotation.x -= 0.22 * m;
      }
    }

    // 3B. ON-FOOT ADDITIVE MOTION (breathing, turn lean, jump phases, landing absorb)
    if (smoothMotoBlend < 0.98) {
      const f = 1 - smoothMotoBlend;
      if (spine1Bone) {
        spine1Bone.rotation.z += smoothLeanZ * 0.55 * f;
        spine1Bone.rotation.x +=
          ((isCrouching ? 0.22 : 0) +
            Math.max(0, -smoothJumpBend * 0.38) +
            smoothLandingDip * 0.28) *
          f;
      }
      if (spine2Bone) {
        spine2Bone.rotation.x += Math.sin(elapsed * 2.1) * 0.018 * f;
        spine2Bone.rotation.z += smoothLeanZ * 0.45 * f;
      }
      if (headBone) {
        headBone.rotation.x += smoothPhoneBlend * 0.34 * f;
        headBone.rotation.y += !isMoving && !isPhoneActive ? Math.sin(elapsed * 0.55) * 0.08 * f : 0;
      }

      // Jump & Landing skeletal articulation (athletic takeoff, mid-air tuck, landing knee flex)
      if (isAirborne || smoothLandingDip > 0.02) {
        const riseT =
          jumpPhase === 'takeoff' || jumpPhase === 'rising'
            ? 1
            : jumpPhase === 'apex'
              ? 0.85
              : 0.45;
        const airWeight = isAirborne ? f : 0;
        const kneeFlex = airWeight * (jumpPhase === 'apex' ? 0.65 : 0.45) + smoothLandingDip * 0.58 * f;

        if (leftUpLegBone) leftUpLegBone.rotation.x -= kneeFlex * (isAirborne ? 0.78 : 0.55);
        if (rightUpLegBone) rightUpLegBone.rotation.x -= kneeFlex * (isAirborne ? 0.52 : 0.55);
        if (leftLegBone) leftLegBone.rotation.x += kneeFlex * 1.05;
        if (rightLegBone) rightLegBone.rotation.x += kneeFlex * (isAirborne ? 0.82 : 1.05);

        if (airWeight > 0.01 && leftArmBone && rightArmBone) {
          leftArmBone.rotation.x -= 0.42 * riseT * airWeight;
          rightArmBone.rotation.x -= 0.42 * riseT * airWeight;
          leftArmBone.rotation.z -= 0.22 * airWeight;
          rightArmBone.rotation.z += 0.22 * airWeight;
        }
      }

      // Phone holding / hacking additive pose on Right Arm
      if (smoothPhoneBlend > 0.01 && rightArmBone && rightForeArmBone) {
        rightArmBone.rotation.x -= 0.75 * smoothPhoneBlend * f;
        rightArmBone.rotation.z += 0.25 * smoothPhoneBlend * f;
        rightForeArmBone.rotation.x -= 0.95 * smoothPhoneBlend * f;
        rightForeArmBone.rotation.y -= 0.4 * smoothPhoneBlend * f;
      }

      // Combat / block / non-lethal takedown / dodge additive pose
      if (smoothCombatBlend > 0.01 && rightArmBone && leftArmBone && rightForeArmBone && leftForeArmBone) {
        const ext = Math.sin(Math.min(1, actionProgress) * Math.PI);
        if (actionState === 'block') {
          leftArmBone.rotation.x -= 0.85 * smoothCombatBlend;
          rightArmBone.rotation.x -= 0.85 * smoothCombatBlend;
          leftForeArmBone.rotation.x -= 1.2 * smoothCombatBlend;
          rightForeArmBone.rotation.x -= 1.2 * smoothCombatBlend;
        } else if (actionState === 'dodge') {
          if (spine1Bone) spine1Bone.rotation.x += 0.35 * ext;
        } else {
          const punchSign = actionState === 'punch2' ? -1 : 1;
          if (spine2Bone) spine2Bone.rotation.y += punchSign * 0.45 * ext;
          if (punchSign > 0) {
            leftArmBone.rotation.x -= 1.25 * ext;
          } else {
            rightArmBone.rotation.x -= 1.25 * ext;
          }
        }
      }
    }

    // Grounded / seated / crouched / landing pelvis height adjustment
    const targetModelY = isRidingMoto
      ? -0.22
      : isCrouching
        ? -0.14
        : isLanding
          ? -0.11
          : isAirborne
            ? 0.06
            : 0;
    model.position.y = THREE.MathUtils.damp(model.position.y, targetModelY, 14, safeDt);

    // 4. Drive live left-shoulder cloth cape & 3-panel trench coat tails from real velocity & leg swing
    const lLegAng = isRidingMoto
      ? -0.55
      : leftUpLegBone
        ? leftUpLegBone.rotation.x
        : Math.sin(stridePhase) * 0.35;
    const rLegAng = isRidingMoto
      ? -0.55
      : rightUpLegBone
        ? rightUpLegBone.rotation.x
        : -Math.sin(stridePhase) * 0.35;
    const capeSpeed = isRidingMoto ? Math.max(3.5, Math.abs(ridingMoto?.speed ?? 0) * 0.85) : speed;
    capePhysics.update(
      {
        dt: safeDt,
        elapsed,
        forwardSpeed: capeSpeed,
        verticalVel: isRidingMoto ? 0 : verticalVel,
        angularVel: isRidingMoto ? (ridingMoto?.steer ?? 0) * 1.4 : angularVel,
        isCrouching: isCrouching || isRidingMoto,
        windStrength: isRidingMoto ? 1.85 : 1.0,
      },
      lLegAng,
      rLegAng
    );
  };

  const updateAnimation: ExtendedHuman['updateAnimation'] = (
    dt,
    speed,
    holdingPhone = false,
    actionState = 'normal',
    actionProgress = 0,
    onFootstep
  ) => {
    updateMotion({
      dt,
      elapsed: performance.now() * 0.001,
      speed,
      verticalVel: 0,
      angularVel: 0,
      holdingPhone,
      isCrouching: false,
      actionState,
      actionProgress,
      onFootstep,
    });
  };

  return {
    root,
    model,
    mixer,
    actions: {
      idle: actions.idle,
      walk: actions.walk,
      run: actions.run,
      action: actions.agree,
    },
    currentClip: 'idle',
    holoMapGroup,
    applyWardrobe,
    updateMotion,
    updateAnimation,
    variantLabel: 'Detective Raka (Rigged Humanoid)',
  };
}
