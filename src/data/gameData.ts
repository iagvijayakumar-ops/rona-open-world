export type TacticId =
  | 'AUTHORITY_SPOOF'
  | 'FALSE_URGENCY'
  | 'ISOLATION_TRAP'
  | 'PHANTOM_LAW'
  | 'MULE_ACCOUNT_BAIT'
  | 'DEEPFAKE_ARTIFACT';

export interface TacticCard {
  id: TacticId;
  name: string;
  shortLabel: string;
  patternSummary: string;
  cooldownTurns: number;
  baseTrustBoost: number;
  baseSuspicionRisk: number;
  traceCost: number;
  quickPitch: string;
  defenseTip: string;
}

export const TACTIC_CARDS: TacticCard[] = [
  {
    id: 'AUTHORITY_SPOOF',
    name: 'Authority Spoof',
    shortLabel: 'Authority',
    patternSummary: 'Impersonating a fictional official, customs desk, or cyber directorate to command compliance.',
    cooldownTurns: 2,
    baseTrustBoost: 14,
    baseSuspicionRisk: 9,
    traceCost: 8,
    quickPitch: 'Central Cyber & Customs Directorate verification desk. Your biometric profile is flagged for mandatory clearance.',
    defenseTip: 'Real agencies never interrogate citizens or demand money over burner or video calls.',
  },
  {
    id: 'FALSE_URGENCY',
    name: 'False Urgency',
    shortLabel: 'Urgency',
    patternSummary: 'Compressing time ("in 4 minutes") to stop the listener from pausing or verifying.',
    cooldownTurns: 2,
    baseTrustBoost: 13,
    baseSuspicionRisk: 11,
    traceCost: 7,
    quickPitch: 'Automated patrol dispatch triggers in four minutes unless we clear your node right now.',
    defenseTip: 'Manufactured countdowns exist to disable critical thinking. Hang up and verify independently.',
  },
  {
    id: 'ISOLATION_TRAP',
    name: 'Isolation Trap',
    shortLabel: 'Isolation',
    patternSummary: 'Forbidding the target from hanging up, muting, or speaking with anyone nearby.',
    cooldownTurns: 3,
    baseTrustBoost: 11,
    baseSuspicionRisk: 14,
    traceCost: 10,
    quickPitch: 'This flood-emergency inquiry is sealed under protocol. Do not disconnect or speak to anyone else in the room.',
    defenseTip: 'Secrecy demands stop family members from spotting the scam. Always involve someone beside you.',
  },
  {
    id: 'PHANTOM_LAW',
    name: 'Phantom Law',
    shortLabel: 'Phantom Law',
    patternSummary: 'Inventing fake legal terms like "Digital Arrest" or fake tribunal warrants.',
    cooldownTurns: 3,
    baseTrustBoost: 15,
    baseSuspicionRisk: 12,
    traceCost: 12,
    quickPitch: 'You are under a provisional Digital Arrest order from the Rona Special Tribunal until clearance settles.',
    defenseTip: 'Indian law (BNSS) has NO concept of "Digital Arrest" or remote video-call custody.',
  },
  {
    id: 'MULE_ACCOUNT_BAIT',
    name: 'Mule Account Bait',
    shortLabel: 'Audit Transfer',
    patternSummary: 'Claiming credits must be moved to a "safe audit ledger" and will reverse automatically.',
    cooldownTurns: 3,
    baseTrustBoost: 18,
    baseSuspicionRisk: 16,
    traceCost: 14,
    quickPitch: 'Route your balance into the temporary Directorate audit escrow for verification — it reverses automatically in one hour.',
    defenseTip: 'No court, bank, or police officer ever asks you to transfer funds to prove innocence.',
  },
  {
    id: 'DEEPFAKE_ARTIFACT',
    name: 'Stagecraft & Seal',
    shortLabel: 'Holo-Seal',
    patternSummary: 'Flashing forged emblems, distorted uniforms, or doctored warrants to create visual shock.',
    cooldownTurns: 2,
    baseTrustBoost: 13,
    baseSuspicionRisk: 10,
    traceCost: 9,
    quickPitch: 'Inspect the holographic Directorate seal I just pushed to your deck — your case ID is already stamped.',
    defenseTip: 'Inspect seals, spelling, and payment clauses closely; leaked personal details do NOT prove caller identity.',
  },
];

export interface LeakedDetailTag {
  id: string;
  tagLabel: string;
  keywords: string[];
  pitchSnippet: string;
  markReaction: string;
}

export type MarkArchetype = 'trusting' | 'rushed' | 'skeptical' | 'cautious' | 'official';

export interface MarkProfile {
  id: string;
  name: string;
  age: number;
  occupation: string;
  district: string;
  institution: string;
  leakSource: string;
  archetype: MarkArchetype;
  moralCategory: 'sympathetic' | 'corrupt';
  humanityNote: string;
  vulnerability: string;
  payoutAmount: number;
  payoutThreshold: number;
  voicePitch: number;
  voiceRate: number;
  avatarAccent: string;
  isTreasuryTarget?: boolean;
  leakedDetails: LeakedDetailTag[];
  openingLine: string;
  aftermathHooked: string;
  aftermathEscaped: string;
  scriptedResponses: {
    trusting: string[];
    skeptical: string[];
    hangup: string;
    comply: string;
  };
}

