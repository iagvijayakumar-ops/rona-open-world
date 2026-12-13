import {
  DEFAULT_GAME_SETTINGS,
  GameSettings,
  GraphicsQuality,
  LedgerEntry,
  MISSIONS,
  MissionId,
  RansomPlanNode,
  SmartphoneMessage,
} from '../data/gameData';
import type { WardrobeConfig } from './characterFactory';
import { DEFAULT_VEHICLE_MODS, VehicleModConfig } from './jobSystem';
import {
  clampAlignment,
  DiscountToken,
  HouseholdState,
  INITIAL_ALIGNMENT,
  INITIAL_HOUSEHOLD_STATE,
  MoralChoiceRecord,
  StartingCreed,
  StoryBeatEntry,
  TacticalIntelCard,
} from './alignmentSystem';
import { CampaignBranchState, sanitizeCampaignState } from './campaignState';

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface SaveDataV3 {
  version: 3;
  savedAt: string;
  cash: number;
  rep: number;
  trace: number;
  missionIdx: number;
  completedMissions: MissionId[];
  missionCheckpoints: Partial<Record<MissionId, string>>;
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
  completedJobsCount: number;
  districtTrust: number;
  safehouseUpgrades: string[];
  vehicleMods: VehicleModConfig;
  unlockedEvidenceIds: string[];
  floodStage: number;
  // Grey morality, prologue, variable-ratio intel & household triage extensions
  alignment?: number;
  startingCreed?: StartingCreed;
  moralInjury?: number;
  household?: HouseholdState;
  discountTokens?: DiscountToken[];
  tacticalIntelCards?: TacticalIntelCard[];
  storyBacklog?: StoryBeatEntry[];
  moralChoices?: MoralChoiceRecord[];
  prologueCompleted?: boolean;
  substationChoice?: 'clinic' | 'blackout' | null;
  serverTerminalChoice?: 'broadcast_divert' | 'siphon_burn' | null;
  campaignState?: CampaignBranchState;
}

/** Backward-compatible type alias */
export type SaveDataV2 = SaveDataV3;

export interface SaveLoadDiagnostics {
  data: SaveDataV3 | null;
  migratedFromVersion: number | null;
  recoveredCorruption: boolean;
  warning: string | null;
}

export const DEFAULT_WARDROBE: WardrobeConfig = {
  outfitId: 'classic',
  coatHex: '#181A20',
  capeStyle: 'full',
  accessory: 'glasses',
};

const SAVE_KEY_V3 = 'sz_rona_save_v3';
const SAVE_KEY_V2 = 'sz_rona_save_v2';
const SAVE_KEY_V1 = 'sz_rona_save_v1';
const CORRUPT_BACKUP_KEY = 'sz_rona_save_corrupt_backup';

const VALID_MISSION_IDS = new Set<string>(MISSIONS.map((m) => m.id));
const VALID_PLAN_NODES = new Set<string>(['emp', 'keys', 'rig', 'saferoom']);

function getDefaultStorage(): StorageLike | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function clampFinite(val: unknown, min: number, max: number, fallback: number): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function normalizeGraphicsQuality(raw: unknown): GraphicsQuality {
  if (raw === 'low') return 'low';
  if (raw === 'medium' || raw === 'balanced') return 'medium';
  return 'high';
}

function sanitizeWardrobe(w: unknown): WardrobeConfig {
  if (!w || typeof w !== 'object') return { ...DEFAULT_WARDROBE };
  const rec = w as Record<string, unknown>;
  const coatHex =
    typeof rec.coatHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(rec.coatHex)
      ? rec.coatHex
      : DEFAULT_WARDROBE.coatHex;
  return {
    outfitId: rec.outfitId === 'cyber' || rec.outfitId === 'stealth' ? rec.outfitId : 'classic',
    coatHex,
    capeStyle: rec.capeStyle === 'half' || rec.capeStyle === 'none' ? rec.capeStyle : 'full',
    accessory: rec.accessory === 'glasses' || rec.accessory === 'visor' ? rec.accessory : 'none',
  };
}

