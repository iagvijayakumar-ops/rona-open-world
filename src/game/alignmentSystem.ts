import { RansomPlanNode } from '../data/gameData';

export type AlignmentTier = 'robin_hood' | 'survivor' | 'thief';
export type StartingCreed = 'flood_rebel' | 'apex_hustler' | null;

export interface DiscountToken {
  id: string;
  targetNodeId: RansomPlanNode['id'];
  targetTitle: string;
  discountPct: number; // e.g., 20 or 25
  sourceLabel: string;
  used?: boolean;
}

export interface TacticalIntelCard {
  id: string;
  code: string;
  title: string;
  detail: string;
  appliesTo: 'PUMP_HOUSE' | 'APEX_FLOOR14' | 'STREET_STF' | 'OLD_RONA';
}

export interface VariableRewardBundle {
  bonusCash: number;
  discountToken: DiscountToken | null;
  intelCard: TacticalIntelCard | null;
  zeigarnikHook: {
    speaker: string;
    line: string;
    context: string;
  };
}

export interface StoryBeatEntry {
  id: string;
  timestamp: string;
  speaker: string;
  dialogue: string;
  storyContext: string;
  category: 'story' | 'mission' | 'twist' | 'hook' | 'morality' | 'triage' | 'stealth';
}

export interface MoralChoiceRecord {
  id: string;
  timestamp: string;
  title: string;
  choiceLabel: string;
  alignmentDelta: number;
  consequence: string;
}

export interface HouseholdState {
  ammaHealth: number; // 0-100
  ammaTrust: number; // 0-100
  oldRonaRelief: number; // 0-100
  heistGearTier: number; // 0-3
  cyclesNeglected: number;
}

export const INITIAL_ALIGNMENT = -15; // Moral inertia from prior street hustles

export const INITIAL_HOUSEHOLD_STATE: HouseholdState = {
  ammaHealth: 74,
  ammaTrust: 78,
  oldRonaRelief: 32,
  heistGearTier: 0,
  cyclesNeglected: 0,
};

export interface AlignmentPerks {
  tier: AlignmentTier;
  label: string;
  shortLabel: string;
  scamCashMultiplier: number;
  ransomDiscountBonusPct: number;
  civiliansCallPoliceRate: number; // multiplier on snitch tendency
  hasPoliceBribe: boolean;
  policeBribeCost: number;
  evadeSpeedMultiplier: number;
  worldTheme: 'golden_solidarity' | 'neutral_noir' | 'crimson_paranoia';
  perkTitle: string;
  perkSummary: string;
}

export function clampAlignment(val: number): number {
  if (!Number.isFinite(val)) return INITIAL_ALIGNMENT;
  return Math.max(-100, Math.min(100, Math.round(val)));
}

export function getAlignmentTier(alignment: number): AlignmentTier {
  if (alignment > 25) return 'robin_hood';
  if (alignment < -25) return 'thief';
  return 'survivor';
}

export function getAlignmentPerks(
  alignment: number,
  creed: StartingCreed = null
): AlignmentPerks {
  const tier = getAlignmentTier(alignment);
  const creedCashBoost = creed === 'apex_hustler' ? 0.25 : 0;
  const creedRansomDiscount = creed === 'flood_rebel' ? 10 : 0;

  if (tier === 'robin_hood') {
    return {
      tier,
      label: 'Flood Phantom (Robin Hood)',
      shortLabel: 'Robin Hood',
      scamCashMultiplier: 1.0 + creedCashBoost,
      ransomDiscountBonusPct: 15 + creedRansomDiscount,
      civiliansCallPoliceRate: 0.2,
      hasPoliceBribe: false,
      policeBribeCost: 12000,
      evadeSpeedMultiplier: 1.45,
      worldTheme: 'golden_solidarity',
      perkTitle: 'Street Solidarity Network',
      perkSummary:
        'Auto-rickshaws flash STF warnings, Old Rona courtyards speed up chase evasion (+45%), and syndicate cut drops by 15%.',
    };
  }

  if (tier === 'thief') {
    return {
      tier,
      label: 'Apex Hustler (Selfish Thief)',
      shortLabel: 'Thief',
      scamCashMultiplier: 1.25 + creedCashBoost * 0.5,
      ransomDiscountBonusPct: creedRansomDiscount,
      civiliansCallPoliceRate: 1.65,
      hasPoliceBribe: true,
      policeBribeCost: 10000,
      evadeSpeedMultiplier: 0.9,
      worldTheme: 'crimson_paranoia',
      perkTitle: 'Black-Market Overclock',
      perkSummary:
        '+25% extraction cash, instant ₹10,000 STF Bribe on your Burner Phone, and overclocked EMP/Shock radius — but civilians report you faster.',
    };
  }

  return {
    tier,
    label: 'Conflicted Survivor',
    shortLabel: 'Survivor',
    scamCashMultiplier: 1.0 + creedCashBoost,
    ransomDiscountBonusPct: creedRansomDiscount,
    civiliansCallPoliceRate: 1.0,
    hasPoliceBribe: creed === 'apex_hustler',
    policeBribeCost: 14000,
    evadeSpeedMultiplier: 1.05,
    worldTheme: 'neutral_noir',
    perkTitle: 'Grey Hustler Instinct',
    perkSummary:
      'Balanced street profile. Push above +25 for Street Solidarity perks, or drop below -25 for Black-Market Overclock.',
  };
}

