import * as THREE from 'three';
import {
  CC0AssetBank,
  cloneCyberpunkFoliage,
  cloneStaticGLB,
  createStreetVendorStall,
  CyberpunkBuildingStyle,
} from './cc0AssetLoader';
import { createArchitecturalBuilding, createCurvedStreetLamp } from './architectureFactory';
import { ProceduralTextures, SimpleInteriorRig } from './proceduralAssets';
import { InteriorId } from '../data/gameData';

export const CHUNK_SIZE = 120;
export const CHUNK_GRID_RADIUS = 2; // 5x5 = 25 active chunks centered on player

export interface ChunkBuildingCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  height: number;
}

interface FloodTreeRef {
  mesh: THREE.Object3D;
  baseX: number;
  baseZ: number;
  baseRotY: number;
  phase: number;
  driftDir: number;
}

interface FloodBuildingRef {
  mesh: THREE.Object3D;
  baseY: number;
  tiltSign: number;
  phase: number;
}

interface ActiveChunk {
  key: string;
  cx: number;
  cz: number;
  group: THREE.Group;
  colliders: ChunkBuildingCollider[];
  floodTrees: FloodTreeRef[];
  floodBuildings: FloodBuildingRef[];
}

function hash2D(cx: number, cz: number, salt = 0): number {
  let n = Math.imul(cx, 374761393) + Math.imul(cz, 668265263) + Math.imul(salt, 1442695041);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return (n ^ (n >>> 16)) >>> 0;
}

export type ProceduralDistrictTheme = 'tech' | 'silk' | 'civic' | 'old_rona' | 'industrial';

export function getInfiniteDistrictInfo(x: number, z: number): { name: string; theme: ProceduralDistrictTheme } {
  // Core 5 iconic RONA districts within [-190, 190]
  if (Math.abs(x) <= 190 && Math.abs(z) <= 190) {
    if (Math.abs(x) < 75 && Math.abs(z) < 75) return { name: 'Silk Grid', theme: 'silk' };
    if (x >= 75 && z <= -75) return { name: 'Koramangala-9', theme: 'tech' };
    if (x <= -75 && z <= -75) return { name: 'Civic Plaza', theme: 'civic' };
    if (x >= 75 && z >= 75) return { name: 'Dockside', theme: 'industrial' };
    if (x <= -75 && z >= 75) return { name: 'Old Rona', theme: 'old_rona' };
    if (z < 0) return { name: 'Flyover Corridor', theme: 'tech' };
    return { name: 'Silk Grid South', theme: 'silk' };
  }

  // Infinite deterministic outer districts based on chunk coordinates
  const cx = Math.round(x / CHUNK_SIZE);
  const cz = Math.round(z / CHUNK_SIZE);
  const h = hash2D(cx, cz, 19) % 5;

  if (x >= 180 && z <= 0) {
    return h % 2 === 0
      ? { name: 'Tech Sector North', theme: 'tech' }
      : { name: 'Koramangala Ring', theme: 'tech' };
  }
  if (x >= 180 && z > 0) {
    return h % 2 === 0
      ? { name: 'Dockside Harbor Grid', theme: 'industrial' }
      : { name: 'East Canal Logistics', theme: 'industrial' };
  }
  if (x <= -180 && z <= 0) {
    return h % 2 === 0
      ? { name: 'Political District', theme: 'civic' }
      : { name: 'Secretariat Annex', theme: 'civic' };
  }
  if (x <= -180 && z > 0) {
    return h % 2 === 0
      ? { name: 'Old Rona Quarters', theme: 'old_rona' }
      : { name: 'Monsoon Ward West', theme: 'old_rona' };
  }

  const fallbackNames: [string, ProceduralDistrictTheme][] = [
    ['Silk Grid Outer', 'silk'],
    ['Neo-Tech Avenue', 'tech'],
    ['Civic Ring Road', 'civic'],
    ['Old Rona Outskirts', 'old_rona'],
    ['Port Freight Belt', 'industrial'],
  ];
  const pick = fallbackNames[h];
  return { name: pick[0], theme: pick[1] };
}

/**
 * Deterministic ground-height lookup across infinite RONA city grid.
 * Roads sit at y = 0.035, raised sidewalks at y = 0.05 (imperceptible smooth step, zero sinking/floating).
 */
export function getInfiniteGroundHeightAt(x: number, z: number): number {
  const rx = Math.abs(((x + 30) % 60 + 60) % 60 - 30);
  const rz = Math.abs(((z + 30) % 60 + 60) % 60 - 30);
  // Road corridor is 14m wide (+/- 7m around every 60m road coordinate)
  if (rx <= 7.2 || rz <= 7.2) {
    return 0.035;
  }
  return 0.05;
}

/**
 * Infinite 5x5 Procedural City Chunk Manager (120m x 120m chunks).
 * Leaves the hand-crafted central 3x3 core ([-180..180]) intact while streaming
 * seamless avenues, sidewalks, CC0 buildings, streetlamps, trees, and billboards
 * infinitely in every direction around the player.
 */