function sanitizeVehicleMods(raw: unknown): VehicleModConfig {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_VEHICLE_MODS };
  const rec = raw as Record<string, unknown>;
  return {
    paintHex:
      typeof rec.paintHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(rec.paintHex)
        ? rec.paintHex
        : DEFAULT_VEHICLE_MODS.paintHex,
    rimHex:
      typeof rec.rimHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(rec.rimHex)
        ? rec.rimHex
        : DEFAULT_VEHICLE_MODS.rimHex,
    engineLevel: Math.round(clampFinite(rec.engineLevel, 0, 3, 0)),
    suspensionLevel: Math.round(clampFinite(rec.suspensionLevel, 0, 3, 0)),
    armorLevel: Math.round(clampFinite(rec.armorLevel, 0, 3, 0)),
  };
}

function sanitizeSettings(raw: unknown): GameSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_GAME_SETTINGS };
  const rec = raw as Record<string, unknown>;
  const missionHints =
    rec.missionHints === 'minimal' || rec.missionHints === 'off' ? rec.missionHints : 'full';
  return {
    mouseSensitivity: Number(clampFinite(rec.mouseSensitivity, 0.4, 2.2, DEFAULT_GAME_SETTINGS.mouseSensitivity).toFixed(2)),
    masterVolume: Number(clampFinite(rec.masterVolume, 0, 1, DEFAULT_GAME_SETTINGS.masterVolume).toFixed(2)),
    graphicsQuality: normalizeGraphicsQuality(rec.graphicsQuality),
    showControlsHint: typeof rec.showControlsHint === 'boolean' ? rec.showControlsHint : DEFAULT_GAME_SETTINGS.showControlsHint,
    storyStripOpacity: Number(clampFinite(rec.storyStripOpacity, 0.35, 0.95, DEFAULT_GAME_SETTINGS.storyStripOpacity).toFixed(2)),
    missionHints,
  };
}