export const TACTICAL_INTEL_CATALOG: TacticalIntelCard[] = [
  {
    id: 'intel_pump_fuse',
    code: 'DOCK-FUSE-01',
    title: 'Pump House Courtyard Transformer Blueprint',
    detail: 'Sabotaging the Dockside substation transformer plunges the Pump House into darkness and halves guard vision cones.',
    appliesTo: 'PUMP_HOUSE',
  },
  {
    id: 'intel_guard_blindspot',
    code: 'STF-CONE-02',
    title: 'Pump House Patrol Blind-Spot Map',
    detail: 'Turbine bays create a 6-second yellow investigation window; flash-canisters [G] stun both guards without tripping STF lockdown.',
    appliesTo: 'PUMP_HOUSE',
  },
  {
    id: 'intel_aide_lure',
    code: 'AIDE-SPOOF-03',
    title: 'Mayor Aide Private Extension',
    detail: 'Spoofing a Vigilance Audit call from inside the Pump House lures Mayor Shenoy solo onto the rear loading deck.',
    appliesTo: 'PUMP_HOUSE',
  },
  {
    id: 'intel_convoy_route',
    code: 'EMP-RAMP-04',
    title: 'Flooded Canal Ramp Convoy Timing',
    detail: 'Mayor Shenoy’s armored SUV slows to 15 km/h on the Dockside canal ramp — prime EMP intercept window.',
    appliesTo: 'PUMP_HOUSE',
  },
  {
    id: 'intel_treasury_fear',
    code: 'CASIE-TR-05',
    title: 'Director Subramanian Audit Profile',
    detail: 'Treasury official fears Vigilance Audit; vulnerable to Authority Spoof [1] + False Urgency [2] + Isolation Trap [4].',
    appliesTo: 'APEX_FLOOR14',
  },
  {
    id: 'intel_old_rona_drain',
    code: 'WARD-09-06',
    title: 'Old Rona Storm-Drain Siphon Trail',
    detail: '₹400 Cr storm-drain relief escrow was routed through Apex Shell Co. while Ward 9 pumps were left dry.',
    appliesTo: 'OLD_RONA',
  },
];

const DISCOUNT_POOL: Array<{
  nodeId: RansomPlanNode['id'];
  title: string;
  pct: number;
  source: string;
}> = [
  { nodeId: 'emp', title: 'EMP Convoy Jammer', pct: 25, source: 'Breached Dockside Logistics Coupon' },
  { nodeId: 'rig', title: 'Flood-Spec Heavy Rig', pct: 20, source: 'Underground Mechanic Voucher' },
  { nodeId: 'keys', title: 'Spoofed Treasury Auth Keys', pct: 25, source: 'Dark-Net Keybroker Rebate' },
  { nodeId: 'saferoom', title: 'Apex Tower Floor 14 Safe-Room', pct: 20, source: 'Shell-Lease Override Credit' },
];

