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

test('validateMissionCatalog verifies all 8 campaign missions (M01-M08)', () => {
  const result = validateMissionCatalog(MISSIONS);
  assert.equal(result.valid, true, result.errors.join('; '));
  assert.equal(MISSIONS.length, 8);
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
