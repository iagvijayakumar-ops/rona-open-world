import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyFloodDepthTier,
  computeCameraLookAheadOffset,
  computeFloodDepthAt,
  computeGentleRoadAssistYawDelta,
  computeRoadCrownMask,
  computeSmoothedSteerInput,
  computeSpeedSensitiveSteerGain,
  DEFAULT_DRIVING_SETTINGS,
  evaluateVehicleFloodPhysics,
  getVehicleStallThreshold,
  resolveCameraShakeMultiplier,
  resolveCameraSmoothingFactor,
  sanitizeDrivingSettings,
} from '../src/game/drivingAndFloodMath';
import { resolveRetroAtmospherePalette } from '../src/game/retro/RetroPalette';

test('sanitizeDrivingSettings clamps ranges and falls back safely on invalid values', () => {
  const clean = sanitizeDrivingSettings({
    steeringAssist: 'high',
    cameraSmoothing: 'high',
    cameraDistance: 2.8,
    cameraShake: 'off',
    drivingSensitivity: 0.1,
    roadGuidance: false,
    vehicleSpeedDisplay: false,
  });
  assert.equal(clean.steeringAssist, 'high');
  assert.equal(clean.cameraSmoothing, 'high');
  assert.equal(clean.cameraDistance, 1.4);
  assert.equal(clean.cameraShake, 'off');
  assert.equal(clean.drivingSensitivity, 0.6);
  assert.equal(clean.roadGuidance, false);
  assert.equal(clean.vehicleSpeedDisplay, false);

  const fallback = sanitizeDrivingSettings({
    steeringAssist: 'auto' as never,
    cameraSmoothing: 'ultra' as never,
    cameraDistance: Number.NaN,
    cameraShake: 'max' as never,
    drivingSensitivity: Number.POSITIVE_INFINITY,
  });
  assert.deepEqual(fallback, DEFAULT_DRIVING_SETTINGS);
});

test('computeRoadCrownMask distinguishes 60m avenues from off-road city blocks', () => {
  assert.ok(computeRoadCrownMask(0, 12) > 0.95);
  assert.ok(computeRoadCrownMask(60, -18) > 0.95);
  assert.ok(computeRoadCrownMask(22, 120) > 0.95);
  assert.equal(computeRoadCrownMask(30, 30), 0);
  assert.equal(computeRoadCrownMask(-30, 90), 0);
});

test('computeFloodDepthAt keeps elevated northern avenues readable while flooding low southern basins', () => {
  assert.equal(computeFloodDepthAt(30, 95, 0.9, 0, 0), 0);
  assert.equal(computeFloodDepthAt(30, 95, 0.02, 3, 0), 0);

  // Stage 3 monsoon: northern avenue stays dry while southern Old Rona basin floods deeply
  const northAvenueDepth = computeFloodDepthAt(0, -60, 0.95, 3, 0);
  const southBlockDepth = computeFloodDepthAt(30, 95, 0.95, 3, 0);
  const southRoadCrownDepth = computeFloodDepthAt(0, 95, 0.95, 3, 0);

  assert.equal(northAvenueDepth, 0);
  assert.ok(southBlockDepth > 0.8, `expected deep south basin, got ${southBlockDepth}`);
  assert.ok(
    southRoadCrownDepth < southBlockDepth,
    'road crown drainage should keep avenue shallower than adjacent low blocks'
  );
});

test('progressive 3-tier flood physics slows vehicles smoothly and respects vehicle clearance & suspension', () => {
  assert.equal(classifyFloodDepthTier(0.02), 'dry');
  assert.equal(classifyFloodDepthTier(0.18), 'shallow');
  assert.equal(classifyFloodDepthTier(0.45), 'moderate');
  assert.equal(classifyFloodDepthTier(0.85), 'deep');

  const dryCar = evaluateVehicleFloodPhysics(0.02, 'car', 0, false);
  const shallowCar = evaluateVehicleFloodPhysics(0.18, 'car', 0, true);
  const moderateCar = evaluateVehicleFloodPhysics(0.48, 'car', 0, true);
  const deepCar = evaluateVehicleFloodPhysics(0.82, 'car', 0, true);

  assert.equal(dryCar.stalled, false);
  assert.ok(dryCar.speedMultiplier > shallowCar.speedMultiplier);
  assert.ok(shallowCar.speedMultiplier > moderateCar.speedMultiplier);
  assert.ok(moderateCar.speedMultiplier > deepCar.speedMultiplier);
  assert.ok(shallowCar.splashIntensity > 0 && deepCar.splashIntensity > shallowCar.splashIntensity);
  assert.equal(deepCar.stalled, true);

  // Higher clearance vehicles & lifted suspension survive deeper water without stalling
  const deepTruck = evaluateVehicleFloodPhysics(0.82, 'truck', 0, true);
  const deepRig = evaluateVehicleFloodPhysics(1.2, 'rig', 0, true);
  assert.equal(deepTruck.stalled, false);
  assert.equal(deepRig.stalled, false);
  assert.ok(getVehicleStallThreshold('car', 2) > getVehicleStallThreshold('car', 0));
  assert.ok(getVehicleStallThreshold('truck', 0) > getVehicleStallThreshold('sport', 0));
});

