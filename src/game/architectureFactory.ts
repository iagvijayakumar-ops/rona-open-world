import * as THREE from 'three';
import { CyberpunkBuildingStyle } from './cc0AssetLoader';
import { ProceduralTextures } from './proceduralAssets';

/* ============================================================================
 * ARCHITECTURAL CITY FACTORY — STEP-BACK SKYSCRAPERS, CURVED BOX-GIRDER
 * FLYOVERS ON TAPERED T-PILLARS & TUBE-GEOMETRY CURVED STREETLAMPS
 * Zero plain textured cubes — genuine 3D ledges, recessed curtain glass,
 * awnings, rooftop helipads/chillers/water tanks & extruded concrete viaducts.
 * ========================================================================== */

interface ArchMatCache {
  concreteDark: THREE.MeshStandardMaterial;
  concreteMid: THREE.MeshStandardMaterial;
  concreteWarm: THREE.MeshStandardMaterial;
  concreteLight: THREE.MeshStandardMaterial;
  concreteTerracotta: THREE.MeshStandardMaterial;
  concreteOchre: THREE.MeshStandardMaterial;
  concreteMint: THREE.MeshStandardMaterial;
  concreteSandstone: THREE.MeshStandardMaterial;
  concreteBrick: THREE.MeshStandardMaterial;
  concreteRust: THREE.MeshStandardMaterial;
  steelDark: THREE.MeshStandardMaterial;
  glassTechTeal: THREE.MeshStandardMaterial;
  glassTechCobalt: THREE.MeshStandardMaterial;
  glassTechBronze: THREE.MeshStandardMaterial;
  glassSilk: THREE.MeshStandardMaterial;
  glassCivic: THREE.MeshStandardMaterial;
  glassWarm: THREE.MeshStandardMaterial;
  awningCyan: THREE.MeshStandardMaterial;
  awningAmber: THREE.MeshStandardMaterial;
  awningMagenta: THREE.MeshStandardMaterial;
  awningSlate: THREE.MeshStandardMaterial;
  neonCyan: THREE.MeshStandardMaterial;
  neonMagenta: THREE.MeshStandardMaterial;
  neonAmber: THREE.MeshStandardMaterial;
  helipadMat: THREE.MeshStandardMaterial;
  heliLineMat: THREE.MeshStandardMaterial;
  waterTankMat: THREE.MeshStandardMaterial;
}

const matCacheMap = new WeakMap<ProceduralTextures, ArchMatCache>();

