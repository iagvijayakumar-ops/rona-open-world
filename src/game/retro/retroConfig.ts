import * as THREE from 'three';

export type RetroTargetHeight = 180 | 240 | 270 | 360 | 480;
export type RetroQualityPreset = 'low' | 'medium' | 'high';
export type RetroCameraMode = 'retro_ortho' | 'original_3d';
export type RetroAtmosphereOverride = 'auto' | 'day' | 'sunset' | 'night';

export const RETRO_HEIGHT_OPTIONS: RetroTargetHeight[] = [180, 240, 270, 360];

export interface RetroPixelConfig {
  /** Master non-destructive toggle between Original 3D and 2.5D Retro Pixel World */
  enabled: boolean;
  /** Independent camera switcher: angled orthographic 2.5D camera vs original 3D chase camera */
  cameraMode: RetroCameraMode;
  /** Quality preset controlling internal resolution, outline kernel, and shadow fidelity */
  qualityPreset: RetroQualityPreset;
  /** Native low-res vertical render height in pixels (width scales dynamically for square pixels) */
  targetHeight: RetroTargetHeight;
  /** Fixed orthographic camera elevation/pitch in degrees (35°–50° recommended) */
  cameraPitchDeg: number;
  /** Fixed orthographic camera rotation/yaw in degrees (0° front-angled, 45° isometric) */
  cameraYawDeg: number;
  /** Orthographic vertical half-extent in world units (zoom level) */
  orthoHalfHeight: number;
  /** Smooth camera follow damping rate (2..18) */
  cameraFollowSmoothing: number;
  /** Snap orthographic camera position to world-space pixel grid to eliminate shimmer */
  texelSnapping: boolean;
  /** Pass sub-pixel camera remainder to final nearest-neighbor blit for smooth motion */
  subpixelStabilization: boolean;
  /** Enable 3-tone quantized cel-shaded lighting */
  celShadingEnabled: boolean;
  /** N·L threshold above which surfaces render in the bright Highlight band */
  celLitThreshold: number;
  /** N·L threshold above which surfaces render in the Midtone band (below = Shadow band) */
  celShadowThreshold: number;
  /** Brightness multiplier for the stepped Midtone band */
  celMidToneFactor: number;
  /** Minimum ambient multiplier for the Shadow band */
  celShadowFactor: number;
  /** Cool purple-blue tint applied to outdoor shadows instead of dull grey/black */
  shadowTintColor: string;
  /** Strength of cool purple-blue shadow tinting (0..1) */
  shadowTintStrength: number;
  /** Discrete stepped bands for dynamic streetlamps & point lights (2..5) */
  pointLightSteps: number;
  /** Enable crisp 1-pixel depth+normal outlines inside the low-res pass */
  outlinesEnabled: boolean;
  /** Hex color for 1px pixel-art outlines (default near-black ink #111018) */
  outlineColor: string;
  /** Blend opacity of detected 1px outlines (0..1) */
  outlineStrength: number;
  /** Depth delta threshold for silhouette outlines */
  depthThreshold: number;
  /** View-space normal discontinuity threshold for architectural creases */
  normalThreshold: number;
  /** Enable dynamic building fade / pixel dither cutaway when structures obstruct the player */
  buildingFadeEnabled: boolean;
  /** Obstruction fade radius around camera-to-player sightline (meters) */
  buildingFadeRadius: number;
  /** Subtle player visibility rim highlight behind obstacles & at night */
  playerVisibilityHighlight: boolean;
  /** Soft glowing visibility light radius around protagonist at night (meters) */
  nightGlowRadius: number;
  /** Night player glow intensity (0.2..2.0) */
  nightGlowIntensity: number;
  /** Tropical vegetation density preset */
  vegetationDensity: 'low' | 'medium' | 'high';
  /** Stylized floodwater detail quality */
  waterQuality: 'low' | 'medium' | 'high';
  /** Enable camera-facing 2D pixel-art billboard palms, trees & tropical foliage */
  vegetationSpriteMode: boolean;
  /** Enable Brutalist Comic Retro Pixel HUD theme */
  retroHudEnabled: boolean;
  /** Optional atmosphere override for testing Day / Sunset / Night palettes immediately */
  atmosphereOverride: RetroAtmosphereOverride;
  /** Developer-only diagnostics HUD (hidden by default for players) */
  showDevDiagnostics: boolean;
  /** Optional flag to pixelate HUD canvas/icons cleanly */
  pixelateHud: boolean;
}

