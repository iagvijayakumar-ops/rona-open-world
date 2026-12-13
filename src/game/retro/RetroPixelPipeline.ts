import * as THREE from 'three';
import {
  clampRetroConfig,
  computeLowResDimensions,
  DEFAULT_RETRO_CONFIG,
  RetroCameraMode,
  RetroPixelConfig,
} from './retroConfig';
import { RetroCameraController } from './RetroCameraController';
import {
  createRetroFloodWaterMaterial,
  syncRetroFloodWaterPalette,
} from './RetroEnvironment';
import {
  resolveRetroAtmospherePalette,
  RetroAtmospherePalette,
} from './RetroPalette';
import {
  createOutlineCompositeMaterial,
  createRetroCelMaterial,
  createSharedCelUniforms,
  createUpscaleBlitMaterial,
  SharedRetroCelUniforms,
  syncSharedCelUniforms,
} from './retroShaders';

const _prevClearColor = new THREE.Color();

export interface RetroPipelineStatus {
  enabled: boolean;
  cameraMode: RetroCameraMode;
  qualityPreset: RetroPixelConfig['qualityPreset'];
  lowResWidth: number;
  lowResHeight: number;
  unitsPerPixel: number;
  swappedMeshCount: number;
  drawCalls: number;
  triangles: number;
  atmosphereId: RetroAtmospherePalette['id'];
  fallbackActive: boolean;
}

export interface RetroRenderContext {
  scene: THREE.Scene;
  perspectiveCamera: THREE.PerspectiveCamera;
  dt: number;
  elapsedSec: number;
  dayBlend: number;
  rainEnabled: boolean;
  floodStage: number;
  floodY?: number;
  vehiclePos?: { x: number; z: number } | null;
  vehicleSpeedMs?: number;
  playerPos?: THREE.Vector3;
  inInterior?: boolean;
  playerRoot?: THREE.Object3D;
  sunLight?: THREE.DirectionalLight;
  hemiLight?: THREE.HemisphereLight;
  floodMesh?: THREE.Mesh;
  skipOutlineObjects?: (THREE.Object3D | null | undefined)[];
}

/**
 * Modular, non-destructive 2.5D Retro Pixel-Art Rendering Pipeline for Three.js WebGL2.
 * Supports:
 *  - Native low-res offscreen framebuffer (180p / 240p / 270p / 360p, MSAA=0, NearestFilter)
 *  - Independent RetroCameraController (pixel-grid quantized angled OrthographicCamera) OR Original 3D Camera
 *  - 3-tone cel lighting with cool purple-blue shadows + Day/Sunset/Night/Rain/Flood palettes
 *  - 1-pixel Depth + Normal outlines (full 4-neighbor on MEDIUM/HIGH, simplified 2-tap on LOW)
 *  - Stylized 3-band pixel-art floodwater material swap (non-destructive)
 *  - Safe WebGL fallback if offscreen depth textures are unsupported
 */
export class RetroPixelPipeline {
  public readonly cameraController: RetroCameraController;

  private renderer: THREE.WebGLRenderer;
  private config: RetroPixelConfig;
  private viewportWidth: number;
  private viewportHeight: number;
  private lowW = 480;
  private lowH = 270;
  private fallbackActive = false;

  // Low-res offscreen render targets (0 MSAA, NearestFilter)
  private colorRT!: THREE.WebGLRenderTarget;
  private normalRT!: THREE.WebGLRenderTarget;
  private outlineRT!: THREE.WebGLRenderTarget;
  private useHalfFloat = false;

  // Fullscreen quad helpers
  private quadScene: THREE.Scene;
  private quadCamera: THREE.OrthographicCamera;
  private quadMesh: THREE.Mesh;
  private outlineMat: THREE.ShaderMaterial;
  private upscaleMat: THREE.ShaderMaterial;
  private normalOverrideMat: THREE.MeshNormalMaterial;

  // Stylized pixel floodwater swap
  private retroWaterMat: THREE.ShaderMaterial;
  private savedFloodMat: THREE.Material | THREE.Material[] | null = null;
  private swappedFloodMesh: THREE.Mesh | null = null;

