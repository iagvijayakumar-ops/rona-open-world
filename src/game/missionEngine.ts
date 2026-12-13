/**
 * Centralized Mission State Machine & Psychological Inoculation Evaluator for SIGNAL ZERO: UNDERWORLD (RONA).
 * Pure, deterministic, UI-independent logic supporting:
 * - Campaign mission catalog validation (M01–M10, 5-Act structure)
 * - Explicit lifecycle states: locked -> active -> checkpoint -> completed / failed -> restarted
 * - Primary & optional objectives, rewards, consequences, and save/load snapshot hydration
 * - 4-pillar narrative-integrated Educational Assessment Rubric for The Line & The Mirror
 */

import { MISSIONS, MissionDef, MissionId, TACTIC_CARDS, TacticId } from '../data/gameData';

export type MissionStatus = 'locked' | 'active' | 'completed' | 'failed';

export interface MissionRuntimeRecord {
  id: MissionId;
  status: MissionStatus;
  checkpointId: string | null;
  optionalCompleted: string[];
  attempts: number;
  failureReason: string | null;
}

export interface MissionEngineState {
  activeMissionId: MissionId;
  activeMissionIdx: number;
  records: Record<MissionId, MissionRuntimeRecord>;
  totalMissionCashEarned: number;
  totalMissionRepEarned: number;
  lastConsequence: string | null;
}

export interface MissionValidationResult {
  valid: boolean;
  errors: string[];
}

export interface EducationalPillarScore {
  id: 'recognition' | 'warning_signs' | 'tactics' | 'safe_response';
  label: string;
  passed: boolean;
  score: number; // 0..25
  explanation: string;
}

export interface ScenarioMasteryReport {
  totalScore: number; // 0..100
  grade: 'ANALYST' | 'ALERT' | 'VULNERABLE';
  pillars: EducationalPillarScore[];
  narrativeSummary: string;
}

const OPTIONAL_OBJECTIVES: Record<MissionId, { id: string; label: string; bonusCash: number; bonusRep: number }> = {
  M01: { id: 'opt_medical_only', label: 'Take only the medical clinic batteries and spare the stranded driver', bonusCash: 4000, bonusRep: 12 },
  M02: { id: 'opt_low_trace', label: 'Keep Trace below 35% during the first breach call', bonusCash: 5000, bonusRep: 10 },
  M03: { id: 'opt_flood_rig', label: 'Fund the Flood-Spec Heavy Rig before the cloudburst', bonusCash: 6000, bonusRep: 12 },
  M04: { id: 'opt_clean_snatch', label: 'Reach Apex Tower with vehicle health above 65%', bonusCash: 10000, bonusRep: 15 },
  M05: { id: 'opt_clean_escape', label: 'Break Cyber STF Line of Sight without arrest', bonusCash: 15000, bonusRep: 20 },
  M06: { id: 'opt_vault_flawless', label: 'Crack Vault #04 on the first code attempt & survive the rowdies', bonusCash: 12000, bonusRep: 20 },
  M07: { id: 'opt_fast_clinic', label: 'Reach Dr. Kavya’s flooded clinic without damaging the getaway bike', bonusCash: 8000, bonusRep: 15 },
  M08: { id: 'opt_full_act4', label: 'Complete every Act IV branch objective before the storm breaks', bonusCash: 18000, bonusRep: 28 },
  M09: { id: 'opt_full_forensics', label: 'Spot all 3 warrant forgeries & stamp 3+ tactics in The Mirror', bonusCash: 15000, bonusRep: 25 },
  M10: { id: 'opt_helipad_legacy', label: 'Confront Bhai Saab with your full Ledger of Consequences', bonusCash: 25000, bonusRep: 35 },
  M11: { id: 'opt_relay_stealth', label: 'Intercept the Old Rona courier relay without triggering 4-star heat', bonusCash: 12000, bonusRep: 18 },
  M12: { id: 'opt_branch_supply', label: 'Complete the Logistics Hub operation with full vehicle integrity', bonusCash: 16000, bonusRep: 22 },
  M13: { id: 'opt_countryside_run', label: 'Reach Karnataka Countryside Ridge on a motorcycle', bonusCash: 18000, bonusRep: 25 },
  M14: { id: 'opt_district_control', label: 'Evade STF interceptors cleanly after securing Old Rona shelters', bonusCash: 22000, bonusRep: 30 },
  M15: { id: 'opt_dam_override', label: 'Complete the Dam / Final Account override under 2 minutes', bonusCash: 28000, bonusRep: 35 },
  M16: { id: 'opt_rona_legend', label: 'Seal the 16-mission RONA campaign with 100% completion', bonusCash: 50000, bonusRep: 60 },
};