function getArchMaterials(textures: ProceduralTextures): ArchMatCache {
  const cached = matCacheMap.get(textures);
  if (cached) return cached;

  const mats: ArchMatCache = {
    concreteDark: new THREE.MeshStandardMaterial({
      color: 0x202736,
      map: textures.sidewalk,
      roughness: 0.84,
      metalness: 0.14,
    }),
    concreteMid: new THREE.MeshStandardMaterial({
      color: 0x333e50,
      map: textures.plasterWall,
      roughness: 0.8,
      metalness: 0.12,
    }),
    concreteWarm: new THREE.MeshStandardMaterial({
      color: 0x7a6552,
      map: textures.plasterWall,
      roughness: 0.88,
      metalness: 0.06,
    }),
    concreteLight: new THREE.MeshStandardMaterial({
      color: 0x737d8c,
      map: textures.plasterWall,
      roughness: 0.78,
      metalness: 0.14,
    }),
    // Silk Grid & Markets distinctive Indian urban facades
    concreteTerracotta: new THREE.MeshStandardMaterial({
      color: 0x9a4c36,
      map: textures.plasterWall,
      roughness: 0.88,
      metalness: 0.05,
    }),
    concreteOchre: new THREE.MeshStandardMaterial({
      color: 0xb08338,
      map: textures.plasterWall,
      roughness: 0.86,
      metalness: 0.05,
    }),
    concreteMint: new THREE.MeshStandardMaterial({
      color: 0x5c8478,
      map: textures.plasterWall,
      roughness: 0.86,
      metalness: 0.06,
    }),
    concreteSandstone: new THREE.MeshStandardMaterial({
      color: 0x998063,
      map: textures.plasterWall,
      roughness: 0.85,
      metalness: 0.06,
    }),
    // Shady Ward & Industrial weathered brick / rusted corrugated metal
    concreteBrick: new THREE.MeshStandardMaterial({
      color: 0x5d372c,
      map: textures.plasterWall,
      roughness: 0.92,
      metalness: 0.08,
    }),
    concreteRust: new THREE.MeshStandardMaterial({
      color: 0x4d3c34,
      map: textures.sidewalk,
      roughness: 0.78,
      metalness: 0.42,
    }),
    steelDark: new THREE.MeshStandardMaterial({
      color: 0x151a24,
      roughness: 0.42,
      metalness: 0.74,
    }),
    // Tech Sector reflective glass towers (Teal, Cobalt Blue, Smoked-Bronze)
    glassTechTeal: new THREE.MeshStandardMaterial({
      color: 0x134e5e,
      map: textures.glassTower,
      emissive: new THREE.Color(0x2dd4bf),
      emissiveMap: textures.glassTowerEmissive,
      emissiveIntensity: 0.78,
      roughness: 0.14,
      metalness: 0.82,
    }),
    glassTechCobalt: new THREE.MeshStandardMaterial({
      color: 0x1d3b6e,
      map: textures.glassTower,
      emissive: new THREE.Color(0x38bdf8),
      emissiveMap: textures.glassTowerEmissive,
      emissiveIntensity: 0.82,
      roughness: 0.14,
      metalness: 0.8,
    }),
    glassTechBronze: new THREE.MeshStandardMaterial({
      color: 0x4d3a2c,
      map: textures.glassTower,
      emissive: new THREE.Color(0xfbbf24),
      emissiveMap: textures.glassTowerEmissive,
      emissiveIntensity: 0.65,
      roughness: 0.16,
      metalness: 0.84,
    }),
    glassSilk: new THREE.MeshStandardMaterial({
      color: 0x243044,
      map: textures.silkFacade,
      emissive: new THREE.Color(0xf59e0b),
      emissiveMap: textures.silkFacadeEmissive,
      emissiveIntensity: 0.8,
      roughness: 0.18,
      metalness: 0.65,
    }),
    glassCivic: new THREE.MeshStandardMaterial({
      color: 0x3b485c,
      map: textures.civicFacade,
      emissive: new THREE.Color(0xfef3c7),
      emissiveMap: textures.silkFacadeEmissive,
      emissiveIntensity: 0.42,
      roughness: 0.22,
      metalness: 0.62,
    }),
    glassWarm: new THREE.MeshStandardMaterial({
      color: 0x453d34,
      map: textures.oldRonaFacade,
      emissive: new THREE.Color(0xfbbf24),
      emissiveMap: textures.silkFacadeEmissive,
      emissiveIntensity: 0.48,
      roughness: 0.28,
      metalness: 0.42,
    }),
    awningCyan: new THREE.MeshStandardMaterial({ color: 0x0e7490, roughness: 0.55, metalness: 0.2 }),
    awningAmber: new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.58, metalness: 0.15 }),
    awningMagenta: new THREE.MeshStandardMaterial({ color: 0x86198f, roughness: 0.55, metalness: 0.2 }),
    awningSlate: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.35 }),
    neonCyan: new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.3,
      roughness: 0.25,
    }),
    neonMagenta: new THREE.MeshStandardMaterial({
      color: 0xe879f9,
      emissive: 0xd946ef,
      emissiveIntensity: 1.25,
      roughness: 0.25,
    }),
    neonAmber: new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.15,
      roughness: 0.25,
    }),
    helipadMat: new THREE.MeshStandardMaterial({ color: 0x1e2532, roughness: 0.78, metalness: 0.12 }),
    heliLineMat: new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0xeab308,
      emissiveIntensity: 0.7,
      roughness: 0.4,
    }),
    waterTankMat: new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.52, metalness: 0.25 }),
  };

  matCacheMap.set(textures, mats);
  return mats;
}