const ZEIGARNIK_HOOKS: Array<{
  speaker: string;
  line: string;
  context: string;
}> = [
  {
    speaker: 'INTERCEPTED MEMO',
    line: 'Half-decrypted memo recovered: ₹400 Cr storm-drain fund routed through Apex Shell Co.',
    context: '[HOOK: Mayor Shenoy’s drainage diversion links straight to Apex Tower Floor 14 — build your Ransom fund]',
  },
  {
    speaker: 'OLD RONA FLOOD GAUGE',
    line: 'Canal water in Old Rona just hit 1.1 m — Amma’s asthma inhaler supply is running low.',
    context: '[HOUSEHOLD ALERT: Visit Mother’s House in Old Rona or open Household Triage to send meds & tarps]',
  },
  {
    speaker: 'BHAI SAAB',
    line: 'My fixer flagged Shenoy’s motorcade heading toward the Dockside Pump House before the cloudburst.',
    context: '[LEAD: Fund the 4 Monsoon Ransom assets on your Burner [Tab] before the storm peaks]',
  },
  {
    speaker: 'STF SCANNER',
    line: 'ACP Raghav just cross-referenced two breached parcel IDs against Silk Grid relay towers.',
    context: '[TRACE RISING: Keep Cyber Cell Trace below 100% or scramble your IMEI before the freeze hits]',
  },
  {
    speaker: 'NEIGHBORHOOD WIRE',
    line: 'Ward 9 maternity clinic backup generator is down to 18% fuel as the storm surges.',
    context: '[CONSEQUENCE: Your choices at the Dockside Substation will decide who stays in the dark]',
  },
];

export function rollVariableRewardBundle(params: {
  ownedIntelIds: string[];
  existingTokenNodeIds: string[];
  fundedNodeIds: string[];
  seedHint?: number;
}): VariableRewardBundle {
  const r1 = Math.random();
  const r2 = Math.random();
  const bonusCash = Math.round((3500 + r1 * 8500) / 500) * 500;

  // Pick an unfunded discount token not already held
  const candidateDiscounts = DISCOUNT_POOL.filter(
    (d) => !params.fundedNodeIds.includes(d.nodeId) && !params.existingTokenNodeIds.includes(d.nodeId)
  );
  let discountToken: DiscountToken | null = null;
  if (candidateDiscounts.length > 0 && r2 < 0.72) {
    const pick = candidateDiscounts[Math.floor(Math.random() * candidateDiscounts.length)];
    discountToken = {
      id: `tok_${pick.nodeId}_${Date.now()}`,
      targetNodeId: pick.nodeId,
      targetTitle: pick.title,
      discountPct: pick.pct,
      sourceLabel: pick.source,
    };
  }

  // Pick an unowned tactical intel card
  const candidateIntel = TACTICAL_INTEL_CATALOG.filter((c) => !params.ownedIntelIds.includes(c.id));
  let intelCard: TacticalIntelCard | null = null;
  if (candidateIntel.length > 0) {
    intelCard = candidateIntel[Math.floor(Math.random() * candidateIntel.length)];
  }

  const hookIdx =
    typeof params.seedHint === 'number'
      ? Math.abs(params.seedHint) % ZEIGARNIK_HOOKS.length
      : Math.floor(Math.random() * ZEIGARNIK_HOOKS.length);

  return {
    bonusCash,
    discountToken,
    intelCard,
    zeigarnikHook: ZEIGARNIK_HOOKS[hookIdx],
  };
}

export function getAmmaLiveDialogue(
  household: HouseholdState,
  alignment: number
): { mood: string; greeting: string; plea: string } {
  if (household.ammaHealth < 45) {
    return {
      mood: 'Struggling to Breathe',
      greeting:
        'Raka... the damp air from the flooded lane is making my chest tight. My inhaler ran empty two days ago.',
      plea: 'Please, beta—I do not want stolen luxuries, just medicine and a dry roof before the next cloudburst.',
    };
  }
  if (alignment < -30) {
    return {
      mood: 'Worried & Distant',
      greeting:
        'Neighbors in Old Rona whispered your name near the police barricade today, Raka. Where is this money really coming from?',
      plea: 'Do not become the same kind of vulture as Mayor Shenoy just to climb out of the water.',
    };
  }
  if (alignment > 25 && household.oldRonaRelief >= 55) {
    return {
      mood: 'Proud & Relieved',
      greeting:
        'The whole lane got dry tarps and pump fuel last night, beta. People are calling someone the "Flood Phantom."',
      plea: 'I know it is you, Raka. Stay careful out there—ACP Raghav’s vans keep circling Old Rona.',
    };
  }
  return {
    mood: 'Cautious & Caring',
    greeting:
      'You are soaked from the monsoon, Raka. Sit for five minutes—the storm drain outside is backing up again.',
    plea: 'If you have spare credits, the clinic meds and waterproof tarps would keep our block breathing tonight.',
  };
}
