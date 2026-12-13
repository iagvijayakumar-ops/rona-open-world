export type JobCategory =
  | 'detective'
  | 'driving'
  | 'street'
  | 'cyber'
  | 'flood'
  | 'informant';

export type JobDifficulty = 'Easy' | 'Medium' | 'Hard' | 'Extreme';

export interface RepeatableJob {
  id: string;
  category: JobCategory;
  title: string;
  client: string;
  district: string;
  difficulty: JobDifficulty;
  description: string;
  objectivePrompt: string;
  targetX: number;
  targetZ: number;
  pickupX?: number;
  pickupZ?: number;
  rewardCash: number;
  rewardRep: number;
  districtTrustDelta: number;
  timeLimitSec: number;
  requiresVehicle?: boolean;
  floodPriority?: boolean;
  /** Optional fictional defensive cyber puzzle mini-question */
  cyberPuzzle?: {
    prompt: string;
    options: string[];
    correctIdx: number;
    explanation: string;
  };
}

export interface ActiveJobState {
  job: RepeatableJob;
  phase: 'pickup' | 'deliver' | 'complete';
  timeRemainingSec: number;
  startedAtMs: number;
  vehicleDamageTaken: number;
}

export interface HustleBeaconDef {
  id: 'bootleg_run' | 'car_boost' | 'flyover_sprint' | 'flood_hijack' | 'turf_protection';
  title: string;
  shortLabel: string;
  category: JobCategory;
  district: string;
  x: number;
  z: number;
  targetX: number;
  targetZ: number;
  targetLabel: string;
  rewardCash: number;
  rewardRep: number;
  timeLimitSec: number;
  colorHex: number;
  description: string;
  requiresFlood?: boolean;
  requiresVehicle?: boolean;
}

export const OPEN_CITY_HUSTLE_BEACONS: HustleBeaconDef[] = [
  {
    id: 'bootleg_run',
    title: 'Contraband Liquor & Synth-Tonic Run',
    shortLabel: 'Bootleg Bar Run',
    category: 'driving',
    district: 'Dockside → Silk Grid South',
    x: 122,
    z: 96,
    targetX: 24,
    targetZ: 48,
    targetLabel: 'Cyber-Toddy Lounge',
    rewardCash: 20000,
    rewardRep: 15,
    timeLimitSec: 120,
    colorHex: 0xf59e0b,
    description: 'Haul illicit luxury spirits & Synth-Tonics from Dockside to Cyber-Toddy Lounge before police patrols lock the avenue.',
    requiresVehicle: true,
  },
  {
    id: 'car_boost',
    title: 'Corporate Car Boost (Chop-Shop)',
    shortLabel: 'Luxury Car Boost',
    category: 'driving',
    district: 'Koramangala-9 → Dockside',
    x: 128,
    z: -94,
    targetX: 76,
    targetZ: -30,
    targetLabel: 'Underground Mod Garage',
    rewardCash: 25000,
    rewardRep: 18,
    timeLimitSec: 115,
    colorHex: 0xec4899,
    description: 'Boost a marked corporate luxury sedan in Koramangala-9 and deliver it to the Mod Garage with minimal bodywork damage.',
    requiresVehicle: true,
  },
  {
    id: 'flyover_sprint',
    title: 'Flyover Midnight Sprint',
    shortLabel: 'Flyover Race',
    category: 'street',
    district: 'Central Elevated Flyover',
    x: -165,
    z: -56,
    targetX: 165,
    targetZ: -56,
    targetLabel: 'East Flyover Finish Gate',
    rewardCash: 30000,
    rewardRep: 22,
    timeLimitSec: 75,
    colorHex: 0x22d3ee,
    description: 'High-speed midnight time trial across the Central Elevated Flyover. Beat the 75-second clock for ₹30,000.',
    requiresVehicle: true,
  },
  {
    id: 'flood_hijack',
    title: 'Flood-Relief Supply Van Hijack',
    shortLabel: 'Flood Supply Hijack',
    category: 'flood',
    district: 'Dockside → Old Silk Pawn',
    x: 156,
    z: 148,
    targetX: 44,
    targetZ: 20,
    targetLabel: 'Old Silk Pawn & Fence',
    rewardCash: 35000,
    rewardRep: 24,
    timeLimitSec: 130,
    colorHex: 0x38bdf8,
    description: 'Intercept a corrupt contractor supply truck hoarding emergency flood relief in Dockside and fence the cargo.',
    requiresFlood: true,
    requiresVehicle: true,
  },
  {
    id: 'turf_protection',
    title: 'Turf Protection & Debt Collection',
    shortLabel: 'Turf Shake-Down',
    category: 'street',
    district: 'Silk Grid',
    x: -46,
    z: 36,
    targetX: -18,
    targetZ: 22,
    targetLabel: 'Sharma Chai Tapri',
    rewardCash: 12000,
    rewardRep: 12,
    timeLimitSec: 110,
    colorHex: 0x10b981,
    description: 'Intimidate rival crew collectors harassing Silk Grid shopkeepers using non-lethal shock-baton combat.',
    requiresVehicle: false,
  },
];