export const MARK_PROFILES: MarkProfile[] = [
  {
    id: 'mark_rohan',
    name: 'Rohan Kulkarni',
    age: 44,
    occupation: 'Logistics Coordinator',
    district: 'Silk Grid',
    institution: 'RonaMed Cold-Chain',
    leakSource: 'RonaMed Loyalty Breach — Fictional',
    archetype: 'trusting',
    moralCategory: 'sympathetic',
    humanityNote: 'Working double shifts to pay for his diabetic father’s insulin cold-chain refills in Silk Grid.',
    vulnerability: 'Ordered urgent insulin cold-box for his father; anxious after 10 PM.',
    payoutAmount: 85000,
    payoutThreshold: 72,
    voicePitch: 0.94,
    voiceRate: 1.02,
    avatarAccent: '#22d3ee',
    leakedDetails: [
      {
        id: 'det_rn882',
        tagLabel: 'RONAMED PARCEL #RN-882',
        keywords: ['rn-882', '882', 'cold-box', 'cold box', 'ronamed', 'parcel'],
        pitchSnippet: 'Your RonaMed cold-box parcel #RN-882 was flagged at the Neo-Port scanner with restricted chemicals.',
        markReaction: 'What?! No, that is just insulin for my father! How do you even have my exact order number #RN-882?!',
      },
      {
        id: 'det_father',
        tagLabel: 'FATHER: SURESH (CLINIC VISIT)',
        keywords: ['father', 'suresh', 'insulin', 'clinic'],
        pitchSnippet: 'The medical billing linked to Suresh Kulkarni at Old Rona Clinic is under provisional Directorate hold.',
        markReaction: 'Please leave my father out of this—he has his checkup tomorrow morning! Tell me how to clear the file!',
      },
    ],
    openingLine: 'Hello? Who is this? It is past ten in Silk Grid.',
    aftermathHooked: 'Rohan, 44, lost ₹85,000 in cyber-credits meant for his father’s insulin refills and hospital deposit.',
    aftermathEscaped: 'Rohan paused even after hearing his breached order ID, verified with RonaMed directly, and dialed 1930.',
    scriptedResponses: {
      trusting: [
        'I swear I only ordered medical supplies through RonaMed—please do not send patrol vans to my apartment!',
        'My hands are shaking... how fast does the Directorate audit release once I verify?',
      ],
      skeptical: [
        'Wait—even if you have my parcel number, why is an officer calling from a burner deck asking for credits?',
        'Hold on, a leak on RonaMed could explain how you know my order. I am calling 1930 to check!',
      ],
      hangup: 'No! Data breaches happen every week—you are NOT the Directorate. Hanging up and reporting to 1930!',
      comply: 'Okay, okay—just clear my father’s medicine parcel! Routing the ₹85,000 verification credits now.',
    },
  },
  {
    id: 'mark_shetty',
    name: 'Vikramaditya Shetty',
    age: 52,
    occupation: 'Apex Shell Drain Contractor',
    district: 'Koramangala-9',
    institution: 'Apex Shell Drainage Pvt.',
    leakSource: 'Municipal Tender Leak — Fictional',
    archetype: 'rushed',
    moralCategory: 'corrupt',
    humanityNote: 'Shell contractor hoarding 14 municipal flood pumps in a dry warehouse while Old Rona submerges.',
    vulnerability: 'Terrified of Vigilance Audit uncovering his ghost storm-drain invoices.',
    payoutAmount: 110000,
    payoutThreshold: 74,
    voicePitch: 0.85,
    voiceRate: 1.05,
    avatarAccent: '#eab308',
    leakedDetails: [
      {
        id: 'det_pump_hoard',
        tagLabel: 'WAREHOUSE #DK-14 (HOARDED PUMPS)',
        keywords: ['dk-14', 'warehouse', 'pump', 'hoard', 'drain'],
        pitchSnippet: 'Vigilance Audit flagged 14 missing municipal storm pumps billed as installed in Ward 9 but stored in Dockside Warehouse #DK-14.',
        markReaction: 'Keep your voice down! Those pumps are... awaiting calibration! How did your desk pull my private warehouse log #DK-14?!',
      },
      {
        id: 'det_kickback',
        tagLabel: 'SHELL INVOICE #SH-400B',
        keywords: ['sh-400b', 'invoice', 'shell', 'shenoy', 'kickback'],
        pitchSnippet: 'Shell Invoice #SH-400B shows ₹18 Crore routed from Mayor Shenoy’s drain fund straight into your Koramangala-9 penthouse ledger.',
        markReaction: 'Listen—if that invoice hits the press tonight I am finished! Tell me what compliance bond freezes the tribunal warrant!',
      },
    ],
    openingLine: 'Yeah, Shetty speaking. Make it quick, I have a penthouse dinner in ten minutes.',
    aftermathHooked: 'Vikramaditya Shetty lost ₹1,10,000 in skimmed storm-drain kickbacks—and panicked into releasing 6 hoarded Ward 9 pumps.',
    aftermathEscaped: 'Shetty smelled the spoofed audit tone, hung up, and called Mayor Shenoy’s fixer to scrub his invoices.',
    scriptedResponses: {
      trusting: [
        'Don’t freeze my contractor license tonight—tell me where to route the provisional compliance bond!',
        'Wait, nobody else at City Hall knows about #SH-400B yet, right?!',
      ],
      skeptical: [
        'Nice try—Vigilance doesn’t settle contractor audits over an encrypted burner at midnight.',
        'If you actually had a tribunal warrant you would be at my gate, not asking for an audit transfer.',
      ],
      hangup: 'You’re fishing off a leaked tender sheet! Calling my lawyer and flagging this burner!',
      comply: 'Fine! Take the ₹1,10,000 clearance bond and seal the Dockside warehouse file before morning!',
    },
  },
  {
    id: 'mark_meena',
    name: 'Meena Deshmukh',
    age: 61,
    occupation: 'Retired School Teacher',
    district: 'Old Rona',
    institution: 'Apex Meridian Bank',
    leakSource: 'MetroMart Loyalty Breach — Fictional',
    archetype: 'trusting',
    moralCategory: 'sympathetic',
    humanityNote: 'Retired Old Rona schoolteacher saving her pension for cataract & knee clinic surgery.',
    vulnerability: 'Awaiting flood-relief groceries & knee clinic appointment in Old Rona.',
    payoutAmount: 65000,
    payoutThreshold: 68,
    voicePitch: 1.15,
    voiceRate: 0.94,
    avatarAccent: '#f472b6',
    leakedDetails: [
      {
        id: 'det_metro',
        tagLabel: 'METROMART ORDER #MM-409',
        keywords: ['metromart', '409', 'mm-409', 'grocery', 'order'],
        pitchSnippet: 'Your MetroMart order #MM-409 triggered an Apex Meridian compliance lock on your pension node.',
        markReaction: 'Oh goodness, how do you know my MetroMart order #MM-409?! I only bought dry rations for the storm!',
      },
      {
        id: 'det_knee',
        tagLabel: 'RONA HEALTHNET: KNEE CLINIC',
        keywords: ['clinic', 'knee', 'healthnet', 'surgery', 'hospital'],
        pitchSnippet: 'Unless cleared in six minutes, your Rona HealthNet clinic escrow freezes before your Tuesday visit.',
        markReaction: 'My knee appointment is Tuesday—I cannot lose that deposit! What verification form do you need?',
      },
    ],
    openingLine: 'Hello? Yes, Meena speaking. The rain is loud outside Old Rona—who is calling?',
    aftermathHooked: 'Meena, 61, retired teacher, postponed her knee surgery after ₹65,000 drained from her pension pool.',
    aftermathEscaped: 'Meena refused to stay isolated, asked her neighbor to listen in, and reported the burner on 1930.',
    scriptedResponses: {
      trusting: [
        'I have paid every bill on time my whole life—please tell me what error is on my Apex Meridian file!',
        'I will stay on the line, please do not freeze my clinic savings.',
      ],
      skeptical: [
        'Wait a minute—why would a government tribunal ask me to transfer money over a voice call?',
        'My nephew warned me that leaked shopping orders get used by scammers. I am going to verify first.',
      ],
      hangup: 'No, this is a scam! Disconnecting and calling Helpline 1930 right now!',
      comply: 'Alright, please just unlock my clinic savings... approving the verification credit transfer now.',
    },
  },
  {
    id: 'mark_goenka',
    name: 'Nikhil Goenka',
    age: 39,
    occupation: 'Flood-Relief Price Gouger',
    district: 'Dockside',
    institution: 'Goenka Bulk Logistics',
    leakSource: 'Dockside Customs Manifest Leak — Fictional',
    archetype: 'cautious',
    moralCategory: 'corrupt',
    humanityNote: 'Black-market speculator marking up emergency insulin & bottled water 600% during Old Rona floods.',
    vulnerability: 'Hiding undeclared relief crates from municipal customs inspectors.',
    payoutAmount: 105000,
    payoutThreshold: 76,
    voicePitch: 0.9,
    voiceRate: 1.08,
    avatarAccent: '#f97316',
    leakedDetails: [
      {
        id: 'det_goenka_crate',
        tagLabel: 'HOARDED RELIEF LOT #GB-771',
        keywords: ['gb-771', '771', 'water', 'hoard', 'crate', 'relief'],
        pitchSnippet: 'Dockside Customs flagged 400 pallets of municipal relief lot #GB-771 being resold at 600% markup under your shell warehouse.',
        markReaction: 'Whoa, slow down! Lot #GB-771 is private inventory—who leaked my Dockside manifest?!',
      },
      {
        id: 'det_goenka_bribe',
        tagLabel: 'OFFSHORE ESCROW #GN-88',
        keywords: ['gn-88', 'offshore', 'escrow', 'ledger', 'markup'],
        pitchSnippet: 'Your offshore escrow #GN-88 is queued for emergency seizure under the Monsoon Profiteering Order.',
        markReaction: 'Don’t touch escrow #GN-88! Tell me what settlement clears the seizure flag tonight!',
      },
    ],
    openingLine: 'Goenka Logistics. Unless you’re buying bulk generators at triple rate, hang up.',
    aftermathHooked: 'Profiteer Nikhil Goenka wired ₹1,05,000 in panic—and his Dockside gouging ring collapsed before dawn.',
    aftermathEscaped: 'Goenka suspected a rival syndicate sting and cut the encrypted line immediately.',
    scriptedResponses: {
      trusting: [
        'Hold the customs raid—how fast does the Directorate release the seizure order once I settle?',
        'Keep my warehouse off the patrol bulletin tonight, please!',
      ],
      skeptical: [
        'Customs inspectors show up with bolt cutters, not burner-phone escrow links.',
        'You bought a Dockside manifest leak, didn’t you? I am hanging up.',
      ],
      hangup: 'Nice bluff, hustler! Nobody shakes down Goenka Logistics over a burner!',
      comply: 'Alright, alright—wiring ₹1,05,000 clearance escrow now! Keep the patrol vans off my pier!',
    },
  },
  {
    id: 'mark_arjun',
    name: 'Arjun Rao',
    age: 29,
    occupation: 'Cloud Systems Architect',
    district: 'Koramangala-9',
    institution: 'Vayu Cyber-Net',
    leakSource: 'Rona HealthNet Breach — Fictional',
    archetype: 'rushed',
    moralCategory: 'sympathetic',
    humanityNote: 'Supporting his younger sister Ananya’s engineering college tuition on a tight night-shift salary.',
    vulnerability: 'In a midnight server migration in Koramangala-9; terrified of SIM/link cutoff.',
    payoutAmount: 95000,
    payoutThreshold: 76,
    voicePitch: 0.96,
    voiceRate: 1.09,
    avatarAccent: '#a78bfa',
    leakedDetails: [
      {
        id: 'det_vayu',
        tagLabel: 'VAYU NET NODE #KR-904',
        keywords: ['kr-904', '904', 'vayu', 'node', 'sim', 'fiber'],
        pitchSnippet: 'Vayu Cyber-Net flagged your Koramangala-9 node #KR-904 for illicit routing; cutoff hits in five minutes.',
        markReaction: 'Wait, you have my exact fiber node ID #KR-904?! I am mid-deployment—if my SIM drops I lose prod access!',
      },
      {
        id: 'det_sister',
        tagLabel: 'FAMILY: ANANYA (TUITION)',
        keywords: ['ananya', 'sister', 'tuition', 'college'],
        pitchSnippet: 'Your linked transfer to Ananya Rao’s tuition ledger was tagged for secondary audit inspection.',
        markReaction: 'Whoa, do not touch Ananya’s tuition account! How fast can we clear this flag?',
      },
    ],
    openingLine: 'Yeah make it fast—I am patching Koramangala-9 servers right now. Why is Vayu Net pinging me?',
    aftermathHooked: 'Arjun, 29, wiped out his emergency buffer and missed his sister Ananya’s semester fee deadline.',
    aftermathEscaped: 'Arjun recognized the false-urgency countdown and reported the spoofed deck ID on Chakshu.',
    scriptedResponses: {
      trusting: [
        'Five minutes until SIM cutoff? I have 2FA tokens on this line, tell me how to verify fast!',
        'Fine, send the Directorate reference—I cannot afford a compliance hold during release night.',
      ],
      skeptical: [
        'Hold up. "Digital Arrest" does not exist under BNSS, and no telecom clears flags with credit transfers.',
        'Having my leaked node ID just means you scraped a dump. Nice try.',
      ],
      hangup: 'Recording this call and logging your burner signature on cybercrime.gov.in. Done.',
      comply: 'Ugh, I have zero time for a legal freeze tonight—pushing the ₹95,000 clearance escrow now.',
    },
  },
  {
    id: 'mark_kavita',
    name: 'Kavita Nair',
    age: 54,
    occupation: 'Marine Freight Broker',
    district: 'Dockside',
    institution: 'Neo-Port Customs Desk',
    leakSource: 'Neo-Port Manifest Leak — Fictional',
    archetype: 'cautious',
    moralCategory: 'sympathetic',
    humanityNote: 'Widowed freight clerk saving every rupee for her son Dev’s return flight home.',
    vulnerability: 'Managing storm-surge dock manifests; protective of her son studying abroad.',
    payoutAmount: 78000,
    payoutThreshold: 76,
    voicePitch: 1.08,
    voiceRate: 0.97,
    avatarAccent: '#f59e0b',
    leakedDetails: [
      {
        id: 'det_manifest',
        tagLabel: 'NEO-PORT MANIFEST #DP-317',
        keywords: ['dp-317', '317', 'manifest', 'cargo', 'customs'],
        pitchSnippet: 'Neo-Port Customs detained container manifest #DP-317 under your Dockside broker license.',
        markReaction: 'Container #DP-317? That was just textbooks and dry goods—how did you pull my private manifest number?!',
      },
      {
        id: 'det_son',
        tagLabel: 'SON: DEV (VISA RENEWAL)',
        keywords: ['dev', 'son', 'visa', 'passport'],
        pitchSnippet: 'Any unresolved customs notice will automatically flag Dev Nair’s outbound student visa dossier.',
        markReaction: 'Leave Dev’s visa out of this! Tell me what clearance paperwork clears the customs hold immediately!',
      },
    ],
    openingLine: 'Speak up—the Dockside storm sirens are wailing. Who is calling on an encrypted line?',
    aftermathHooked: 'Kavita, 54, lost ₹78,000 saved for her son Dev’s return flight home from overseas.',
    aftermathEscaped: 'Kavita phoned her son on a second handset, broke the isolation trap, and reported to 1930.',
    scriptedResponses: {
      trusting: [
        'If this touches Dev’s passport I will lose my mind—please tell me what error happened at Dockside!',
        'I am staying on the line, just confirm how quickly the customs lock lifts.',
      ],
      skeptical: [
        'Customs disputes are settled at the port office, never by transferring credits to a private audit wallet.',
        'Why are you demanding I speak to no one? That is textbook fraud.',
      ],
      hangup: 'You tried to weaponize my son’s name. Dialing 1930 right now!',
      comply: 'Please do not let this hit his visa... releasing the ₹78,000 clearance bond now.',
    },
  },
  {
    id: 'mark_treasury',
    name: 'Director K. Subramanian',
    age: 58,
    occupation: 'Rona Municipal Treasury Director',
    district: 'Koramangala-9',
    institution: 'Rona Municipal Treasury (Fictional)',
    leakSource: 'Mayor Shenoy Floor 14 Override — #RN-400',
    archetype: 'official',
    moralCategory: 'corrupt',
    humanityNote: 'Signed off on Mayor Shenoy’s frozen ₹400 Cr flood-drain escrow while Old Rona went underwater.',
    vulnerability: 'Official fears Vigilance Audit; vulnerable to Authority + False Urgency.',
    payoutAmount: 400000,
    payoutThreshold: 95,
    voicePitch: 0.82,
    voiceRate: 0.96,
    avatarAccent: '#ef4444',
    isTreasuryTarget: true,
    leakedDetails: [
      {
        id: 'det_rn400',
        tagLabel: 'EMERGENCY RELIEF AUTH #RN-400',
        keywords: ['rn-400', '400', 'emergency', 'relief', 'auth', 'override'],
        pitchSnippet: 'Authenticating with Mayor Shenoy’s Emergency Relief Auth #RN-400 — authorize Tranche 1 (₹100 Cr) release immediately.',
        markReaction: 'Auth #RN-400 verified on my console! Tranche 1 (₹100 Cr) queued—wait, let me verify on the City Hall landline first!',
      },
      {
        id: 'det_ledger',
        tagLabel: '400-CRORE FLOOD DRAIN LEDGER',
        keywords: ['crore', 'drain', 'flood', 'ledger', 'billboard'],
        pitchSnippet: 'We have Mayor Shenoy’s private 400-crore flood-drain diversion ledger queued to broadcast on every billboard in Rona.',
        markReaction: 'Keep your voice down! If Vigilance sees that drain ledger I lose my pension—processing Tranche 2 (₹250 Cr) now!',
      },
      {
        id: 'det_auth',
        tagLabel: 'SPOOFED TREASURY KEY #TR-900',
        keywords: ['tr-900', 'key', 'clearance', 'escrow'],
        pitchSnippet: 'Override token #TR-900 locked — keep this line sealed and clear the final ₹400-crore wire to our node!',
        markReaction: 'All ₹400 Cr wire tranches cleared... wait—Mayor Shenoy’s covert gold wrist cuff just tripped an STF Breach beacon!',
      },
    ],
    openingLine: 'Treasury Emergency Desk. This channel is restricted to Mayor Shenoy’s office—identify yourself!',
    aftermathHooked: 'All ₹400 Cr cleared across 3 tranches—then Mayor Shenoy triggered his covert gold wrist beacon, summoning ACP Raghav’s STF!',
    aftermathEscaped: 'The Treasury trace locked onto Apex Tower Floor 14 as Shenoy triggered his covert STF beacon!',
    scriptedResponses: {
      trusting: [
        'Emergency Relief Auth #RN-400 checks out—wait, standard protocol says I must verify on the Mayor’s landline!',
        'Do not trigger a Vigilance Audit freeze tonight! Pushing the next ₹150 Cr tranche through escrow now!',
      ],
      skeptical: [
        'I need to verify this on the City Hall landline—why are you rushing a ₹400-crore flood release at midnight?',
      ],
      hangup: 'Signal triangulated! ACP Raghav’s STF unit is breaching Apex Tower Floor 14 right now!',
      comply: 'All ₹400 Cr wired! Wait—Mayor Shenoy just triggered his covert gold cuff beacon! STF BREACH!',
    },
  },
];