let sharedAwningGeo: THREE.ExtrudeGeometry | null = null;
function getAwningGeo(): THREE.ExtrudeGeometry {
  if (!sharedAwningGeo) {
    const s = new THREE.Shape();
    s.moveTo(0, 0.42);
    s.lineTo(1.55, 0.08);
    s.lineTo(1.55, -0.06);
    s.lineTo(0, 0.22);
    s.closePath();
    sharedAwningGeo = new THREE.ExtrudeGeometry(s, {
      depth: 1.0,
      bevelEnabled: false,
    });
    sharedAwningGeo.translate(0, 0, -0.5);
  }
  return sharedAwningGeo;
}

/**
 * Creates a genuine multi-tier architectural skyscraper / commercial / civic /
 * industrial / residential building with protruding concrete floor ledges,
 * recessed reflective glass curtain walls, ground-floor shop awnings, corner
 * fins, vertical neon signage frames, and rooftop helipads / chillers / tanks.
 */
export function createArchitecturalBuilding(
  style: CyberpunkBuildingStyle,
  footprintW: number,
  footprintD: number,
  height: number,
  textures: ProceduralTextures,
  seed: number,
  lightweight = false
): THREE.Group {
  const g = new THREE.Group();
  const m = getArchMaterials(textures);

  const silkShells = [m.concreteTerracotta, m.concreteOchre, m.concreteMint, m.concreteSandstone];
  const oldRonaShells = [m.concreteWarm, m.concreteSandstone, m.concreteTerracotta, m.concreteMid];
  const industrialShells = [m.concreteBrick, m.concreteRust, m.concreteMid];
  const techGlassChoices = [m.glassTechTeal, m.glassTechCobalt, m.glassTechBronze];

  const shellMat =
    style === 'tech'
      ? m.concreteDark
      : style === 'civic'
        ? m.concreteLight
        : style === 'old_rona'
          ? oldRonaShells[Math.abs(seed) % oldRonaShells.length]
          : style === 'industrial'
            ? industrialShells[Math.abs(seed) % industrialShells.length]
            : silkShells[Math.abs(seed) % silkShells.length];
  const glassMat =
    style === 'tech'
      ? techGlassChoices[Math.abs(seed) % techGlassChoices.length]
      : style === 'civic'
        ? m.glassCivic
        : style === 'old_rona'
          ? m.glassWarm
          : m.glassSilk;
  const neonMat =
    style === 'tech'
      ? seed % 2 === 0
        ? m.neonCyan
        : m.neonMagenta
      : style === 'silk'
        ? seed % 3 === 0
          ? m.neonMagenta
          : seed % 3 === 1
            ? m.neonCyan
            : m.neonAmber
        : m.neonAmber;
  const awningMats = [m.awningCyan, m.awningAmber, m.awningMagenta, m.awningSlate];
  const awningMat = style === 'civic' || style === 'industrial' ? m.awningSlate : awningMats[Math.abs(seed) % awningMats.length];

  // 1. GROUND-FLOOR PODIUM & RETAIL STOREFRONT (0 -> podiumH)
  const podiumH = style === 'old_rona' ? 3.8 : style === 'industrial' ? 4.4 : 5.0;
  const podium = new THREE.Mesh(
    new THREE.BoxGeometry(footprintW, podiumH, footprintD),
    shellMat
  );
  podium.position.y = podiumH / 2;
  podium.castShadow = !lightweight;
  podium.receiveShadow = true;
  g.add(podium);

  // Recessed illuminated storefront glass band
  const shopGlass = new THREE.Mesh(
    new THREE.BoxGeometry(footprintW + 0.08, podiumH * 0.58, footprintD * 0.84),
    glassMat
  );
  shopGlass.position.y = podiumH * 0.44;
  g.add(shopGlass);
  const shopGlassZ = new THREE.Mesh(
    new THREE.BoxGeometry(footprintW * 0.84, podiumH * 0.58, footprintD + 0.08),
    glassMat
  );
  shopGlassZ.position.y = podiumH * 0.44;
  g.add(shopGlassZ);

  // Protruding podium cornice slab
  const podiumLedge = new THREE.Mesh(
    new THREE.BoxGeometry(footprintW + 0.72, 0.46, footprintD + 0.72),
    m.concreteLight
  );
  podiumLedge.position.y = podiumH;
  podiumLedge.receiveShadow = true;
  g.add(podiumLedge);

  // Ground-floor cantilevered shop awnings on front & back faces
  const awningGeo = getAwningGeo();
  for (const side of [-1, 1]) {
    const awning = new THREE.Mesh(awningGeo, awningMat);
    awning.scale.set(1, 1, footprintW * 0.72);
    awning.position.set(0, podiumH - 1.15, side * (footprintD / 2));
    awning.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    g.add(awning);
  }

  // 2. MULTI-TIER STEPPED TOWER / ARCHITECTURAL MASSING
  const tier1H =
    style === 'tech'
      ? Math.max(10, (height - podiumH) * 0.56)
      : style === 'silk'
        ? Math.max(8, (height - podiumH) * 0.68)
        : Math.max(6, height - podiumH);
  const t1W = footprintW * (style === 'industrial' ? 0.96 : 0.9);
  const t1D = footprintD * (style === 'industrial' ? 0.96 : 0.9);
  const t1BaseY = podiumH;

  // Recessed glass curtain-wall core for Tier 1
  const t1Glass = new THREE.Mesh(
    new THREE.BoxGeometry(t1W, tier1H, t1D),
    glassMat
  );
  t1Glass.position.y = t1BaseY + tier1H / 2;
  t1Glass.castShadow = !lightweight;
  t1Glass.receiveShadow = true;
  g.add(t1Glass);

  // Structural corner piers / concrete frame columns framing the recessed curtain wall
  const pierW = Math.max(1.1, t1W * 0.11);
  const pierCoords: [number, number][] = [
    [-t1W / 2 + pierW * 0.35, -t1D / 2 + pierW * 0.35],
    [t1W / 2 - pierW * 0.35, -t1D / 2 + pierW * 0.35],
    [-t1W / 2 + pierW * 0.35, t1D / 2 - pierW * 0.35],
    [t1W / 2 - pierW * 0.35, t1D / 2 - pierW * 0.35],
  ];
  const pierGeo = new THREE.BoxGeometry(pierW, tier1H + 0.3, pierW);
  for (const [px, pz] of pierCoords) {
    const pier = new THREE.Mesh(pierGeo, shellMat);
    pier.position.set(px, t1BaseY + tier1H / 2, pz);
    g.add(pier);
  }

  // Protruding horizontal concrete floor ledges / balcony slabs wrapping Tier 1
  const ledgeStep = lightweight ? 9.0 : style === 'old_rona' ? 3.8 : 6.2;
  const ledgeCount = Math.max(1, Math.floor(tier1H / ledgeStep));
  const ledgeGeo = new THREE.BoxGeometry(t1W + 0.78, 0.36, t1D + 0.78);
  for (let i = 1; i <= ledgeCount; i++) {
    const ly = t1BaseY + (i / (ledgeCount + 0.15)) * tier1H;
    const ledge = new THREE.Mesh(ledgeGeo, shellMat);
    ledge.position.y = ly;
    g.add(ledge);
  }

  let roofY = t1BaseY + tier1H;
  let roofW = t1W;
  let roofD = t1D;

  // Tier 2 step-back shaft (Tech skyscrapers, Silk Grid towers & Civic buildings)
  if ((style === 'tech' || style === 'silk' || style === 'civic') && height > 18) {
    const tier2H = Math.max(6, height - roofY);
    const shrink = style === 'civic' ? 0.72 : 0.76;
    const t2W = t1W * shrink;
    const t2D = t1D * shrink;

    const t2Glass = new THREE.Mesh(new THREE.BoxGeometry(t2W, tier2H, t2D), glassMat);
    t2Glass.position.y = roofY + tier2H / 2;
    t2Glass.castShadow = !lightweight;
    t2Glass.receiveShadow = true;
    g.add(t2Glass);

    // Step-back crown cornice + intermediate floor ledges
    const t2LedgeGeo = new THREE.BoxGeometry(t2W + 0.64, 0.34, t2D + 0.64);
    const t2Steps = lightweight ? 1 : Math.max(1, Math.floor(tier2H / 6.5));
    for (let i = 1; i <= t2Steps; i++) {
      const l = new THREE.Mesh(t2LedgeGeo, shellMat);
      l.position.y = roofY + (i / t2Steps) * tier2H;
      g.add(l);
    }

    // Sleek vertical corner fins on Tech & Civic towers
    if (!lightweight) {
      const finGeo = new THREE.BoxGeometry(0.45, tier2H + 0.6, 0.75);
      for (const sx of [-1, 1]) {
        const fin = new THREE.Mesh(finGeo, m.steelDark);
        fin.position.set(sx * (t2W / 2 + 0.12), roofY + tier2H / 2, t2D * 0.25);
        g.add(fin);
      }
    }

    // Architectural glowing neon trim strip on step-back shoulder (Tech / Silk only)
    if (style === 'tech' || style === 'silk') {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(t2W + 0.74, 0.16, t2D + 0.74), neonMat);
      trim.position.y = roofY + 0.18;
      g.add(trim);
    }

    roofY += tier2H;
    roofW = t2W;
    roofD = t2D;
  }

  // Tier 3 slender spire crown for tall Koramangala-9 megatowers
  if (style === 'tech' && height >= 44 && !lightweight) {
    const crownH = 6.5 + (seed % 3) * 2.2;
    const cW = roofW * 0.62;
    const cD = roofD * 0.62;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(cW, crownH, cD), glassMat);
    crown.position.y = roofY + crownH / 2;
    g.add(crown);

    const crownRim = new THREE.Mesh(new THREE.BoxGeometry(cW + 0.4, 0.22, cD + 0.4), neonMat);
    crownRim.position.y = roofY + crownH;
    g.add(crownRim);

    roofY += crownH;
    roofW = cW;
    roofD = cD;
  }

  // 3. ROOFTOP ARCHITECTURAL DETAILS (Parapet, Helipad, AC Chillers, Water Tanks, Masts)
  const parapet = new THREE.Mesh(
    new THREE.BoxGeometry(roofW + 0.5, 0.72, roofD + 0.5),
    shellMat
  );
  parapet.position.y = roofY + 0.36;
  g.add(parapet);

  if (style === 'tech' && !lightweight) {
    // Rooftop Helipad with yellow ring + H marking & telecom spire
    const padRadius = Math.min(roofW, roofD) * 0.34;
    if (padRadius >= 2.6) {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(padRadius, padRadius + 0.2, 0.28, 20), m.helipadMat);
      pad.position.y = roofY + 0.84;
      const ring = new THREE.Mesh(new THREE.RingGeometry(padRadius * 0.76, padRadius * 0.86, 24), m.heliLineMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = roofY + 1.0;
      const hBarL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, padRadius * 0.78), m.heliLineMat);
      hBarL.position.set(-padRadius * 0.25, roofY + 1.0, 0);
      const hBarR = hBarL.clone();
      hBarR.position.x = padRadius * 0.25;
      const hCross = new THREE.Mesh(new THREE.BoxGeometry(padRadius * 0.52, 0.04, 0.28), m.heliLineMat);
      hCross.position.set(0, roofY + 1.0, 0);
      g.add(pad, ring, hBarL, hBarR, hCross);
    }
    const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.24, 9.5, 8), m.steelDark);
    spire.position.set(roofW * 0.34, roofY + 5.1, -roofD * 0.34);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 8), neonMat);
    beacon.position.set(roofW * 0.34, roofY + 9.9, -roofD * 0.34);
    g.add(spire, beacon);
  } else if (style === 'civic') {
    // Sculpted stepped Secretariat dome crown
    const domeBase = new THREE.Mesh(
      new THREE.CylinderGeometry(roofW * 0.28, roofW * 0.34, 1.8, 16),
      m.concreteLight
    );
    domeBase.position.y = roofY + 1.5;
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(roofW * 0.27, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
      m.concreteLight
    );
    dome.position.y = roofY + 2.3;
    const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.16, 3.2, 8), m.neonAmber);
    finial.position.y = roofY + 2.3 + roofW * 0.27 + 1.2;
    g.add(domeBase, dome, finial);
  } else if (style === 'industrial') {
    // Industrial sawtooth roof monitor + twin cylindrical exhaust silos
    const monitor = new THREE.Mesh(new THREE.BoxGeometry(roofW * 0.72, 2.2, roofD * 0.44), m.steelDark);
    monitor.position.y = roofY + 1.6;
    g.add(monitor);
    for (const sx of [-1, 1]) {
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 4.4, 12), m.steelDark);
      stack.position.set(sx * roofW * 0.26, roofY + 2.6, roofD * 0.26);
      g.add(stack);
    }
  } else {
    // Bengaluru rooftop AC chiller boxes + iconic cylindrical overhead water tanks
    const acBox = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.35, 2.1), m.steelDark);
    acBox.position.set(-roofW * 0.22, roofY + 1.3, -roofD * 0.18);
    g.add(acBox);

    const tank1 = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 1.85, 12), m.waterTankMat);
    tank1.position.set(roofW * 0.24, roofY + 1.55, roofD * 0.18);
    g.add(tank1);
    if (!lightweight) {
      const tank2 = tank1.clone();
      tank2.position.set(roofW * 0.24 - 2.0, roofY + 1.55, roofD * 0.18);
      g.add(tank2);
    }
  }

  // Vertical architectural neon signage rail on Silk Grid & Tech corners
  if ((style === 'silk' || style === 'tech') && !lightweight && seed % 2 === 0) {
    const railH = Math.min(tier1H * 0.75, 12);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.32, railH, 0.9), m.steelDark);
    frame.position.set(t1W / 2 + 0.55, podiumH + railH / 2 + 1.6, t1D * 0.34);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.38, railH - 0.6, 0.22), neonMat);
    strip.position.set(t1W / 2 + 0.58, podiumH + railH / 2 + 1.6, t1D * 0.34);
    g.add(frame, strip);
  }

  return g;
}