test('smooth steering and speed-sensitive gain prevent twitchy high-speed steering', () => {
  const step1 = computeSmoothedSteerInput(0, 1, 0.016, 1.0);
  assert.ok(step1 > 0.05 && step1 < 0.35, `expected gradual ramp, got ${step1}`);

  const centered = computeSmoothedSteerInput(0.3, 0, 0.1, 1.0);
  assert.ok(centered < 0.15, `expected smooth recentering, got ${centered}`);

  const lowSpeedGain = computeSpeedSensitiveSteerGain(9, 'car', 1.0);
  const highSpeedGain = computeSpeedSensitiveSteerGain(34, 'car', 1.0);
  assert.ok(lowSpeedGain > highSpeedGain, 'steering should damp smoothly at higher speed');
});

test('gentle road steering assist never overrides active steering or off-angle driving', () => {
  // Off returns 0
  assert.equal(computeGentleRoadAssistYawDelta(0, 0, 0.12, 12, 0, 'off', 0.016), 0);
  // Active steering input returns 0 (never fights player)
  assert.equal(computeGentleRoadAssistYawDelta(0, 0, 0.12, 12, 1, 'high', 0.016), 0);
  // Off-road block center returns 0
  assert.equal(computeGentleRoadAssistYawDelta(30, 30, 0.12, 12, 0, 'high', 0.016), 0);
  // Large intentional turn angle (> 16 deg) returns 0
  assert.equal(computeGentleRoadAssistYawDelta(0, 0, 0.5, 12, 0, 'high', 0.016), 0);

  // Subtle alignment when cruising along avenue near cardinal heading
  const lowDelta = computeGentleRoadAssistYawDelta(0, 0, 0.12, 12, 0, 'low', 0.016);
  const highDelta = computeGentleRoadAssistYawDelta(0, 0, 0.12, 12, 0, 'high', 0.016);
  assert.ok(lowDelta < 0, 'should nudge gently back toward 0 rad heading');
  assert.ok(Math.abs(highDelta) > Math.abs(lowDelta));
  assert.ok(Math.abs(highDelta) <= 0.12, 'must never overshoot cardinal target');
});

test('camera look-ahead, smoothing, and shake helpers behave monotonically', () => {
  assert.deepEqual(computeCameraLookAheadOffset(0.2, 0.2, 5.5), { x: 0, z: 0 });
  const lead = computeCameraLookAheadOffset(0, -25, 5.5);
  assert.equal(lead.x, 0);
  assert.ok(lead.z < -4 && lead.z >= -5.5);

  assert.ok(resolveCameraSmoothingFactor('off') > resolveCameraSmoothingFactor('normal'));
  assert.ok(resolveCameraSmoothingFactor('normal') > resolveCameraSmoothingFactor('high'));
  assert.equal(resolveCameraShakeMultiplier('off'), 0);
  assert.ok(resolveCameraShakeMultiplier('low') < resolveCameraShakeMultiplier('normal'));
});

test('retro floodwater palette remains dark and atmospheric without bright white-blue glare', () => {
  for (const mode of ['day', 'sunset', 'night'] as const) {
    const pal = resolveRetroAtmospherePalette(0.5, true, 3, mode);
    const hex = parseInt(pal.waterHighlightHex.replace('#', ''), 16);
    const r = ((hex >> 16) & 255) / 255;
    const g = ((hex >> 8) & 255) / 255;
    const b = (hex & 255) / 255;
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    assert.ok(
      luminance < 0.45,
      `water highlight in ${mode} mode should stay restrained (<0.45 luma), got ${luminance.toFixed(3)}`
    );
  }
});