export function getOptionalObjective(id: MissionId) {
  return OPTIONAL_OBJECTIVES[id];
}

export function validateMissionCatalog(catalog: MissionDef[] = MISSIONS): MissionValidationResult {
  const errors: string[] = [];
  if (!Array.isArray(catalog) || catalog.length === 0) {
    return { valid: false, errors: ['Mission catalog is empty.'] };
  }

  const seenIds = new Set<string>();
  for (let i = 0; i < catalog.length; i++) {
    const m = catalog[i];
    if (!m.id) errors.push(`Mission at index ${i} missing id.`);
    if (seenIds.has(m.id)) errors.push(`Duplicate mission id: ${m.id}`);
    seenIds.add(m.id);

    if (!m.title || !m.objective) errors.push(`Mission ${m.id} missing title or objective.`);
    if (!Number.isFinite(m.targetPos?.x) || !Number.isFinite(m.targetPos?.z)) {
      errors.push(`Mission ${m.id} has invalid targetPos coordinates.`);
    }
    if (!Number.isFinite(m.rewardCash) || m.rewardCash < 0) {
      errors.push(`Mission ${m.id} has invalid rewardCash.`);
    }
    if (!Number.isFinite(m.rewardRep) || m.rewardRep < 0) {
      errors.push(`Mission ${m.id} has invalid rewardRep.`);
    }
  }

  return { valid: errors.length === 0, errors };
}

export function createInitialMissionState(
  completedIds: MissionId[] = [],
  activeIdx = 0
): MissionEngineState {
  const clampedIdx = Math.max(0, Math.min(MISSIONS.length - 1, Math.floor(activeIdx)));
  const completedSet = new Set<MissionId>(completedIds);
  const records = {} as Record<MissionId, MissionRuntimeRecord>;

  for (let i = 0; i < MISSIONS.length; i++) {
    const m = MISSIONS[i];
    let status: MissionStatus = 'locked';
    if (completedSet.has(m.id)) {
      status = 'completed';
    } else if (i === clampedIdx) {
      status = 'active';
    }
    records[m.id] = {
      id: m.id,
      status,
      checkpointId: null,
      optionalCompleted: [],
      attempts: status === 'active' ? 1 : 0,
      failureReason: null,
    };
  }

  return {
    activeMissionId: MISSIONS[clampedIdx].id,
    activeMissionIdx: clampedIdx,
    records,
    totalMissionCashEarned: 0,
    totalMissionRepEarned: 0,
    lastConsequence: null,
  };
}

export function setMissionCheckpoint(
  state: MissionEngineState,
  missionId: MissionId,
  checkpointId: string
): MissionEngineState {
  const rec = state.records[missionId];
  if (!rec || rec.status === 'completed') return state;
  return {
    ...state,
    records: {
      ...state.records,
      [missionId]: {
        ...rec,
        status: 'active',
        checkpointId,
        failureReason: null,
      },
    },
  };
}

export function failMission(
  state: MissionEngineState,
  missionId: MissionId,
  reason: string
): MissionEngineState {
  const rec = state.records[missionId];
  if (!rec || rec.status === 'completed') return state;
  return {
    ...state,
    lastConsequence: `Mission ${missionId} failed: ${reason}`,
    records: {
      ...state.records,
      [missionId]: {
        ...rec,
        status: 'failed',
        failureReason: reason,
      },
    },
  };
}