/* ============================================================================
 * CURVED TUBE-GEOMETRY STREETLAMP (Tapered Pole + Curved Gooseneck Arm + LED)
 * ========================================================================== */

let cachedLampGeos: {
  base: THREE.CylinderGeometry;
  pole: THREE.CylinderGeometry;
  arm: THREE.TubeGeometry;
  head: THREE.BoxGeometry;
  bulb: THREE.BoxGeometry;
  poleMat: THREE.MeshStandardMaterial;
  headMat: THREE.MeshStandardMaterial;
} | null = null;

function getLampResources() {
  if (!cachedLampGeos) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 7.6, 0),
      new THREE.Vector3(0, 8.75, 0.45),
      new THREE.Vector3(0, 9.25, 1.55),
      new THREE.Vector3(0, 9.15, 2.75),
    ]);
    cachedLampGeos = {
      base: new THREE.CylinderGeometry(0.22, 0.34, 0.72, 8),
      pole: new THREE.CylinderGeometry(0.095, 0.17, 7.4, 10),
      arm: new THREE.TubeGeometry(curve, 14, 0.072, 8, false),
      head: new THREE.BoxGeometry(0.46, 0.16, 0.92),
      bulb: new THREE.BoxGeometry(0.34, 0.06, 0.72),
      poleMat: new THREE.MeshStandardMaterial({
        color: 0x1e2532,
        roughness: 0.42,
        metalness: 0.76,
      }),
      headMat: new THREE.MeshStandardMaterial({
        color: 0x2a3342,
        roughness: 0.35,
        metalness: 0.78,
      }),
    };
  }
  return cachedLampGeos;
}

