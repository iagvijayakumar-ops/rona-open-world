import test from 'node:test';
import assert from 'node:assert/strict';
import {
  completeMissionTransition,
  createInitialMissionState,
  evaluateScenarioMastery,
  failMission,
  getOptionalObjective,
  restartMission,
  setMissionCheckpoint,
  validateMissionCatalog,
} from '../src/game/missionEngine';
import { MISSIONS } from '../src/data/gameData';

import {
  canLockMoralBranch,
  canOpenFloodControlDam,
  getCompassBearing,
  INITIAL_CAMPAIGN_STATE,
  sanitizeCampaignState,
} from '../src/game/campaignState';

test('validateMissionCatalog verifies all 10 campaign missions (M01-M10 across 5 Acts)', () => {
  const result = validateMissionCatalog(MISSIONS);
  assert.equal(result.valid, true, result.errors.join('; '));
  assert.equal(MISSIONS.length, 10);
  const acts = new Set(MISSIONS.map((m) => m.act));
  assert.deepEqual(Array.from(acts).sort(), [1, 2, 3, 4, 5]);
});

test('campaignState guards prevent bypassing Dam prerequisites or overwriting locked branch', () => {
  assert.equal(canLockMoralBranch(INITIAL_CAMPAIGN_STATE), true);
  assert.equal(canOpenFloodControlDam(INITIAL_CAMPAIGN_STATE, 'M08').allowed, false);

  const lockedRobin = sanitizeCampaignState({
    ...INITIAL_CAMPAIGN_STATE,
    moralBranch: 'robin_hood',
    clinicsRestored: 2,
    sheltersRestored: false,
  });
  assert.equal(canLockMoralBranch(lockedRobin), false);
  assert.equal(canOpenFloodControlDam(lockedRobin, 'M08').allowed, false);

  const readyForDam = sanitizeCampaignState({
    ...lockedRobin,
    clinicsRestored: 3,
    sheltersRestored: true,
  });
  assert.equal(canOpenFloodControlDam(readyForDam, 'M08').allowed, true);

  assert.equal(getCompassBearing(0, -100), 'N');
  assert.equal(getCompassBearing(100, 0), 'E');
  assert.equal(getCompassBearing(0, 100), 'S');
  assert.equal(getCompassBearing(-100, 100), 'SW');
});

test('mission state machine supports checkpoint, failure, restart, optional bonus, and idempotent completion', () => {
  let state = createInitialMissionState([], 0);
  assert.equal(state.activeMissionId, 'M01');
  assert.equal(state.records.M01.status, 'active');
  assert.equal(state.records.M02.status, 'locked');

  // Checkpoint -> Fail -> Restart preserving checkpoint
  state = setMissionCheckpoint(state, 'M01', 'first_dossier_pulled');
  assert.equal(state.records.M01.checkpointId, 'first_dossier_pulled');

  state = failMission(state, 'M01', 'Trace hit 100%');
  assert.equal(state.records.M01.status, 'failed');
  assert.equal(state.records.M01.failureReason, 'Trace hit 100%');

  state = restartMission(state, 'M01', true);
  assert.equal(state.records.M01.status, 'active');
  assert.equal(state.records.M01.checkpointId, 'first_dossier_pulled');
  assert.equal(state.records.M01.attempts, 2);

  // Complete M01 with optional objective bonus
  const opt = getOptionalObjective('M01');
  const completed = completeMissionTransition(state, 'M01', true);
  assert.equal(completed.bonusAwarded, true);
  assert.equal(completed.rewardCash, MISSIONS[0].rewardCash + opt.bonusCash);
  assert.equal(completed.nextMissionId, 'M02');
  assert.equal(completed.nextState.records.M01.status, 'completed');
  assert.equal(completed.nextState.records.M02.status, 'active');

  // Completing M01 a second time awards zero duplicate cash
  const duplicate = completeMissionTransition(completed.nextState, 'M01', true);
  assert.equal(duplicate.rewardCash, 0);
  assert.equal(duplicate.bonusAwarded, false);
});

test('evaluateScenarioMastery scores all 4 educational inoculation pillars accurately', () => {
  const analyst = evaluateScenarioMastery({
    won: true,
    anomaliesFound: 3,
    totalAnomalies: 3,
    stampedTactics: ['PHANTOM_LAW', 'ISOLATION_TRAP', 'AUTHORITY_SPOOF'],
    protocolCompleted: true,
    timeSec: 52,
  });
  assert.equal(analyst.grade, 'ANALYST');
  assert.equal(analyst.totalScore, 100);
  assert.equal(analyst.pillars.length, 4);
  assert.ok(analyst.pillars.every((p) => p.passed && p.explanation.length > 20));

  const vulnerable = evaluateScenarioMastery({
    won: false,
    anomaliesFound: 0,
    totalAnomalies: 3,
    stampedTactics: [],
    protocolCompleted: false,
    timeSec: 120,
  });
  assert.equal(vulnerable.grade, 'VULNERABLE');
  assert.ok(vulnerable.totalScore < 55);
});
