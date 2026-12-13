import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clearSavedGame,
  DEFAULT_WARDROBE,
  loadSavedGame,
  loadSavedGameWithDiagnostics,
  StorageLike,
  writeSavedGame,
} from '../src/game/saveManager';
import { DEFAULT_GAME_SETTINGS } from '../src/data/gameData';
import { DEFAULT_VEHICLE_MODS } from '../src/game/jobSystem';
import { INITIAL_CAMPAIGN_STATE } from '../src/game/campaignState';

function createMemoryStorage(): StorageLike & { dump: () => Record<string, string> } {
  const map = new Map<string, string>();
  return {
    getItem: (k) => (map.has(k) ? map.get(k)! : null),
    setItem: (k, v) => {
      map.set(k, v);
    },
    removeItem: (k) => {
      map.delete(k);
    },
    dump: () => Object.fromEntries(map.entries()),
  };
}

test('writeSavedGame and loadSavedGame roundtrip all campaign and upgrade fields cleanly', () => {
  const storage = createMemoryStorage();
  const written = writeSavedGame(
    {
      cash: 128500,
      rep: 95,
      trace: 34,
      missionIdx: 3,
      completedMissions: ['M01', 'M02', 'M03'],
      missionCheckpoints: { M04: 'entered_apex' },
      harvestedMarks: ['kulkarni'],
      fundedNodes: ['emp', 'rig'],
      m3SubStage: 'HAUL_APEX',
      m4Escaping: true,
      mirrorScore: 88,
      endingChoice: null,
      ledger: [],
      wardrobe: DEFAULT_WARDROBE,
      timeMode: 'day',
      settings: { ...DEFAULT_GAME_SETTINGS, graphicsQuality: 'medium' },
      messages: [],
      evidenceChips: 4,
      completedJobsCount: 7,
      districtTrust: 72,
      safehouseUpgrades: ['signal_booster'],
      vehicleMods: { ...DEFAULT_VEHICLE_MODS, suspensionLevel: 2, paintHex: '#22d3ee' },
      unlockedEvidenceIds: ['ev_pump_log', 'ev_escrow_wire'],
      floodStage: 3,
      campaignState: {
        ...INITIAL_CAMPAIGN_STATE,
        moralBranch: 'robin_hood',
        vaultCodeRevealed: true,
        vaultOpened: true,
        clinicsRestored: 2,
      },
    },
    storage
  );

  assert.equal(written.version, 3);
  const loaded = loadSavedGame(storage);
  assert.ok(loaded);
  assert.equal(loaded.cash, 128500);
  assert.equal(loaded.missionIdx, 3);
  assert.equal(loaded.settings.graphicsQuality, 'medium');
  assert.equal(loaded.vehicleMods.suspensionLevel, 2);
  assert.equal(loaded.floodStage, 3);
  assert.equal(loaded.missionCheckpoints.M04, 'entered_apex');
  assert.equal(loaded.campaignState?.moralBranch, 'robin_hood');
  assert.equal(loaded.campaignState?.clinicsRestored, 2);
});

test('migrates legacy v2 save with balanced graphicsQuality and clamps out-of-range fields', () => {
  const storage = createMemoryStorage();
  storage.setItem(
    'sz_rona_save_v2',
    JSON.stringify({
      version: 2,
      savedAt: '2026-01-01T00:00:00.000Z',
      cash: -500,
      rep: 'not-a-number',
      trace: 250,
      missionIdx: 99,
      completedMissions: ['M01', 'FAKE_ID'],
      settings: { graphicsQuality: 'balanced', mouseSensitivity: 99, masterVolume: -1 },
      wardrobe: { outfitId: 'cyber', coatHex: 'not-a-hex', capeStyle: 'full', accessory: 'visor' },
      floodStage: 12,
    })
  );

  const diag = loadSavedGameWithDiagnostics(storage);
  assert.equal(diag.migratedFromVersion, 2);
  assert.equal(diag.recoveredCorruption, false);
  assert.ok(diag.data);
  assert.equal(diag.data.version, 3);
  assert.equal(diag.data.cash, 0);
  assert.equal(diag.data.rep, 10);
  assert.equal(diag.data.trace, 100);
  assert.equal(diag.data.missionIdx, 15);
  assert.deepEqual(diag.data.completedMissions, ['M01']);
  assert.equal(diag.data.settings.graphicsQuality, 'medium');
  assert.equal(diag.data.settings.mouseSensitivity, 2.2);
  assert.equal(diag.data.settings.masterVolume, 0);
  assert.equal(diag.data.wardrobe.coatHex, DEFAULT_WARDROBE.coatHex);
  assert.equal(diag.data.floodStage, 5);
  assert.ok(storage.getItem('sz_rona_save_v3'));
});

test('recovers cleanly from corrupted JSON save and backs up raw string', () => {
  const storage = createMemoryStorage();
  storage.setItem('sz_rona_save_v3', '{corrupted_json:::');

  const diag = loadSavedGameWithDiagnostics(storage);
  assert.equal(diag.data, null);
  assert.equal(diag.recoveredCorruption, true);
  assert.ok(diag.warning);
  assert.equal(storage.getItem('sz_rona_save_v3'), null);
  assert.equal(storage.getItem('sz_rona_save_corrupt_backup'), '{corrupted_json:::');

  clearSavedGame(storage);
  assert.equal(loadSavedGame(storage), null);
});