export function createHustleJobFromBeacon(beacon: HustleBeaconDef): RepeatableJob {
  return {
    id: `hustle_${beacon.id}_${Date.now()}`,
    category: beacon.category,
    title: beacon.title,
    client: 'Underworld Street Hustle',
    district: beacon.district,
    difficulty: beacon.rewardCash >= 30000 ? 'Hard' : 'Medium',
    description: beacon.description,
    objectivePrompt: `Deliver to ${beacon.targetLabel}`,
    pickupX: beacon.x,
    pickupZ: beacon.z,
    targetX: beacon.targetX,
    targetZ: beacon.targetZ,
    rewardCash: beacon.rewardCash,
    rewardRep: beacon.rewardRep,
    districtTrustDelta: 5,
    timeLimitSec: beacon.timeLimitSec,
    requiresVehicle: beacon.requiresVehicle,
    floodPriority: beacon.requiresFlood,
  };
}

export interface WorldEventAlert {
  id: string;
  title: string;
  district: string;
  detail: string;
  x: number;
  z: number;
  rewardCash: number;
  rewardRep: number;
  kind: 'rescue' | 'breakdown' | 'informant' | 'power_panel';
  expiresAtMs: number;
}

export interface VehicleModConfig {
  paintHex: string;
  rimHex: string;
  engineLevel: number; // 0..3
  suspensionLevel: number; // 0..3 (improves flood wading depth & handling)
  armorLevel: number; // 0..3 (reduces collision damage)
}

export const DEFAULT_VEHICLE_MODS: VehicleModConfig = {
  paintHex: '#1e293b',
  rimHex: '#d1d5db',
  engineLevel: 0,
  suspensionLevel: 0,
  armorLevel: 0,
};

export const VEHICLE_PAINT_SWATCHES = [
  { name: 'Obsidian Slate', hex: '#1e293b', cost: 0 },
  { name: 'Midnight Indigo', hex: '#1e3a8a', cost: 2500 },
  { name: 'Crimson Monsoon', hex: '#9f1239', cost: 3500 },
  { name: 'Cyber Emerald', hex: '#065f46', cost: 3500 },
  { name: 'Titanium Silver', hex: '#94a3b8', cost: 3000 },
  { name: 'Amber Gold', hex: '#b45309', cost: 4200 },
  { name: 'Pearl White', hex: '#e2e8f0', cost: 3200 },
  { name: 'Stealth Matte', hex: '#0f172a', cost: 4800 },
];

export interface SafehouseUpgradeDef {
  id: 'desk' | 'evidence_wall' | 'garage_bay' | 'comms_array';
  name: string;
  cost: number;
  benefit: string;
  description: string;
}

export const SAFEHOUSE_UPGRADES: SafehouseUpgradeDef[] = [
  {
    id: 'desk',
    name: 'Encrypted Investigation Desk',
    cost: 12000,
    benefit: '+15% payout on Detective & Cyber jobs',
    description: 'Dual-screen forensic workstation with automated trace scrubbing and case dossier indexing.',
  },
  {
    id: 'evidence_wall',
    name: 'Magnetic Evidence Board',
    cost: 16000,
    benefit: 'Unlocks full Civic Conspiracy timeline & +5 Rep per job',
    description: 'Links storm-drain contracts, escrow signatures, and intercepted drone manifests.',
  },
  {
    id: 'garage_bay',
    name: 'Hydraulic Mod Bay',
    cost: 22000,
    benefit: '50% off vehicle repairs & free curbside tuning',
    description: 'Flood-grade lift, snorkel fabrication bench, and high-torque suspension rigging.',
  },
  {
    id: 'comms_array',
    name: 'Rooftop Comms Array',
    cost: 28000,
    benefit: 'Reduces trace gain by 25% & broadcasts priority Flood Alerts',
    description: 'Encrypted relay intercepting city emergency frequencies and informant beacons across Rona.',
  },
];