const lampBulbMats: Record<number, THREE.MeshStandardMaterial> = {};
function getLampBulbMat(colorHex: number): THREE.MeshStandardMaterial {
  if (!lampBulbMats[colorHex]) {
    lampBulbMats[colorHex] = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: colorHex,
      emissiveIntensity: 1.65,
      roughness: 0.2,
    });
  }
  return lampBulbMats[colorHex];
}

export function createCurvedStreetLamp(accentHex = 0xfef08a): THREE.Group {
  const g = new THREE.Group();
  const r = getLampResources();

  const base = new THREE.Mesh(r.base, r.poleMat);
  base.position.y = 0.36;
  const pole = new THREE.Mesh(r.pole, r.poleMat);
  pole.position.y = 4.15;
  pole.castShadow = true;
  const arm = new THREE.Mesh(r.arm, r.poleMat);
  const head = new THREE.Mesh(r.head, r.headMat);
  head.position.set(0, 9.12, 2.86);
  const bulb = new THREE.Mesh(r.bulb, getLampBulbMat(accentHex));
  bulb.position.set(0, 9.02, 2.86);

  g.add(base, pole, arm, head, bulb);
  return g;
}

/* ============================================================================
 * CURVED ELEVATED BOX-GIRDER FLYOVER ON TAPERED T-SHAPED SUPPORT PILLARS
 * ========================================================================== */