export function migrateAndValidateSave(rawObj: unknown): { data: SaveDataV3; sourceVersion: number } | null {
  if (!rawObj || typeof rawObj !== 'object' || Array.isArray(rawObj)) return null;
  const parsed = rawObj as Record<string, unknown>;
  const rawVersion = typeof parsed.version === 'number' ? parsed.version : 1;
  if (rawVersion < 1 || rawVersion > 3) return null;

  const completedMissions = Array.isArray(parsed.completedMissions)
    ? parsed.completedMissions.filter((id): id is MissionId => typeof id === 'string' && VALID_MISSION_IDS.has(id))
    : [];

  const fundedNodes = Array.isArray(parsed.fundedNodes)
    ? parsed.fundedNodes.filter((id): id is RansomPlanNode['id'] => typeof id === 'string' && VALID_PLAN_NODES.has(id))
    : [];

  const checkpointsRaw =
    parsed.missionCheckpoints && typeof parsed.missionCheckpoints === 'object'
      ? (parsed.missionCheckpoints as Record<string, unknown>)
      : {};
  const missionCheckpoints: Partial<Record<MissionId, string>> = {};
  for (const [k, v] of Object.entries(checkpointsRaw)) {
    if (VALID_MISSION_IDS.has(k) && typeof v === 'string' && v.trim()) {
      missionCheckpoints[k as MissionId] = v.slice(0, 64);
    }
  }

  const migrated: SaveDataV3 = {
    version: 3,
    savedAt: typeof parsed.savedAt === 'string' && !Number.isNaN(Date.parse(parsed.savedAt))
      ? parsed.savedAt
      : new Date().toISOString(),
    cash: Math.round(clampFinite(parsed.cash, 0, 999_999_999, 45000)),
    rep: Math.round(clampFinite(parsed.rep, 0, 999_999, 10)),
    trace: Math.round(clampFinite(parsed.trace, 0, 100, 10)),
    missionIdx: Math.round(clampFinite(parsed.missionIdx, 0, MISSIONS.length - 1, 0)),
    completedMissions,
    missionCheckpoints,
    harvestedMarks: Array.isArray(parsed.harvestedMarks)
      ? parsed.harvestedMarks.filter((x): x is string => typeof x === 'string').slice(0, 32)
      : [],
    fundedNodes,
    m3SubStage: parsed.m3SubStage === 'HAUL_APEX' ? 'HAUL_APEX' : 'DRIVE_PUMP',
    m4Escaping: Boolean(parsed.m4Escaping),
    mirrorScore: Math.round(clampFinite(parsed.mirrorScore, 0, 100, 0)),
    endingChoice: parsed.endingChoice === 'broadcast' || parsed.endingChoice === 'throne' ? parsed.endingChoice : null,
    ledger: Array.isArray(parsed.ledger) ? (parsed.ledger as LedgerEntry[]).slice(0, 120) : [],
    wardrobe: sanitizeWardrobe(parsed.wardrobe),
    timeMode: parsed.timeMode === 'day' ? 'day' : 'night',
    settings: sanitizeSettings(parsed.settings),
    messages: Array.isArray(parsed.messages) ? (parsed.messages as SmartphoneMessage[]).slice(0, 80) : [],
    evidenceChips: Math.round(clampFinite(parsed.evidenceChips, 0, 999, 0)),
    completedJobsCount: Math.round(clampFinite(parsed.completedJobsCount, 0, 99_999, 0)),
    districtTrust: Math.round(clampFinite(parsed.districtTrust, 0, 100, 35)),
    safehouseUpgrades: Array.isArray(parsed.safehouseUpgrades)
      ? parsed.safehouseUpgrades.filter((x): x is string => typeof x === 'string').slice(0, 24)
      : [],
    vehicleMods: sanitizeVehicleMods(parsed.vehicleMods),
    unlockedEvidenceIds: Array.isArray(parsed.unlockedEvidenceIds)
      ? parsed.unlockedEvidenceIds.filter((x): x is string => typeof x === 'string').slice(0, 32)
      : ['ev_pump_log'],
    floodStage: Math.round(clampFinite(parsed.floodStage, 0, 5, 0)),
    alignment: parsed.alignment !== undefined ? clampAlignment(Number(parsed.alignment)) : INITIAL_ALIGNMENT,
    startingCreed:
      parsed.startingCreed === 'flood_rebel' || parsed.startingCreed === 'apex_hustler'
        ? parsed.startingCreed
        : null,
    moralInjury: Math.round(clampFinite(parsed.moralInjury, 0, 100, 0)),
    household:
      parsed.household && typeof parsed.household === 'object'
        ? {
            ammaHealth: Math.round(clampFinite((parsed.household as Record<string, unknown>).ammaHealth, 0, 100, INITIAL_HOUSEHOLD_STATE.ammaHealth)),
            ammaTrust: Math.round(clampFinite((parsed.household as Record<string, unknown>).ammaTrust, 0, 100, INITIAL_HOUSEHOLD_STATE.ammaTrust)),
            oldRonaRelief: Math.round(clampFinite((parsed.household as Record<string, unknown>).oldRonaRelief, 0, 100, INITIAL_HOUSEHOLD_STATE.oldRonaRelief)),
            heistGearTier: Math.round(clampFinite((parsed.household as Record<string, unknown>).heistGearTier, 0, 3, INITIAL_HOUSEHOLD_STATE.heistGearTier)),
            cyclesNeglected: Math.round(clampFinite((parsed.household as Record<string, unknown>).cyclesNeglected, 0, 20, 0)),
          }
        : { ...INITIAL_HOUSEHOLD_STATE },
    discountTokens: Array.isArray(parsed.discountTokens)
      ? (parsed.discountTokens as DiscountToken[]).slice(0, 16)
      : [],
    tacticalIntelCards: Array.isArray(parsed.tacticalIntelCards)
      ? (parsed.tacticalIntelCards as TacticalIntelCard[]).slice(0, 16)
      : [],
    storyBacklog: Array.isArray(parsed.storyBacklog)
      ? (parsed.storyBacklog as StoryBeatEntry[]).slice(0, 60)
      : [],
    moralChoices: Array.isArray(parsed.moralChoices)
      ? (parsed.moralChoices as MoralChoiceRecord[]).slice(0, 40)
      : [],
    prologueCompleted: Boolean(parsed.prologueCompleted),
    substationChoice:
      parsed.substationChoice === 'clinic' || parsed.substationChoice === 'blackout'
        ? parsed.substationChoice
        : null,
    serverTerminalChoice:
      parsed.serverTerminalChoice === 'broadcast_divert' || parsed.serverTerminalChoice === 'siphon_burn'
        ? parsed.serverTerminalChoice
        : null,
    campaignState: sanitizeCampaignState(parsed.campaignState),
  };

  return { data: migrated, sourceVersion: rawVersion };
}

