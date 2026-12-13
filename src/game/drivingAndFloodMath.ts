// Pure, deterministic Flood Depth, Vehicle Handling, Steering Assist & Camera Math
// Shared between NagaraWorld physics, RetroEnvironment floodwater visuals, HUD, and unit tests.

export type SteeringAssistLevel = 'off' | 'low' | 'high';
export type CameraSmoothingLevel = 'off' | 'normal' | 'high';
export type CameraShakeLevel = 'off' | 'low' | 'normal';

export interface DrivingAssistSettings {
  steeringAssist: SteeringAssistLevel;
  cameraSmoothing: CameraSmoothingLevel;
  cameraDistance: number; // 0.8 - 1.4 multiplier (default 1.0)
  cameraShake: CameraShakeLevel;
  drivingSensitivity: number; // 0.6 - 1.5 multiplier (default 1.0)
  roadGuidance: boolean;
  vehicleSpeedDisplay: boolean;
}

export const DEFAULT_DRIVING_SETTINGS: DrivingAssistSettings = {
  steeringAssist: 'low',
  cameraSmoothing: 'normal',
  cameraDistance: 1.0,
  cameraShake: 'low',
  drivingSensitivity: 1.0,
  roadGuidance: true,
  vehicleSpeedDisplay: true,
};

const DRIVING_SETTINGS_STORAGE_KEY = 'sz_rona_driving_settings_v1';

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

export function sanitizeDrivingSettings(
  raw: Partial<DrivingAssistSettings> | null | undefined
): DrivingAssistSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_DRIVING_SETTINGS };

  const steeringAssist: SteeringAssistLevel =
    raw.steeringAssist === 'off' || raw.steeringAssist === 'low' || raw.steeringAssist === 'high'
      ? raw.steeringAssist
      : DEFAULT_DRIVING_SETTINGS.steeringAssist;

  const cameraSmoothing: CameraSmoothingLevel =
    raw.cameraSmoothing === 'off' || raw.cameraSmoothing === 'normal' || raw.cameraSmoothing === 'high'
      ? raw.cameraSmoothing
      : DEFAULT_DRIVING_SETTINGS.cameraSmoothing;

  const cameraShake: CameraShakeLevel =
    raw.cameraShake === 'off' || raw.cameraShake === 'low' || raw.cameraShake === 'normal'
      ? raw.cameraShake
      : DEFAULT_DRIVING_SETTINGS.cameraShake;

  return {
    steeringAssist,
    cameraSmoothing,
    cameraDistance: clampNumber(raw.cameraDistance, 0.8, 1.4, DEFAULT_DRIVING_SETTINGS.cameraDistance),
    cameraShake,
    drivingSensitivity: clampNumber(raw.drivingSensitivity, 0.6, 1.5, DEFAULT_DRIVING_SETTINGS.drivingSensitivity),
    roadGuidance:
      typeof raw.roadGuidance === 'boolean' ? raw.roadGuidance : DEFAULT_DRIVING_SETTINGS.roadGuidance,
    vehicleSpeedDisplay:
      typeof raw.vehicleSpeedDisplay === 'boolean'
        ? raw.vehicleSpeedDisplay
        : DEFAULT_DRIVING_SETTINGS.vehicleSpeedDisplay,
  };
}

export function loadDrivingSettings(): DrivingAssistSettings {
  try {
    const raw = window.localStorage.getItem(DRIVING_SETTINGS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DRIVING_SETTINGS };
    return sanitizeDrivingSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_DRIVING_SETTINGS };
  }
}

export function saveDrivingSettings(settings: DrivingAssistSettings): void {
  try {
    window.localStorage.setItem(DRIVING_SETTINGS_STORAGE_KEY, JSON.stringify(sanitizeDrivingSettings(settings)));
  } catch {
    // Ignore storage quota errors
  }
}