export class WorldChunkManager {
  private scene: THREE.Scene;
  private textures: ProceduralTextures;
  private bank: CC0AssetBank | null = null;
  private activeChunks = new Map<string, ActiveChunk>();
  private allColliders: ChunkBuildingCollider[] = [];
  private lastCenterCx = Number.NaN;
  private lastCenterCz = Number.NaN;

  private chunkGridRadius = CHUNK_GRID_RADIUS;
  private chunksBuiltTotal = 0;
  private chunksDisposedTotal = 0;

  // Shared geometries & materials for zero-leak chunk streaming
  private chunkGroundGeo: THREE.PlaneGeometry;
  private roadZGeo: THREE.PlaneGeometry;
  private roadXGeo: THREE.PlaneGeometry;
  private sidewalkMat: THREE.MeshStandardMaterial;
  private roadMat: THREE.MeshStandardMaterial;
  private billboardGeo: THREE.PlaneGeometry;
  private billboardMats: THREE.MeshStandardMaterial[];
  private propBarrierGeo: THREE.BoxGeometry;
  private propConeGeo: THREE.ConeGeometry;
  private propKioskGeo: THREE.BoxGeometry;
  private propBarrierMat: THREE.MeshStandardMaterial;
  private propConeMat: THREE.MeshStandardMaterial;
  private propKioskMat: THREE.MeshStandardMaterial;
  private sharedGeos: Set<THREE.BufferGeometry>;
  private sharedMats: Set<THREE.Material>;

  private readonly treeKeys = ['tree_detailed', 'tree_detailed_dark', 'tree_oak', 'tree_oak_dark'];