export interface EvidenceClueDef {
  id: string;
  code: string;
  title: string;
  district: string;
  summary: string;
  connectedTo: string;
  unlockCost: number;
}

export const EVIDENCE_CLUES: EvidenceClueDef[] = [
  {
    id: 'ev_pump_log',
    code: 'CL-01',
    title: 'Dockside Valve Override Log',
    district: 'Dockside',
    summary: 'Manual lock command issued 40 minutes before the monsoon surge flooded Old Rona.',
    connectedTo: 'Mayor Shenoy’s Civic Office',
    unlockCost: 0,
  },
  {
    id: 'ev_escrow_hash',
    code: 'CL-02',
    title: '₹400 Cr Relief Escrow Redirect',
    district: 'Koramangala-9',
    summary: 'Municipal flood-drain maintenance funds routed through shell contractor accounts.',
    connectedTo: 'Apex Tower Floor 14',
    unlockCost: 4500,
  },
  {
    id: 'ev_burner_tower',
    code: 'CL-03',
    title: 'Silk Grid Spoof Relay Signature',
    district: 'Silk Grid',
    summary: 'Fictional syndicate spoofed caller IDs using leaked utility databases to extort citizens.',
    connectedTo: '1930 Cyber Cell Advisory',
    unlockCost: 6000,
  },
  {
    id: 'ev_drone_manifest',
    code: 'CL-04',
    title: 'Courier Drone Ledger Chip',
    district: 'Koramangala-9',
    summary: 'Encrypted manifest tying storm-canal buyouts to downtown real estate syndicates.',
    connectedTo: 'M07 Courier Drone',
    unlockCost: 8500,
  },
];

interface DistrictCoord {
  district: string;
  x: number;
  z: number;
  spot: string;
}

const CITY_SPOTS: DistrictCoord[] = [
  { district: 'Silk Grid', x: -38, z: -22, spot: 'Silk Bazaar Junction' },
  { district: 'Silk Grid', x: 24, z: -48, spot: 'Mod Garage Alley' },
  { district: 'Koramangala-9', x: 96, z: -92, spot: 'Apex Tech Plaza' },
  { district: 'Koramangala-9', x: 138, z: -36, spot: 'Metro Viaduct Tower' },
  { district: 'Old Rona', x: -112, z: 74, spot: 'Old Canal Market' },
  { district: 'Old Rona', x: -78, z: 122, spot: 'Amma’s Clinic Lane' },
  { district: 'Dockside', x: 118, z: 118, spot: 'Storm-Surge Pier 4' },
  { district: 'Dockside', x: 64, z: 142, spot: 'Pump House Spillway' },
  { district: 'Civic Center', x: -24, z: -124, spot: 'Municipal Secretariat' },
  { district: 'Civic Center', x: 42, z: -138, spot: 'Central Metro Interchange' },
];

const CYBER_PUZZLES = [
  {
    prompt: 'A fictional bank alert demands an immediate UPI transfer to "verify a frozen KYC account." What is the safe verification step?',
    options: [
      'Transfer ₹1 to unlock the account',
      'Hang up and verify directly via the official bank app or 1930 helpline',
      'Read the OTP aloud to confirm identity',
    ],
    correctIdx: 1,
    explanation: 'Legitimate banks and agencies never request transfers or OTPs over phone calls.',
  },
  {
    prompt: 'Trace analysis shows a caller knows a citizen’s recent parcel ID from a store data leak. Does knowing leaked data prove official authority?',
    options: [
      'Yes, only police have parcel numbers',
      'No — breached retail records are routinely reused in social-engineering scams',
      'Only if they send a PDF seal on video call',
    ],
    correctIdx: 1,
    explanation: 'Leaked customer details prove a data breach, never caller identity.',
  },
  {
    prompt: 'An intercepted network log flags a spoofed "Digital Arrest" warrant demanding secrecy from family members. Why do scammers isolate targets?',
    options: [
      'To keep phone audio clear',
      'To prevent a second person from spotting the manipulation and verifying',
      'Because digital arrest is a standard court procedure',
    ],
    correctIdx: 1,
    explanation: 'Isolation disables independent verification; "Digital Arrest" does not exist in law.',
  },
];