export function restartMission(
  state: MissionEngineState,
  missionId: MissionId,
  preserveCheckpoint = true
): MissionEngineState {
  const idx = MISSIONS.findIndex((m) => m.id === missionId);
  if (idx < 0) return state;
  const rec = state.records[missionId];
  return {
    ...state,
    activeMissionId: missionId,
    activeMissionIdx: idx,
    lastConsequence: preserveCheckpoint && rec.checkpointId
      ? `Resumed ${missionId} from checkpoint (${rec.checkpointId}).`
      : `Restarted ${missionId} from opening objective.`,
    records: {
      ...state.records,
      [missionId]: {
        ...rec,
        status: 'active',
        checkpointId: preserveCheckpoint ? rec.checkpointId : null,
        attempts: rec.attempts + 1,
        failureReason: null,
      },
    },
  };
}

export function completeMissionTransition(
  state: MissionEngineState,
  missionId: MissionId,
  optionalCompleted = false
): {
  nextState: MissionEngineState;
  rewardCash: number;
  rewardRep: number;
  bonusAwarded: boolean;
  nextMissionId: MissionId;
} {
  const idx = MISSIONS.findIndex((m) => m.id === missionId);
  if (idx < 0) {
    return {
      nextState: state,
      rewardCash: 0,
      rewardRep: 0,
      bonusAwarded: false,
      nextMissionId: state.activeMissionId,
    };
  }

  const def = MISSIONS[idx];
  const prevRec = state.records[missionId];
  const alreadyCompleted = prevRec.status === 'completed';
  const opt = OPTIONAL_OBJECTIVES[missionId];
  const bonusAwarded = !alreadyCompleted && optionalCompleted && Boolean(opt);
  const rewardCash = alreadyCompleted ? 0 : def.rewardCash + (bonusAwarded ? opt.bonusCash : 0);
  const rewardRep = alreadyCompleted ? 0 : def.rewardRep + (bonusAwarded ? opt.bonusRep : 0);

  const nextIdx = Math.min(MISSIONS.length - 1, idx + 1);
  const nextMissionId = MISSIONS[nextIdx].id;

  const updatedRecords: Record<MissionId, MissionRuntimeRecord> = {
    ...state.records,
    [missionId]: {
      ...prevRec,
      status: 'completed',
      failureReason: null,
      optionalCompleted: bonusAwarded
        ? Array.from(new Set([...prevRec.optionalCompleted, opt.id]))
        : prevRec.optionalCompleted,
    },
  };

  if (nextMissionId !== missionId && updatedRecords[nextMissionId].status === 'locked') {
    updatedRecords[nextMissionId] = {
      ...updatedRecords[nextMissionId],
      status: 'active',
      attempts: Math.max(1, updatedRecords[nextMissionId].attempts),
    };
  }

  return {
    nextState: {
      activeMissionId: nextMissionId,
      activeMissionIdx: nextIdx,
      records: updatedRecords,
      totalMissionCashEarned: state.totalMissionCashEarned + rewardCash,
      totalMissionRepEarned: state.totalMissionRepEarned + rewardRep,
      lastConsequence: bonusAwarded
        ? `${def.title} cleared with optional objective bonus (+₹${rewardCash.toLocaleString('en-IN')}).`
        : `${def.title} cleared (+₹${rewardCash.toLocaleString('en-IN')}).`,
    },
    rewardCash,
    rewardRep,
    bonusAwarded,
    nextMissionId,
  };
}

/**
 * 4-Pillar Educational Assessment Rubric for THE LINE & THE MIRROR.
 * Evaluates manipulation recognition, warning sign spotting, psychological tactic mastery,
 * and safe action selection — returning narrative-integrated explanations rather than raw pass/fail marks.
 */