  constructor(scene: THREE.Scene, textures: ProceduralTextures) {
    this.scene = scene;
    this.textures = textures;

    this.chunkGroundGeo = new THREE.PlaneGeometry(CHUNK_SIZE, CHUNK_SIZE);
    this.roadZGeo = new THREE.PlaneGeometry(14, CHUNK_SIZE);
    this.roadXGeo = new THREE.PlaneGeometry(CHUNK_SIZE, 14);
    this.billboardGeo = new THREE.PlaneGeometry(10.8, 4.8);
    this.propBarrierGeo = new THREE.BoxGeometry(3.2, 1.05, 0.45);
    this.propConeGeo = new THREE.ConeGeometry(0.28, 0.72, 6);
    this.propKioskGeo = new THREE.BoxGeometry(1.4, 2.35, 0.5);

    this.sidewalkMat = new THREE.MeshStandardMaterial({
      map: textures.sidewalk,
      roughness: 0.86,
      metalness: 0.08,
    });

    this.roadMat = new THREE.MeshStandardMaterial({
      map: textures.asphalt,
      roughnessMap: textures.asphaltRoughness,
      bumpMap: textures.asphaltBump,
      bumpScale: 0.03,
      emissive: new THREE.Color(0xffffff),
      emissiveMap: textures.asphaltEmissive,
      emissiveIntensity: 0.14,
      roughness: 0.92,
      metalness: 0.25,
      envMapIntensity: 1.25,
    });

    this.billboardMats = textures.billboards.map(
      (tex) =>
        new THREE.MeshStandardMaterial({
          map: tex,
          emissive: new THREE.Color(0xffffff),
          emissiveMap: tex,
          emissiveIntensity: 1.0,
          roughness: 0.32,
          side: THREE.DoubleSide,
        })
    );

    this.propBarrierMat = new THREE.MeshStandardMaterial({
      color: 0xd97706,
      roughness: 0.72,
      metalness: 0.15,
    });
    this.propConeMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0x9a3412,
      emissiveIntensity: 0.25,
      roughness: 0.55,
    });
    this.propKioskMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.55,
      roughness: 0.35,
      metalness: 0.65,
    });

    this.sharedGeos = new Set<THREE.BufferGeometry>([
      this.chunkGroundGeo,
      this.roadZGeo,
      this.roadXGeo,
      this.billboardGeo,
      this.propBarrierGeo,
      this.propConeGeo,
      this.propKioskGeo,
    ]);
    this.sharedMats = new Set<THREE.Material>([
      this.sidewalkMat,
      this.roadMat,
      this.propBarrierMat,
      this.propConeMat,
      this.propKioskMat,
      ...this.billboardMats,
    ]);
  }

  public setChunkRadius(radius: 1 | 2) {
    if (this.chunkGridRadius === radius) return;
    this.chunkGridRadius = radius;
    if (Number.isFinite(this.lastCenterCx) && Number.isFinite(this.lastCenterCz)) {
      this.update(this.lastCenterCx * CHUNK_SIZE, this.lastCenterCz * CHUNK_SIZE, true);
    }
  }

  public setAssetBank(bank: CC0AssetBank) {
    this.bank = bank;
    // Track GLB bank geometries/materials so chunk disposal never frees template bank assets
    const recordTemplate = (obj: THREE.Object3D | undefined) => {
      if (!obj) return;
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          if (mesh.geometry) this.sharedGeos.add(mesh.geometry);
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => this.sharedMats.add(m));
          } else if (mesh.material) {
            this.sharedMats.add(mesh.material);
          }
        }
      });
    };
    Object.values(bank.nature).forEach((gltf) => recordTemplate(gltf?.scene));
    Object.values(bank.buildings).forEach((gltf) => recordTemplate(gltf?.scene));

    const prevCx = this.lastCenterCx;
    const prevCz = this.lastCenterCz;
    this.clearAllChunks();
    if (Number.isFinite(prevCx) && Number.isFinite(prevCz)) {
      this.update(prevCx * CHUNK_SIZE, prevCz * CHUNK_SIZE, true);
    }
  }

  public setDaytimeBlend(dayFactor: number) {
    // Reduce emissive billboards & road glow gently during vivid daytime so city looks bright and sunlit
    this.roadMat.emissiveIntensity = THREE.MathUtils.lerp(0.22, 0.04, dayFactor);
    const bbEmissive = THREE.MathUtils.lerp(1.02, 0.24, dayFactor);
    for (let i = 0; i < this.billboardMats.length; i++) {
      this.billboardMats[i].emissiveIntensity = bbEmissive;
    }
    this.propKioskMat.emissiveIntensity = THREE.MathUtils.lerp(0.55, 0.16, dayFactor);
  }

  public update(playerX: number, playerZ: number, force = false): boolean {
    const centerCx = Math.round(playerX / CHUNK_SIZE);
    const centerCz = Math.round(playerZ / CHUNK_SIZE);

    if (!force && centerCx === this.lastCenterCx && centerCz === this.lastCenterCz) {
      return false;
    }
    this.lastCenterCx = centerCx;
    this.lastCenterCz = centerCz;

    const r = this.chunkGridRadius;
    const needed = new Set<string>();
    for (let dx = -r; dx <= r; dx++) {
      for (let dz = -r; dz <= r; dz++) {
        const cx = centerCx + dx;
        const cz = centerCz + dz;
        // Core 3x3 (|cx| <= 1 && |cz| <= 1) is the hand-crafted hero city [-180..180]
        if (Math.abs(cx) <= 1 && Math.abs(cz) <= 1) continue;
        const key = `${cx},${cz}`;
        needed.add(key);
        if (!this.activeChunks.has(key)) {
          const chunk = this.buildChunk(cx, cz);
          this.activeChunks.set(key, chunk);
          this.scene.add(chunk.group);
          this.chunksBuiltTotal++;
        }
      }
    }

    // Unload & properly dispose out-of-range chunks to prevent WebGL memory leaks
    for (const [key, chunk] of this.activeChunks.entries()) {
      if (!needed.has(key)) {
        this.scene.remove(chunk.group);
        this.disposeChunkGroup(chunk.group);
        this.activeChunks.delete(key);
        this.chunksDisposedTotal++;
      }
    }

    // Rebuild flat active collider array
    this.allColliders.length = 0;
    for (const chunk of this.activeChunks.values()) {
      for (let i = 0; i < chunk.colliders.length; i++) {
        this.allColliders.push(chunk.colliders[i]);
      }
    }
    return true;
  }

  public getActiveColliders(): ChunkBuildingCollider[] {
    return this.allColliders;
  }

  public getActiveChunkInfo(): {
    cx: number;
    cz: number;
    count: number;
    streamedCount: number;
    builtTotal: number;
    disposedTotal: number;
  } {
    const gridSpan = this.chunkGridRadius * 2 + 1;
    const totalSlots = gridSpan * gridSpan;
    return {
      cx: Number.isFinite(this.lastCenterCx) ? this.lastCenterCx : 0,
      cz: Number.isFinite(this.lastCenterCz) ? this.lastCenterCz : 0,
      count: Math.min(totalSlots, this.activeChunks.size + 9),
      streamedCount: this.activeChunks.size,
      builtTotal: this.chunksBuiltTotal,
      disposedTotal: this.chunksDisposedTotal,
    };
  }

  private disposeChunkGroup(group: THREE.Group) {
    const localGeos = new Set<THREE.BufferGeometry>();
    const localMats = new Set<THREE.Material>();
    group.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        if (mesh.geometry && !this.sharedGeos.has(mesh.geometry)) {
          localGeos.add(mesh.geometry);
        }
        if (Array.isArray(mesh.material)) {
          for (const m of mesh.material) {
            if (m && !this.sharedMats.has(m)) localMats.add(m);
          }
        } else if (mesh.material && !this.sharedMats.has(mesh.material)) {
          localMats.add(mesh.material);
        }
      }
    });
    localGeos.forEach((g) => g.dispose());
    localMats.forEach((m) => m.dispose());
  }

  private clearAllChunks() {
    for (const chunk of this.activeChunks.values()) {
      this.scene.remove(chunk.group);
      this.disposeChunkGroup(chunk.group);
      this.chunksDisposedTotal++;
    }
    this.activeChunks.clear();
    this.allColliders.length = 0;
    this.lastCenterCx = Number.NaN;
    this.lastCenterCz = Number.NaN;
  }

  private buildChunk(cx: number, cz: number): ActiveChunk {
    const group = new THREE.Group();
    const colliders: ChunkBuildingCollider[] = [];
    const floodTrees: FloodTreeRef[] = [];
    const floodBuildings: FloodBuildingRef[] = [];
    const baseX = cx * CHUNK_SIZE;
    const baseZ = cz * CHUNK_SIZE;
    group.position.set(baseX, 0, baseZ);

    // Sidewalk ground tile
    const ground = new THREE.Mesh(this.chunkGroundGeo, this.sidewalkMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    group.add(ground);

    // 2x2 internal road lines aligned seamlessly to 60m RONA avenue coordinates:
    // Center road (0) + outer border road (+60 or -60 depending on direction from origin)
    const localRoadXs = [0, cx >= 0 ? 60 : -60];
    const localRoadZs = [0, cz >= 0 ? 60 : -60];

    for (const rx of localRoadXs) {
      const rz = new THREE.Mesh(this.roadZGeo, this.roadMat);
      rz.rotation.x = -Math.PI / 2;
      rz.position.set(rx, 0.03, 0);
      rz.receiveShadow = true;
      group.add(rz);
    }
    for (const rzCoord of localRoadZs) {
      const rx = new THREE.Mesh(this.roadXGeo, this.roadMat);
      rx.rotation.x = -Math.PI / 2;
      rx.position.set(0, 0.035, rzCoord);
      rx.receiveShadow = true;
      group.add(rx);
    }

    // 4 city blocks per 120m chunk: local (-30,-30), (+30,-30), (-30,+30), (+30,+30)
    const { theme } = getInfiniteDistrictInfo(baseX, baseZ);
    const blockOffsets: [number, number][] = [
      [-30, -30],
      [30, -30],
      [-30, 30],
      [30, 30],
    ];

    blockOffsets.forEach(([ox, oz], bIdx) => {
      const seed = hash2D(cx * 2 + (ox > 0 ? 1 : 0), cz * 2 + (oz > 0 ? 1 : 0), bIdx + 3);
      const rot = ((seed % 4) * Math.PI) / 2;

      let style: CyberpunkBuildingStyle = 'silk';
      let halfFootprint = 11.5;
      let approxHeight = 24;

      if (theme === 'tech') {
        style = 'tech';
        const s = 16 + (seed % 4) * 2.6;
        halfFootprint = s * 0.65;
        approxHeight = 36 + (seed % 4) * 9;
      } else if (theme === 'civic') {
        style = 'civic';
        halfFootprint = 12.5;
        approxHeight = 22 + (seed % 3) * 4;
      } else if (theme === 'industrial') {
        style = 'industrial';
        halfFootprint = 13.0;
        approxHeight = 14 + (seed % 3) * 3;
      } else if (theme === 'old_rona') {
        style = 'old_rona';
        halfFootprint = 9.8;
        approxHeight = 11 + (seed % 3) * 3;
      } else {
        const useSky = seed % 3 === 0;
        style = useSky ? 'tech' : 'silk';
        halfFootprint = 11.5;
        approxHeight = useSky ? 36 + (seed % 3) * 6 : 22 + (seed % 4) * 3;
      }

      const building = createArchitecturalBuilding(
        style,
        halfFootprint * 2,
        halfFootprint * 2,
        approxHeight,
        this.textures,
        seed % 23,
        true
      );
      building.position.set(ox, 0, oz);
      building.rotation.y = rot;
      group.add(building);

      if ((theme === 'industrial' || theme === 'old_rona') && seed % 2 === 0) {
        floodBuildings.push({
          mesh: building,
          baseY: 0,
          tiltSign: seed % 4 < 2 ? 1 : -1,
          phase: (seed % 7) * 0.7,
        });
      }

      colliders.push({
        minX: baseX + ox - halfFootprint,
        maxX: baseX + ox + halfFootprint,
        minZ: baseZ + oz - halfFootprint,
        maxZ: baseZ + oz + halfFootprint,
        height: approxHeight,
      });

      // Occasional clean billboard on tech/silk buildings
      if ((theme === 'tech' || theme === 'silk') && seed % 3 === 0) {
        const sign = new THREE.Mesh(
          this.billboardGeo,
          this.billboardMats[seed % this.billboardMats.length]
        );
        sign.position.set(ox, Math.min(approxHeight - 5, 15), oz + halfFootprint + 0.65);
        group.add(sign);
      }
    });

    // Curved TubeGeometry streetlamp + occasional street stall at chunk center intersection
    const cSeed = hash2D(cx, cz, 77);
    const lamp = createCurvedStreetLamp(cSeed % 2 === 0 ? 0x67e8f9 : 0xfef08a);
    lamp.position.set(-8.4, 0, 26);
    lamp.rotation.y = Math.PI / 2;
    group.add(lamp);

    if (cSeed % 2 === 0) {
      const stall = createStreetVendorStall(cSeed % 4);
      stall.position.set(-11.4, 0, -22);
      stall.rotation.y = Math.PI / 2;
      group.add(stall);
    }

    // District-specific environmental storytelling props (using shared geometries/materials for zero GC/draw bloat)
    if (theme === 'industrial' || theme === 'old_rona') {
      // Flood-drainage hazard barrier & warning cones near canal curbs
      const barrier = new THREE.Mesh(this.propBarrierGeo, this.propBarrierMat);
      barrier.position.set(9.2, 0.56, 18);
      barrier.rotation.y = (cSeed % 3) * 0.14;
      group.add(barrier);
      for (let k = 0; k < 2; k++) {
        const cone = new THREE.Mesh(this.propConeGeo, this.propConeMat);
        cone.position.set(8.6 + k * 1.4, 0.39, 19.3);
        group.add(cone);
      }
    } else if (theme === 'civic') {
      // Cyber STF checkpoint barricade cones along Secretariat avenues
      for (let k = 0; k < 3; k++) {
        const cone = new THREE.Mesh(this.propConeGeo, this.propConeMat);
        cone.position.set(-8.2, 0.39, -12 + k * 2.2);
        group.add(cone);
      }
    } else {
      // Silk Grid / Tech Sector civic cyber-news & evidence info kiosk
      const kiosk = new THREE.Mesh(this.propKioskGeo, this.propKioskMat);
      kiosk.position.set(9.6, 1.22, -16);
      kiosk.rotation.y = -Math.PI / 2;
      group.add(kiosk);
    }

    if (this.bank) {
      const treeSpots: [number, number][] = [
        [10.5, -22],
        [-10.5, 22],
        [10.5, 42],
        [-10.5, -42],
        [46, 10.5],
        [-46, -10.5],
      ];
      const isLowLyingTheme = theme === 'industrial' || theme === 'old_rona';
      treeSpots.forEach(([tx, tz], tIdx) => {
        const tSeed = (cSeed + tIdx * 17) >>> 0;
        const tKey = this.treeKeys[tSeed % this.treeKeys.length];
        const tree = cloneCyberpunkFoliage(
          this.bank!.nature[tKey],
          5.4 + (tSeed % 3) * 1.0,
          this.textures,
          false,
          tSeed % 9
        );
        if (tree) {
          const rotY = (tSeed % 6) * 0.9;
          tree.position.set(tx, 0, tz);
          tree.rotation.y = rotY;
          group.add(tree);
          colliders.push({
            minX: baseX + tx - 0.78,
            maxX: baseX + tx + 0.78,
            minZ: baseZ + tz - 0.78,
            maxZ: baseZ + tz + 0.78,
            height: 4.5,
          });
          if (isLowLyingTheme || tIdx % 2 === 0) {
            floodTrees.push({
              mesh: tree,
              baseX: tx,
              baseZ: tz,
              baseRotY: rotY,
              phase: (tSeed % 11) * 0.57,
              driftDir: tSeed % 2 === 0 ? 1 : -1,
            });
          }
        }
      });
    }

    return {
      key: `${cx},${cz}`,
      cx,
      cz,
      group,
      colliders,
      floodTrees,
      floodBuildings,
    };
  }

  public updateFloodEffects(floodActive: boolean, floodDepthM: number, elapsedSec: number) {
    const submerged = floodActive && floodDepthM > 0.45;
    for (const chunk of this.activeChunks.values()) {
      for (let i = 0; i < chunk.floodTrees.length; i++) {
        const ft = chunk.floodTrees[i];
        if (submerged) {
          ft.mesh.rotation.z = 1.28 * ft.driftDir + Math.sin(elapsedSec * 1.3 + ft.phase) * 0.12;
          ft.mesh.rotation.x = Math.cos(elapsedSec * 1.1 + ft.phase) * 0.16;
          ft.mesh.rotation.y = ft.baseRotY + elapsedSec * 0.18 * ft.driftDir;
          ft.mesh.position.y = floodDepthM - 0.18 + Math.sin(elapsedSec * 1.9 + ft.phase) * 0.1;
          ft.mesh.position.x = ft.baseX + Math.sin(elapsedSec * 0.25 + ft.phase) * 3.2 * ft.driftDir;
          ft.mesh.position.z = ft.baseZ + Math.cos(elapsedSec * 0.22 + ft.phase) * 2.4;
        } else if (ft.mesh.rotation.z !== 0 || ft.mesh.position.y !== 0) {
          ft.mesh.rotation.set(0, ft.baseRotY, 0);
          ft.mesh.position.set(ft.baseX, 0, ft.baseZ);
        }
      }

      for (let i = 0; i < chunk.floodBuildings.length; i++) {
        const fb = chunk.floodBuildings[i];
        if (submerged) {
          fb.mesh.position.y = -0.65 - (fb.phase % 0.45);
          fb.mesh.rotation.z = fb.tiltSign * 0.085;
          fb.mesh.rotation.x = 0.045 * fb.tiltSign;
        } else if (fb.mesh.position.y !== fb.baseY) {
          fb.mesh.position.y = fb.baseY;
          fb.mesh.rotation.z = 0;
          fb.mesh.rotation.x = 0;
        }
      }
    }
  }

  public dispose() {
    this.clearAllChunks();
    this.chunkGroundGeo.dispose();
    this.roadZGeo.dispose();
    this.roadXGeo.dispose();
    this.billboardGeo.dispose();
    this.propBarrierGeo.dispose();
    this.propConeGeo.dispose();
    this.propKioskGeo.dispose();
    this.sidewalkMat.dispose();
    this.roadMat.dispose();
    this.propBarrierMat.dispose();
    this.propConeMat.dispose();
    this.propKioskMat.dispose();
    this.billboardMats.forEach((m) => m.dispose());
  }
}

