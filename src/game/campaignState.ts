/**
 * Unified 5-Act Campaign World State, Character Relationships, Branch Locking,
 * and Prerequisite Guards for SIGNAL ZERO: UNDERWORLD (RONA).
 */

export type MoralBranch = 'undecided' | 'robin_hood' | 'thief';
export type EndingVariant =
  | 'morning_redemption'
  | 'morning_escape'
  | 'empty_towers'
  | null;

export interface CharacterRelationships {
  amma: number; // 0-100
  bhaiSaab: number; // 0-100
  drKavya: number; // 0-100
  mani: number; // 0-100
  acpRaghavSuspicion: number; // 0-100 (higher = more heat/scrutiny)
}

export interface CampaignBranchState {
  // Act I M01
  vanBatteryChoice: 'needed_only' | 'stripped_van' | null;
  // Act II M05
  treasuryAuthUnlocked: boolean; // #RN-400
  vaultCodeRevealed: boolean; // #RN-4009
  // Act III M06 & M07
  vaultOpened: boolean;
  physicalAssetsCollected: boolean;
  rowdiesDefeated: boolean;
  getawayBikeUnlocked: boolean;
  moralBranch: MoralBranch;
  // Act IV M08A (Robin Hood)
  pharmaSuppliesPurchased: boolean;
  clinicsRestored: number; // 0..3
  sheltersRestored: boolean;
  damOpened: boolean;
  // Act IV M08B (Thief)
  penthousePurchased: boolean;
  armoredFleetUnlocked: boolean;
  rivalSyndicateDefeated: boolean;
  // Act V M10
  bhaiSaabConfronted: boolean;
  endingVariant: EndingVariant;
  // Relationships
  relationships: CharacterRelationships;
}

export const INITIAL_CAMPAIGN_STATE: CampaignBranchState = {
  vanBatteryChoice: null,
  treasuryAuthUnlocked: false,
  vaultCodeRevealed: false,
  vaultOpened: false,
  physicalAssetsCollected: false,
  rowdiesDefeated: false,
  getawayBikeUnlocked: false,
  moralBranch: 'undecided',
  pharmaSuppliesPurchased: false,
  clinicsRestored: 0,
  sheltersRestored: false,
  damOpened: false,
  penthousePurchased: false,
  armoredFleetUnlocked: false,
  rivalSyndicateDefeated: false,
  bhaiSaabConfronted: false,
  endingVariant: null,
  relationships: {
    amma: 76,
    bhaiSaab: 72,
    drKavya: 55,
    mani: 80,
    acpRaghavSuspicion: 18,
  },
};

export function clampRel(val: number): number {
  if (!Number.isFinite(val)) return 50;
  return Math.max(0, Math.min(100, Math.round(val)));
}

export function sanitizeCampaignState(raw: unknown): CampaignBranchState {
  if (!raw || typeof raw !== 'object') {
    return {
      ...INITIAL_CAMPAIGN_STATE,
      relationships: { ...INITIAL_CAMPAIGN_STATE.relationships },
    };
  }
  const r = raw as Partial<CampaignBranchState>;
  const rel = (r.relationships ?? {}) as Partial<CharacterRelationships>;
  return {
    vanBatteryChoice:
      r.vanBatteryChoice === 'needed_only' || r.vanBatteryChoice === 'stripped_van'
        ? r.vanBatteryChoice
        : null,
    treasuryAuthUnlocked: Boolean(r.treasuryAuthUnlocked),
    vaultCodeRevealed: Boolean(r.vaultCodeRevealed),
    vaultOpened: Boolean(r.vaultOpened),
    physicalAssetsCollected: Boolean(r.physicalAssetsCollected),
    rowdiesDefeated: Boolean(r.rowdiesDefeated),
    getawayBikeUnlocked: Boolean(r.getawayBikeUnlocked),
    moralBranch:
      r.moralBranch === 'robin_hood' || r.moralBranch === 'thief'
        ? r.moralBranch
        : 'undecided',
    pharmaSuppliesPurchased: Boolean(r.pharmaSuppliesPurchased),
    clinicsRestored: Math.max(0, Math.min(3, Math.floor(Number(r.clinicsRestored) || 0))),
    sheltersRestored: Boolean(r.sheltersRestored),
    damOpened: Boolean(r.damOpened),
    penthousePurchased: Boolean(r.penthousePurchased),
    armoredFleetUnlocked: Boolean(r.armoredFleetUnlocked),
    rivalSyndicateDefeated: Boolean(r.rivalSyndicateDefeated),
    bhaiSaabConfronted: Boolean(r.bhaiSaabConfronted),
    endingVariant:
      r.endingVariant === 'morning_redemption' ||
      r.endingVariant === 'morning_escape' ||
      r.endingVariant === 'empty_towers'
        ? r.endingVariant
        : null,
    relationships: {
      amma: clampRel(rel.amma ?? INITIAL_CAMPAIGN_STATE.relationships.amma),
      bhaiSaab: clampRel(rel.bhaiSaab ?? INITIAL_CAMPAIGN_STATE.relationships.bhaiSaab),
      drKavya: clampRel(rel.drKavya ?? INITIAL_CAMPAIGN_STATE.relationships.drKavya),
      mani: clampRel(rel.mani ?? INITIAL_CAMPAIGN_STATE.relationships.mani),
      acpRaghavSuspicion: clampRel(
        rel.acpRaghavSuspicion ?? INITIAL_CAMPAIGN_STATE.relationships.acpRaghavSuspicion
      ),
    },
  };
}

/**
 * Prerequisite & anti-bypass guards so the player cannot open the Dam early,
 * overwrite a locked Act III branch, or trigger duplicate mission rewards.
 */
export function canOpenFloodControlDam(
  state: CampaignBranchState,
  activeMissionId: string
): { allowed: boolean; reason?: string } {
  if (state.damOpened) {
    return { allowed: false, reason: 'Flood Control Dam spillway canals are already open.' };
  }
  if (state.moralBranch !== 'robin_hood') {
    return {
      allowed: false,
      reason: 'Spillway override unlocks only on the Robin Hood (Flood Phantom) storyline.',
    };
  }
  if (activeMissionId !== 'M08' && !state.sheltersRestored) {
    return {
      allowed: false,
      reason: 'Complete the Old Rona medical deliveries and shelter restoration before riding to the Dam.',
    };
  }
  if (state.clinicsRestored < 3 || !state.sheltersRestored) {
    return {
      allowed: false,
      reason: `Finish restoring all 3 clinics (${state.clinicsRestored}/3) and Old Rona shelters first.`,
    };
  }
  return { allowed: true };
}

export function canLockMoralBranch(state: CampaignBranchState): boolean {
  return state.moralBranch === 'undecided';
}

export function getCompassBearing(dx: number, dz: number): string {
  // In Three.js world space: -Z is North, +Z is South, +X is East, -X is West
  const deg = (Math.atan2(dx, -dz) * 180) / Math.PI;
  const norm = (deg + 360) % 360;
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(norm / 45) % 8];
}
