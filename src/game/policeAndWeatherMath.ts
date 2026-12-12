/**
 * Pure deterministic Police Line-of-Sight, Weather Visibility & Road-Traction Math.
 * Used directly by NagaraWorld.ts and verified by unit tests.
 */

export type PoliceAiState = 'idle' | 'pursuit' | 'searching' | 'evading';

export interface WeatherPhysicsModifiers {
  visibilityRangeM: number;
  roadGripFactor: number; // 1.0 = dry asphalt, lower = slicker braking/cornering
  maxSpeedFactor: number;
  waterDepthM: number;
}

/**
 * 6-State Dynamic Monsoon Weather & Flood Modifiers (Stages 0..5):
 * 0 Clear -> 1 Heavy Rain -> 2 Rising Water -> 3 Severe Flooding -> 4 Monsoon Crisis -> 5 Recovery
 */
export function getWeatherPhysicsModifiers(floodStage: number, rainEnabled: boolean): WeatherPhysicsModifiers {
  const stage = Math.max(0, Math.min(5, Math.round(floodStage)));
  switch (stage) {
    case 0:
      return {
        visibilityRangeM: rainEnabled ? 96 : 120,
        roadGripFactor: rainEnabled ? 0.84 : 1.0,
        maxSpeedFactor: rainEnabled ? 0.96 : 1.0,
        waterDepthM: 0,
      };
    case 1:
      return {
        visibilityRangeM: 88,
        roadGripFactor: 0.78,
        maxSpeedFactor: 0.94,
        waterDepthM: 0.08,
      };
    case 2:
      return {
        visibilityRangeM: 76,
        roadGripFactor: 0.72,
        maxSpeedFactor: 0.88,
        waterDepthM: 0.35,
      };
    case 3:
      return {
        visibilityRangeM: 64,
        roadGripFactor: 0.64,
        maxSpeedFactor: 0.78,
        waterDepthM: 0.72,
      };
    case 4:
      return {
        visibilityRangeM: 54,
        roadGripFactor: 0.56,
        maxSpeedFactor: 0.68,
        waterDepthM: 1.15,
      };
    case 5:
    default:
      return {
        visibilityRangeM: 82,
        roadGripFactor: 0.74,
        maxSpeedFactor: 0.86,
        waterDepthM: 0.42,
      };
  }
}

/**
 * Computes weather- and wanted-level-adjusted police visual detection radius in meters.
 */
export function computePoliceDetectionRadius(heat: number, floodStage: number, rainEnabled: boolean): number {
  const weather = getWeatherPhysicsModifiers(floodStage, rainEnabled);
  const heatBonus = Math.max(0, Math.min(5, heat)) * 7;
  return Math.min(130, Math.round(weather.visibilityRangeM * 0.72 + heatBonus));
}

/**
 * 2D Building Line-of-Sight raymarch between (ax, az) and (bx, bz).
 * Returns false if any building collider blocks the sightline between police unit and player.
 */
export function hasLineOfSight2D(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  maxRange: number,
  isBlockedAt: (x: number, z: number) => boolean
): boolean {
  const dx = bx - ax;
  const dz = bz - az;
  const dist = Math.hypot(dx, dz);
  if (dist > maxRange) return false;
  if (dist < 4.5) return true;

  const stepSize = 3.2;
  const steps = Math.max(2, Math.floor(dist / stepSize));
  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const sx = ax + dx * t;
    const sz = az + dz * t;
    if (isBlockedAt(sx, sz)) {
      return false;
    }
  }
  return true;
}