/* ============================================================================
 * DAYTIME SKY CLOUDS GROUP (Smoothly fades in during Daytime Vivid mode)
 * ========================================================================== */

export interface DaytimeCloudsRig {
  group: THREE.Group;
  materials: THREE.MeshStandardMaterial[];
  update: (dt: number, dayBlend: number, followX: number, followZ: number) => void;
}

export function createDaytimeClouds(scene: THREE.Scene): DaytimeCloudsRig {
  const group = new THREE.Group();
  const materials: THREE.MeshStandardMaterial[] = [];

  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0xdbeafe,
    emissiveIntensity: 0.25,
    roughness: 0.95,
    metalness: 0.0,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  materials.push(cloudMat);

  const puffGeo = new THREE.SphereGeometry(1, 12, 10);
  const clusters: { mesh: THREE.Group; baseX: number; baseZ: number; speed: number }[] = [];

  for (let i = 0; i < 16; i++) {
    const cluster = new THREE.Group();
    const angle = (i / 16) * Math.PI * 2 + (i % 3) * 0.25;
    const dist = 160 + (i % 4) * 95;
    const bx = Math.cos(angle) * dist;
    const bz = Math.sin(angle) * dist;
    const by = 155 + (i % 5) * 22;

    const puffs = 3 + (i % 3);
    for (let p = 0; p < puffs; p++) {
      const m = new THREE.Mesh(puffGeo, cloudMat);
      const sx = 24 + ((i + p) % 4) * 9;
      const sy = 9 + (p % 2) * 5;
      const sz = 18 + ((i * 2 + p) % 3) * 8;
      m.scale.set(sx, sy, sz);
      m.position.set((p - 1) * 18, (p % 2) * 4, ((p % 3) - 1) * 8);
      cluster.add(m);
    }

    cluster.position.set(bx, by, bz);
    group.add(cluster);
    clusters.push({ mesh: cluster, baseX: bx, baseZ: bz, speed: 2.2 + (i % 4) * 0.7 });
  }

  group.visible = false;
  scene.add(group);

  let drift = 0;
  return {
    group,
    materials,
    update(dt: number, dayBlend: number, followX: number, followZ: number) {
      drift += dt;
      group.position.set(followX, 0, followZ);
      const op = THREE.MathUtils.clamp((dayBlend - 0.15) * 1.05, 0, 0.88);
      cloudMat.opacity = op;
      group.visible = op > 0.02;
      if (group.visible) {
        for (let i = 0; i < clusters.length; i++) {
          const c = clusters[i];
          c.mesh.position.x = ((c.baseX + drift * c.speed + 480) % 960) - 480;
        }
      }
    },
  };
}