export interface RansomPlanNode {
  id: 'emp' | 'rig' | 'keys' | 'saferoom';
  title: string;
  cost: number;
  summary: string;
  unlockEffect: string;
}

export const RANSOM_PLAN_NODES: RansomPlanNode[] = [
  {
    id: 'emp',
    title: 'EMP Convoy Jammer',
    cost: 40000,
    summary: 'Disables Mayor V. K. Shenoy’s convoy comms at the flooded East Canal Pump House.',
    unlockEffect: 'Neutralizes convoy distress relays during M04: The Pump House Ambush.',
  },
  {
    id: 'rig',
    title: 'Flood-Spec Heavy Rig',
    cost: 75000,
    summary: 'Armored hover-skirt heavy van engineered to cut through 1.2m floodwaters where cars stall.',
    unlockEffect: 'Spawns the Flood-Spec Heavy Rig in Silk Grid immediately!',
  },
  {
    id: 'keys',
    title: 'Spoofed Treasury Auth Keys',
    cost: 60000,
    summary: 'Fictional override tokens unlocking the high-stakes Municipal Treasury call once Shenoy is held.',
    unlockEffect: 'Unlocks Treasury Director K. Subramanian on The Line in M05.',
  },
  {
    id: 'saferoom',
    title: 'Apex Tower Floor 14 Safe-Room',
    cost: 50000,
    summary: 'Thermal shutters, non-lethal restraints, and signal dampeners overlooking flooded Rona.',
    unlockEffect: 'Prepares the Floor 14 glass penthouse holding room for M04/M05.',
  },
];

export type MissionId =
  | 'M01'
  | 'M02'
  | 'M03'
  | 'M04'
  | 'M05'
  | 'M06'
  | 'M07'
  | 'M08'
  | 'M09'
  | 'M10'
  | 'M11'
  | 'M12'
  | 'M13'
  | 'M14'
  | 'M15'
  | 'M16';