export const DEFAULT_RETRO_CONFIG: RetroPixelConfig = {
  enabled: true,
  cameraMode: 'retro_ortho',
  qualityPreset: 'medium',
  targetHeight: 270,
  cameraPitchDeg: 40,
  cameraYawDeg: 45,
  orthoHalfHeight: 13.5,
  cameraFollowSmoothing: 9.5,
  texelSnapping: true,
  subpixelStabilization: true,
  celShadingEnabled: true,
  celLitThreshold: 0.52,
  celShadowThreshold: 0.16,
  celMidToneFactor: 0.66,
  celShadowFactor: 0.36,
  shadowTintColor: '#3b2d5c',
  shadowTintStrength: 0.64,
  pointLightSteps: 3,
  outlinesEnabled: true,
  outlineColor: '#111018',
  outlineStrength: 0.92,
  depthThreshold: 1.45,
  normalThreshold: 0.42,
  buildingFadeEnabled: true,
  buildingFadeRadius: 8.5,
  playerVisibilityHighlight: true,
  nightGlowRadius: 22,
  nightGlowIntensity: 1.15,
  vegetationDensity: 'high',
  waterQuality: 'high',
  vegetationSpriteMode: true,
  retroHudEnabled: true,
  atmosphereOverride: 'auto',
  showDevDiagnostics: false,
  pixelateHud: true,
};

export const RETRO_QUALITY_PATCHES: Record<RetroQualityPreset, Partial<RetroPixelConfig>> = {
  low: {
    qualityPreset: 'low',
    targetHeight: 180,
    outlineStrength: 0.82,
    depthThreshold: 1.75,
    normalThreshold: 0.58,
    pointLightSteps: 2,
    vegetationDensity: 'low',
    waterQuality: 'low',
  },
  medium: {
    qualityPreset: 'medium',
    targetHeight: 270,
    outlineStrength: 0.92,
    depthThreshold: 1.45,
    normalThreshold: 0.42,
    pointLightSteps: 3,
    vegetationDensity: 'medium',
    waterQuality: 'medium',
  },
  high: {
    qualityPreset: 'high',
    targetHeight: 360,
    outlineStrength: 0.95,
    depthThreshold: 1.2,
    normalThreshold: 0.36,
    pointLightSteps: 4,
    vegetationDensity: 'high',
    waterQuality: 'high',
  },
};

export interface RetroPreset {
  id: string;
  label: string;
  description: string;
  patch: Partial<RetroPixelConfig>;
}

export const RETRO_PRESETS: RetroPreset[] = [
  {
    id: 'handdrawn_270',
    label: '270p Isometric',
    description: '480×270 square pixels, 40° pitch, 45° iso, cool purple shadows & crisp 1px ink outlines.',
    patch: {
      qualityPreset: 'medium',
      targetHeight: 270,
      cameraMode: 'retro_ortho',
      cameraPitchDeg: 40,
      cameraYawDeg: 45,
      orthoHalfHeight: 13.5,
      shadowTintColor: '#3b2d5c',
      shadowTintStrength: 0.64,
      depthThreshold: 1.45,
      normalThreshold: 0.42,
    },
  },
  {
    id: 'hi_bit_360',
    label: '360p Hi-Bit',
    description: '640×360 detailed pixel world with tight street framing and fine architectural edges.',
    patch: {
      qualityPreset: 'high',
      targetHeight: 360,
      cameraMode: 'retro_ortho',
      cameraPitchDeg: 38,
      cameraYawDeg: 35,
      orthoHalfHeight: 12.0,
      shadowTintColor: '#342959',
      shadowTintStrength: 0.6,
      depthThreshold: 1.2,
      normalThreshold: 0.36,
    },
  },
  {
    id: 'extreme_180',
    label: '180p Extreme',
    description: '320×180 ultra-chunky 1990s DOS/PS1 pixel art with bold silhouettes.',
    patch: {
      qualityPreset: 'low',
      targetHeight: 180,
      cameraMode: 'retro_ortho',
      cameraPitchDeg: 42,
      cameraYawDeg: 45,
      orthoHalfHeight: 14.5,
      shadowTintColor: '#432e68',
      shadowTintStrength: 0.72,
      depthThreshold: 1.75,
      normalThreshold: 0.56,
    },
  },
  {
    id: 'front_diorama_240',
    label: '240p Classic 0°',
    description: '426×240 front-angled diorama view showcasing Indian storefronts, flyovers & traffic.',
    patch: {
      qualityPreset: 'medium',
      targetHeight: 240,
      cameraMode: 'retro_ortho',
      cameraPitchDeg: 36,
      cameraYawDeg: 0,
      orthoHalfHeight: 12.5,
      depthThreshold: 1.4,
      normalThreshold: 0.44,
    },
  },
];

