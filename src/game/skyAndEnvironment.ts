import * as THREE from 'three';

/**
 * Dynamic Celestial Sky Dome (Custom GLSL ShaderMaterial), Animated 3D Bird Flock,
 * Karnataka Countryside & Flood Control Dam Corridor, and Visible World Transformations
 * (Old Rona Clinics, Restored Shelters, Shady Ward Warehouse #04, and Apex Helipad).
 */

export interface DynamicSkyRig {
  dome: THREE.Mesh;
  material: THREE.ShaderMaterial;
  update: (elapsed: number, dayBlend: number, followX: number, followZ: number, stormFactor: number) => void;
  dispose: () => void;
}

export function createDynamicSkyDome(scene: THREE.Scene): DynamicSkyRig {
  const geo = new THREE.SphereGeometry(960, 32, 20);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTime: { value: 0 },
      uDayBlend: { value: 0 }, // 0 = Night, 0.45 = Golden Sunset, 1.0 = Daytime Vivid
      uStorm: { value: 0.2 },
      uSunDir: { value: new THREE.Vector3(-0.42, 0.72, -0.55).normalize() },
      uMoonDir: { value: new THREE.Vector3(0.45, 0.62, -0.64).normalize() },
    },
    vertexShader: `
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uDayBlend;
      uniform float uStorm;
      uniform vec3 uSunDir;
      uniform vec3 uMoonDir;
      varying vec3 vLocalPos;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      void main() {
        vec3 dir = normalize(vLocalPos);
        float h = clamp(dir.y, 0.0, 1.0);
        float horizon = pow(1.0 - h, 3.0);

        // 3-stop atmospheric palette: Night (0) -> Sunset (0.45) -> Daytime (1.0)
        float sunsetWeight = smoothstep(0.08, 0.45, uDayBlend) * (1.0 - smoothstep(0.45, 0.85, uDayBlend));
        float dayWeight = smoothstep(0.45, 0.95, uDayBlend);
        float nightWeight = 1.0 - smoothstep(0.05, 0.55, uDayBlend);

        // Night zenith & city light pollution horizon
        vec3 nightZenith = vec3(0.025, 0.042, 0.095);
        vec3 nightHorizon = vec3(0.09, 0.13, 0.22);
        vec3 nightCol = mix(nightZenith, nightHorizon, horizon);

        // Sunset zenith & amber-orange Rayleigh horizon
        vec3 sunsetZenith = vec3(0.14, 0.19, 0.36);
        vec3 sunsetHorizon = vec3(0.95, 0.46, 0.21);
        vec3 sunsetCol = mix(sunsetZenith, sunsetHorizon, pow(1.0 - h, 2.2));

        // Daytime vivid Bengaluru monsoon sky
        vec3 dayZenith = vec3(0.16, 0.45, 0.82);
        vec3 dayHorizon = vec3(0.68, 0.84, 0.96);
        vec3 dayCol = mix(dayZenith, dayHorizon, pow(1.0 - h, 2.0));

        vec3 sky = nightCol * nightWeight + sunsetCol * sunsetWeight + dayCol * dayWeight;

        // Monsoon overcast desaturation when storming
        vec3 stormGrey = mix(vec3(0.07, 0.09, 0.13), vec3(0.36, 0.42, 0.48), dayWeight + sunsetWeight * 0.4);
        sky = mix(sky, stormGrey, uStorm * 0.48);

        // Realistic Sun disc & soft Rayleigh solar halo (Day + Sunset)
        float sunDot = max(dot(dir, normalize(uSunDir)), 0.0);
        float sunDisc = smoothstep(0.9985, 0.9994, sunDot);
        float sunHalo = pow(sunDot, 14.0) * 0.45 + pow(sunDot, 120.0) * 0.8;
        vec3 sunColor = mix(vec3(1.0, 0.55, 0.25), vec3(1.0, 0.96, 0.86), dayWeight);
        sky += sunColor * (sunDisc * 2.2 + sunHalo) * (dayWeight + sunsetWeight * 0.95) * (1.0 - uStorm * 0.65);

        // Crescent/Full Moon & soft lunar halo (Night)
        float moonDot = max(dot(dir, normalize(uMoonDir)), 0.0);
        float moonDisc = smoothstep(0.9989, 0.9995, moonDot);
        float moonHalo = pow(moonDot, 48.0) * 0.35;
        sky += vec3(0.76, 0.88, 1.0) * (moonDisc * 1.45 + moonHalo) * nightWeight * (1.0 - uStorm * 0.55);

        // Procedural twinkling starfield (Night above horizon)
        if (nightWeight > 0.05 && dir.y > 0.06) {
          vec2 starUv = vec2(atan(dir.z, dir.x) * 28.0, asin(clamp(dir.y, -1.0, 1.0)) * 56.0);
          vec2 cell = floor(starUv);
          vec2 fracUv = fract(starUv) - 0.5;
          float rnd = hash21(cell);
          if (rnd > 0.945) {
            float d = length(fracUv);
            float twinkle = 0.65 + 0.35 * sin(uTime * (2.0 + rnd * 4.5) + rnd * 62.0);
            float star = smoothstep(0.18, 0.02, d) * twinkle * smoothstep(0.06, 0.28, dir.y);
            sky += vec3(0.85, 0.92, 1.0) * star * nightWeight * (1.0 - uStorm * 0.85);
          }
        }

        // Subtle warm/cyan urban horizon light pollution glow at night
        float cityGlow = pow(1.0 - abs(dir.y), 9.0) * nightWeight * 0.24;
        sky += vec3(0.16, 0.32, 0.45) * cityGlow;

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });

  const dome = new THREE.Mesh(geo, material);
  dome.frustumCulled = false;
  scene.add(dome);

  return {
    dome,
    material,
    update(elapsed: number, dayBlend: number, followX: number, followZ: number, stormFactor: number) {
      dome.position.set(followX, 0, followZ);
      material.uniforms.uTime.value = elapsed;
      material.uniforms.uDayBlend.value = dayBlend;
      material.uniforms.uStorm.value = stormFactor;
      // Lower sun elevation cleanly at sunset (dayBlend ~ 0.45), high sun at noon (dayBlend ~ 1)
      const sunElev = THREE.MathUtils.lerp(0.14, 0.78, THREE.MathUtils.clamp((dayBlend - 0.32) / 0.68, 0, 1));
      material.uniforms.uSunDir.value.set(-0.55, sunElev, -0.52).normalize();
    },
    dispose() {
      geo.dispose();
      material.dispose();
    },
  };
}

/* ============================================================================
 * ANIMATED 3D BIRD FLOCK SYSTEM (V-formations + circling park/countryside flocks)
 * ========================================================================== */

interface BirdAgent {
  group: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  orbitCenterX: number;
  orbitCenterZ: number;
  orbitRadius: number;
  altitude: number;
  angle: number;
  angularSpeed: number;
  flapPhase: number;
  flapFreq: number;
  glideTimer: number;
}

export interface BirdFlockRig {
  group: THREE.Group;
  update: (dt: number, elapsed: number, playerX: number, playerZ: number, stormFactor: number) => void;
  dispose: () => void;
}

export function createAnimatedBirdFlocks(scene: THREE.Scene): BirdFlockRig {
  const group = new THREE.Group();
  const bodyGeo = new THREE.ConeGeometry(0.14, 0.65, 5);
  bodyGeo.rotateX(Math.PI / 2);
  const wingGeo = new THREE.BoxGeometry(0.62, 0.04, 0.24);
  wingGeo.translate(0.31, 0, 0);

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.08 });
  const wingMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.75, metalness: 0.05 });

  const flockCenters: Array<{ x: number; z: number; radius: number; alt: number; count: number; speed: number }> = [
    { x: -135, z: 135, radius: 42, alt: 28, count: 6, speed: 0.36 }, // Old Rona / parks
    { x: 0, z: -20, radius: 55, alt: 42, count: 5, speed: -0.28 }, // Silk Grid towers
    { x: -165, z: 270, radius: 64, alt: 26, count: 7, speed: 0.34 }, // Paddy fields
    { x: -180, z: 365, radius: 52, alt: 32, count: 6, speed: -0.32 }, // Flood Control Dam
  ];

  const birds: BirdAgent[] = [];

  flockCenters.forEach((fc, fIdx) => {
    for (let i = 0; i < fc.count; i++) {
      const birdGroup = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, bodyMat);
      birdGroup.add(body);

      const leftWing = new THREE.Mesh(wingGeo, wingMat);
      leftWing.scale.x = -1;
      const rightWing = new THREE.Mesh(wingGeo, wingMat);
      birdGroup.add(leftWing, rightWing);

      const vOffsetAngle = i * 0.085 * (i % 2 === 0 ? 1 : -1);
      const radiusOffset = (i - fc.count * 0.5) * 2.6;
      const altOffset = (i % 3) * 1.4;

      group.add(birdGroup);
      birds.push({
        group: birdGroup,
        leftWing,
        rightWing,
        orbitCenterX: fc.x,
        orbitCenterZ: fc.z,
        orbitRadius: fc.radius + radiusOffset,
        altitude: fc.alt + altOffset,
        angle: fIdx * 1.5 + vOffsetAngle,
        angularSpeed: fc.speed,
        flapPhase: i * 1.1 + fIdx * 0.7,
        flapFreq: 6.2 + (i % 3) * 0.9,
        glideTimer: (i * 1.7) % 5,
      });
    }
  });

  scene.add(group);

  return {
    group,
    update(dt: number, elapsed: number, playerX: number, playerZ: number, stormFactor: number) {
      // Birds fly lower/fewer in severe storm, soar freely in clear & countryside
      group.visible = stormFactor < 0.92;
      if (!group.visible) return;

      for (let i = 0; i < birds.length; i++) {
        const b = birds[i];
        b.angle += b.angularSpeed * dt;
        const bx = b.orbitCenterX + Math.cos(b.angle) * b.orbitRadius;
        const bz = b.orbitCenterZ + Math.sin(b.angle) * b.orbitRadius;

        // Distance culling for smooth FPS
        const dSq = (bx - playerX) * (bx - playerX) + (bz - playerZ) * (bz - playerZ);
        if (dSq > 360 * 360) {
          b.group.visible = false;
          continue;
        }
        b.group.visible = true;

        const bob = Math.sin(elapsed * 1.4 + b.flapPhase) * 0.9;
        b.group.position.set(bx, b.altitude + bob, bz);

        // Tangent heading along orbit
        const tangentX = -Math.sin(b.angle) * Math.sign(b.angularSpeed);
        const tangentZ = Math.cos(b.angle) * Math.sign(b.angularSpeed);
        b.group.rotation.y = Math.atan2(tangentX, tangentZ);
        b.group.rotation.z = -Math.sign(b.angularSpeed) * 0.16;

        // Alternate flapping & gliding states
        const cycle = (elapsed + b.glideTimer) % 5.5;
        const isGliding = cycle > 3.6;
        const flapAngle = isGliding
          ? 0.08
          : Math.sin(elapsed * b.flapFreq + b.flapPhase) * 0.58;
        b.leftWing.rotation.z = -flapAngle;
        b.rightWing.rotation.z = flapAngle;
      }
    },
    dispose() {
      scene.remove(group);
      bodyGeo.dispose();
      wingGeo.dispose();
      bodyMat.dispose();
      wingMat.dispose();
    },
  };
}

/* ============================================================================
 * LIVING VEGETATION (Banyan, Coconut Palm, Gulmohar) & COUNTRYSIDE + DAM LANDMARK
 * ========================================================================== */

export function createCoconutPalm(height = 11.5, seed = 0): THREE.Group {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(((seed % 3) - 1) * 0.45, height * 0.35, 0.25),
    new THREE.Vector3(((seed % 3) - 1) * 0.9, height * 0.72, 0.15),
    new THREE.Vector3(((seed % 3) - 1) * 1.15, height, 0),
  ]);
  const trunkGeo = new THREE.TubeGeometry(curve, 8, 0.26, 6, false);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4f35, roughness: 0.92, metalness: 0.02 });
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.castShadow = true;
  g.add(trunk);

  const topPt = curve.getPoint(1);
  const crown = new THREE.Group();
  crown.position.copy(topPt);
  const frondMat = new THREE.MeshStandardMaterial({
    color: seed % 2 === 0 ? 0x2e7d32 : 0x388e3c,
    roughness: 0.72,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });
  const frondGeo = new THREE.ConeGeometry(0.65, 4.2, 4);
  frondGeo.scale(1, 1, 0.22);
  frondGeo.translate(0, 2.0, 0);

  for (let i = 0; i < 7; i++) {
    const frond = new THREE.Mesh(frondGeo, frondMat);
    const a = (i / 7) * Math.PI * 2 + seed * 0.3;
    frond.rotation.y = a;
    frond.rotation.z = 1.12 + (i % 2) * 0.16;
    crown.add(frond);
  }
  g.add(crown);
  g.userData.swayCrown = crown;
  g.userData.swayPhase = seed * 1.3;
  return g;
}

export function createGulmoharOrBanyanTree(isGulmohar: boolean, scale = 1.0, seed = 0): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x4e3b2d, roughness: 0.94 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.56 * scale, 3.6 * scale, 7), trunkMat);
  trunk.position.y = 1.8 * scale;
  trunk.castShadow = true;
  g.add(trunk);

  const canopy = new THREE.Group();
  canopy.position.y = 3.6 * scale;
  const leafColor = isGulmohar
    ? seed % 2 === 0
      ? 0xea580c
      : 0xdc2626
    : seed % 2 === 0
      ? 0x166534
      : 0x15803d;
  const leafMat = new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.82, metalness: 0.02 });
  const puffGeo = new THREE.IcosahedronGeometry(2.2 * scale, 1);

  const offsets: [number, number, number, number][] = [
    [0, 0.8, 0, 1.15],
    [1.6, 0.2, 0.7, 0.85],
    [-1.5, 0.3, -0.8, 0.9],
    [0.5, 0.1, -1.6, 0.8],
    [-0.9, 0.2, 1.4, 0.82],
  ];
  offsets.forEach(([ox, oy, oz, s]) => {
    const m = new THREE.Mesh(puffGeo, leafMat);
    m.position.set(ox * scale, oy * scale, oz * scale);
    m.scale.set(s * 1.18, s * 0.72, s * 1.12);
    canopy.add(m);
  });

  // Aerial roots for Banyan trees
  if (!isGulmohar) {
    const rootGeo = new THREE.CylinderGeometry(0.05, 0.08, 3.2 * scale, 4);
    for (let r = 0; r < 4; r++) {
      const a = (r / 4) * Math.PI * 2 + 0.4;
      const root = new THREE.Mesh(rootGeo, trunkMat);
      root.position.set(Math.cos(a) * 1.3 * scale, 1.6 * scale, Math.sin(a) * 1.3 * scale);
      g.add(root);
    }
  }

  g.add(canopy);
  g.userData.swayCrown = canopy;
  g.userData.swayPhase = seed * 0.9;
  return g;
}

/* ============================================================================
 * CONNECTED KARNATAKA COUNTRYSIDE CORRIDOR, FLOOD CONTROL DAM,
 * SHADY WARD WAREHOUSE #04, AND OLD RONA VISIBLE TRANSFORMATIONS
 * ========================================================================== */

export interface CampaignLandmarksRig {
  root: THREE.Group;
  damGates: THREE.Mesh[];
  spillwayWater: THREE.Mesh;
  clinicLights: THREE.PointLight[];
  clinicBeacons: THREE.Mesh[];
  shelterGroup: THREE.Group;
  swayTrees: THREE.Group[];
  setClinicsRestored: (count: number) => void;
  setSheltersRestored: (restored: boolean) => void;
  setDamOpened: (opened: boolean) => void;
  update: (dt: number, elapsed: number, windStrength: number) => void;
}

export const CAMPAIGN_COORDS = {
  STALLED_VAN: { x: -118, z: 126 }, // Act I M01 Old Rona stalled logistics van
  SHADY_VAULT_04: { x: 188, z: 184 }, // Act III M06 Shady Ward Warehouse #04 (#RN-4009)
  DR_KAVYA_CLINIC: { x: -132, z: 158 }, // Act III M07 & Act IV M08A Clinic #1
  CLINIC_2: { x: -162, z: 112 }, // Act IV M08A Clinic #2
  CLINIC_3: { x: -92, z: 152 }, // Act IV M08A Clinic #3
  PHARMA_DEPOT: { x: 86, z: 96 }, // Act IV M08A Wholesale Pharma Depot
  FLOOD_DAM: { x: -180, z: 368 }, // Act IV M08A Rona Outskirts Flood Control Dam
  APEX_HELIPAD_ENTRY: { x: 145, z: -133 }, // Act V M10 Rooftop Confrontation
};

export function buildCampaignWorldLandmarks(scene: THREE.Scene): CampaignLandmarksRig {
  const root = new THREE.Group();
  const swayTrees: THREE.Group[] = [];

  // 1. OLD RONA STALLED LOGISTICS VAN (M01)
  const vanGroup = new THREE.Group();
  vanGroup.position.set(CAMPAIGN_COORDS.STALLED_VAN.x, 0.04, CAMPAIGN_COORDS.STALLED_VAN.z);
  vanGroup.rotation.y = 0.42;
  const vanBody = new THREE.Mesh(
    new THREE.BoxGeometry(2.3, 2.0, 5.2),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.48, metalness: 0.25 })
  );
  vanBody.position.y = 1.35;
  vanBody.castShadow = true;
  const vanStripe = new THREE.Mesh(
    new THREE.BoxGeometry(2.34, 0.34, 4.9),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, emissive: 0x0369a1, emissiveIntensity: 0.35 })
  );
  vanStripe.position.y = 1.25;
  const hazardL = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.16, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 1.6 })
  );
  hazardL.position.set(-0.78, 0.95, 2.62);
  const hazardR = hazardL.clone();
  hazardR.position.x = 0.78;
  vanGroup.add(vanBody, vanStripe, hazardL, hazardR);
  root.add(vanGroup);

  // 2. SHADY WARD WAREHOUSE #04 (M06 — Physical Bearer-Bond Vault #RN-4009)
  const vaultGroup = new THREE.Group();
  vaultGroup.position.set(CAMPAIGN_COORDS.SHADY_VAULT_04.x, 0, CAMPAIGN_COORDS.SHADY_VAULT_04.z);
  const whMat = new THREE.MeshStandardMaterial({ color: 0x4a342a, roughness: 0.9, metalness: 0.18 });
  const rustRoofMat = new THREE.MeshStandardMaterial({ color: 0x5c3624, roughness: 0.85, metalness: 0.42 });
  const whMain = new THREE.Mesh(new THREE.BoxGeometry(16, 7.6, 13), whMat);
  whMain.position.y = 3.8;
  whMain.castShadow = true;
  whMain.receiveShadow = true;
  const whRoof = new THREE.Mesh(new THREE.BoxGeometry(16.8, 0.55, 13.8), rustRoofMat);
  whRoof.position.y = 7.8;
  const vaultDoor = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 3.6, 0.35),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.85 })
  );
  vaultDoor.position.set(0, 1.85, -6.58);
  const keypadGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.45, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 1.8 })
  );
  keypadGlow.position.set(2.1, 1.65, -6.62);
  vaultGroup.add(whMain, whRoof, vaultDoor, keypadGlow);
  root.add(vaultGroup);

  // 3. THREE OLD RONA FLOODED CLINICS (Visibly transform when medical supplies are delivered!)
  const clinicCoords = [
    CAMPAIGN_COORDS.DR_KAVYA_CLINIC,
    CAMPAIGN_COORDS.CLINIC_2,
    CAMPAIGN_COORDS.CLINIC_3,
  ];
  const clinicLights: THREE.PointLight[] = [];
  const clinicBeacons: THREE.Mesh[] = [];

  clinicCoords.forEach((cc) => {
    const cg = new THREE.Group();
    cg.position.set(cc.x, 0, cc.z);
    const base = new THREE.Mesh(
      new THREE.BoxGeometry(7.2, 3.6, 5.4),
      new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.82 })
    );
    base.position.y = 1.8;
    const crossH = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.36, 0.16),
      new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.4 })
    );
    crossH.position.set(0, 2.9, -2.75);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.5, 0.16), crossH.material);
    crossV.position.set(0, 2.9, -2.75);
    const beacon = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.32, 0.2, 12),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.5 })
    );
    beacon.position.set(0, 3.72, 0);
    const pt = new THREE.PointLight(0x10b981, 0, 20, 1.6);
    pt.position.set(0, 3.5, -3.5);
    cg.add(base, crossH, crossV, beacon, pt);
    root.add(cg);
    clinicLights.push(pt);
    clinicBeacons.push(beacon);
  });

  // 4. OLD RONA RESTORED SHELTERS, TARPS & GENERATORS (Visible only once funded in M08A)
  const shelterGroup = new THREE.Group();
  const tarpMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.52, metalness: 0.1 });
  const warmWinMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.4,
    roughness: 0.3,
  });
  const shelterSpots: [number, number][] = [
    [-148, 122],
    [-124, 144],
    [-156, 152],
    [-112, 162],
  ];
  shelterSpots.forEach(([sx, sz]) => {
    const sg = new THREE.Group();
    sg.position.set(sx, 0, sz);
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.18, 4.4), tarpMat);
    canopy.position.y = 3.1;
    canopy.rotation.z = 0.08;
    const gen = new THREE.Mesh(
      new THREE.BoxGeometry(1.1, 0.85, 0.7),
      new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.5, metalness: 0.45 })
    );
    gen.position.set(2.3, 0.45, 0);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), warmWinMat);
    lamp.position.set(0, 2.75, 0);
    const light = new THREE.PointLight(0xffd28a, 14, 18, 1.6);
    light.position.set(0, 2.6, 0);
    sg.add(canopy, gen, lamp, light);
    shelterGroup.add(sg);
  });
  shelterGroup.visible = false;
  root.add(shelterGroup);

  // 5. KARNATAKA-INSPIRED COUNTRYSIDE CORRIDOR (z: 210 -> 410, x: -300 -> -60)
  const countryGroup = new THREE.Group();

  // Emerald Paddy Fields (flanking the rural dirt road leading to the Dam)
  const paddyMatA = new THREE.MeshStandardMaterial({ color: 0x2e7d32, roughness: 0.88, metalness: 0.04 });
  const paddyMatB = new THREE.MeshStandardMaterial({ color: 0x3f8f29, roughness: 0.86, metalness: 0.05 });
  const waterPaddyMat = new THREE.MeshStandardMaterial({ color: 0x1d5b4c, roughness: 0.22, metalness: 0.4 });
  for (let row = 0; row < 5; row++) {
    const pz = 225 + row * 28;
    const leftField = new THREE.Mesh(new THREE.PlaneGeometry(66, 22), row % 2 === 0 ? paddyMatA : paddyMatB);
    leftField.rotation.x = -Math.PI / 2;
    leftField.position.set(-224, 0.08, pz);
    leftField.receiveShadow = true;

    const rightField = new THREE.Mesh(new THREE.PlaneGeometry(66, 22), row % 2 === 0 ? paddyMatB : waterPaddyMat);
    rightField.rotation.x = -Math.PI / 2;
    rightField.position.set(-136, 0.08, pz);
    rightField.receiveShadow = true;
    countryGroup.add(leftField, rightField);
  }

  // Rural Dirt Road connecting Old Rona (-180, 180) straight south to Flood Control Dam (-180, 368)
  const dirtRoadMat = new THREE.MeshStandardMaterial({ color: 0x7c5e42, roughness: 0.94, metalness: 0.02 });
  const dirtRoad = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 195), dirtRoadMat);
  dirtRoad.rotation.x = -Math.PI / 2;
  dirtRoad.position.set(-180, 0.09, 275);
  dirtRoad.receiveShadow = true;
  countryGroup.add(dirtRoad);

  // Coconut Plantation & Banyan / Gulmohar Trees lining the rural road
  for (let i = 0; i < 16; i++) {
    const tz = 205 + i * 10.5;
    const side = i % 2 === 0 ? -1 : 1;
    const palm = createCoconutPalm(10.5 + (i % 4) * 1.4, i);
    palm.position.set(-180 + side * (11.5 + (i % 3) * 3.5), 0.06, tz);
    countryGroup.add(palm);
    swayTrees.push(palm);

    if (i % 3 === 0) {
      const tree = createGulmoharOrBanyanTree(i % 2 === 0, 1.05, i);
      tree.position.set(-180 - side * 14.5, 0.06, tz + 4);
      countryGroup.add(tree);
      swayTrees.push(tree);
    }
  }

  // Distant Green Karnataka Hills behind the Dam
  const hillMat = new THREE.MeshStandardMaterial({ color: 0x1e4d36, roughness: 0.92, metalness: 0.02 });
  const hillSpecs: [number, number, number, number][] = [
    [-255, 445, 78, 38],
    [-175, 465, 92, 48],
    [-92, 448, 74, 34],
  ];
  hillSpecs.forEach(([hx, hz, hr, hh]) => {
    const hill = new THREE.Mesh(new THREE.ConeGeometry(hr, hh, 10), hillMat);
    hill.position.set(hx, hh * 0.42, hz);
    countryGroup.add(hill);
  });

  // 6. RONA OUTSKIRTS FLOOD CONTROL DAM (x: -180, z: 368)
  const damGroup = new THREE.Group();
  damGroup.position.set(CAMPAIGN_COORDS.FLOOD_DAM.x, 0, CAMPAIGN_COORDS.FLOOD_DAM.z);

  const damConcreteMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.82, metalness: 0.14 });
  const damWall = new THREE.Mesh(new THREE.BoxGeometry(68, 16, 12), damConcreteMat);
  damWall.position.set(0, 8, 12);
  damWall.castShadow = true;
  damWall.receiveShadow = true;
  damGroup.add(damWall);

  // Control Office Booth on left abutment
  const controlOffice = new THREE.Mesh(
    new THREE.BoxGeometry(10, 5.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.68, metalness: 0.25 })
  );
  controlOffice.position.set(-16, 2.6, 2);
  const controlScreen = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 1.4, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 1.4 })
  );
  controlScreen.position.set(-16, 3.0, -2.1);
  damGroup.add(controlOffice, controlScreen);

  // 3 Heavy Steel Spillway Floodgates (animate upward when opened!)
  const damGates: THREE.Mesh[] = [];
  const gateMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.82 });
  for (let g = -1; g <= 1; g++) {
    const gate = new THREE.Mesh(new THREE.BoxGeometry(8.5, 6.2, 1.2), gateMat);
    gate.position.set(g * 12, 3.1, 5.8);
    damGroup.add(gate);
    damGates.push(gate);
  }

  // Rushing Spillway Water Plume (scales up smoothly once gates open!)
  const spillwayMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.45,
    roughness: 0.15,
    metalness: 0.35,
    transparent: true,
    opacity: 0.82,
  });
  const spillwayWater = new THREE.Mesh(new THREE.PlaneGeometry(34, 42), spillwayMat);
  spillwayWater.rotation.x = -Math.PI / 2;
  spillwayWater.position.set(0, 0.28, -16);
  spillwayWater.visible = false;
  damGroup.add(spillwayWater);

  countryGroup.add(damGroup);
  root.add(countryGroup);

  // Also add iconic Banyan & Gulmohar trees inside core Old Rona & Civic Plaza parks
  const urbanTrees: Array<[number, number, boolean]> = [
    [-130, 118, false],
    [-156, 134, true],
    [-112, 146, false],
    [-138, -118, true],
    [-162, -138, false],
  ];
  urbanTrees.forEach(([tx, tz, isGul], idx) => {
    const t = createGulmoharOrBanyanTree(isGul, 0.92, idx + 4);
    t.position.set(tx, 0.05, tz);
    root.add(t);
    swayTrees.push(t);
  });

  scene.add(root);

  let damOpenTarget = 0;
  let damOpenCurrent = 0;

  return {
    root,
    damGates,
    spillwayWater,
    clinicLights,
    clinicBeacons,
    shelterGroup,
    swayTrees,
    setClinicsRestored(count: number) {
      clinicLights.forEach((lt, idx) => {
        const active = idx < count;
        lt.intensity = active ? 22 : 0;
        const bMat = clinicBeacons[idx].material as THREE.MeshStandardMaterial;
        bMat.color.setHex(active ? 0x10b981 : 0xf59e0b);
        bMat.emissive.setHex(active ? 0x10b981 : 0xf59e0b);
        bMat.emissiveIntensity = active ? 1.8 : 0.45;
      });
    },
    setSheltersRestored(restored: boolean) {
      shelterGroup.visible = restored;
    },
    setDamOpened(opened: boolean) {
      damOpenTarget = opened ? 1 : 0;
      if (opened) spillwayWater.visible = true;
    },
    update(dt: number, elapsed: number, windStrength: number) {
      // Gentle wind sway on Banyan, Gulmohar, and Coconut Palm crowns
      const amp = 0.025 + windStrength * 0.04;
      for (let i = 0; i < swayTrees.length; i++) {
        const t = swayTrees[i];
        const crown = t.userData.swayCrown as THREE.Object3D | undefined;
        const phase = (t.userData.swayPhase as number) || 0;
        if (crown) {
          crown.rotation.z = Math.sin(elapsed * 1.45 + phase) * amp;
          crown.rotation.x = Math.cos(elapsed * 1.1 + phase) * amp * 0.6;
        }
      }

      // Smoothly lift heavy Flood Control Dam spillway gates & animate rushing water
      if (Math.abs(damOpenCurrent - damOpenTarget) > 0.002) {
        damOpenCurrent = THREE.MathUtils.damp(damOpenCurrent, damOpenTarget, 1.8, dt);
        for (let i = 0; i < damGates.length; i++) {
          damGates[i].position.y = 3.1 + damOpenCurrent * 5.2;
        }
        spillwayWater.visible = damOpenCurrent > 0.08;
        spillwayWater.scale.set(1, 0.2 + damOpenCurrent * 0.85, 1);
      }
      if (spillwayWater.visible) {
        const mat = spillwayWater.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 0.42 + Math.sin(elapsed * 6.5) * 0.14;
      }
    },
  };
}