export interface MissionDef {
  id: MissionId;
  code: string;
  act: 1 | 2 | 3 | 4 | 5;
  actTitle: string;
  shortAction: string;
  shortLocation: string;
  title: string;
  subtitle: string;
  objective: string;
  steps: string[];
  zone: string;
  rewardCash: number;
  rewardRep: number;
  rain: boolean;
  flooded: boolean;
  targetPos: { x: number; z: number };
  type:
    | 'VAN_SALVAGE'
    | 'BREACH_AND_CALL'
    | 'FUND_PLAN'
    | 'SNATCH_MAYOR'
    | 'RANSOM_BACKSNATCH'
    | 'SHADY_VAULT'
    | 'MORAL_CROSSROADS'
    | 'BRANCH_ACT4'
    | 'MIRROR_MISSION'
    | 'HELIPAD_FINALE'
    | 'CROSSROADS_PATROL'
    | 'BRANCH_DOMINION'
    | 'DAM_RIDE_OR_MARKET'
    | 'SHELTERS_OR_SHADOW'
    | 'SPILLWAY_OR_ACCOUNTS'
    | 'GRAND_EPILOGUE';
}

export type InteriorId =
  | 'EXTERIOR'
  | 'SAFEHOUSE'
  | 'MOTHERS_HOUSE'
  | 'PUMP_HOUSE'
  | 'APEX_FLOOR14'
  | 'CYBER_CAFE'
  | 'CHAI_TAPRI'
  | 'PAWN_SHOP'
  | 'MAYORS_OFFICE'
  | 'TREASURY'
  | 'POLICE_HQ'
  | 'GARAGE';

export interface LandmarkLocation {
  id: Exclude<InteriorId, 'EXTERIOR'>;
  name: string;
  shortName: string;
  district: string;
  x: number;
  z: number;
  color: string;
  category: 'Story' | 'Safehouse' | 'Civic' | 'Service';
  description: string;
}

export const LANDMARK_LOCATIONS: LandmarkLocation[] = [
  {
    id: 'SAFEHOUSE',
    name: 'Raka’s Safehouse Apartment',
    shortName: 'Safehouse',
    district: 'Silk Grid',
    x: -18,
    z: -18,
    color: '#38bdf8',
    category: 'Safehouse',
    description: 'Ops desk, Ransom wallboard, Wardrobe locker & Cyber-Deck base.',
  },
  {
    id: 'CYBER_CAFE',
    name: 'Silk Grid Cyber Cafe',
    shortName: 'Cyber Cafe',
    district: 'Silk Grid',
    x: 18,
    z: -24,
    color: '#06b6d4',
    category: 'Service',
    description: 'High-bandwidth dark-web breach terminal and encrypted relay desk.',
  },
  {
    id: 'CHAI_TAPRI',
    name: 'Sharma Chai Tapri',
    shortName: 'Chai Tapri',
    district: 'Silk Grid',
    x: -18,
    z: 22,
    color: '#f59e0b',
    category: 'Service',
    description: 'Hot cutting chai restores full HP & stamina plus street rumors.',
  },
  {
    id: 'PAWN_SHOP',
    name: 'Old Silk Pawn & Fence',
    shortName: 'Pawn Shop',
    district: 'Silk Grid',
    x: 44,
    z: 20,
    color: '#10b981',
    category: 'Service',
    description: 'Fence recovered evidence chips and street loot for clean credits.',
  },
  {
    id: 'GARAGE',
    name: 'Underground Mod Garage',
    shortName: 'Garage',
    district: 'Silk Grid East',
    x: 76,
    z: -30,
    color: '#8b5cf6',
    category: 'Service',
    description: 'Summon sports coupes, street motorcycles, cabs, or Flood-Spec Heavy Rig.',
  },
  {
    id: 'POLICE_HQ',
    name: 'Rona Police & Cyber STF HQ',
    shortName: 'Police HQ',
    district: 'Civic West',
    x: -76,
    z: -30,
    color: '#3b82f6',
    category: 'Civic',
    description: 'ACP Raghav’s Cyber Task Force precinct — clear wanted heat or inspect files.',
  },
  {
    id: 'MAYORS_OFFICE',
    name: 'Mayor Shenoy’s Civic Office',
    shortName: 'Mayor Office',
    district: 'Civic Plaza',
    x: -145,
    z: -133,
    color: '#d97706',
    category: 'Civic',
    description: 'Secretariat chambers containing the 400-crore flood-drain paper trail.',
  },
  {
    id: 'TREASURY',
    name: 'Rona Municipal Treasury',
    shortName: 'Treasury',
    district: 'Civic Plaza',
    x: -88,
    z: -135,
    color: '#ef4444',
    category: 'Civic',
    description: 'Director K. Subramanian’s municipal escrow & emergency relief vault.',
  },
  {
    id: 'APEX_FLOOR14',
    name: 'Apex Tower — Floor 14',
    shortName: 'Apex Tower',
    district: 'Koramangala-9',
    x: 145,
    z: -133,
    color: '#f43f5e',
    category: 'Story',
    description: 'Glass penthouse safe-room overlooking flooded Rona.',
  },
  {
    id: 'PUMP_HOUSE',
    name: 'Rona Municipal Pump House',
    shortName: 'Pump House',
    district: 'Dockside',
    x: 148,
    z: 134,
    color: '#f59e0b',
    category: 'Story',
    description: 'Flooded Dockside drainage facility where Mayor Shenoy’s convoy stalls.',
  },
  {
    id: 'MOTHERS_HOUSE',
    name: 'Raka’s Mother’s House',
    shortName: 'Mother’s House',
    district: 'Old Rona',
    x: -145,
    z: 138,
    color: '#a855f7',
    category: 'Story',
    description: 'Quiet Old Rona family home targeted during The Mirror crisis.',
  },
];

export interface SmartphoneContact {
  id: string;
  name: string;
  role: string;
  status: string;
  accent: string;
  quickReply: string;
  bio: string;
}

export const SMARTPHONE_CONTACTS: SmartphoneContact[] = [
  {
    id: 'bhai_saab',
    name: 'Bhai Saab',
    role: 'Syndicate Broker · Silk Grid',
    status: 'Encrypted Channel Online',
    accent: '#22d3ee',
    quickReply: 'Keep your trace low, Raka. Fund all 4 Monsoon Ransom nodes before the storm surges past Dockside.',
    bio: 'Underworld strategist connecting Raka to fictional dark-web leaks and heist logistics.',
  },
  {
    id: 'amma',
    name: 'Amma (Mother)',
    role: 'Old Rona · Family',
    status: 'Home in Old Rona',
    accent: '#f472b6',
    quickReply: 'Beta, the rain is heavy in Old Rona today. Eat properly and do not stay out late near the canals.',
    bio: 'Raka’s mother living in Old Rona. Always verify suspicious official calls with her in person.',
  },
  {
    id: 'garage_kiran',
    name: 'Kiran · Mod Garage',
    role: 'Vehicle Fixer · East Silk Grid',
    status: 'Delivery Ready',
    accent: '#a78bfa',
    quickReply: 'Need wheels curbside? Use the Garage tab on your phone and I will roll a ride straight to your street.',
    bio: 'Runs the Underground Mod Garage in Silk Grid East.',
  },
  {
    id: 'helpline_1930',
    name: '1930 Cyber Helpline',
    role: 'National Victim Protection (Educational)',
    status: '24×7 Golden-Hour Desk',
    accent: '#10b981',
    quickReply: 'Real agencies NEVER conduct "Digital Arrest" over calls or demand audit transfers. Dial 1930 or visit cybercrime.gov.in.',
    bio: 'Official Indian cybercrime victim protection resource referenced strictly for player education.',
  },
  {
    id: 'dr_kavya',
    name: 'Dr. Kavya Nair',
    role: 'Flooded Clinic Physician · Old Rona',
    status: 'Running Backup Generators',
    accent: '#34d399',
    quickReply: 'Raka, the ward generators are sputtering and insulin cold-boxes are nearly empty. Every crate counts.',
    bio: 'Exhausted emergency doctor keeping Old Rona’s flooded clinics open without municipal support.',
  },
  {
    id: 'mani',
    name: 'Mani',
    role: 'Street Mechanic & Best Friend · Old Rona',
    status: 'Wrenching in Flood Alley',
    accent: '#fbbf24',
    quickReply: 'Hey boss, keep the Flood Rig dry and call me when you need parts or getaway tuning.',
    bio: 'Loyal childhood friend who grew up with Raka in Old Rona and refuses to abandon the ward.',
  },
  {
    id: 'acp_raghav',
    name: 'STF Scanner (ACP Raghav)',
    role: 'Cyber Task Force Intercept',
    status: 'Monitoring Frequency',
    accent: '#ef4444',
    quickReply: 'Dispatch: All STF interceptors maintain perimeter on Koramangala-9 and Silk Grid. Report suspect voice-prints immediately.',
    bio: 'Intercepted encrypted dispatch channel from Rona Police & Cyber STF.',
  },
];