const RETRO_STORAGE_KEY = 'signal_zero_retro_pixel_world_v2';

export function clampRetroConfig(raw: Partial<RetroPixelConfig> | null | undefined): RetroPixelConfig {
  const base = { ...DEFAULT_RETRO_CONFIG };
  if (!raw || typeof raw !== 'object') return base;

  const targetHeight: RetroTargetHeight =
    raw.targetHeight === 180 ||
    raw.targetHeight === 240 ||
    raw.targetHeight === 270 ||
    raw.targetHeight === 360 ||
    raw.targetHeight === 480
      ? raw.targetHeight
      : base.targetHeight;

  const qualityPreset: RetroQualityPreset =
    raw.qualityPreset === 'low' || raw.qualityPreset === 'medium' || raw.qualityPreset === 'high'
      ? raw.qualityPreset
      : base.qualityPreset;

  const cameraMode: RetroCameraMode =
    raw.cameraMode === 'retro_ortho' || raw.cameraMode === 'original_3d'
      ? raw.cameraMode
      : base.cameraMode;

  const atmosphereOverride: RetroAtmosphereOverride =
    raw.atmosphereOverride === 'auto' ||
    raw.atmosphereOverride === 'day' ||
    raw.atmosphereOverride === 'sunset' ||
    raw.atmosphereOverride === 'night'
      ? raw.atmosphereOverride
      : base.atmosphereOverride;

  const celShadowThreshold = clampNum(raw.celShadowThreshold, 0.0, 0.75, base.celShadowThreshold);
  const celLitThreshold = Math.max(
    celShadowThreshold + 0.05,
    clampNum(raw.celLitThreshold, 0.1, 0.95, base.celLitThreshold)
  );

  return {
    enabled: typeof raw.enabled === 'boolean' ? raw.enabled : base.enabled,
    cameraMode,
    qualityPreset,
    targetHeight,
    cameraPitchDeg: clampNum(raw.cameraPitchDeg, 25, 58, base.cameraPitchDeg),
    cameraYawDeg: ((clampNum(raw.cameraYawDeg, -360, 720, base.cameraYawDeg) % 360) + 360) % 360,
    orthoHalfHeight: clampNum(raw.orthoHalfHeight, 6, 28, base.orthoHalfHeight),
    cameraFollowSmoothing: clampNum(raw.cameraFollowSmoothing, 2, 18, base.cameraFollowSmoothing),
    texelSnapping: typeof raw.texelSnapping === 'boolean' ? raw.texelSnapping : base.texelSnapping,
    subpixelStabilization:
      typeof raw.subpixelStabilization === 'boolean' ? raw.subpixelStabilization : base.subpixelStabilization,
    celShadingEnabled: typeof raw.celShadingEnabled === 'boolean' ? raw.celShadingEnabled : base.celShadingEnabled,
    celLitThreshold,
    celShadowThreshold,
    celMidToneFactor: clampNum(raw.celMidToneFactor, 0.3, 0.95, base.celMidToneFactor),
    celShadowFactor: clampNum(raw.celShadowFactor, 0.15, 0.75, base.celShadowFactor),
    shadowTintColor:
      typeof raw.shadowTintColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.shadowTintColor)
        ? raw.shadowTintColor
        : base.shadowTintColor,
    shadowTintStrength: clampNum(raw.shadowTintStrength, 0, 1, base.shadowTintStrength),
    pointLightSteps: Math.round(clampNum(raw.pointLightSteps, 2, 5, base.pointLightSteps)),
    outlinesEnabled: typeof raw.outlinesEnabled === 'boolean' ? raw.outlinesEnabled : base.outlinesEnabled,
    outlineColor:
      typeof raw.outlineColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.outlineColor)
        ? raw.outlineColor
        : base.outlineColor,
    outlineStrength: clampNum(raw.outlineStrength, 0, 1, base.outlineStrength),
    depthThreshold: clampNum(raw.depthThreshold, 0.25, 6.0, base.depthThreshold),
    normalThreshold: clampNum(raw.normalThreshold, 0.1, 1.2, base.normalThreshold),
    buildingFadeEnabled:
      typeof raw.buildingFadeEnabled === 'boolean' ? raw.buildingFadeEnabled : base.buildingFadeEnabled,
    buildingFadeRadius: clampNum(raw.buildingFadeRadius, 3.0, 18.0, base.buildingFadeRadius),
    playerVisibilityHighlight:
      typeof raw.playerVisibilityHighlight === 'boolean'
        ? raw.playerVisibilityHighlight
        : base.playerVisibilityHighlight,
    nightGlowRadius: clampNum(raw.nightGlowRadius, 6.0, 42.0, base.nightGlowRadius),
    nightGlowIntensity: clampNum(raw.nightGlowIntensity, 0.0, 2.0, base.nightGlowIntensity),
    vegetationDensity:
      raw.vegetationDensity === 'low' || raw.vegetationDensity === 'medium' || raw.vegetationDensity === 'high'
        ? raw.vegetationDensity
        : base.vegetationDensity,
    waterQuality:
      raw.waterQuality === 'low' || raw.waterQuality === 'medium' || raw.waterQuality === 'high'
        ? raw.waterQuality
        : base.waterQuality,
    vegetationSpriteMode:
      typeof raw.vegetationSpriteMode === 'boolean' ? raw.vegetationSpriteMode : base.vegetationSpriteMode,
    retroHudEnabled: typeof raw.retroHudEnabled === 'boolean' ? raw.retroHudEnabled : base.retroHudEnabled,
    atmosphereOverride,
    showDevDiagnostics: typeof raw.showDevDiagnostics === 'boolean' ? raw.showDevDiagnostics : base.showDevDiagnostics,
    pixelateHud: typeof raw.pixelateHud === 'boolean' ? raw.pixelateHud : base.pixelateHud,
  };
}

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Math.max(min, Math.min(max, v));
}

