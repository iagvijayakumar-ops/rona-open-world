import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  clampRetroConfig,
  computeLowResDimensions,
  computeUnitsPerPixel,
  DEFAULT_RETRO_CONFIG,
  RETRO_QUALITY_PATCHES,
  snapCameraToPixelGrid,
} from '../src/game/retro/retroConfig';
import {
  createPixelSpriteTexture,
  createSamplePixelFoliageTexture,
} from '../src/game/retro/RetroBillboard';
import { resolveRetroAtmospherePalette } from '../src/game/retro/RetroPalette';
import {
  createInitialWeaponInventory,
  quantizeAimDirection16,
  WEAPON_CATALOG,
} from '../src/game/weaponSystem';

test('computeLowResDimensions preserves square pixels across aspect ratios including 180p extreme retro', () => {
  const hd180 = computeLowResDimensions(1920, 1080, 180);
  assert.equal(hd180.height, 180);
  assert.equal(hd180.width, 320);

  const hd270 = computeLowResDimensions(1920, 1080, 270);
  assert.equal(hd270.height, 270);
  assert.equal(hd270.width, 480);

  const hd360 = computeLowResDimensions(1920, 1080, 360);
  assert.equal(hd360.height, 360);
  assert.equal(hd360.width, 640);

  const ultrawide = computeLowResDimensions(2560, 1080, 270);
  assert.equal(ultrawide.height, 270);
  assert.equal(ultrawide.width, 640);
});

test('computeUnitsPerPixel matches orthographic vertical frustum height', () => {
  const upp = computeUnitsPerPixel(13.5, 270);
  assert.ok(Math.abs(upp - 0.1) < 1e-9);
});

test('snapCameraToPixelGrid locks local X/Y to exact multiples of unitsPerPixel with bounded remainder', () => {
  const pitch = THREE.MathUtils.degToRad(38);
  const yaw = THREE.MathUtils.degToRad(45);
  const camDir = new THREE.Vector3(
    Math.sin(yaw) * Math.cos(pitch),
    Math.sin(pitch),
    Math.cos(yaw) * Math.cos(pitch)
  ).normalize();
  const forward = camDir.clone().negate().normalize();
  const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward).normalize();

  const unitsPerPixel = computeUnitsPerPixel(13.5, 270); // 0.1m/px
  const smoothPos = new THREE.Vector3(42.137, 118.463, -27.819);

  const result = snapCameraToPixelGrid(smoothPos, right, up, forward, unitsPerPixel);

  // Verify snapped local X & Y are exact integer multiples of unitsPerPixel
  const snappedLocalX = result.snappedPosition.dot(right) / unitsPerPixel;
  const snappedLocalY = result.snappedPosition.dot(up) / unitsPerPixel;
  assert.ok(Math.abs(snappedLocalX - Math.round(snappedLocalX)) < 1e-6);
  assert.ok(Math.abs(snappedLocalY - Math.round(snappedLocalY)) < 1e-6);

  // Verify depth along camera forward axis is preserved identically
  const origLocalZ = smoothPos.dot(forward);
  const snappedLocalZ = result.snappedPosition.dot(forward);
  assert.ok(Math.abs(origLocalZ - snappedLocalZ) < 1e-6);

  // Verify sub-pixel remainder lies strictly within [-0.5, 0.5] pixels
  assert.ok(result.subpixelOffsetX >= -0.50001 && result.subpixelOffsetX <= 0.50001);
  assert.ok(result.subpixelOffsetY >= -0.50001 && result.subpixelOffsetY <= 0.50001);
});