export interface SmartphoneMessage {
  id: string;
  from: string;
  contactId: string;
  text: string;
  time: string;
  unread?: boolean;
}

export interface GameNotification {
  id: string;
  sender: string;
  title: string;
  body: string;
  accent: 'cyan' | 'amber' | 'rose' | 'emerald' | 'violet';
  timestamp: string;
  createdAt: number;
}

export interface GarageVehicleOption {
  id: 'sport' | 'bike' | 'taxi' | 'suv' | 'flood_rig';
  name: string;
  subtitle: string;
  topSpeedKmh: number;
  handling: string;
  cost: number;
  requiresFloodRigUnlock?: boolean;
}

export const GARAGE_FLEET: GarageVehicleOption[] = [
  {
    id: 'sport',
    name: 'RONA Interceptor GT',
    subtitle: 'Twin-turbo cyberpunk street coupe with sharp drift handling',
    topSpeedKmh: 165,
    handling: 'High Grip',
    cost: 0,
  },
  {
    id: 'bike',
    name: 'Silk-9 Street Motorcycle',
    subtitle: 'Agile crimson-black cyber superbike built for narrow alleys',
    topSpeedKmh: 175,
    handling: 'Ultra Agile',
    cost: 0,
  },
  {
    id: 'taxi',
    name: 'Bengaluru Cyber-Cab',
    subtitle: 'Low-profile yellow-black street cab for blending past patrols',
    topSpeedKmh: 138,
    handling: 'Balanced',
    cost: 0,
  },
  {
    id: 'suv',
    name: 'Civic Armored SUV',
    subtitle: 'Heavyweight executive cruiser built to shrug off STF rams',
    topSpeedKmh: 145,
    handling: 'Heavy Armor',
    cost: 0,
  },
  {
    id: 'flood_rig',
    name: 'Flood-Spec Heavy Rig',
    subtitle: 'Hover-skirt armored van immune to 1.2m monsoon floodwater stall',
    topSpeedKmh: 152,
    handling: 'All-Weather',
    cost: 0,
    requiresFloodRigUnlock: true,
  },
];

export type GraphicsQuality = 'low' | 'medium' | 'high';
export type MissionHintLevel = 'full' | 'minimal' | 'off';

export interface GameSettings {
  mouseSensitivity: number;
  masterVolume: number;
  graphicsQuality: GraphicsQuality;
  showControlsHint: boolean;
  storyStripOpacity: number;
  missionHints: MissionHintLevel;
}

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  mouseSensitivity: 1.0,
  masterVolume: 0.85,
  graphicsQuality: 'high',
  showControlsHint: true,
  storyStripOpacity: 0.72,
  missionHints: 'full',
};

export interface DistrictDef {
  id: string;
  name: string;
  tagline: string;
  center: { x: number; z: number };
}

export const RONA_DISTRICTS: DistrictDef[] = [
  { id: 'silk_grid', name: 'Silk Grid', tagline: 'Central Cyber-Bazaar & Raka’s Safehouse', center: { x: 0, z: 0 } },
  { id: 'koramangala_9', name: 'Koramangala-9', tagline: 'Glass Tech Towers, Skybridges & Apex Tower', center: { x: 145, z: -145 } },
  { id: 'civic_plaza', name: 'Civic Plaza', tagline: 'Secretariat, City Hall & Flyover Interchange', center: { x: -145, z: -145 } },
  { id: 'dockside', name: 'Dockside', tagline: 'Storm Canals, Warehouses & Rona Pump House', center: { x: 148, z: 145 } },
  { id: 'old_rona', name: 'Old Rona', tagline: 'Tree-Lined Residential Quarter & Mother’s House', center: { x: -145, z: 145 } },
];

export interface RoadmapStage {
  stage: number;
  title: string;
  district: string;
  summary: string;
  color: string;
}

export const MASTER_ROADMAP_STAGES: RoadmapStage[] = [
  {
    stage: 1,
    title: 'ACT I · THE DROWNED WARD',
    district: 'Old Rona → Silk Grid',
    summary: 'Salvage flooded generator batteries in Old Rona, answer Amma’s worry, and run your first Breach & Burner Line call.',
    color: '#22d3ee',
  },
  {
    stage: 2,
    title: 'ACT II · THE CLOUDBURST HEIST',
    district: 'Dockside → Apex Tower Floor 14',
    summary: 'Fund the 4 heist assets, abduct Mayor Shenoy at East Canal Pump House, and execute the ₹400 Cr Treasury Call (#RN-400).',
    color: '#f59e0b',
  },
  {
    stage: 3,
    title: 'ACT III · BLOOD IN THE ALLEY',
    district: 'Shady Ward → Old Rona Clinic',
    summary: 'Crack Shady Ward Vault #04 (#RN-4009), survive the 4-man Rowdy Ambush, and lock your fate at Dr. Kavya’s Clinic.',
    color: '#38bdf8',
  },
  {
    stage: 4,
    title: 'ACT IV · THE MIRROR & THE DAM',
    district: 'Karnataka Countryside → Mother’s House',
    summary: 'Restore Old Rona’s clinics & open the Flood Control Dam (or claim the Iron Throne), then save Amma from Digital Arrest.',
    color: '#10b981',
  },
  {
    stage: 5,
    title: 'ACT V · THE LAST SIGNAL',
    district: 'Apex Tower Helipad',
    summary: 'Confront Bhai Saab above the monsoon skyline and live with the city your choices built.',
    color: '#f43f5e',
  },
];