function createTaperedTPillar(
  concreteMat: THREE.MeshStandardMaterial,
  darkMat: THREE.MeshStandardMaterial,
  deckBottomY: number
): THREE.Group {
  const g = new THREE.Group();

  // Heavy chamfered plinth base
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.0, 3.6), darkMat);
  plinth.position.y = 0.5;
  plinth.receiveShadow = true;
  g.add(plinth);

  // Extruded tapered T-shaped pier silhouette (column + flared hammerhead cap)
  const capTop = deckBottomY + 0.15;
  const capShoulder = deckBottomY - 1.75;
  const tShape = new THREE.Shape();
  tShape.moveTo(-1.15, 0.9);
  tShape.lineTo(-0.88, capShoulder - 0.5);
  tShape.lineTo(-5.6, capShoulder + 0.45);
  tShape.lineTo(-5.8, capTop);
  tShape.lineTo(5.8, capTop);
  tShape.lineTo(5.6, capShoulder + 0.45);
  tShape.lineTo(0.88, capShoulder - 0.5);
  tShape.lineTo(1.15, 0.9);
  tShape.closePath();

  const tGeo = new THREE.ExtrudeGeometry(tShape, {
    depth: 1.9,
    bevelEnabled: true,
    bevelThickness: 0.14,
    bevelSize: 0.12,
    bevelSegments: 2,
  });
  tGeo.translate(0, 0, -0.95);
  const tMesh = new THREE.Mesh(tGeo, concreteMat);
  // Orient wide T-cap across Z (perpendicular to X-running viaduct)
  tMesh.rotation.y = Math.PI / 2;
  tMesh.castShadow = true;
  tMesh.receiveShadow = true;
  g.add(tMesh);

  return g;
}