test('clampRetroConfig enforces safe thresholds, hex colors, cameraMode, and resolution whitelist', () => {
  const sanitized = clampRetroConfig({
    targetHeight: 999 as unknown as 270,
    celShadowThreshold: 0.6,
    celLitThreshold: 0.4, // lower than shadow threshold — must be raised cleanly
    shadowTintColor: 'not-a-hex',
    depthThreshold: -5,
    cameraPitchDeg: 120,
    cameraMode: 'invalid' as unknown as 'retro_ortho',
    qualityPreset: 'ultra' as unknown as 'high',
  });

  assert.equal(sanitized.targetHeight, DEFAULT_RETRO_CONFIG.targetHeight);
  assert.ok(sanitized.celLitThreshold >= sanitized.celShadowThreshold + 0.05);
  assert.equal(sanitized.shadowTintColor, DEFAULT_RETRO_CONFIG.shadowTintColor);
  assert.equal(sanitized.depthThreshold, 0.25);
  assert.equal(sanitized.cameraPitchDeg, 58);
  assert.equal(sanitized.cameraMode, 'retro_ortho');
  assert.equal(sanitized.qualityPreset, 'medium');
});

test('RETRO_QUALITY_PATCHES map low/medium/high to 180p/270p/360p presets', () => {
  assert.equal(RETRO_QUALITY_PATCHES.low.targetHeight, 180);
  assert.equal(RETRO_QUALITY_PATCHES.medium.targetHeight, 270);
  assert.equal(RETRO_QUALITY_PATCHES.high.targetHeight, 360);
});

test('resolveRetroAtmospherePalette delivers distinct day/sunset/night palettes with cool purple-blue outdoor shadows', () => {
  const day = resolveRetroAtmospherePalette(1.0, false, 0, 'auto');
  const sunset = resolveRetroAtmospherePalette(0.5, false, 0, 'sunset');
  const night = resolveRetroAtmospherePalette(0.0, false, 0, 'auto');
  const floodRain = resolveRetroAtmospherePalette(0.8, true, 3, 'auto');

  assert.equal(day.id, 'day');
  assert.equal(sunset.id, 'sunset');
  assert.equal(night.id, 'night');
  assert.ok(day.shadowTintHex.startsWith('#'));
  assert.notEqual(day.waterDeepHex, night.waterDeepHex);
  assert.ok(floodRain.waterHighlightHex.startsWith('#'));
});

test('createPixelSpriteTexture builds NearestFilter sRGB alpha-cutout textures', () => {
  const tex = createPixelSpriteTexture(['.X', 'X.'], { X: '#ff00aa' });
  assert.equal(tex.minFilter, THREE.NearestFilter);
  assert.equal(tex.magFilter, THREE.NearestFilter);
  assert.equal(tex.generateMipmaps, false);
  assert.equal(tex.colorSpace, THREE.SRGBColorSpace);

  const foliage = createSamplePixelFoliageTexture();
  assert.equal(foliage.image.width, 16);
  assert.equal(foliage.image.height, 16);
});

test('clampRetroConfig bounds building fade radius, night glow, vegetation density, and water quality', () => {
  const sanitized = clampRetroConfig({
    buildingFadeEnabled: true,
    buildingFadeRadius: 999,
    nightGlowRadius: 2,
    nightGlowIntensity: 9,
    vegetationDensity: 'extreme' as unknown as 'high',
    waterQuality: 'ultra' as unknown as 'high',
  });
  assert.equal(sanitized.buildingFadeEnabled, true);
  assert.equal(sanitized.buildingFadeRadius, 18);
  assert.equal(sanitized.nightGlowRadius, 6);
  assert.equal(sanitized.nightGlowIntensity, 2.0);
  assert.equal(sanitized.vegetationDensity, 'high');
  assert.equal(sanitized.waterQuality, 'high');
});

test('weapon catalog and 16-direction retro aiming work deterministically', () => {
  assert.equal(WEAPON_CATALOG.length, 6);
  const inv = createInitialWeaponInventory();
  assert.ok(inv.unlocked.includes('fists'));
  assert.ok(inv.unlocked.includes('pistol'));
  assert.equal(inv.armor, 50);

  const step = (Math.PI * 2) / 16;
  const q0 = quantizeAimDirection16(0.05);
  assert.equal(q0.index, 0);
  assert.ok(Math.abs(q0.snappedYaw) < 1e-6);
  const q1 = quantizeAimDirection16(step + 0.04);
  assert.equal(q1.index, 1);
  assert.ok(Math.abs(q1.snappedYaw - step) < 1e-6);
});