let jobSerial = 100;

export function generateJobBoard(floodStage: number, seedOffset = 0): RepeatableJob[] {
  const jobs: RepeatableJob[] = [];
  const pickSpot = (idx: number) => CITY_SPOTS[(idx + seedOffset) % CITY_SPOTS.length];

  // 1. Detective Contract
  const s1 = pickSpot(1);
  jobs.push({
    id: `job_det_${++jobSerial}`,
    category: 'detective',
    title: 'Recover Stolen Witness Ledger',
    client: 'Inspector Rao (Off-Record)',
    district: s1.district,
    difficulty: 'Medium',
    description: `A courier dropped an encrypted witness notebook near ${s1.spot}. Reach the location and secure the evidence before rival fixers sweep the block.`,
    objectivePrompt: `Inspect evidence drop at ${s1.spot}`,
    targetX: s1.x,
    targetZ: s1.z,
    rewardCash: 6500,
    rewardRep: 8,
    districtTrustDelta: 6,
    timeLimitSec: 180,
  });

  // 2. Driving Contract
  const s2a = pickSpot(2);
  const s2b = pickSpot(6);
  jobs.push({
    id: `job_drv_${++jobSerial}`,
    category: 'driving',
    title: 'Express Courier Run',
    client: 'Kiran · Mod Garage',
    district: s2b.district,
    difficulty: 'Easy',
    description: `Transport sealed diagnostic hardware from ${s2a.spot} to ${s2b.spot} before the storm window closes. Keep vehicle damage low for full payout.`,
    objectivePrompt: `Deliver courier crate to ${s2b.spot}`,
    pickupX: s2a.x,
    pickupZ: s2a.z,
    targetX: s2b.x,
    targetZ: s2b.z,
    rewardCash: 8200,
    rewardRep: 7,
    districtTrustDelta: 4,
    timeLimitSec: 165,
    requiresVehicle: true,
  });

  // 3. Street Activity (Motorcycle / Speed Checkpoint)
  const s3 = pickSpot(3);
  jobs.push({
    id: `job_str_${++jobSerial}`,
    category: 'street',
    title: 'Viaduct Midnight Time Trial',
    client: 'Silk Grid Street Circuit',
    district: s3.district,
    difficulty: 'Hard',
    description: `Blaze across the elevated avenues to ${s3.spot} before the countdown expires. Motorcycles and tuned sports coupes excel on tight turns.`,
    objectivePrompt: `Hit street checkpoint at ${s3.spot}`,
    targetX: s3.x,
    targetZ: s3.z,
    rewardCash: 11500,
    rewardRep: 12,
    districtTrustDelta: 3,
    timeLimitSec: 95,
    requiresVehicle: true,
  });

  // 4. Cyber Investigation Contract (Educational Fictional Trace)
  const s4 = pickSpot(4);
  const puzzle = CYBER_PUZZLES[(jobSerial + seedOffset) % CYBER_PUZZLES.length];
  jobs.push({
    id: `job_cyb_${++jobSerial}`,
    category: 'cyber',
    title: 'Audit Spoofed Relay Node',
    client: '1930 Citizen Defense Desk',
    district: s4.district,
    difficulty: 'Medium',
    description: `Trace a fictional spoofed billing relay near ${s4.spot} and submit the correct anti-fraud verification protocol to protect residents.`,
    objectivePrompt: `Audit relay terminal at ${s4.spot}`,
    targetX: s4.x,
    targetZ: s4.z,
    rewardCash: 9800,
    rewardRep: 11,
    districtTrustDelta: 9,
    timeLimitSec: 210,
    cyberPuzzle: puzzle,
  });

  // 5. Flood Emergency Contract (Priority & boosted payout during Flood Stages 2-4!)
  const s5 = pickSpot(5);
  const floodBoost = floodStage >= 2 ? 1.55 : 1.0;
  jobs.push({
    id: `job_fld_${++jobSerial}`,
    category: 'flood',
    title:
      floodStage >= 3
        ? 'Emergency Rooftop Evacuation & Medicine Drop'
        : 'Storm-Canal Medical Supply Run',
    client: 'Rona Emergency Relief Desk',
    district: s5.district,
    difficulty: floodStage >= 3 ? 'Extreme' : 'Hard',
    description:
      floodStage >= 3
        ? `Water levels are surging near ${s5.spot}! Deliver insulin and emergency flares to stranded residents using a high-clearance rig or careful routing.`
        : `Deliver waterproof medical kits and backup batteries to the flood shelter at ${s5.spot}.`,
    objectivePrompt: `Deliver emergency relief at ${s5.spot}`,
    targetX: s5.x,
    targetZ: s5.z,
    rewardCash: Math.round(14000 * floodBoost),
    rewardRep: floodStage >= 3 ? 18 : 12,
    districtTrustDelta: 14,
    timeLimitSec: floodStage >= 3 ? 150 : 190,
    floodPriority: floodStage >= 2,
  });

  // 6. Informant Contract
  const s6 = pickSpot(8);
  jobs.push({
    id: `job_inf_${++jobSerial}`,
    category: 'informant',
    title: 'Intercept Dropped Informant Bag',
    client: 'Anonymous Civic Whistleblower',
    district: s6.district,
    difficulty: 'Hard',
    description: `An informant inside ${s6.district} stashed copied pump-house ledgers near ${s6.spot}. Retrieve the bag before patrol sweeps tighten.`,
    objectivePrompt: `Retrieve informant bag at ${s6.spot}`,
    targetX: s6.x,
    targetZ: s6.z,
    rewardCash: 12800,
    rewardRep: 14,
    districtTrustDelta: 8,
    timeLimitSec: 175,
  });

  // 7. Bonus Power Grid Restoration during Severe Flood / Crisis
  if (floodStage >= 3) {
    const s7 = pickSpot(7);
    jobs.push({
      id: `job_pwr_${++jobSerial}`,
      category: 'flood',
      title: 'Restore Flooded Transformer Panel',
      client: 'Rona Grid Control',
      district: s7.district,
      difficulty: 'Extreme',
      description: `Submerged breaker panels knocked out street lighting near ${s7.spot}. Reach the junction box and trigger manual surge bypass.`,
      objectivePrompt: `Restore breaker panel at ${s7.spot}`,
      targetX: s7.x,
      targetZ: s7.z,
      rewardCash: 18500,
      rewardRep: 20,
      districtTrustDelta: 16,
      timeLimitSec: 160,
      floodPriority: true,
    });
  }

  return jobs;
}