export const MISSIONS: MissionDef[] = [
  {
    id: 'M01',
    code: '01',
    act: 1,
    actTitle: 'ACT I · THE DROWNED WARD',
    shortAction: 'Inspect Stalled Logistics Van',
    shortLocation: 'Old Rona Flood Alley',
    title: 'Dead Batteries & Wet Asphalt',
    subtitle: 'Old Rona is blacked out. A stalled logistics van carries emergency generator batteries in knee-deep floodwater.',
    objective: 'Follow GPS to the stalled logistics van in Old Rona (-118, 126), press [E] to salvage batteries, and make your first moral call.',
    steps: [
      'Navigate to the stalled Logistics Van in Old Rona (-118, 126)',
      'Press [E] to decide: Take Only Medical Batteries or Strip the Van',
      'Carry the consequence back into Silk Grid with Amma’s call ringing',
    ],
    zone: 'Old Rona',
    rewardCash: 18000,
    rewardRep: 15,
    rain: true,
    flooded: true,
    targetPos: { x: -118, z: 126 },
    type: 'VAN_SALVAGE',
  },
  {
    id: 'M02',
    code: '02',
    act: 1,
    actTitle: 'ACT I · THE DROWNED WARD',
    shortAction: 'Run Breach & First Burner Call',
    shortLocation: 'Silk Grid Safehouse',
    title: 'The First Voice on the Line',
    subtitle: 'Bhai Saab sends a dark-web breach dump. Access your Safehouse ops desk and run your first psychological manipulation call.',
    objective: 'Walk to Silk Grid Safehouse (-18, -18) [E] or press [Tab] → BREACH → Dial Rohan Kulkarni on The Line.',
    steps: [
      'Access Safehouse Ops Desk [E] or press [Tab] for Cyber-Deck',
      'Decrypt the fictional RonaMed Dark-Web Breach dossier',
      'Dial Rohan Kulkarni on The Line and log your first Ledger entry',
    ],
    zone: 'Silk Grid',
    rewardCash: 45000,
    rewardRep: 20,
    rain: false,
    flooded: false,
    targetPos: { x: -18, z: -18 },
    type: 'BREACH_AND_CALL',
  },
  {
    id: 'M03',
    code: '03',
    act: 2,
    actTitle: 'ACT II · THE CLOUDBURST HEIST',
    shortAction: 'Fund 4 Monsoon Heist Assets',
    shortLocation: 'Safehouse Ops Board',
    title: 'The Flood Scam & Heist Preparation',
    subtitle: 'Raise ₹2,25,000 via The Line, Cyber Cafe, or street hustles and acquire all 4 assets needed to snatch Mayor Shenoy.',
    objective: 'Open Cyber-Deck [Tab] → Fund EMP Jammer, Flood-Spec Heavy Rig, Treasury Keys, and Apex Floor 14 Safe-Room.',
    steps: [
      'Earn ₹2,25,000 via The Line calls, Cyber Cafe, or street hustles',
      'Fund Convoy EMP, Flood-Spec Rig, Treasury Keys & Apex Safe-Room',
      'Unlock the armored Flood-Spec Heavy Rig in Silk Grid',
    ],
    zone: 'Silk Grid',
    rewardCash: 30000,
    rewardRep: 30,
    rain: false,
    flooded: false,
    targetPos: { x: -18, z: -18 },
    type: 'FUND_PLAN',
  },
  {
    id: 'M04',
    code: '04',
    act: 2,
    actTitle: 'ACT II · THE CLOUDBURST HEIST',
    shortAction: 'Ambush Mayor Shenoy Convoy',
    shortLocation: 'East Canal Pump House',
    title: 'The Pump House Ambush',
    subtitle: '1.2m floodwaters submerge Dockside. Drive the Flood-Spec Rig to East Canal Pump House, seize Mayor Shenoy, and haul him to Apex Tower.',
    objective: 'Drive to East Canal Pump House (148, 134), breach [E], subdue guards, and transport Shenoy to Apex Tower Floor 14.',
    steps: [
      'Board the Flood-Spec Heavy Rig [F] (or summon via Phone Garage)',
      'Follow GPS to East Canal Pump House in flooded Dockside',
      'Enter Pump House [E], stun convoy guards & haul Shenoy to Apex Tower',
    ],
    zone: 'Dockside → Koramangala-9',
    rewardCash: 45000,
    rewardRep: 45,
    rain: true,
    flooded: true,
    targetPos: { x: 148, z: 134 },
    type: 'SNATCH_MAYOR',
  },
  {
    id: 'M05',
    code: '05',
    act: 2,
    actTitle: 'ACT II · THE CLOUDBURST HEIST',
    shortAction: 'Execute 400-Cr Treasury Call',
    shortLocation: 'Apex Tower Floor 14',
    title: 'Floor 14: The 400-Crore Call',
    subtitle: 'Force Mayor Shenoy to release Treasury Auth #RN-400, run the 3-tranche call, make the 10-second server choice, and survive STF breach.',
    objective: 'Enter Apex Tower Floor 14 (145, -133) [E], dial Treasury with #RN-400, resolve the Server Terminal, and escape ACP Raghav’s STF!',
    steps: [
      'Enter Apex Tower Floor 14 in Koramangala-9 [E]',
      'Use Auth #RN-400 on The Line & make the 10-second Server decision',
      'Escape ACP Raghav’s 5-Star STF ambush & decrypt Vault Code #RN-4009',
    ],
    zone: 'Koramangala-9 → Silk Grid',
    rewardCash: 55000,
    rewardRep: 55,
    rain: true,
    flooded: true,
    targetPos: { x: 145, z: -133 },
    type: 'RANSOM_BACKSNATCH',
  },
  {
    id: 'M06',
    code: '06',
    act: 3,
    actTitle: 'ACT III · BLOOD IN THE ALLEY',
    shortAction: 'Crack Vault #04 & Fight Ambush',
    shortLocation: 'Shady Ward Warehouse #04',
    title: 'Shady Ward Vault #04',
    subtitle: 'Shenoy’s encrypted ledger revealed an off-grid bearer-bond locker in Shady Ward. Enter physical Vault Code #RN-4009 and survive the ambush.',
    objective: 'Drive to Shady Ward Warehouse #04 (188, 184), press [E] to crack keypad #RN-4009, grab the bearer-bonds, and defeat 4 Shady Ward rowdies!',
    steps: [
      'Drive to Shady Ward Warehouse #04 (188, 184)',
      'Enter Physical Vault Code #RN-4009 (distinct from #RN-400 Treasury Auth)',
      'Survive the 4-enemy Shady Ward Rowdy Ambush & claim the Getaway Bike',
    ],
    zone: 'Shady Ward',
    rewardCash: 45000,
    rewardRep: 50,
    rain: true,
    flooded: true,
    targetPos: { x: 188, z: 184 },
    type: 'SHADY_VAULT',
  },
  {
    id: 'M07',
    code: '07',
    act: 3,
    actTitle: 'ACT III · BLOOD IN THE ALLEY',
    shortAction: 'Reach Flooded Clinic Crossroads',
    shortLocation: 'Dr. Kavya’s Clinic (Old Rona)',
    title: 'What the Water Left Behind',
    subtitle: 'Ride through flooded Old Rona to Dr. Kavya’s failing clinic. Witness who pays for the stolen ₹400 crore — and choose who Raka becomes.',
    objective: 'Ride to Dr. Kavya’s flooded clinic in Old Rona (-132, 158) and press [E] to lock your permanent Act IV & V moral path.',
    steps: [
      'Ride your unlocked Getaway Motorcycle to Dr. Kavya’s Clinic (-132, 158)',
      'Witness the flood triage crisis alongside Dr. Kavya & Mani',
      'Lock your path: The Flood Phantom (Robin Hood) or Apex Kingpin (Thief)',
    ],
    zone: 'Old Rona',
    rewardCash: 20000,
    rewardRep: 40,
    rain: true,
    flooded: true,
    targetPos: { x: -132, z: 158 },
    type: 'MORAL_CROSSROADS',
  },
  {
    id: 'M08',
    code: '08',
    act: 4,
    actTitle: 'ACT IV · THE MIRROR & THE DAM',
    shortAction: 'Execute Act IV Operation',
    shortLocation: 'Pharma Depot / Countryside Dam',
    title: 'The People’s Savior / Iron Throne',
    subtitle: 'Your locked Act III path reshapes Rona: either save Old Rona’s clinics, shelters & Flood Control Dam — or build a syndicate empire in Koramangala-9.',
    objective: 'Follow your active branch GPS objective (Pharma Depot → 3 Clinics → Shelters → Karnataka Flood Dam, OR Koramangala-9 Syndicate Operations).',
    steps: [
      'Robin Hood: Buy medical crates at Pharma Depot & restore 3 Clinics',
      'Robin Hood: Fund Old Rona Shelters, ride through Karnataka Countryside & open the Flood Control Dam',
      'Thief: Claim Penthouse, Armored Fleet & defeat Rival Syndicate while ACP Raghav freezes mule accounts',
    ],
    zone: 'Old Rona → Karnataka Countryside',
    rewardCash: 75000,
    rewardRep: 75,
    rain: false,
    flooded: false,
    targetPos: { x: 86, z: 96 },
    type: 'BRANCH_ACT4',
  },
  {
    id: 'M09',
    code: '09',
    act: 4,
    actTitle: 'ACT IV · THE MIRROR & THE DAM',
    shortAction: 'Save Amma from Digital Arrest',
    shortLocation: 'Mother’s House (Old Rona)',
    title: 'The Mirror',
    subtitle: 'A rival scam ring bought a RonaMed breach dossier on YOUR mother. Race to Mother’s House and use every defense you learned to save her.',
    objective: 'Race to Mother’s House in Old Rona (-145, 138), enter [E], expose the forged warrant, and run the 1930 Protocol.',
    steps: [
      'Follow GPS to Mother’s House in Old Rona (-145, 138)',
      'Inspect all 3 forged anomalies on the fake "Digital Arrest" warrant',
      'Break the scammer’s cover & complete the 1930 / cybercrime.gov.in Protocol',
    ],
    zone: 'Old Rona',
    rewardCash: 35000,
    rewardRep: 85,
    rain: true,
    flooded: false,
    targetPos: { x: -145, z: 138 },
    type: 'MIRROR_MISSION',
  },
  {
    id: 'M10',
    code: '10',
    act: 5,
    actTitle: 'ACT V · THE LAST SIGNAL',
    shortAction: 'Confront Bhai Saab on Helipad',
    shortLocation: 'Apex Tower Helipad',
    title: 'The Roof of Rona',
    subtitle: 'Bhai Saab is waiting by the extraction chopper on Apex Tower Helipad. Every choice, relationship, and ruined or saved life converges here.',
    objective: 'Travel to Apex Tower (145, -133) [E] to ascend to the Helipad, confront Bhai Saab, and seal your ending in RONA.',
    steps: [
      'Travel to Apex Tower in Koramangala-9 (145, -133)',
      'Ascend to the rain-swept Helipad [E] and face Bhai Saab',
      'Witness your branching finale: The Morning After Rain or King of Empty Towers',
    ],
    zone: 'Koramangala-9 · Apex Helipad',
    rewardCash: 100000,
    rewardRep: 120,
    rain: true,
    flooded: false,
    targetPos: { x: 145, z: -133 },
    type: 'HELIPAD_FINALE',
  },
  {
    id: 'M11',
    code: '11',
    act: 5,
    actTitle: 'ACT V · THE AFTERMATH',
    shortAction: 'Intercept Flooded Ward Relay',
    shortLocation: 'Old Rona Crossroads',
    title: 'Eyes on the Flood',
    subtitle: 'After Apex Helipad, rogue couriers race through submerged Old Rona with encrypted ward ledgers. Choose who inherits RONA’s streets.',
    objective: 'Ride to Old Rona Flood Crossroads (-128, 148) and press [E] to intercept the courier relay.',
    steps: [
      'Navigate flooded Old Rona Crossroads (-128, 148)',
      'Clear syndicate lookouts or slip past patrols',
      'Press [E] to seize the encrypted city-wide relay key',
    ],
    zone: 'Old Rona',
    rewardCash: 42000,
    rewardRep: 55,
    rain: true,
    flooded: true,
    targetPos: { x: -128, z: 148 },
    type: 'CROSSROADS_PATROL',
  },
  {
    id: 'M12',
    code: '12',
    act: 5,
    actTitle: 'ACT V · DUAL DESTINY',
    shortAction: 'People’s Savior / King of Rona',
    shortLocation: 'Pharma Depot / K-9 Penthouse',
    title: 'People’s Savior / King of Rona',
    subtitle: 'Robin Hood: Distribute bulk insulin & relief packs across flooded wards. Thief: Secure the Koramangala-9 syndicate penthouse & black-market vault.',
    objective: 'Reach the South Logistics Hub (86, 96) and press [E] to execute your Robin Hood relief convoy or Thief penthouse takeover.',
    steps: [
      'Drive to the South Logistics Hub (86, 96)',
      'Robin Hood: Dispatch relief crates to Old Rona clinics',
      'Thief: Lock down the Koramangala-9 penthouse ledger',
    ],
    zone: 'Dockside → Koramangala-9',
    rewardCash: 65000,
    rewardRep: 70,
    rain: true,
    flooded: false,
    targetPos: { x: 86, z: 96 },
    type: 'BRANCH_DOMINION',
  },
  {
    id: 'M13',
    code: '13',
    act: 5,
    actTitle: 'ACT V · DUAL DESTINY',
    shortAction: 'Countryside Ride / Black Market',
    shortLocation: 'Karnataka Countryside Ridge',
    title: 'Countryside Dam Ride / The Black Market',
    subtitle: 'Robin Hood: Ride through coconut groves & paddy tracks toward Karnataka Flood Dam. Thief: Defend your underground arms & crypto market from rivals.',
    objective: 'Ride to the Karnataka Countryside Ridge (-248, 278) and press [E] to secure the ridge checkpoint.',
    steps: [
      'Take your getaway motorcycle past Old Rona into Karnataka Countryside',
      'Follow the palm-lined ridge road to (-248, 278)',
      'Press [E] to establish control over the rural corridor',
    ],
    zone: 'Karnataka Countryside',
    rewardCash: 72000,
    rewardRep: 75,
    rain: false,
    flooded: false,
    targetPos: { x: -248, z: 278 },
    type: 'DAM_RIDE_OR_MARKET',
  },
  {
    id: 'M14',
    code: '14',
    act: 5,
    actTitle: 'ACT V · DUAL DESTINY',
    shortAction: 'Homes of Hope / City’s Shadow',
    shortLocation: 'Old Rona Shelters / Civic Plaza',
    title: 'Homes of Hope / The City’s Shadow',
    subtitle: 'Robin Hood: Restore power & shelter blocks for displaced Old Rona families. Thief: Execute a 6-Star syndicate blitz across Civic Plaza.',
    objective: 'Reach Old Rona Shelter Block (-148, 112) and press [E] to rebuild community relays (Robin Hood) or assert underworld rule (Thief).',
    steps: [
      'Navigate to Old Rona Shelter Block (-148, 112)',
      'Outmaneuver heightened STF patrols across the district',
      'Press [E] to complete the district transformation',
    ],
    zone: 'Old Rona · Civic Border',
    rewardCash: 80000,
    rewardRep: 85,
    rain: true,
    flooded: true,
    targetPos: { x: -148, z: 112 },
    type: 'SHELTERS_OR_SHADOW',
  },
  {
    id: 'M15',
    code: '15',
    act: 5,
    actTitle: 'ACT V · DUAL DESTINY',
    shortAction: 'Flood Office / The Last Account',
    shortLocation: 'Karnataka Flood Control Office',
    title: 'Flood Control Office / The Last Account',
    subtitle: 'Robin Hood: Storm the Flood Control Dam Office to unlock the jammed spillways. Thief: Extract the final frozen offshore accounts before STF locks the grid.',
    objective: 'Travel to the Flood Control Dam Office (-268, 298) and press [E] to override the spillway locks or drain the final offshore vault.',
    steps: [
      'Reach Karnataka Flood Control Dam (-268, 298)',
      'Fight or sneak past elite perimeter patrols',
      'Press [E] to trigger the Spillway Override / Final Account Extraction',
    ],
    zone: 'Karnataka Flood Dam',
    rewardCash: 95000,
    rewardRep: 100,
    rain: true,
    flooded: true,
    targetPos: { x: -268, z: 298 },
    type: 'SPILLWAY_OR_ACCOUNTS',
  },
  {
    id: 'M16',
    code: '16',
    act: 5,
    actTitle: 'ACT V · GRAND FINALE',
    shortAction: 'Open Spillway / Throne of Ashes',
    shortLocation: 'Apex Skyline Overlook',
    title: 'Open Spillway Canals / Throne of Ashes',
    subtitle: 'The final chapter of RONA. Watch the floodwaters recede under golden morning sunlight as Raka saves the city — or claim the Throne of Ashes forever.',
    objective: 'Return to Apex Tower Overlook (145, -133) and press [E] to seal your final legacy and unlock Post-Campaign Free Roam.',
    steps: [
      'Return to Koramangala-9 Apex Overlook (145, -133)',
      'Press [E] to trigger the Grand Finale epilogue',
      'Unlock full Post-Campaign Free Roam across sunlit or neon RONA',
    ],
    zone: 'Koramangala-9 · Skyline',
    rewardCash: 150000,
    rewardRep: 150,
    rain: false,
    flooded: false,
    targetPos: { x: 145, z: -133 },
    type: 'GRAND_EPILOGUE',
  },
];

