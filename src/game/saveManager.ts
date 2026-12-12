import {
  DEFAULT_GAME_SETTINGS,
  GameSettings,
  LedgerEntry,
  MissionId,
  RansomPlanNode,
  SmartphoneMessage,
} from '../data/gameData';
import { RAKA_WARDROBE_PRESETS, WardrobeConfig } from './characterFactory';
import { DEFAULT_VEHICLE_MODS, VehicleModConfig } from './jobSystem';

export interface SaveDataV2 {
  version: 2;
  savedAt: string;
  cash: number;
  rep: number;
  trace: number;
  missionIdx: number;
  completedMissions: MissionId[];
  harvestedMarks: string[];
  fundedNodes: RansomPlanNode['id'][];
  m3SubStage: 'DRIVE_PUMP' | 'HAUL_APEX';
  m4Escaping: boolean;
  mirrorScore: number;
  endingChoice: 'broadcast' | 'throne' | null;
  ledger: LedgerEntry[];
  wardrobe: WardrobeConfig;
  timeMode: 'day' | 'night';
  settings: GameSettings;
  messages: SmartphoneMessage[];
  evidenceChips: number;
  completedJobsCount?: number;
  districtTrust?: number;
  safehouseUpgrades?: string[];
  vehicleMods?: VehicleModConfig;
  unlockedEvidenceIds?: string[];
  floodStage?: number;
}

export const DEFAULT_WARDROBE: WardrobeConfig = {
  outfitId: 'classic',
  coatHex: '#181A20',
  capeStyle: 'full',
  accessory: 'glasses',
};

const SAVE_KEY = 'sz_rona_save_v2';

export function loadSavedGame(): SaveDataV2 | null {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SaveDataV2>;
    if (!parsed || parsed.version !== 2) return null;
    const w = parsed.wardrobe;
    const validWardrobe: WardrobeConfig =
      w && typeof w.outfitId === 'string' && typeof w.coatHex === 'string'
        ? {
            outfitId: w.outfitId === 'cyber' || w.outfitId === 'stealth' ? w.outfitId : 'classic',
            coatHex: w.coatHex,
            capeStyle: w.capeStyle === 'half' || w.capeStyle === 'none' ? w.capeStyle : 'full',
            accessory: w.accessory === 'glasses' || w.accessory === 'visor' ? w.accessory : 'none',
          }
        : DEFAULT_WARDROBE;
    return {
      version: 2,
      savedAt: parsed.savedAt || new Date().toISOString(),
      cash: typeof parsed.cash === 'number' ? parsed.cash : 45000,
      rep: typeof parsed.rep === 'number' ? parsed.rep : 10,
      trace: typeof parsed.trace === 'number' ? parsed.trace : 10,
      missionIdx: typeof parsed.missionIdx === 'number' ? parsed.missionIdx : 0,
      completedMissions: Array.isArray(parsed.completedMissions) ? parsed.completedMissions : [],
      harvestedMarks: Array.isArray(parsed.harvestedMarks) ? parsed.harvestedMarks : [],
      fundedNodes: Array.isArray(parsed.fundedNodes) ? parsed.fundedNodes : [],
      m3SubStage: parsed.m3SubStage === 'HAUL_APEX' ? 'HAUL_APEX' : 'DRIVE_PUMP',
      m4Escaping: Boolean(parsed.m4Escaping),
      mirrorScore: typeof parsed.mirrorScore === 'number' ? parsed.mirrorScore : 0,
      endingChoice: parsed.endingChoice === 'broadcast' || parsed.endingChoice === 'throne' ? parsed.endingChoice : null,
      ledger: Array.isArray(parsed.ledger) ? parsed.ledger : [],
      wardrobe: validWardrobe,
      timeMode: parsed.timeMode === 'day' ? 'day' : 'night',
      settings: { ...DEFAULT_GAME_SETTINGS, ...(parsed.settings || {}) },
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      evidenceChips: typeof parsed.evidenceChips === 'number' ? parsed.evidenceChips : 0,
      completedJobsCount: typeof parsed.completedJobsCount === 'number' ? parsed.completedJobsCount : 0,
      districtTrust: typeof parsed.districtTrust === 'number' ? parsed.districtTrust : 35,
      safehouseUpgrades: Array.isArray(parsed.safehouseUpgrades) ? parsed.safehouseUpgrades : [],
      vehicleMods: { ...DEFAULT_VEHICLE_MODS, ...(parsed.vehicleMods || {}) },
      unlockedEvidenceIds: Array.isArray(parsed.unlockedEvidenceIds) ? parsed.unlockedEvidenceIds : ['ev_pump_log'],
      floodStage: typeof parsed.floodStage === 'number' ? parsed.floodStage : 0,
    };
  } catch {
    return null;
  }
}

export function writeSavedGame(data: Omit<SaveDataV2, 'version' | 'savedAt'>): SaveDataV2 {
  const payload: SaveDataV2 = {
    ...data,
    version: 2,
    savedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors cleanly
  }
  return payload;
}

export function clearSavedGame(): void {
  try {
    window.localStorage.removeItem(SAVE_KEY);
  } catch {
    // Ignore
  }
}