export function generateRandomWorldEvent(floodStage: number): WorldEventAlert {
  const spot = CITY_SPOTS[Math.floor(Math.random() * CITY_SPOTS.length)];
  const now = Date.now();
  const id = `evt_${now}_${Math.floor(Math.random() * 999)}`;

  if (floodStage >= 2) {
    const isPower = floodStage >= 3 && Math.random() > 0.45;
    return isPower
      ? {
          id,
          title: 'District Power Panel Outage',
          district: spot.district,
          detail: `Storm surge tripped a relay near ${spot.spot}. Reach it and press [E] to restore street power (+₹7,500).`,
          x: spot.x,
          z: spot.z,
          rewardCash: 7500,
          rewardRep: 10,
          kind: 'power_panel',
          expiresAtMs: now + 110000,
        }
      : {
          id,
          title: 'Stranded Civilian Distress Flare',
          district: spot.district,
          detail: `A resident is trapped by rising floodwater at ${spot.spot}. Assist them [E] for emergency relief reward (+₹6,200).`,
          x: spot.x,
          z: spot.z,
          rewardCash: 6200,
          rewardRep: 12,
          kind: 'rescue',
          expiresAtMs: now + 115000,
        };
  }

  const roll = Math.random();
  if (roll < 0.5) {
    return {
      id,
      title: 'Informant Dead-Drop Signal',
      district: spot.district,
      detail: `Encrypted beacon pulsing near ${spot.spot}. Claim the intel satchel [E] (+₹4,800).`,
      x: spot.x,
      z: spot.z,
      rewardCash: 4800,
      rewardRep: 6,
      kind: 'informant',
      expiresAtMs: now + 100000,
    };
  }
  return {
    id,
    title: 'Stalled Delivery Van Assist',
    district: spot.district,
    detail: `A local courier broke down near ${spot.spot}. Help jump-start their battery [E] (+₹3,600).`,
    x: spot.x,
    z: spot.z,
    rewardCash: 3600,
    rewardRep: 5,
    kind: 'breakdown',
    expiresAtMs: now + 100000,
  };
}