export function loadSavedGameWithDiagnostics(storage: StorageLike | null = getDefaultStorage()): SaveLoadDiagnostics {
  if (!storage) {
    return { data: null, migratedFromVersion: null, recoveredCorruption: false, warning: null };
  }

  const keys = [SAVE_KEY_V3, SAVE_KEY_V2, SAVE_KEY_V1];
  for (const key of keys) {
    const raw = storage.getItem(key);
    if (!raw) continue;

    try {
      const parsed = JSON.parse(raw);
      const result = migrateAndValidateSave(parsed);
      if (!result) {
        storage.setItem(CORRUPT_BACKUP_KEY, raw.slice(0, 8192));
        storage.removeItem(key);
        return {
          data: null,
          migratedFromVersion: null,
          recoveredCorruption: true,
          warning: `Recovered from invalid save schema in ${key}.`,
        };
      }

      // Persist upgraded v3 copy automatically if loaded from v1 or v2
      if (key !== SAVE_KEY_V3 || result.sourceVersion < 3) {
        storage.setItem(SAVE_KEY_V3, JSON.stringify(result.data));
      }

      return {
        data: result.data,
        migratedFromVersion: result.sourceVersion < 3 ? result.sourceVersion : null,
        recoveredCorruption: false,
        warning: null,
      };
    } catch {
      try {
        storage.setItem(CORRUPT_BACKUP_KEY, raw.slice(0, 8192));
        storage.removeItem(key);
      } catch {
        // Ignore secondary quota errors during recovery
      }
      return {
        data: null,
        migratedFromVersion: null,
        recoveredCorruption: true,
        warning: `Corrupted save file detected in ${key}; backed up and reset to safe defaults.`,
      };
    }
  }

  return { data: null, migratedFromVersion: null, recoveredCorruption: false, warning: null };
}

export function loadSavedGame(storage: StorageLike | null = getDefaultStorage()): SaveDataV3 | null {
  return loadSavedGameWithDiagnostics(storage).data;
}

export function writeSavedGame(
  data: Omit<SaveDataV3, 'version' | 'savedAt' | 'missionCheckpoints'> & {
    missionCheckpoints?: Partial<Record<MissionId, string>>;
  },
  storage: StorageLike | null = getDefaultStorage()
): SaveDataV3 {
  const payload: SaveDataV3 = {
    ...data,
    missionCheckpoints: data.missionCheckpoints ?? {},
    version: 3,
    savedAt: new Date().toISOString(),
  };
  if (storage) {
    try {
      const serialized = JSON.stringify(payload);
      storage.setItem(SAVE_KEY_V3, serialized);
      // Keep v2 mirror for seamless rollback compatibility
      storage.setItem(SAVE_KEY_V2, serialized);
    } catch {
      // Storage quota exceeded — state remains valid in memory
    }
  }
  return payload;
}

export function clearSavedGame(storage: StorageLike | null = getDefaultStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(SAVE_KEY_V3);
    storage.removeItem(SAVE_KEY_V2);
    storage.removeItem(SAVE_KEY_V1);
  } catch {
    // Ignore storage removal errors
  }
}