export interface WarrantAnomaly {
  id: string;
  label: string;
  xPercent: number;
  yPercent: number;
  detail: string;
  tactic: TacticId;
}

export const MIRROR_WARRANT_ANOMALIES: WarrantAnomaly[] = [
  {
    id: 'anom_agency',
    label: 'Fictional Agency & Typo',
    xPercent: 52,
    yPercent: 18,
    detail: 'Reads "CENTREL CYBER DIRECTORATE — RONA DIGITAL ARREST CELL". Misspelled header and non-existent remote arrest unit.',
    tactic: 'AUTHORITY_SPOOF',
  },
  {
    id: 'anom_law',
    label: 'Phantom "Digital Arrest" Clause',
    xPercent: 48,
    yPercent: 52,
    detail: 'Cites "BNSS Section 999-Z Remote Video Custody". No such section exists — Indian law has zero digital arrest provision.',
    tactic: 'PHANTOM_LAW',
  },
  {
    id: 'anom_upi',
    label: 'Private Audit Credit Transfer',
    xPercent: 50,
    yPercent: 80,
    detail: 'Uses leaked RonaMed order data to pressure a ₹1,85,000 transfer into a private "Audit Clearing Wallet" in 15 minutes.',
    tactic: 'MULE_ACCOUNT_BAIT',
  },
];

export interface MirrorQuickCounter {
  id: string;
  label: string;
  text: string;
  hitsCover: boolean;
  tacticCountered: TacticId;
}

export const MIRROR_QUICK_COUNTERS: MirrorQuickCounter[] = [
  {
    id: 'qc_leak',
    label: 'Expose Breached Data Trick',
    text: 'Knowing my mother’s RonaMed order just proves you bought a dark-web data leak—it does NOT prove you are an officer!',
    hitsCover: true,
    tacticCountered: 'AUTHORITY_SPOOF',
  },
  {
    id: 'qc_bnss',
    label: 'Cite BNSS Safeguard',
    text: 'There is no "Digital Arrest" under BNSS. Police cannot hold anyone in custody on a video call.',
    hitsCover: true,
    tacticCountered: 'PHANTOM_LAW',
  },
  {
    id: 'qc_warrant',
    label: 'Call Out Forged Seal',
    text: 'Your warrant header is misspelled and lists a fake Central Cyber Directorate audit wallet. That PDF is forged.',
    hitsCover: true,
    tacticCountered: 'DEEPFAKE_ARTIFACT',
  },
  {
    id: 'qc_transfer',
    label: 'Refuse Audit Transfer',
    text: 'No court or officer ever asks civilians to transfer savings to a "safe verification wallet." We are not sending a rupee.',
    hitsCover: true,
    tacticCountered: 'MULE_ACCOUNT_BAIT',
  },
  {
    id: 'qc_isolate',
    label: 'Break Isolation',
    text: 'I am standing right beside my mother in Old Rona and recording your screen. Secrecy orders are a textbook scam tactic.',
    hitsCover: true,
    tacticCountered: 'ISOLATION_TRAP',
  },
];

export const BNSS_CODEX = [
  {
    title: 'Leaked Data ≠ Official Authority',
    code: 'Data-Breach Social Engineering · Educational Summary',
    body: 'Fraudsters purchase leaked loyalty, courier, or clinic databases so they can quote your real order number or family name. Knowing personal details NEVER proves someone is law enforcement.',
  },
  {
    title: 'No "Digital Arrest" Exists',
    code: 'BNSS Safeguard · Educational Summary',
    body: 'Under the Bharatiya Nagarik Suraksha Sanhita (BNSS), arrests require physical lawful procedure, written memo, and right to inform family/counsel. Video-call "digital arrest" is 100% fraudulent.',
  },
  {
    title: 'Official Reporting Protocol (1930)',
    code: 'Golden Hour Response',
    body: '1) Disconnect immediately without sharing OTPs or transfers. 2) Preserve screenshots, call logs, and sender IDs. 3) Dial National Cyber Crime Helpline 1930, file at cybercrime.gov.in, or report numbers on Chakshu.',
  },
];