/* ============================================================================
 * 1. ELEVATION & ZONE-AWARE MONSOON FLOOD DEPTH MODEL
 * Mirrors the GLSL floodwater shader so visual water coverage matches physics.
 * - Low-lying Old Rona, Dockside, and southern canals (z > 24) hold deeper basins.
 * - Major northern avenues & elevated central ridges remain mostly readable/passable
 *   with shallow curb puddles rather than uniform full-map submersion.
 * ========================================================================== */

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / Math.max(0.0001, edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Returns [0..1] indicating how close (x, z) is to a 60m avenue road crown.
 * 1.0 = center of road crown, 0.0 = off-road block/canal basin.
 */
export function computeRoadCrownMask(x: number, z: number): number {
  const rx = Math.abs((((x + 30) % 60) + 60) % 60 - 30);
  const rz = Math.abs((((z + 30) % 60) + 60) % 60 - 30);
  const distToRoadCenter = Math.min(rx, rz);
  // Road is 14m wide (+/- 7m). Crown stays slightly elevated inside +/- 5.5m.
  return 1 - smoothstep(4.2, 7.6, distToRoadCenter);
}

/**
 * Computes localized floodwater depth (meters) at world position (x, z).
 * Ensures elevated main roads stay navigable and visually distinct even in heavy stages,
 * while Old Rona / Dockside / low basins accumulate real shallow, moderate, and deep water.
 */
export function computeFloodDepthAt(
  x: number,
  z: number,
  floodY: number,
  floodStage: number,
  terrainY: number
): number {
  if (floodY <= 0.04 || floodStage <= 0) return 0;

  // Southern low-lying wards (Old Rona & Dockside: z > 22) + East Canal corridor (x > 135)
  const southBasin = smoothstep(14, 92, z);
  const eastCanal = smoothstep(115, 190, x) * smoothstep(-35, 35, z);
  // Localized low-lying underpass pockets in mid-city
  const pocketWave =
    0.5 + 0.5 * Math.sin(x * 0.028 + 0.7) * Math.cos(z * 0.026 - 0.4);
  const midCityPocket = smoothstep(0.64, 0.92, pocketWave) * smoothstep(-85, 25, z);

  // Combine district basin elevation: northern high ground stays largely clear/shallow
  let basinFactor = Math.max(southBasin, eastCanal * 0.88, midCityPocket * 0.52);
  if (floodStage >= 4) {
    basinFactor = Math.max(basinFactor, 0.32 * smoothstep(-135, 30, z));
  }

  // Main avenues have slight road-crown drainage so lane markings and curbs stay readable
  const roadCrown = computeRoadCrownMask(x, z);
  const crownRelief = roadCrown * (floodStage >= 4 ? 0.24 : 0.34);

  const rawDepth = floodY * basinFactor - (terrainY + crownRelief);
  return Math.max(0, rawDepth);
}

/* ============================================================================
 * 2. PROGRESSIVE 3-TIER FLOOD VEHICLE PHYSICS (SHALLOW / MODERATE / DEEP)
 * ========================================================================== */

export type FloodDepthTier = 'dry' | 'shallow' | 'moderate' | 'deep';
export type DrivableVehicleClass = 'car' | 'sport' | 'suv' | 'moto' | 'truck' | 'auto' | 'rig';

export interface VehicleFloodPhysicsResult {
  tier: FloodDepthTier;
  speedMultiplier: number; // multiplier on max speed
  accelMultiplier: number; // multiplier on acceleration
  gripPenalty: number; // subtracted from lateral tire grip
  turnDamp: number; // reduces twitchy steering in deep water
  splashIntensity: number; // 0..1 visual wake & tire spray scale
  stallThreshold: number; // water depth (m) where engine stalls
  stalled: boolean;
}

export function classifyFloodDepthTier(depthM: number): FloodDepthTier {
  if (depthM < 0.08) return 'dry';
  if (depthM < 0.28) return 'shallow';
  if (depthM < 0.65) return 'moderate';
  return 'deep';
}

export function getVehicleStallThreshold(
  vehicleClass: DrivableVehicleClass,
  suspensionLevel: number
): number {
  const lift = Math.max(0, suspensionLevel) * 0.16;
  switch (vehicleClass) {
    case 'rig':
      return 1.75 + lift;
    case 'truck':
      return 1.05 + lift;
    case 'suv':
      return 0.88 + lift;
    case 'sport':
      return 0.56 + lift;
    case 'moto':
      return 0.54 + lift;
    case 'auto':
      return 0.62 + lift;
    default:
      return 0.74 + lift;
  }
}

export function evaluateVehicleFloodPhysics(
  depthM: number,
  vehicleClass: DrivableVehicleClass,
  suspensionLevel: number,
  rainEnabled: boolean
): VehicleFloodPhysicsResult {
  const stallThreshold = getVehicleStallThreshold(vehicleClass, suspensionLevel);
  const tier = classifyFloodDepthTier(depthM);

  if (vehicleClass === 'rig') {
    const splash = tier === 'dry' ? 0 : tier === 'shallow' ? 0.35 : tier === 'moderate' ? 0.68 : 1.0;
    return {
      tier,
      speedMultiplier: tier === 'deep' ? 0.92 : 1.0,
      accelMultiplier: tier === 'deep' ? 0.94 : 1.0,
      gripPenalty: rainEnabled ? 0.03 : 0,
      turnDamp: 1.0,
      splashIntensity: splash,
      stallThreshold,
      stalled: depthM > stallThreshold,
    };
  }

  const rainGrip = rainEnabled ? 0.05 : 0;

  if (tier === 'dry') {
    return {
      tier,
      speedMultiplier: 1.0,
      accelMultiplier: 1.0,
      gripPenalty: rainGrip,
      turnDamp: 1.0,
      splashIntensity: 0,
      stallThreshold,
      stalled: false,
    };
  }

  if (tier === 'shallow') {
    // Shallow (0.08m - 0.28m): near-normal speed, light spray, slight traction loss
    const t = (depthM - 0.08) / 0.2;
    return {
      tier,
      speedMultiplier: 1.0 - t * 0.08,
      accelMultiplier: 1.0 - t * 0.1,
      gripPenalty: rainGrip + 0.06 + t * 0.05,
      turnDamp: 1.0 - t * 0.06,
      splashIntensity: 0.25 + t * 0.25,
      stallThreshold,
      stalled: false,
    };
  }

  if (tier === 'moderate') {
    // Moderate (0.28m - 0.65m): noticeable water drag, reduced top speed, wider turn radius
    const t = (depthM - 0.28) / 0.37;
    const clearanceBonus = vehicleClass === 'truck' || vehicleClass === 'suv' ? 0.08 : 0;
    return {
      tier,
      speedMultiplier: Math.min(0.95, 0.9 - t * 0.24 + clearanceBonus),
      accelMultiplier: Math.min(0.92, 0.86 - t * 0.26 + clearanceBonus),
      gripPenalty: rainGrip + 0.14 + t * 0.1,
      turnDamp: 0.92 - t * 0.14,
      splashIntensity: 0.55 + t * 0.3,
      stallThreshold,
      stalled: depthM > stallThreshold,
    };
  }

  // Deep (>= 0.65m): heavy resistance, slow crawl, vehicle-class stall risk
  const over = Math.min(1, (depthM - 0.65) / 0.65);
  const clearanceBonus = vehicleClass === 'truck' ? 0.14 : vehicleClass === 'suv' ? 0.09 : 0;
  return {
    tier,
    speedMultiplier: Math.max(0.32, 0.62 - over * 0.28 + clearanceBonus),
    accelMultiplier: Math.max(0.28, 0.56 - over * 0.28 + clearanceBonus),
    gripPenalty: rainGrip + 0.26,
    turnDamp: 0.74 - over * 0.1,
    splashIntensity: 0.85 + over * 0.15,
    stallThreshold,
    stalled: depthM > stallThreshold,
  };
}

/* ============================================================================
 * 3. SPEED-SENSITIVE SMOOTH STEERING & OPTIONAL ROAD-ALIGNMENT ASSIST
 * ========================================================================== */

export function computeSmoothedSteerInput(
  currentSmoothed: number,
  rawInput: number,
  dt: number,
  sensitivity: number
): number {
  const safeDt = Math.min(0.1, Math.max(0, dt));
  const sens = clampNumber(sensitivity, 0.6, 1.5, 1.0);
  // Slightly faster return-to-center than turn-in for crisp corner exit stability
  const rampRate = rawInput !== 0 ? 7.5 * sens : 10.5;
  const alpha = 1 - Math.exp(-rampRate * safeDt);
  const next = currentSmoothed + (rawInput - currentSmoothed) * alpha;
  return Math.abs(next) < 0.002 && rawInput === 0 ? 0 : Math.max(-1, Math.min(1, next));
}

export function computeSpeedSensitiveSteerGain(
  forwardSpeedAbs: number,
  vehicleClass: DrivableVehicleClass,
  sensitivity: number
): number {
  const sens = clampNumber(sensitivity, 0.6, 1.5, 1.0);
  // Responsive low-speed ramp without snapping at tiny creep speeds
  const lowSpeedRamp = Math.min(1, forwardSpeedAbs / 8.5);
  // Calm, stable steering at high speed so cars don't twitch into walls
  const highSpeedFloor = vehicleClass === 'moto' ? 0.54 : vehicleClass === 'sport' ? 0.5 : 0.44;
  const highSpeedDamp = Math.max(highSpeedFloor, 1 - forwardSpeedAbs / 56);
  return lowSpeedRamp * highSpeedDamp * sens;
}

/**
 * Subtle, non-intrusive steering assist that gently nudges yaw toward the nearest
 * 90-degree avenue heading ONLY when the player is driving along a road without
 * actively steering against it. Never hijacks control or forces turns.
 */
export function computeGentleRoadAssistYawDelta(
  x: number,
  z: number,
  yaw: number,
  forwardSpeed: number,
  rawSteerInput: number,
  assistLevel: SteeringAssistLevel,
  dt: number
): number {
  if (assistLevel === 'off' || rawSteerInput !== 0 || forwardSpeed < 4.5) return 0;
  const roadMask = computeRoadCrownMask(x, z);
  if (roadMask < 0.45) return 0;

  // Snap target is nearest cardinal avenue direction (0, PI/2, PI, -PI/2)
  const cardinal = Math.round(yaw / (Math.PI * 0.5)) * (Math.PI * 0.5);
  let err = cardinal - yaw;
  while (err > Math.PI) err -= Math.PI * 2;
  while (err < -Math.PI) err += Math.PI * 2;

  // Only assist when already roughly aligned within 16 degrees of the avenue
  if (Math.abs(err) > 0.28 || Math.abs(err) < 0.004) return 0;

  const strength = assistLevel === 'high' ? 1.55 : 0.78;
  const maxStep = Math.min(Math.abs(err), strength * dt * roadMask);
  return Math.sign(err) * maxStep;
}

/* ============================================================================
 * 4. CAMERA SMOOTHING, LOOK-AHEAD & SHAKE SCALING
 * ========================================================================== */

export function resolveCameraSmoothingFactor(level: CameraSmoothingLevel): number {
  if (level === 'off') return 22.0;
  if (level === 'high') return 5.8;
  return 9.8; // 'normal'
}

export function resolveCameraShakeMultiplier(level: CameraShakeLevel): number {
  if (level === 'off') return 0.0;
  if (level === 'low') return 0.45;
  return 1.0; // 'normal'
}

export function computeCameraLookAheadOffset(
  vx: number,
  vz: number,
  maxLeadMeters: number
): { x: number; z: number } {
  const speed = Math.hypot(vx, vz);
  if (speed < 1.2) return { x: 0, z: 0 };
  const lead = Math.min(maxLeadMeters, speed * 0.24);
  return {
    x: (vx / speed) * lead,
    z: (vz / speed) * lead,
  };
}