  // Non-destructive material tracking & shared cel uniforms
  private sharedCelUniforms: SharedRetroCelUniforms;
  private celCacheRegular = new WeakMap<THREE.Material, THREE.Material>();
  private celCacheFadeable = new WeakMap<THREE.Material, THREE.Material>();
  private celCachePlayer = new WeakMap<THREE.Material, THREE.Material>();
  private originalMaterials = new Map<THREE.Mesh, THREE.Material | THREE.Material[]>();
  private celClonesCreated: THREE.Material[] = [];
  private materialScanTimer = 0;
  private trackedPlayerRoot: THREE.Object3D | null = null;

  // Saved original renderer state for lossless restore
  private savedShadowType: THREE.ShadowMapType;
  private savedShadowEnabled: boolean;
  private savedToneMapping: THREE.ToneMapping;
  private savedToneExposure: number;
  private savedPixelRatio: number;
  private retroStateApplied = false;

  // Diagnostics
  private lastDrawCalls = 0;
  private lastTriangles = 0;
  private lastAtmosphereId: RetroAtmospherePalette['id'] = 'night';

  constructor(
    renderer: THREE.WebGLRenderer,
    viewportWidth: number,
    viewportHeight: number,
    initial?: Partial<RetroPixelConfig>
  ) {
    this.renderer = renderer;
    this.viewportWidth = Math.max(1, viewportWidth);
    this.viewportHeight = Math.max(1, viewportHeight);
    this.config = clampRetroConfig({ ...DEFAULT_RETRO_CONFIG, ...initial });

    this.savedShadowType = renderer.shadowMap.type;
    this.savedShadowEnabled = renderer.shadowMap.enabled;
    this.savedToneMapping = renderer.toneMapping;
    this.savedToneExposure = renderer.toneMappingExposure;
    this.savedPixelRatio = renderer.getPixelRatio();

    const gl = renderer.getContext();
    this.useHalfFloat = Boolean(
      renderer.capabilities.isWebGL2 &&
        (gl.getExtension('EXT_color_buffer_half_float') || gl.getExtension('EXT_color_buffer_float'))
    );

    this.cameraController = new RetroCameraController();
    this.sharedCelUniforms = createSharedCelUniforms(this.config);
    this.outlineMat = createOutlineCompositeMaterial();
    this.upscaleMat = createUpscaleBlitMaterial();
    this.normalOverrideMat = new THREE.MeshNormalMaterial({ flatShading: false });
    this.normalOverrideMat.onBeforeCompile = (shader) => {
      shader.uniforms.uPlayerWorldPos = this.sharedCelUniforms.uPlayerWorldPos;
      shader.uniforms.uCameraWorldPos = this.sharedCelUniforms.uCameraWorldPos;
      shader.uniforms.uBuildingFadeEnabled = this.sharedCelUniforms.uBuildingFadeEnabled;
      shader.uniforms.uBuildingFadeRadius = this.sharedCelUniforms.uBuildingFadeRadius;
      shader.uniforms.uInInterior = this.sharedCelUniforms.uInInterior;

      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vNormWorldPos;`)
        .replace(
          '#include <worldpos_vertex>',
          `#include <worldpos_vertex>
          vec4 normWp = vec4( transformed, 1.0 );
          #ifdef USE_INSTANCING
            normWp = instanceMatrix * normWp;
          #endif
          vNormWorldPos = ( modelMatrix * normWp ).xyz;`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform vec3 uPlayerWorldPos;
          uniform vec3 uCameraWorldPos;
          uniform float uBuildingFadeEnabled;
          uniform float uBuildingFadeRadius;
          uniform float uInInterior;
          varying vec3 vNormWorldPos;
          float normBayer4x4(vec2 coord) {
            int x = int(mod(floor(coord.x), 4.0));
            int y = int(mod(floor(coord.y), 4.0));
            int idx = y * 4 + x;
            if (idx == 0) return 0.0 / 16.0;
            if (idx == 1) return 8.0 / 16.0;
            if (idx == 2) return 2.0 / 16.0;
            if (idx == 3) return 10.0 / 16.0;
            if (idx == 4) return 12.0 / 16.0;
            if (idx == 5) return 4.0 / 16.0;
            if (idx == 6) return 14.0 / 16.0;
            if (idx == 7) return 6.0 / 16.0;
            if (idx == 8) return 3.0 / 16.0;
            if (idx == 9) return 11.0 / 16.0;
            if (idx == 10) return 1.0 / 16.0;
            if (idx == 11) return 9.0 / 16.0;
            if (idx == 12) return 15.0 / 16.0;
            if (idx == 13) return 7.0 / 16.0;
            if (idx == 14) return 13.0 / 16.0;
            return 5.0 / 16.0;
          }`
        )
        .replace(
          '#include <clipping_planes_fragment>',
          `#include <clipping_planes_fragment>
          if (uBuildingFadeEnabled > 0.5) {
            float abovePlayerHead = vNormWorldPos.y - (uPlayerWorldPos.y + 2.4);
            if (abovePlayerHead > 0.0) {
              vec3 c2p = uPlayerWorldPos - uCameraWorldPos;
              float cDist = max(0.001, length(c2p));
              vec3 rDir = c2p / cDist;
              vec3 c2f = vNormWorldPos - uCameraWorldPos;
              float proj = dot(c2f, rDir);
              if (proj > 0.5 && proj < cDist + 1.8) {
                vec3 closest = uCameraWorldPos + rDir * clamp(proj, 0.0, cDist);
                float perp = length(vNormWorldPos - closest);
                float rad = max(3.0, uBuildingFadeRadius);
                float rMask = 1.0 - smoothstep(rad * 0.35, rad, perp);
                float hMask = smoothstep(0.0, 2.0, abovePlayerHead);
                float dMask = 1.0 - smoothstep(cDist - 1.2, cDist + 1.8, proj);
                float fAmt = rMask * hMask * dMask * (uInInterior > 0.5 ? 0.96 : 0.86);
                if (fAmt > 0.08 && fAmt > normBayer4x4(gl_FragCoord.xy) + 0.03) {
                  discard;
                }
              }
            }
          }`
        );
    };
    this.retroWaterMat = createRetroFloodWaterMaterial();