export function evaluateScenarioMastery(input: {
  won: boolean;
  anomaliesFound: number;
  totalAnomalies?: number;
  stampedTactics: TacticId[];
  protocolCompleted: boolean;
  timeSec: number;
}): ScenarioMasteryReport {
  const totalAnomalies = Math.max(1, input.totalAnomalies ?? 3);
  const uniqueTactics = Array.from(new Set(input.stampedTactics));
  const recognizedManipulation = input.won || uniqueTactics.length >= 1 || input.anomaliesFound >= 1;
  const recognitionScore = recognizedManipulation ? (input.won ? 25 : 15) : 5;

  const warningRatio = Math.min(1, Math.max(0, input.anomaliesFound / totalAnomalies));
  const warningScore = Math.round(warningRatio * 25);

  const tacticScore = Math.min(25, uniqueTactics.length * 9 + (uniqueTactics.length >= 3 ? 4 : 0));
  const safeScore = input.protocolCompleted ? 25 : input.won ? 18 : 6;

  const tacticNames = uniqueTactics
    .map((id) => TACTIC_CARDS.find((c) => c.id === id)?.name ?? id)
    .slice(0, 3)
    .join(', ');

  const pillars: EducationalPillarScore[] = [
    {
      id: 'recognition',
      label: 'Manipulation Recognition',
      passed: recognitionScore >= 18,
      score: recognitionScore,
      explanation: recognizedManipulation
        ? 'You recognized that leaked personal records (like RonaMed order IDs) do not verify official authority.'
        : 'The caller used breached personal details to simulate official knowledge—always verify identity independently.',
    },
    {
      id: 'warning_signs',
      label: 'Forgery & Warning Signs',
      passed: input.anomaliesFound >= 2,
      score: warningScore,
      explanation:
        input.anomaliesFound >= 2
          ? `Spotted ${input.anomaliesFound}/${totalAnomalies} warrant anomalies (forged emblem, mismatched case serial, impossible remote custody terms).`
          : `Only ${input.anomaliesFound}/${totalAnomalies} document red flags were inspected. Slow down and check seals, sender domains, and legal terminology.`,
    },
    {
      id: 'tactics',
      label: 'Psychological Tactic Literacy',
      passed: uniqueTactics.length >= 2,
      score: tacticScore,
      explanation:
        uniqueTactics.length >= 2
          ? `Correctly named pressure patterns (${tacticNames})—labeling a tactic breaks its emotional grip.`
          : 'Scammers stack False Urgency, Isolation Traps, and Phantom Law to prevent you from consulting family or official channels.',
    },
    {
      id: 'safe_response',
      label: 'Safe Protocol Execution',
      passed: input.protocolCompleted,
      score: safeScore,
      explanation: input.protocolCompleted
        ? 'Executed the full 3-step defense: Disconnect immediately, preserve call/chat evidence, and report via Helpline 1930.'
        : 'Never stay on a coerced video call or transfer "verification funds". Disconnect, save screenshots, and dial 1930.',
    },
  ];

  const totalScore = Math.min(100, pillars.reduce((acc, p) => acc + p.score, 0));
  const grade: ScenarioMasteryReport['grade'] =
    totalScore >= 80 ? 'ANALYST' : totalScore >= 55 ? 'ALERT' : 'VULNERABLE';

  const narrativeSummary =
    grade === 'ANALYST'
      ? `Raka dismantled the syndicate playbook in ${Math.max(1, Math.round(input.timeSec))}s—spotting forged credentials and locking down the 1930 defense protocol before Mother panicked.`
      : grade === 'ALERT'
        ? `Raka broke the call in time, though a few red flags slipped past under pressure. Reviewing the warrant discrepancies sharpens resistance to future scripts.`
        : `The impostor’s urgency script nearly overwhelmed the room. Remember: no legitimate agency conducts "Digital Arrest" over video calls or demands verification transfers.`;

  return {
    totalScore,
    grade,
    pillars,
    narrativeSummary,
  };
}