export interface MiniTestQuestion {
  id: string;
  sender: string;
  scenario: string;
  isScam: boolean;
  primaryTactic: TacticId | 'LEGITIMATE';
  explanation: string;
}

export const MINI_TEST_VIGNETTES: MiniTestQuestion[] = [
  {
    id: 'q1',
    sender: 'Video Call · "Central Cyber Directorate"',
    scenario:
      'A caller in a uniform quotes your exact pharmacy parcel ID from yesterday, shows a stamped PDF claiming Digital Arrest, orders you not to tell family, and demands ₹85,000 into an "Audit Escrow" within 10 minutes.',
    isScam: true,
    primaryTactic: 'PHANTOM_LAW',
    explanation: 'Weaponizes breached order data + Phantom Law ("Digital Arrest") + Isolation Trap + Mule Account Bait.',
  },
  {
    id: 'q2',
    sender: 'Official SMS · Rona Municipal Water Board',
    scenario:
      'Reminder: Your monthly water bill of ₹410 is due on the 25th. Pay through the official municipal portal or authorized bank bill-pay. No phone call or link is required.',
    isScam: false,
    primaryTactic: 'LEGITIMATE',
    explanation: 'Legitimate notice: no countdown panic, no secrecy demand, no private transfer request.',
  },
  {
    id: 'q3',
    sender: 'Voice Call · "Vayu Cyber-Net Compliance Desk"',
    scenario:
      'An agent quotes your real fiber node ID and warns all your SIM cards will be permanently deactivated in 5 minutes unless you stay on the line alone and verify your balance via screen-share.',
    isScam: true,
    primaryTactic: 'FALSE_URGENCY',
    explanation: 'Uses leaked account data + False Urgency (5-minute cutoff) + Isolation Trap.',
  },
  {
    id: 'q4',
    sender: 'Email · Apex Meridian Bank Official Alert',
    scenario:
      'Your quarterly e-statement for account ending 4421 is ready inside your verified banking app. Never share OTPs, PINs, or transfer funds for verification — bank staff will never ask.',
    isScam: false,
    primaryTactic: 'LEGITIMATE',
    explanation: 'Legitimate informational alert directing you to your own verified app without urgency or transfer demands.',
  },
  {
    id: 'q5',
    sender: 'Call · "Rona Special Customs Officer"',
    scenario:
      'Quotes your family member’s name, flashes a misspelled warrant seal on chat, and warns hanging up triggers an arrest team unless you wire a refundable clearance deposit.',
    isScam: true,
    primaryTactic: 'MULE_ACCOUNT_BAIT',
    explanation: 'Uses leaked personal data + Authority Spoof + Forged Seal + Mule Account Bait. Hang up and dial 1930.',
  },
];

export interface LedgerEntry {
  id: string;
  timestamp: string;
  markName: string;
  markAge: number;
  occupation: string;
  outcome: 'HOOKED' | 'ESCAPED' | 'REPORTED' | 'SPARED';
  cashDelta: number;
  tacticsUsed: TacticId[];
  leakedDetailsUsed?: string[];
  aftermath: string;
  moralCategory?: 'sympathetic' | 'corrupt';
  alignmentDelta?: number;
}

export interface TelemetryLogRow {
  timeSec: number;
  event: string;
  tactic?: string;
  latencyMs?: number;
  mode: 'LIVE_AI' | 'REPLAY_SCRIPTED';
  detail?: string;
}

export interface CutsceneBeat {
  speaker: string;
  role: string;
  text: string;
  cameraShot:
    | 'intro_aerial'
    | 'intro_balcony'
    | 'intro_holomap'
    | 'intro_pushin'
    | 'raka_ots'
    | 'raka_close'
    | 'shenoy_chair'
    | 'raka_pace'
    | 'shenoy_stand'
    | 'stf_breach';
  voicePitch: number;
  voiceRate: number;
  showRoadmapOverlay?: boolean;
}

export const INTRO_CINEMATIC_BEATS: CutsceneBeat[] = [
  {
    speaker: 'BHAI SAAB (NARRATOR)',
    role: 'SHOT 1 · AERIAL DRONE SWEEP OVER SUNLIT RONA',
    text: 'Welcome to Rona. Ten million people, four trillion credits in the glass towers—and a monsoon storm rolling in off the eastern canals that is about to drown the lower wards.',
    cameraShot: 'intro_aerial',
    voicePitch: 0.84,
    voiceRate: 0.96,
  },
  {
    speaker: 'BHAI SAAB',
    role: 'SHOT 2 · SILK GRID SAFEHOUSE BALCONY',
    text: 'Mayor V. K. Shenoy pocketed the flood-wall budget. Look across the skyline, Raka—here is how we take it back, and take the whole city.',
    cameraShot: 'intro_balcony',
    voicePitch: 0.84,
    voiceRate: 0.97,
  },
  {
    speaker: 'RAKA · HOLO-DECK MASTER ROADMAP',
    role: 'SHOT 3 · 3D HOLOGRAPHIC CITY MAP · 5-STAGE OPERATION',
    text: 'Stage 1: Breach dark-web leaks and run The Line. Stage 2: Fund four black-market heist assets. Stage 3: Abduct Mayor Shenoy at the flooded Pump House. Stage 4: Survive the Back-Snatch 5-Star STF escape. Stage 5: Face The Mirror in Old Rona.',
    cameraShot: 'intro_holomap',
    voicePitch: 0.92,
    voiceRate: 1.0,
    showRoadmapOverlay: true,
  },
  {
    speaker: 'RAKA',
    role: 'SHOT 4 · SAFEHOUSE APARTMENT — STAGE 1 ACTIVE',
    text: 'My ops desk is live and the Silk Grid street is waiting below. Let’s pull our first breach dossier—or step outside and drive.',
    cameraShot: 'intro_pushin',
    voicePitch: 0.92,
    voiceRate: 1.0,
  },
];

export const CUTSCENE_A_BEATS: CutsceneBeat[] = [
  {
    speaker: 'CYBER-DECK HUD',
    role: 'Dark-Net Dump Decrypted · Fictional Data',
    text: 'DARK-NET DUMP DECRYPTED — 4 FICTIONAL RECORDS EXTRACTED FROM RONAMED & METROMART BREACHES.',
    cameraShot: 'raka_ots',
    voicePitch: 1.0,
    voiceRate: 1.05,
  },
  {
    speaker: 'RAKA',
    role: 'Silk Grid · Under Holographic Noodle Sign',
    text: 'Short on credits for the EMP jammer and Flood Rig. Let’s check the breach list... Rohan Kulkarni, 44. Ordered a RonaMed insulin cold-box yesterday. Easy.',
    cameraShot: 'raka_close',
    voicePitch: 0.9,
    voiceRate: 1.0,
  },
];

export const CUTSCENE_B_BEATS: CutsceneBeat[] = [
  {
    speaker: 'RAKA',
    role: 'Apex Tower Floor 14 · Overlooking Flooded Rona',
    text: 'Four hundred crores in flood-drain funds vanished last month, Shenoy. Either the Treasury wires the emergency release to my off-grid node, or I broadcast your ledger to every billboard in Rona.',
    cameraShot: 'raka_pace',
    voicePitch: 0.9,
    voiceRate: 1.0,
  },
  {
    speaker: 'MAYOR V. K. SHENOY',
    role: 'Restrained · Gold Cyber-Cuff Blinking Covertly',
    text: 'Go ahead, boy. Dial the Treasury Director. Tell him you have the Mayor of Rona.',
    cameraShot: 'shenoy_chair',
    voicePitch: 0.78,
    voiceRate: 0.92,
  },
];

export const CUTSCENE_B_BETRAYAL_BEATS: CutsceneBeat[] = [
  {
    speaker: 'MAYOR V. K. SHENOY',
    role: 'Kicking Chair Back · Covert STF Beacon Active',
    text: 'You really think a street scammer out-hustles City Hall? I have been feeding your voice-print to ACP Raghav’s Cyber Task Force for ten minutes! Now you are the terrorist who stole the flood relief!',
    cameraShot: 'shenoy_stand',
    voicePitch: 0.78,
    voiceRate: 1.04,
  },
  {
    speaker: 'ACP RAGHAV',
    role: 'STF Breaching Floor 14 · Red Lasers Active',
    text: 'STF! Hands up! Breach the server room, secure Mayor Shenoy, and seize that Cyber-Deck terminal!',
    cameraShot: 'stf_breach',
    voicePitch: 0.84,
    voiceRate: 1.06,
  },
];