export function loadRetroConfig(): RetroPixelConfig {
  try {
    const raw = window.localStorage.getItem(RETRO_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_RETRO_CONFIG };
    return clampRetroConfig(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_RETRO_CONFIG };
  }
}

export function saveRetroConfig(cfg: RetroPixelConfig): void {
  try {
    window.localStorage.setItem(RETRO_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Dynamically calculates low-res framebuffer dimensions from the display aspect ratio
 * so every rendered pixel stays a perfect square (e.g. 320×180, 426×240, 480×270, 640×360 at 16:9).
 */
export function computeLowResDimensions(
  viewportWidth: number,
  viewportHeight: number,
  targetHeight: number
): { width: number; height: number; aspect: number } {
  const safeH = Math.max(1, viewportHeight);
  const safeW = Math.max(1, viewportWidth);
  const aspect = safeW / safeH;
  const height = Math.max(64, Math.round(targetHeight));
  const width = Math.max(64, Math.round(height * aspect));
  return { width, height, aspect: width / height };
}

/**
 * Computes exact world-space units per vertical low-res pixel for an orthographic camera.
 */
export function computeUnitsPerPixel(orthoHalfHeight: number, targetHeight: number): number {
  return (2.0 * Math.max(0.01, orthoHalfHeight)) / Math.max(1, targetHeight);
}

export interface TexelSnapResult {
  snappedPosition: THREE.Vector3;
  /** Sub-pixel offset in [-0.5, 0.5] low-res pixels along camera right/up axes */
  subpixelOffsetX: number;
  subpixelOffsetY: number;
  unitsPerPixel: number;
}

/**
 * Snaps a smooth camera world position onto the world-space pixel grid aligned with the
 * orthographic camera's local right (X) and up (Y) axes, eliminating edge crawling and shimmer.
 */
export function snapCameraToPixelGrid(
  smoothPosition: THREE.Vector3,
  cameraRight: THREE.Vector3,
  cameraUp: THREE.Vector3,
  cameraForward: THREE.Vector3,
  unitsPerPixel: number,
  outSnapped = new THREE.Vector3()
): TexelSnapResult {
  const localX = smoothPosition.dot(cameraRight);
  const localY = smoothPosition.dot(cameraUp);
  const localZ = smoothPosition.dot(cameraForward);

  const snappedLocalX = Math.round(localX / unitsPerPixel) * unitsPerPixel;
  const snappedLocalY = Math.round(localY / unitsPerPixel) * unitsPerPixel;

  const subpixelOffsetX = (localX - snappedLocalX) / unitsPerPixel;
  const subpixelOffsetY = (localY - snappedLocalY) / unitsPerPixel;

  outSnapped
    .set(0, 0, 0)
    .addScaledVector(cameraRight, snappedLocalX)
    .addScaledVector(cameraUp, snappedLocalY)
    .addScaledVector(cameraForward, localZ);

  return {
    snappedPosition: outSnapped,
    subpixelOffsetX,
    subpixelOffsetY,
    unitsPerPixel,
  };
}