/* ============================================================================
 * 7 ADDITIONAL ENTERABLE INTERIORS (Completing all 11 RONA Functional Locations)
 * ========================================================================== */

export type ExtraInteriorId =
  | 'CYBER_CAFE'
  | 'CHAI_TAPRI'
  | 'PAWN_SHOP'
  | 'MAYORS_OFFICE'
  | 'TREASURY'
  | 'POLICE_HQ'
  | 'GARAGE'
  | 'BAR_COPPER_STILL'
  | 'BAR_CYBER_TODDY'
  | 'BAR_VELVET_VAULT';

export interface ExtraInteriorConfig {
  id: ExtraInteriorId;
  origin: THREE.Vector3;
  doorPos: THREE.Vector3;
  exitPos: THREE.Vector3;
  doorLabel: string;
  ringColor: number;
  floorColor: number;
  wallColor: number;
  accentColor: number;
  lightColor: number;
  hotspotId: string;
  hotspotLabel: string;
  roomTitle: string;
}

export const EXTRA_INTERIOR_CONFIGS: ExtraInteriorConfig[] = [
  {
    id: 'CYBER_CAFE',
    origin: new THREE.Vector3(30, 82, -20),
    doorPos: new THREE.Vector3(18, 0, -24),
    exitPos: new THREE.Vector3(14, 0, -24),
    doorLabel: 'Enter Silk Grid Cyber Cafe (Terminal)',
    ringColor: 0x06b6d4,
    floorColor: 0x161b26,
    wallColor: 0x1e2536,
    accentColor: 0x22d3ee,
    lightColor: 0x67e8f9,
    hotspotId: 'cyber_cafe_terminal',
    hotspotLabel: 'Access Dark-Web Cyber-Deck Terminal',
    roomTitle: 'SILK GRID CYBER CAFE',
  },
  {
    id: 'CHAI_TAPRI',
    origin: new THREE.Vector3(-42, 82, 22),
    doorPos: new THREE.Vector3(-18, 0, 22),
    exitPos: new THREE.Vector3(-14, 0, 22),
    doorLabel: 'Enter Corner Chai Tapri (Intel & Heal)',
    ringColor: 0xf59e0b,
    floorColor: 0x2c251d,
    wallColor: 0x3b3127,
    accentColor: 0xfbbf24,
    lightColor: 0xffd28a,
    hotspotId: 'chai_tapri_counter',
    hotspotLabel: 'Order Cutting Chai (Restore HP + Street Rumor)',
    roomTitle: 'SHARMA CHAI TAPRI',
  },
  {
    id: 'PAWN_SHOP',
    origin: new THREE.Vector3(48, 82, 42),
    doorPos: new THREE.Vector3(44, 0, 20),
    exitPos: new THREE.Vector3(44, 0, 16),
    doorLabel: 'Enter Old Silk Pawn Shop (Fence Loot)',
    ringColor: 0x10b981,
    floorColor: 0x1e2420,
    wallColor: 0x28302b,
    accentColor: 0x34d399,
    lightColor: 0xfde68a,
    hotspotId: 'pawn_shop_fence',
    hotspotLabel: 'Sell Collected Intel & Cyber-Loot (+₹12,000)',
    roomTitle: 'SILK GRID PAWN & FENCE',
  },
  {
    id: 'MAYORS_OFFICE',
    origin: new THREE.Vector3(-150, 96, -150),
    doorPos: new THREE.Vector3(-145, 0, -133),
    exitPos: new THREE.Vector3(-145, 0, -129),
    doorLabel: 'Enter Mayor Shenoy’s Civic Office',
    ringColor: 0xd97706,
    floorColor: 0x2d241c,
    wallColor: 0x3f352b,
    accentColor: 0xf59e0b,
    lightColor: 0xffedd5,
    hotspotId: 'mayors_office_desk',
    hotspotLabel: 'Inspect Mayor Shenoy’s Flood Drain Dossier',
    roomTitle: 'CIVIC PLAZA · MAYOR’S CHAMBERS',
  },
  {
    id: 'TREASURY',
    origin: new THREE.Vector3(-90, 96, -150),
    doorPos: new THREE.Vector3(-88, 0, -135),
    exitPos: new THREE.Vector3(-88, 0, -131),
    doorLabel: 'Enter Rona Municipal Treasury',
    ringColor: 0xef4444,
    floorColor: 0x1a202c,
    wallColor: 0x242d3d,
    accentColor: 0xf87171,
    lightColor: 0xe2e8f0,
    hotspotId: 'treasury_console',
    hotspotLabel: 'Check Municipal Flood Escrow Ledger',
    roomTitle: 'RONA MUNICIPAL TREASURY',
  },
  {
    id: 'POLICE_HQ',
    origin: new THREE.Vector3(-90, 96, -30),
    doorPos: new THREE.Vector3(-76, 0, -30),
    exitPos: new THREE.Vector3(-72, 0, -30),
    doorLabel: 'Enter Rona Police & Cyber STF HQ',
    ringColor: 0x3b82f6,
    floorColor: 0x171d29,
    wallColor: 0x1e293b,
    accentColor: 0x60a5fa,
    lightColor: 0xbfdbfe,
    hotspotId: 'police_hq_desk',
    hotspotLabel: 'Check STF Wanted Dispatch / Clear Bail',
    roomTitle: 'RONA POLICE & CYBER STF HQ',
  },
  {
    id: 'GARAGE',
    origin: new THREE.Vector3(90, 96, -30),
    doorPos: new THREE.Vector3(76, 0, -30),
    exitPos: new THREE.Vector3(72, 0, -30),
    doorLabel: 'Enter Silk Grid Underground Garage',
    ringColor: 0x8b5cf6,
    floorColor: 0x1c1e24,
    wallColor: 0x262932,
    accentColor: 0xa78bfa,
    lightColor: 0xe2e8f0,
    hotspotId: 'garage_terminal',
    hotspotLabel: 'Open Vehicle Garage & Street Delivery',
    roomTitle: 'UNDERGROUND MOD GARAGE',
  },
  {
    id: 'BAR_COPPER_STILL',
    origin: new THREE.Vector3(114, 82, -108),
    doorPos: new THREE.Vector3(108, 0, -102),
    exitPos: new THREE.Vector3(104, 0, -102),
    doorLabel: 'Enter The Copper Still (Speakeasy Bar)',
    ringColor: 0xf59e0b,
    floorColor: 0x241811,
    wallColor: 0x332018,
    accentColor: 0xfbbf24,
    lightColor: 0xfde68a,
    hotspotId: 'bar_counter_copper',
    hotspotLabel: 'Order Drinks at Bar Counter (Ginger Fizz / Blackout Toddy)',
    roomTitle: 'THE COPPER STILL · SPEAKEASY',
  },
  {
    id: 'BAR_CYBER_TODDY',
    origin: new THREE.Vector3(30, 82, 54),
    doorPos: new THREE.Vector3(24, 0, 48),
    exitPos: new THREE.Vector3(20, 0, 48),
    doorLabel: 'Enter Cyber-Toddy Lounge (Neon Bar)',
    ringColor: 0xec4899,
    floorColor: 0x1b1226,
    wallColor: 0x261838,
    accentColor: 0xf472b6,
    lightColor: 0xfbcfe8,
    hotspotId: 'bar_counter_cyber',
    hotspotLabel: 'Order Drinks at Bar Counter (Ginger Fizz / Blackout Toddy)',
    roomTitle: 'CYBER-TODDY LOUNGE',
  },
  {
    id: 'BAR_VELVET_VAULT',
    origin: new THREE.Vector3(-114, 82, 84),
    doorPos: new THREE.Vector3(-108, 0, 78),
    exitPos: new THREE.Vector3(-104, 0, 78),
    doorLabel: 'Enter Velvet Vault (Old Rona Bar)',
    ringColor: 0xa855f7,
    floorColor: 0x1e1324,
    wallColor: 0x2c1b36,
    accentColor: 0xc084fc,
    lightColor: 0xe9d5ff,
    hotspotId: 'bar_counter_velvet',
    hotspotLabel: 'Order Drinks at Bar Counter (Ginger Fizz / Blackout Toddy)',
    roomTitle: 'VELVET VAULT SPEAKEASY',
  },
];