/**
 * Builds the elevated RONA Hyper-Metro / Highway Viaduct at z ≈ -60 with:
 * - Graceful sweeping S-curve CatmullRom path + sloping approach ramps
 * - Extruded trapezoidal box-girder deck + raised concrete crash barriers
 * - Tapered T-shaped concrete support pillars placed between cross-avenues
 * - Integrated curved TubeGeometry highway streetlamps along the deck
 */
export function createCurvedElevatedFlyover(textures: ProceduralTextures): THREE.Group {
  const group = new THREE.Group();
  const m = getArchMaterials(textures);

  const deckY = 9.4;
  const flyoverZ = -60;

  // Gentle sweeping curved viaduct centerline staying well clear of z=-30 and z=-90 blocks
  const controlPts: THREE.Vector3[] = [];
  const xCoords = [-196, -165, -120, -60, 0, 60, 120, 165, 196];
  xCoords.forEach((x) => {
    const t = (x + 196) / 392;
    const zCurve = flyoverZ + Math.sin(t * Math.PI * 2) * 3.4;
    // Sloping approach ramps at far west/east ends, elevated flat deck across core city
    let y = deckY;
    if (x <= -190 || x >= 190) y = 0.9;
    else if (x <= -165 || x >= 165) y = deckY * 0.72;
    controlPts.push(new THREE.Vector3(x, y, zCurve));
  });
  const curve = new THREE.CatmullRomCurve3(controlPts, false, 'catmullrom', 0.45);

  const asphaltMat = new THREE.MeshStandardMaterial({
    map: textures.asphalt,
    roughnessMap: textures.asphaltRoughness,
    roughness: 0.82,
    metalness: 0.16,
  });

  // Build segmented smooth box-girder + crash-barrier + asphalt deck along the curve
  // (Segmenting along Frenet-free world-up frames guarantees ZERO twist on the road deck!)
  const segments = 46;
  const deckW = 12.6;
  const girderH = 1.65;
  const barrierH = 1.05;

  const boxGirderShape = new THREE.Shape();
  // Cross-section in local (Z-width, Y-height): trapezoidal box girder + overhanging deck + barriers
  boxGirderShape.moveTo(-3.8, -girderH);
  boxGirderShape.lineTo(3.8, -girderH);
  boxGirderShape.lineTo(6.3, -0.35);
  boxGirderShape.lineTo(6.3, barrierH);
  boxGirderShape.lineTo(5.78, barrierH);
  boxGirderShape.lineTo(5.68, 0.05);
  boxGirderShape.lineTo(-5.68, 0.05);
  boxGirderShape.lineTo(-5.78, barrierH);
  boxGirderShape.lineTo(-6.3, barrierH);
  boxGirderShape.lineTo(-6.3, -0.35);
  boxGirderShape.closePath();

  const worldUp = new THREE.Vector3(0, 1, 0);
  const segLenPad = 1.04;

  for (let i = 0; i < segments; i++) {
    const t0 = i / segments;
    const t1 = (i + 1) / segments;
    const p0 = curve.getPointAt(t0);
    const p1 = curve.getPointAt(t1);
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    const dir = p1.clone().sub(p0);
    const len = dir.length();
    dir.normalize();

    const right = new THREE.Vector3().crossVectors(worldUp, dir).normalize();
    const trueUp = new THREE.Vector3().crossVectors(dir, right).normalize();
    const basis = new THREE.Matrix4().makeBasis(right, trueUp, dir);

    const segGeo = new THREE.ExtrudeGeometry(boxGirderShape, {
      depth: len * segLenPad,
      bevelEnabled: false,
    });
    segGeo.translate(0, 0, -(len * segLenPad) / 2);

    const segMesh = new THREE.Mesh(segGeo, m.concreteMid);
    segMesh.position.copy(mid);
    segMesh.setRotationFromMatrix(basis);
    segMesh.castShadow = true;
    segMesh.receiveShadow = true;
    group.add(segMesh);

    // Dark wet-asphalt roadway ribbon nested cleanly inside the crash barriers
    const roadMesh = new THREE.Mesh(
      new THREE.BoxGeometry(deckW - 1.32, 0.14, len * segLenPad),
      asphaltMat
    );
    roadMesh.position.copy(mid).addScaledVector(trueUp, 0.08);
    roadMesh.setRotationFromMatrix(basis);
    roadMesh.receiveShadow = true;
    group.add(roadMesh);

    // Subtle under-deck architectural cyan/amber edge strip
    if (i % 2 === 0 && mid.y > 6.5) {
      const stripMat = i % 4 === 0 ? m.neonCyan : m.neonAmber;
      for (const side of [-1, 1]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, len * 0.92), stripMat);
        rail.position
          .copy(mid)
          .addScaledVector(right, side * 6.32)
          .addScaledVector(trueUp, -0.22);
        rail.setRotationFromMatrix(basis);
        group.add(rail);
      }
    }

    // Overhead curved highway streetlamps along the viaduct barriers
    if (i > 4 && i < segments - 4 && i % 5 === 0) {
      const lamp = createCurvedStreetLamp(0x67e8f9);
      lamp.scale.setScalar(0.76);
      lamp.position
        .copy(mid)
        .addScaledVector(right, -6.02)
        .addScaledVector(trueUp, barrierH - 0.1);
      // Point gooseneck arm inward over the elevated road deck
      lamp.rotation.y = Math.atan2(right.x, right.z);
      group.add(lamp);
    }
  }

  // Tapered T-shaped concrete support pillars placed between the 60m cross-avenues
  // (Road coords are -180, -120, -60, 0, 60, 120, 180 -> pillars at -150, -90, -30, 30, 90, 150 stay 100% clear of traffic!)
  const pillarTs = [0.12, 0.27, 0.42, 0.58, 0.73, 0.88];
  pillarTs.forEach((t) => {
    const pt = curve.getPointAt(t);
    const tangent = curve.getTangentAt(t);
    const deckBottomY = Math.max(3.0, pt.y - girderH);
    const pillar = createTaperedTPillar(m.concreteLight, m.concreteDark, deckBottomY);
    pillar.position.set(pt.x, 0, pt.z);
    pillar.rotation.y = Math.atan2(-tangent.z, tangent.x);
    group.add(pillar);
  });

  return group;
}
