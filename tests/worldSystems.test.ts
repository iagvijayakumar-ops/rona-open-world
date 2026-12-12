import test from 'node:test';
import assert from 'node:assert/strict';
import { getInfiniteDistrictInfo, getInfiniteGroundHeightAt } from '../src/game/worldChunkManager';
import { computeGpsRoute } from '../src/game/gpsRouter';
import { generateJobBoard, generateRandomWorldEvent } from '../src/game/jobSystem';
import {
  computePoliceDetectionRadius,
  getWeatherPhysicsModifiers,
  hasLineOfSight2D,
} from '../src/game/policeAndWeatherMath';

test('getInfiniteDistrictInfo maps core and infinite outer coordinates deterministically', () => {
  assert.equal(getInfiniteDistrictInfo(0, 0).name, 'Silk Grid');
  assert.equal(getInfiniteDistrictInfo(120, -120).name, 'Koramangala-9');
  assert.equal(getInfiniteDistrictInfo(-120, -120).name, 'Civic Plaza');
  assert.equal(getInfiniteDistrictInfo(120, 120).name, 'Dockside');
  assert.equal(getInfiniteDistrictInfo(-120, 120).name, 'Old Rona');

  // Outer coordinates are deterministic across repeated queries
  const a = getInfiniteDistrictInfo(480, -360);
  const b = getInfiniteDistrictInfo(480, -360);
  assert.deepEqual(a, b);
  assert.equal(a.theme, 'tech');
});

test('getInfiniteGroundHeightAt returns continuous road vs sidewalk elevation across negative and positive coords', () => {
  assert.equal(getInfiniteGroundHeightAt(0, 0), 0.035);
  assert.equal(getInfiniteGroundHeightAt(-120, 60), 0.035);
  assert.equal(getInfiniteGroundHeightAt(30, 30), 0.05);
  assert.equal(getInfiniteGroundHeightAt(-30, -30), 0.05);
});

test('computeGpsRoute computes valid A* road-graph route and maneuver instruction', () => {
  const route = computeGpsRoute(0, 0, 0, 120, -120);
  assert.ok(route.points.length >= 2);
  assert.ok(route.totalDistM > 100);
  assert.ok(route.instruction.length > 0);
  assert.ok(route.streetName.length > 0);
});

test('6-state monsoon weather modifiers progressively reduce visibility and road grip during floods', () => {
  const clear = getWeatherPhysicsModifiers(0, false);
  const rain = getWeatherPhysicsModifiers(1, true);
  const crisis = getWeatherPhysicsModifiers(4, true);
  const recovery = getWeatherPhysicsModifiers(5, true);

  assert.equal(clear.roadGripFactor, 1.0);
  assert.equal(clear.waterDepthM, 0);
  assert.ok(rain.roadGripFactor < clear.roadGripFactor);
  assert.ok(crisis.roadGripFactor < rain.roadGripFactor);
  assert.ok(crisis.visibilityRangeM < clear.visibilityRangeM);
  assert.ok(crisis.waterDepthM >= 1.0);
  assert.ok(recovery.waterDepthM < crisis.waterDepthM);

  // Police visual detection range drops during Stage 4 monsoon storm
  const clearDet = computePoliceDetectionRadius(3, 0, false);
  const stormDet = computePoliceDetectionRadius(3, 4, true);
  assert.ok(stormDet < clearDet);
});

test('hasLineOfSight2D blocks police sightlines behind buildings and passes on open avenues', () => {
  const buildingBox = (x: number, z: number) => x >= 15 && x <= 35 && z >= -10 && z <= 10;

  // Sightline straight through the building box is blocked
  assert.equal(hasLineOfSight2D(0, 0, 50, 0, 80, buildingBox), false);

  // Sightline along open parallel street succeeds
  assert.equal(hasLineOfSight2D(0, 25, 50, 25, 80, buildingBox), true);

  // Beyond max detection range returns false even without buildings
  assert.equal(hasLineOfSight2D(0, 25, 110, 25, 80, buildingBox), false);
});

test('repeatable job board scales with flood stage and world event generator yields valid locations', () => {
  const dryBoard = generateJobBoard(0, 1);
  const floodBoard = generateJobBoard(4, 1);
  assert.ok(dryBoard.length >= 4);
  assert.ok(floodBoard.some((j) => j.category === 'flood'));

  const evt = generateRandomWorldEvent(4);
  assert.ok(evt.title.length > 0);
  assert.ok(Number.isFinite(evt.x) && Number.isFinite(evt.z));
  assert.ok(evt.rewardCash > 0);
});