export function buildExtraInteriorRoom(
  cfg: ExtraInteriorConfig,
  bank?: CC0AssetBank | null
): SimpleInteriorRig {
  const root = new THREE.Group();
  root.position.copy(cfg.origin);

  const W = 12;
  const D = 10;
  const H = 4.2;

  const floorMat = new THREE.MeshStandardMaterial({ color: cfg.floorColor, roughness: 0.72, metalness: 0.14 });
  const wallMat = new THREE.MeshStandardMaterial({ color: cfg.wallColor, roughness: 0.85, metalness: 0.06 });
  const ceilMat = new THREE.MeshStandardMaterial({ color: 0x151924, roughness: 0.9 });
  const accentMat = new THREE.MeshStandardMaterial({
    color: cfg.accentColor,
    emissive: cfg.accentColor,
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });

  const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.25, D), floorMat);
  floor.position.y = -0.125;
  floor.receiveShadow = true;
  root.add(floor);

  const ceil = new THREE.Mesh(new THREE.BoxGeometry(W, 0.2, D), ceilMat);
  ceil.position.y = H;
  root.add(ceil);

  // 4 Walls
  const backW = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.25), wallMat);
  backW.position.set(0, H / 2, -D / 2);
  const frontW = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.25), wallMat);
  frontW.position.set(0, H / 2, D / 2);
  const leftW = new THREE.Mesh(new THREE.BoxGeometry(0.25, H, D), wallMat);
  leftW.position.set(-W / 2, H / 2, 0);
  const rightW = new THREE.Mesh(new THREE.BoxGeometry(0.25, H, D), wallMat);
  rightW.position.set(W / 2, H / 2, 0);
  root.add(backW, frontW, leftW, rightW);

  // Subtle accent trim strip along back wall
  const trim = new THREE.Mesh(new THREE.BoxGeometry(W - 1.2, 0.09, 0.08), accentMat);
  trim.position.set(0, 3.1, -D / 2 + 0.18);
  root.add(trim);

  // Exit door frame
  const exitDoor = new THREE.Mesh(
    new THREE.BoxGeometry(1.5, 2.5, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, metalness: 0.35 })
  );
  exitDoor.position.set(0, 1.25, D / 2 - 0.16);
  root.add(exitDoor);

  // Central focal counter / desk
  const desk = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 1.0, 1.15),
    new THREE.MeshStandardMaterial({ color: 0x2d3544, roughness: 0.62, metalness: 0.25 })
  );
  desk.position.set(0, 0.5, -2.5);
  desk.castShadow = true;
  desk.receiveShadow = true;
  root.add(desk);

  // Monitor / counter indicator
  const monitor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.62, 0.08), accentMat);
  monitor.position.set(0, 1.38, -2.65);
  root.add(monitor);

  // Add real CC0 interior furniture if loaded
  if (bank) {
    const chair = cloneStaticGLB(bank.interior['chairDesk'], 2.1);
    if (chair) {
      chair.position.set(0, 0, -3.5);
      root.add(chair);
    }
    const plant = cloneStaticGLB(bank.interior['pottedPlant'], 2.2);
    if (plant) {
      plant.position.set(-4.5, 0, -3.8);
      root.add(plant);
    }
    const sofa = cloneStaticGLB(bank.interior['loungeSofaLong'], 2.0);
    if (sofa) {
      sofa.position.set(4.1, 0, 0.8);
      sofa.rotation.y = -Math.PI / 2;
      root.add(sofa);
    }
  }

  // Warm/clean room lighting
  const pt = new THREE.PointLight(cfg.lightColor, 26, 22, 1.4);
  pt.position.set(0, 3.4, 0);
  root.add(pt);

  const spawnLocal = new THREE.Vector3(0, 0, 3.1);
  const exitLocal = new THREE.Vector3(0, 0, 4.1);
  const actionLocal = new THREE.Vector3(0, 0, -1.3);

  const bounds = {
    minX: -W / 2 + 0.75,
    maxX: W / 2 - 0.75,
    minZ: -D / 2 + 0.75,
    maxZ: D / 2 - 0.75,
  };

  return {
    group: root,
    origin: cfg.origin.clone(),
    bounds,
    spawnLocal,
    hotspots: [
      { id: cfg.hotspotId, label: cfg.hotspotLabel, localPos: actionLocal, radius: 2.3 },
      { id: 'EXIT_TO_CITY', label: `Exit ${cfg.roomTitle} to RONA Streets`, localPos: exitLocal, radius: 2.0 },
    ],
  };
}

export function isExtraInteriorId(id: InteriorId): id is ExtraInteriorId {
  return EXTRA_INTERIOR_CONFIGS.some((c) => c.id === id);
}