    const quadGeo = new THREE.PlaneGeometry(2, 2);
    this.quadMesh = new THREE.Mesh(quadGeo, this.outlineMat);
    this.quadMesh.frustumCulled = false;
    this.quadScene = new THREE.Scene();
    this.quadScene.add(this.quadMesh);
    this.quadCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    try {
      this.allocateTargets();
      this.syncShaderUniforms();
    } catch {
      this.fallbackActive = true;
    }
  }

  public get orthoCamera(): THREE.OrthographicCamera {
    return this.cameraController.camera;
  }

  public isEnabled(): boolean {
    return this.config.enabled && !this.fallbackActive;
  }

  public isUsingOrthoCamera(): boolean {
    return this.isEnabled() && this.config.cameraMode === 'retro_ortho';
  }

  public getConfig(): RetroPixelConfig {
    return { ...this.config };
  }

  public getYawRadians(): number {
    return this.cameraController.getYawRadians(this.config);
  }

  public getStatus(): RetroPipelineStatus {
    return {
      enabled: this.isEnabled(),
      cameraMode: this.config.cameraMode,
      qualityPreset: this.config.qualityPreset,
      lowResWidth: this.lowW,
      lowResHeight: this.lowH,
      unitsPerPixel: this.cameraController.getUnitsPerPixel(),
      swappedMeshCount: this.originalMaterials.size,
      drawCalls: this.lastDrawCalls,
      triangles: this.lastTriangles,
      atmosphereId: this.lastAtmosphereId,
      fallbackActive: this.fallbackActive,
    };
  }

  public setConfig(
    patch: Partial<RetroPixelConfig>,
    scene?: THREE.Scene,
    sunLight?: THREE.DirectionalLight,
    floodMesh?: THREE.Mesh
  ): RetroPixelConfig {
    const prevHeight = this.config.targetHeight;
    const prevEnabled = this.config.enabled;
    const prevQuality = this.config.qualityPreset;
    this.config = clampRetroConfig({ ...this.config, ...patch });

    if (this.config.targetHeight !== prevHeight && !this.fallbackActive) {
      this.allocateTargets();
    }

    this.syncShaderUniforms();

    if (this.config.enabled && !prevEnabled) {
      this.cameraController.resetFollow();
      this.enterRetroRendererState(scene, sunLight, floodMesh);
    } else if (!this.config.enabled && prevEnabled) {
      this.exitRetroRendererState(scene, sunLight);
    } else if (this.config.enabled && this.config.qualityPreset !== prevQuality) {
      this.applyQualityShadowMode(sunLight);
    }

    return this.getConfig();
  }

  public resize(viewportWidth: number, viewportHeight: number): void {
    this.viewportWidth = Math.max(1, viewportWidth);
    this.viewportHeight = Math.max(1, viewportHeight);
    if (this.fallbackActive) return;
    this.allocateTargets();
    this.syncShaderUniforms();
  }

  public adjustZoom(delta: number): void {
    this.config.orthoHalfHeight = THREE.MathUtils.clamp(this.config.orthoHalfHeight + delta, 6, 28);
  }

  private allocateTargets(): void {
    const dims = computeLowResDimensions(this.viewportWidth, this.viewportHeight, this.config.targetHeight);
    this.lowW = dims.width;
    this.lowH = dims.height;

    this.colorRT?.depthTexture?.dispose();
    this.colorRT?.dispose();
    this.normalRT?.dispose();
    this.outlineRT?.dispose();

    const colorType = this.useHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType;

    const depthTex = new THREE.DepthTexture(this.lowW, this.lowH, THREE.UnsignedIntType);
    depthTex.minFilter = THREE.NearestFilter;
    depthTex.magFilter = THREE.NearestFilter;
    depthTex.generateMipmaps = false;

    this.colorRT = new THREE.WebGLRenderTarget(this.lowW, this.lowH, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      format: THREE.RGBAFormat,
      type: colorType,
      generateMipmaps: false,
      depthBuffer: true,
      stencilBuffer: false,
      samples: 0,
    });
    this.colorRT.depthTexture = depthTex;

    this.normalRT = new THREE.WebGLRenderTarget(this.lowW, this.lowH, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      format: THREE.RGBAFormat,
      type: THREE.UnsignedByteType,
      generateMipmaps: false,
      depthBuffer: true,
      stencilBuffer: false,
      samples: 0,
    });

    this.outlineRT = new THREE.WebGLRenderTarget(this.lowW, this.lowH, {
      minFilter: THREE.NearestFilter,
      magFilter: THREE.NearestFilter,
      format: THREE.RGBAFormat,
      type: colorType,
      generateMipmaps: false,
      depthBuffer: false,
      stencilBuffer: false,
      samples: 0,
    });
  }

  private syncShaderUniforms(): void {
    syncSharedCelUniforms(this.sharedCelUniforms, this.config);

    if (this.fallbackActive) return;
    this.outlineMat.uniforms.tColor.value = this.colorRT.texture;
    this.outlineMat.uniforms.tDepth.value = this.colorRT.depthTexture;
    this.outlineMat.uniforms.tNormal.value = this.normalRT.texture;
    this.outlineMat.uniforms.uTexelSize.value.set(1 / this.lowW, 1 / this.lowH);
    this.outlineMat.uniforms.uOutlinesEnabled.value = this.config.outlinesEnabled ? 1.0 : 0.0;
    this.outlineMat.uniforms.uSimplifiedOutline.value = this.config.qualityPreset === 'low' ? 1.0 : 0.0;
    this.outlineMat.uniforms.uDepthThreshold.value = this.config.depthThreshold;
    this.outlineMat.uniforms.uNormalThreshold.value = this.config.normalThreshold;
    this.outlineMat.uniforms.uOutlineColor.value.set(this.config.outlineColor);
    this.outlineMat.uniforms.uOutlineStrength.value = this.config.outlineStrength;

    this.upscaleMat.uniforms.tLowRes.value = this.outlineRT.texture;
    this.upscaleMat.uniforms.uLowResSize.value.set(this.lowW, this.lowH);
  }

  private applyQualityShadowMode(sunLight?: THREE.DirectionalLight): void {
    if (this.config.qualityPreset === 'low') {
      this.renderer.shadowMap.enabled = false;
    } else {
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.BasicShadowMap;
      this.renderer.shadowMap.needsUpdate = true;
      if (sunLight?.shadow) {
        sunLight.shadow.radius = 1;
        if (sunLight.shadow.map) {
          sunLight.shadow.map.dispose();
          sunLight.shadow.map = null;
        }
      }
    }
  }

  private enterRetroRendererState(
    scene?: THREE.Scene,
    sunLight?: THREE.DirectionalLight,
    floodMesh?: THREE.Mesh
  ): void {
    if (this.retroStateApplied || this.fallbackActive) return;
    this.retroStateApplied = true;

    this.savedShadowType = this.renderer.shadowMap.type;
    this.savedShadowEnabled = this.renderer.shadowMap.enabled;
    this.savedToneMapping = this.renderer.toneMapping;
    this.savedToneExposure = this.renderer.toneMappingExposure;
    this.savedPixelRatio = this.renderer.getPixelRatio();

    this.renderer.toneMapping = THREE.NoToneMapping;
    this.applyQualityShadowMode(sunLight);

    if (floodMesh && !this.savedFloodMat) {
      this.savedFloodMat = floodMesh.material;
      this.swappedFloodMesh = floodMesh;
      floodMesh.material = this.retroWaterMat;
    }

    if (scene) {
      this.applyRetroMaterials(scene);
    }
  }

  private exitRetroRendererState(scene?: THREE.Scene, sunLight?: THREE.DirectionalLight): void {
    if (!this.retroStateApplied) return;
    this.retroStateApplied = false;

    this.restoreOriginalMaterials();

    if (this.swappedFloodMesh && this.savedFloodMat) {
      this.swappedFloodMesh.material = this.savedFloodMat;
      this.savedFloodMat = null;
      this.swappedFloodMesh = null;
    }

    this.renderer.shadowMap.enabled = this.savedShadowEnabled;
    this.renderer.shadowMap.type = this.savedShadowType;
    this.renderer.shadowMap.needsUpdate = true;
    this.renderer.toneMapping = this.savedToneMapping;
    this.renderer.toneMappingExposure = this.savedToneExposure;
    this.renderer.setPixelRatio(this.savedPixelRatio);

    if (sunLight?.shadow?.map) {
      sunLight.shadow.map.dispose();
      sunLight.shadow.map = null;
    }

    if (scene) {
      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mat = (obj as THREE.Mesh).material;
          if (Array.isArray(mat)) mat.forEach((m) => (m.needsUpdate = true));
          else if (mat) mat.needsUpdate = true;
        }
      });
    }
  }

  private classifyMeshRole(mesh: THREE.Mesh): 'player' | 'regular' | 'fadeable' {
    let cur: THREE.Object3D | null = mesh;
    while (cur) {
      if (this.trackedPlayerRoot && cur === this.trackedPlayerRoot) return 'player';
      if (cur.userData?.retroRole === 'player') return 'player';
      if (cur.userData?.retroNoFade) return 'regular';
      cur = cur.parent;
    }
    if ((mesh as THREE.SkinnedMesh).isSkinnedMesh) return 'regular';
    return 'fadeable';
  }

  public applyRetroMaterials(scene: THREE.Scene, playerRoot?: THREE.Object3D): void {
    if (playerRoot) this.trackedPlayerRoot = playerRoot;
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || !mesh.material) return;
      if (mesh.userData?.retroSkipMaterial || mesh.userData?.isRetroBillboard) return;
      if (this.originalMaterials.has(mesh)) return;

      const role = this.classifyMeshRole(mesh);
      const orig = mesh.material;
      if (Array.isArray(orig)) {
        let anyConverted = false;
        const swapped = orig.map((m) => {
          const cel = this.getOrCreateCelMaterial(m, role);
          if (cel) {
            anyConverted = true;
            return cel;
          }
          return m;
        });
        if (anyConverted) {
          this.originalMaterials.set(mesh, orig);
          mesh.material = swapped;
        }
      } else {
        const cel = this.getOrCreateCelMaterial(orig, role);
        if (cel) {
          this.originalMaterials.set(mesh, orig);
          mesh.material = cel;
        }
      }
    });
  }

  private getOrCreateCelMaterial(
    source: THREE.Material,
    role: 'player' | 'regular' | 'fadeable'
  ): THREE.Material | null {
    if (source.userData?.isRetroCelClone) return source;
    const cache =
      role === 'player'
        ? this.celCachePlayer
        : role === 'fadeable'
          ? this.celCacheFadeable
          : this.celCacheRegular;
    const cached = cache.get(source);
    if (cached) return cached;

    const created = createRetroCelMaterial(source, this.sharedCelUniforms, {
      fadeableStructure: role === 'fadeable',
      isPlayerCharacter: role === 'player',
    });
    if (!created) return null;
    cache.set(source, created);
    this.celClonesCreated.push(created);
    return created;
  }

  public restoreOriginalMaterials(): void {
    this.originalMaterials.forEach((origMat, mesh) => {
      mesh.material = origMat;
    });
    this.originalMaterials.clear();
  }

  public updateOrthoCamera(
    targetX: number,
    targetY: number,
    targetZ: number,
    dt: number,
    inInterior: boolean,
    inVehicle: boolean,
    camShake = 0,
    drivingOpts?: {
      lookAheadX?: number;
      lookAheadZ?: number;
      speedRatio?: number;
      distanceMultiplier?: number;
      smoothingOverride?: number;
    }
  ): void {
    this.cameraController.update(
      this.config,
      this.lowW,
      this.lowH,
      targetX,
      targetY,
      targetZ,
      dt,
      inInterior,
      inVehicle,
      camShake,
      drivingOpts
    );
  }

  public getActiveRenderCamera(perspectiveCamera: THREE.PerspectiveCamera): THREE.Camera {
    return this.config.cameraMode === 'retro_ortho' ? this.cameraController.camera : perspectiveCamera;
  }

  public render(ctx: RetroRenderContext): RetroAtmospherePalette {
    const palette = resolveRetroAtmospherePalette(
      ctx.dayBlend,
      ctx.rainEnabled,
      ctx.floodStage,
      this.config.atmosphereOverride
    );
    this.lastAtmosphereId = palette.id;

    if (this.fallbackActive) {
      this.renderer.render(ctx.scene, ctx.perspectiveCamera);
      return palette;
    }

    if (ctx.playerRoot) {
      this.trackedPlayerRoot = ctx.playerRoot;
    }

    if (!this.retroStateApplied) {
      this.enterRetroRendererState(ctx.scene, ctx.sunLight, ctx.floodMesh);
    }

    // Periodically pick up newly streamed world chunk meshes
    this.materialScanTimer += ctx.dt;
    if (this.materialScanTimer >= 0.35) {
      this.materialScanTimer = 0;
      this.applyRetroMaterials(ctx.scene, ctx.playerRoot);
    }

    const effectiveNightFactor =
      this.config.atmosphereOverride === 'night'
        ? 1.0
        : this.config.atmosphereOverride === 'day'
          ? 0.0
          : this.config.atmosphereOverride === 'sunset'
            ? 0.45
            : Math.max(0, Math.min(1, 1.0 - ctx.dayBlend));

    // Sync redesigned atmospheric floodwater shader (zone depth + vehicle wake)
    if (ctx.floodMesh && this.swappedFloodMesh === ctx.floodMesh) {
      syncRetroFloodWaterPalette(this.retroWaterMat, {
        palette,
        elapsedSec: ctx.elapsedSec,
        floodY: ctx.floodY ?? ctx.floodMesh.position.y,
        floodStage: ctx.floodStage,
        nightFactor: effectiveNightFactor,
        waterQuality: this.config.waterQuality,
        vehiclePos: ctx.vehiclePos,
        vehicleSpeedMs: ctx.vehicleSpeedMs,
      });
    }

    // Blend user shadow tint smoothly with time-of-day purple-blue atmosphere
    if (this.config.atmosphereOverride !== 'auto') {
      this.sharedCelUniforms.uShadowTintColor.value.set(palette.shadowTintHex);
    } else {
      this.sharedCelUniforms.uShadowTintColor.value.set(this.config.shadowTintColor);
    }

    const activeCamera = this.getActiveRenderCamera(ctx.perspectiveCamera);
    const isOrtho = activeCamera instanceof THREE.OrthographicCamera;

    // Update Dynamic Building Fade & Nighttime Player Visibility Glow Uniforms
    if (ctx.playerPos) {
      this.sharedCelUniforms.uPlayerWorldPos.value.copy(ctx.playerPos);
    }
    this.sharedCelUniforms.uCameraWorldPos.value.copy(activeCamera.position);
    this.sharedCelUniforms.uInInterior.value = ctx.inInterior ? 1.0 : 0.0;
    this.sharedCelUniforms.uNightFactor.value = effectiveNightFactor;

    const r = this.renderer;
    const prevAutoClear = r.autoClear;
    r.autoClear = true;

    // PASS 1: Low-res Color + Depth buffer (0 MSAA, NearestFilter)
    r.setRenderTarget(this.colorRT);
    r.clear(true, true, false);
    r.render(ctx.scene, activeCamera);

    // Record live draw-call diagnostics right after the main scene pass
    this.lastDrawCalls = r.info.render.calls;
    this.lastTriangles = r.info.render.triangles;

    // PASS 2: Low-res View-Space Normals for crisp 1px crease outlines
    const hiddenForNormals: { obj: THREE.Object3D; prevVis: boolean }[] = [];
    if (ctx.skipOutlineObjects) {
      for (let i = 0; i < ctx.skipOutlineObjects.length; i++) {
        const obj = ctx.skipOutlineObjects[i];
        if (obj && obj.visible) {
          hiddenForNormals.push({ obj, prevVis: obj.visible });
          obj.visible = false;
        }
      }
    }

    const prevOverride = ctx.scene.overrideMaterial;
    const prevBackground = ctx.scene.background;
    const prevFog = ctx.scene.fog;
    r.getClearColor(_prevClearColor);
    const prevClearAlpha = r.getClearAlpha();

    ctx.scene.overrideMaterial = this.normalOverrideMat;
    ctx.scene.background = null;
    ctx.scene.fog = null;

    r.setRenderTarget(this.normalRT);
    r.setClearColor(0x000000, 0);
    r.clear(true, true, false);
    r.render(ctx.scene, activeCamera);

    ctx.scene.overrideMaterial = prevOverride;
    ctx.scene.background = prevBackground;
    ctx.scene.fog = prevFog;
    r.setClearColor(_prevClearColor, prevClearAlpha);
    for (let i = 0; i < hiddenForNormals.length; i++) {
      hiddenForNormals[i].obj.visible = hiddenForNormals[i].prevVis;
    }

    // PASS 3: Low-res 1-pixel Depth + Normal Edge Detection
    const camWithClip = activeCamera as THREE.OrthographicCamera | THREE.PerspectiveCamera;
    this.outlineMat.uniforms.uCameraNear.value = camWithClip.near;
    this.outlineMat.uniforms.uCameraFar.value = camWithClip.far;
    this.outlineMat.uniforms.uIsOrtho.value = isOrtho ? 1.0 : 0.0;
    this.quadMesh.material = this.outlineMat;

    r.setRenderTarget(this.outlineRT);
    r.render(this.quadScene, this.quadCamera);

    // PASS 4: Nearest-Neighbor Upscaling Blit to Display Viewport
    const subOff = isOrtho ? this.cameraController.getSubpixelOffset() : { x: 0, y: 0 };
    this.upscaleMat.uniforms.uSubpixelOffset.value.set(subOff.x, subOff.y);
    this.quadMesh.material = this.upscaleMat;

    r.setRenderTarget(null);
    r.render(this.quadScene, this.quadCamera);

    r.autoClear = prevAutoClear;
    return palette;
  }

  public dispose(scene?: THREE.Scene, sunLight?: THREE.DirectionalLight): void {
    this.exitRetroRendererState(scene, sunLight);
    this.colorRT?.depthTexture?.dispose();
    this.colorRT?.dispose();
    this.normalRT?.dispose();
    this.outlineRT?.dispose();
    this.outlineMat.dispose();
    this.upscaleMat.dispose();
    this.normalOverrideMat.dispose();
    this.retroWaterMat.dispose();
    this.quadMesh.geometry.dispose();
    for (let i = 0; i < this.celClonesCreated.length; i++) {
      this.celClonesCreated[i].dispose();
    }
    this.celClonesCreated = [];
  }
}
