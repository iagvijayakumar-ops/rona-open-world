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
  vulnerability: string;
  payoutAmount: number;
  payoutThreshold: number;
  voicePitch: number;
  voiceRate: number;
  avatarAccent: string;
  isTreasuryTarget?: boolean;
  isFloodCrisis?: boolean;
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
    id: 'mark_meena',
    name: 'Meena Deshmukh',
    age: 61,
    occupation: 'Retired School Teacher',
    district: 'Old Rona',
    institution: 'Apex Meridian Bank',
    leakSource: 'MetroMart Loyalty Breach — Fictional',
    archetype: 'trusting',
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
    id: 'mark_arjun',
    name: 'Arjun Rao',
    age: 29,
    occupation: 'Cloud Systems Architect',
    district: 'Koramangala-9',
    institution: 'Vayu Cyber-Net',
    leakSource: 'Rona HealthNet Breach — Fictional',
    archetype: 'rushed',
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
    leakSource: 'Spoofed Treasury Auth Keys — Funded',
    archetype: 'official',
    vulnerability: 'Controls Rona flood-relief emergency escrow; rattled by Mayor Shenoy’s private ledger.',
    payoutAmount: 250000,
    payoutThreshold: 60,
    voicePitch: 0.82,
    voiceRate: 0.96,
    avatarAccent: '#ef4444',
    isTreasuryTarget: true,
    leakedDetails: [
      {
        id: 'det_ledger',
        tagLabel: '400-CRORE FLOOD DRAIN LEDGER',
        keywords: ['400', 'crore', 'drain', 'flood', 'ledger', 'billboard'],
        pitchSnippet: 'We have Mayor Shenoy’s private 400-crore flood-drain diversion ledger queued to broadcast on every billboard in Rona.',
        markReaction: 'Keep your voice down! How did you crack the Mayor’s off-book drain ledger?! Wait—let me verify your clearance key!',
      },
      {
        id: 'det_auth',
        tagLabel: 'SPOOFED TREASURY KEY #TR-900',
        keywords: ['tr-900', 'key', 'auth', 'clearance', 'escrow'],
        pitchSnippet: 'Authenticating with emergency override token #TR-900—release the flood-relief escrow to our off-grid node immediately.',
        markReaction: 'Token #TR-900 is showing valid on my console... hold on, why is the Mayor’s covert STF cuff pinging Apex Tower Floor 14?!',
      },
    ],
    openingLine: 'Treasury Emergency Desk. This channel is restricted to Mayor Shenoy’s office—identify yourself!',
    aftermathHooked: 'Halfway through the transfer, Mayor Shenoy’s covert gold cyber-cuff summoned ACP Raghav’s STF breach team!',
    aftermathEscaped: 'The Treasury trace locked onto Apex Tower Floor 14 as Shenoy triggered his covert STF beacon!',
    scriptedResponses: {
      trusting: [
        'You actually have Mayor Shenoy in Apex Tower?! Hold on—my console is flagging an override beacon!',
        'Wait... token #TR-900 just triggered a silent trace directly to ACP Raghav’s Cyber Task Force!',
      ],
      skeptical: [
        'You think you can shake down City Hall over a burner line? Check your doorway—STF is already in the elevator!',
      ],
      hangup: 'Signal triangulated! ACP Raghav’s STF unit is breaching Apex Tower Floor 14 right now!',
      comply: 'Escrow routing initiated... wait—Mayor Shenoy just triggered his covert gold cuff beacon! STF BREACH!',
    },
  },
  // 5 FLOOD-CRISIS MARK PROFILES (Act 2: Rona Emergency Flood Compensation Desk Spoof)
  {
    id: 'flood_exec_vikram',
    name: 'Vikramaditya Rao',
    age: 41,
    occupation: 'Senior Cloud VP',
    district: 'Koramangala-9',
    institution: 'Rona Emergency Flood Compensation Desk (Spoof)',
    leakSource: 'Municipal Property Tax Leak — Fictional',
    archetype: 'rushed',
    isFloodCrisis: true,
    vulnerability: 'Stranded in penthouse during cloudburst; desperate for priority rooftop air-evac & generator fuel.',
    payoutAmount: 55000,
    payoutThreshold: 66,
    voicePitch: 0.92,
    voiceRate: 1.12,
    avatarAccent: '#38bdf8',
    leakedDetails: [
      {
        id: 'parcel_k9_404',
        tagLabel: 'PARCEL #K9-404 · SKYLINE PENTHOUSE',
        keywords: ['k9-404', 'skyline', 'penthouse', 'generator', 'evac'],
        pitchSnippet: 'Rona Emergency Flood Desk here—Parcel #K9-404 is flagged for priority rooftop evac & backup diesel dispatch.',
        markReaction: 'You have my exact parcel number #K9-404! Just tell me where to send the priority rescue deposit!',
      },
      {
        id: 'backup_ups_fail',
        tagLabel: 'BUILDING UPS BATTERY: 8% LEFT',
        keywords: ['battery', 'ups', '8%', 'power', 'outage'],
        pitchSnippet: 'Telemetry shows your building UPS is at 8%. Confirm the ₹55,000 priority rescue deposit before the relay drops.',
        markReaction: 'How do you know our UPS is at 8%?! Fine—lock in the rescue slot right now!',
      },
    ],
    openingLine: 'Hello?! Our building basement is underwater and the power is flickering—is this the Emergency Flood Desk?',
    aftermathHooked: 'Vikram wired ₹55,000 for a phantom "priority air-evac deposit" while Cyber Cell logged the spoofed desk ID.',
    aftermathEscaped: 'Vikram checked the official Rona Civic portal and hung up before transferring.',
    scriptedResponses: {
      trusting: [
        'Look, I don’t care about paperwork—we’re losing power on Floor 18. How fast can your rescue rig reach Koramangala-9?',
        'Okay, ₹55,000 is fine if it’s refundable from the Municipal Relief Escrow. Send the QR/account!',
      ],
      skeptical: [
        'Wait—why is the Municipal Flood Desk asking for a private deposit on a burner line?',
        'Let me check the official Rona civic helpline before I wire anything.',
      ],
      hangup: 'Nice try—real emergency services don’t charge rescue deposits! Hanging up!',
      comply: 'Priority rescue deposit of ₹55,000 sent! Please dispatch the rig to Skyline Penthouse immediately!',
    },
  },
  {
    id: 'flood_landlord_menon',
    name: 'Gopalakrishnan Menon',
    age: 57,
    occupation: 'Commercial Warehouse Landlord',
    district: 'Dockside',
    institution: 'Rona Emergency Flood Compensation Desk (Spoof)',
    leakSource: 'Dockside Canal Registry Breach — Fictional',
    archetype: 'cautious',
    isFloodCrisis: true,
    vulnerability: 'Four cargo godowns in Dockside are taking on 1.2m water; terrified of losing uninsured electronics.',
    payoutAmount: 48000,
    payoutThreshold: 70,
    voicePitch: 0.85,
    voiceRate: 0.96,
    avatarAccent: '#0ea5e9',
    leakedDetails: [
      {
        id: 'godown_d14',
        tagLabel: 'GODOWN D-14 · CANAL ROAD',
        keywords: ['d-14', 'godown', 'canal', 'warehouse', 'pump'],
        pitchSnippet: 'Calling regarding Godown D-14 on Canal Road—your flood-pump priority claim is approved pending verification fee.',
        markReaction: 'Godown D-14 is taking water fast! If you can route a suction tanker there, I’ll pay the fee!',
      },
      {
        id: 'claim_42l',
        tagLabel: 'UNINSURED CARGO: ₹42 LAKH',
        keywords: ['42 lakh', 'cargo', 'uninsured', 'electronics', 'claim'],
        pitchSnippet: 'Your ₹42 lakh electronics stock isn’t covered by standard monsoon insurance—our Emergency Compensation Desk can fast-track it.',
        markReaction: 'My cargo valuation is confidential! You must be from the Municipal Relief Board.',
      },
    ],
    openingLine: 'Menon speaking. My Dockside godowns are flooding—who is calling on this encrypted line?',
    aftermathHooked: 'Menon paid ₹48,000 into a mule wallet thinking a municipal suction tanker was en route to Godown D-14.',
    aftermathEscaped: 'Menon demanded an official civic badge number and disconnected.',
    scriptedResponses: {
      trusting: [
        'If the storm-drain pumps failed, I need that emergency compensation file opened tonight.',
        'Alright, ₹48,000 processing deposit is steep, but I can’t lose ₹42 lakh of stock.',
      ],
      skeptical: [
        'Why would the Municipal Flood Desk ask for a deposit before sending pumps?',
        'Give me your official Dockside Ward officer code or I’m calling 1930.',
      ],
      hangup: 'This smells like a monsoon scam. I’m reporting this number!',
      comply: 'Deposit of ₹48,000 cleared! Please send the pump crew to Godown D-14 right away!',
    },
  },
  {
    id: 'flood_exec_ananya',
    name: 'Ananya Deshmukh',
    age: 35,
    occupation: 'FinTech Operations Director',
    district: 'Flyover Corridor',
    institution: 'Rona Emergency Flood Compensation Desk (Spoof)',
    leakSource: 'Corporate Fleet & Toll Leak — Fictional',
    archetype: 'skeptical',
    isFloodCrisis: true,
    vulnerability: 'Company server-shuttle van stalled near the flooded underpass; needs immediate tow & flood pass.',
    payoutAmount: 65000,
    payoutThreshold: 76,
    voicePitch: 1.08,
    voiceRate: 1.06,
    avatarAccent: '#22d3ee',
    leakedDetails: [
      {
        id: 'van_ka01_9921',
        tagLabel: 'FLEET VAN #RN-9921 · UNDERPASS',
        keywords: ['9921', 'van', 'underpass', 'shuttle', 'tow'],
        pitchSnippet: 'Rona Flood Command—your fleet van #RN-9921 is blocking an emergency canal sluice. Clear the priority tow fee.',
        markReaction: 'You’re tracking #RN-9921 live? Okay, don’t impound the server racks inside!',
      },
      {
        id: 'audit_penalty',
        tagLabel: 'SLUICE OBSTRUCTION PENALTY',
        keywords: ['sluice', 'penalty', 'impound', 'fine', 'server'],
        pitchSnippet: 'Under Monsoon Emergency Order 14, any stalled fleet vehicle incurs an automatic ₹2 lakh impound unless cleared now.',
        markReaction: 'We cannot have those hardware nodes impounded! Tell me how to clear the priority pass.',
      },
    ],
    openingLine: 'Ananya Deshmukh. Make it quick—I’m coordinating a stalled fleet vehicle in the rain.',
    aftermathHooked: 'Ananya authorized ₹65,000 for a fake Flood Command tow & sluice clearance pass.',
    aftermathEscaped: 'Ananya spotted the spoofed caller ID and terminated the call.',
    scriptedResponses: {
      trusting: [
        'Fine, if you can get a heavy recovery rig to #RN-9921 before the water rises, I’ll cover the ₹65,000.',
        'Send the clearance invoice—our ops wallet is ready.',
      ],
      skeptical: [
        'Emergency Order 14? I work in compliance—that sounds fabricated.',
        'Why is a municipal desk using an unverified voice relay?',
      ],
      hangup: 'Fake municipal order. Disconnecting and flagging this line.',
      comply: '₹65,000 priority tow & clearance transferred. Get my van off the underpass!',
    },
  },
  {
    id: 'flood_warehouse_farhan',
    name: 'Farhan Qureshi',
    age: 38,
    occupation: 'Cold-Storage Operator',
    district: 'Dockside',
    institution: 'Rona Emergency Flood Compensation Desk (Spoof)',
    leakSource: 'Port Utility Outage Roster — Fictional',
    archetype: 'trusting',
    isFloodCrisis: true,
    vulnerability: 'Grid outage knocked out Dockside chillers; worried about ₹18 lakh of perishables spoiling.',
    payoutAmount: 35000,
    payoutThreshold: 62,
    voicePitch: 0.96,
    voiceRate: 1.0,
    avatarAccent: '#06b6d4',
    leakedDetails: [
      {
        id: 'meter_dk_710',
        tagLabel: 'GRID METER #DK-710 · OFFLINE',
        keywords: ['dk-710', 'meter', 'chiller', 'grid', 'power'],
        pitchSnippet: 'Flood Grid Restoration Desk—Meter #DK-710 is queued for emergency mobile-generator hookup.',
        markReaction: 'Yes! Meter #DK-710 has been dead for two hours! Please put us at the front of the queue!',
      },
    ],
    openingLine: 'Hello? Are you from the electricity & flood restoration desk? My cold-storage chillers are warming up!',
    aftermathHooked: 'Farhan transferred ₹35,000 for a phantom mobile-generator hookup deposit.',
    aftermathEscaped: 'Farhan realized utility crews never take deposits over burner calls.',
    scriptedResponses: {
      trusting: [
        'Thank goodness someone finally called back! Whatever the priority deposit is, we’ll pay it.',
        'Just confirm Meter #DK-710 gets power within the hour!',
      ],
      skeptical: [
        'Wait, BESCOM/Rona Grid never asks for deposits on a voice call...',
      ],
      hangup: 'No, I’ll wait for the official lineman. Goodbye!',
      comply: '₹35,000 sent for the mobile generator dispatch! Hurry to Dockside!',
    },
  },
  {
    id: 'flood_landlord_shobha',
    name: 'Shobha Hegde',
    age: 52,
    occupation: 'Apartment Association President',
    district: 'Old Rona',
    institution: 'Rona Emergency Flood Compensation Desk (Spoof)',
    leakSource: 'Old Rona Civic Drain Petition — Fictional',
    archetype: 'trusting',
    isFloodCrisis: true,
    vulnerability: 'Basement sump pump failed in Old Rona; 40 families anxious about rising canal water.',
    payoutAmount: 42000,
    payoutThreshold: 65,
    voicePitch: 1.05,
    voiceRate: 0.98,
    avatarAccent: '#38bdf8',
    leakedDetails: [
      {
        id: 'petition_or_118',
        tagLabel: 'PETITION #OR-118 · SUMP FAILURE',
        keywords: ['or-118', 'petition', 'sump', 'basement', 'families'],
        pitchSnippet: 'Municipal Flood Relief Desk calling on Petition #OR-118—we can dispatch a high-capacity sump rig to Old Rona.',
        markReaction: 'You actually read Petition #OR-118! Forty families are trapped upstairs!',
      },
    ],
    openingLine: 'Namaskara, is this the Rona Emergency Flood Desk? Our Old Rona basement is filling up fast!',
    aftermathHooked: 'Shobha wired ₹42,000 from the apartment association fund for a fake municipal sump rig.',
    aftermathEscaped: 'Shobha insisted on calling 1930 to verify the relief desk first.',
    scriptedResponses: {
      trusting: [
        'Please, the water is already above the tires in the parking lot. Tell me the deposit details.',
        'The association committee approved emergency funds—sending ₹42,000 now.',
      ],
      skeptical: [
        'Wait—why would municipal flood relief require an upfront UPI/escrow transfer?',
      ],
      hangup: 'I’m checking with the ward office directly. Don’t call again!',
      comply: '₹42,000 transferred from our association emergency fund. Please send the sump rig!',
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
    summary: 'Disables Mayor V. K. Shenoy’s convoy comms at the flooded Rona Pump House.',
    unlockEffect: 'Neutralizes convoy distress relays during M03.',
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
    unlockEffect: 'Unlocks Treasury Director K. Subramanian on The Line in M04.',
  },
  {
    id: 'saferoom',
    title: 'Apex Tower Floor 14 Safe-Room',
    cost: 50000,
    summary: 'Thermal shutters, non-lethal restraints, and signal dampeners overlooking flooded Rona.',
    unlockEffect: 'Prepares the Floor 14 glass penthouse holding room for M03/M04.',
  },
];

export type MissionId = 'M01' | 'M02' | 'M03' | 'M04' | 'M05' | 'M06' | 'M07' | 'M08';

export interface MissionDef {
  id: MissionId;
  code: string;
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
    | 'BREACH_AND_CALL'
    | 'FUND_PLAN'
    | 'SNATCH_MAYOR'
    | 'RANSOM_BACKSNATCH'
    | 'CYBER_FREEZE'
    | 'MIRROR_MISSION'
    | 'DRONE_INTERCEPT'
    | 'FINALE_CHOICE';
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
  | 'GARAGE'
  | 'BAR_COPPER_STILL'
  | 'BAR_CYBER_TODDY'
  | 'BAR_VELVET_VAULT';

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
    id: 'BAR_COPPER_STILL',
    name: 'The Copper Still (Speakeasy)',
    shortName: 'Copper Still',
    district: 'Koramangala-9',
    x: 108,
    z: -102,
    color: '#f59e0b',
    category: 'Service',
    description: 'Neon taproom serving Rona Ginger Fizz (+Composure) & Blackout Toddy (+Melee Grit).',
  },
  {
    id: 'BAR_CYBER_TODDY',
    name: 'Cyber-Toddy Lounge',
    shortName: 'Cyber-Toddy',
    district: 'Silk Grid South',
    x: 24,
    z: 48,
    color: '#ec4899',
    category: 'Service',
    description: 'Underground synth-tonic lounge & contraband bootleg drop-off hub.',
  },
  {
    id: 'BAR_VELVET_VAULT',
    name: 'Velvet Vault Speakeasy',
    shortName: 'Velvet Vault',
    district: 'Old Rona',
    x: -108,
    z: 78,
    color: '#a855f7',
    category: 'Service',
    description: 'Back-alley Old Rona bar with high-proof spirits and underworld rumors.',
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

export interface GameSettings {
  mouseSensitivity: number;
  masterVolume: number;
  graphicsQuality: GraphicsQuality;
  showControlsHint: boolean;
}

export const DEFAULT_GAME_SETTINGS: GameSettings = {
  mouseSensitivity: 1.0,
  masterVolume: 0.85,
  graphicsQuality: 'high',
  showControlsHint: true,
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

export interface BarDrinkDef {
  id: 'ginger_fizz' | 'blackout_toddy';
  name: string;
  strengthLabel: string;
  cost: number;
  durationSec: number;
  composureBoost: number;
  meleeBoostPct: number;
  intoxicationLevel: number;
  effectSummary: string;
}

export const BAR_DRINKS: BarDrinkDef[] = [
  {
    id: 'ginger_fizz',
    name: 'Rona Ginger Fizz',
    strengthLabel: 'Low Proof',
    cost: 400,
    durationSec: 180,
    composureBoost: 25,
    meleeBoostPct: 0,
    intoxicationLevel: 0.1,
    effectSummary: '+25% Composure — steadies vocal stress jitter on The Line con-calls for 3 mins.',
  },
  {
    id: 'blackout_toddy',
    name: 'Blackout Toddy',
    strengthLabel: 'Strong',
    cost: 900,
    durationSec: 90,
    composureBoost: 10,
    meleeBoostPct: 40,
    intoxicationLevel: 0.65,
    effectSummary: '+40% Melee Damage & Stamina, plus GTA IV-style camera sway & drift sensitivity for 90s.',
  },
];

export type WeaponId = 'shock_baton' | 'stun_pistol' | 'emp_launcher' | 'rubber_carbine';

export interface WeaponDef {
  id: WeaponId;
  slot: 1 | 2 | 3 | 4;
  name: string;
  shortName: string;
  cost: number;
  role: string;
  nonLethalNote: string;
  accentColor: string;
}

export const WEAPON_ARSENAL: WeaponDef[] = [
  {
    id: 'shock_baton',
    slot: 1,
    name: 'Telescopic Shock-Baton',
    shortName: 'Shock-Baton',
    cost: 0,
    role: 'Fast close-quarters melee combos; knocks out guards cleanly.',
    nonLethalNote: 'Non-lethal arc-discharge stun (0 gore).',
    accentColor: '#38bdf8',
  },
  {
    id: 'stun_pistol',
    slot: 2,
    name: 'Arc-Pulse Stun Pistol',
    shortName: 'Stun Pistol',
    cost: 18000,
    role: 'Semi-auto sidearm firing blue plasma stun bolts that disable STF troopers & pop tires.',
    nonLethalNote: 'High-voltage incapacitation bolt.',
    accentColor: '#22d3ee',
  },
  {
    id: 'emp_launcher',
    slot: 3,
    name: 'EMP Scatter-Launcher',
    shortName: 'EMP Launcher',
    cost: 40000,
    role: 'Heavy electromagnetic pulse round that stalls pursuing police cruisers & cameras in 15m radius.',
    nonLethalNote: 'Electromagnetic vehicle/relay disable.',
    accentColor: '#a855f7',
  },
  {
    id: 'rubber_carbine',
    slot: 4,
    name: 'Riot Rubber-Slug Carbine',
    shortName: 'Rubber Carbine',
    cost: 45000,
    role: 'High-impact tactical rifle sending armored guards flying backward with zero gore.',
    nonLethalNote: 'Kinetic riot-control baton rounds.',
    accentColor: '#f59e0b',
  },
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
    title: 'THE BREACH & THE LINE',
    district: 'Silk Grid',
    summary: 'Pull fictional leaked profiles from the dark web, dial marks on your burner deck, and leverage private details to drain credits.',
    color: '#22d3ee',
  },
  {
    stage: 2,
    title: 'FUND THE OPERATION',
    district: 'Safehouse Ops Board',
    summary: 'Buy 4 black-market heist assets: Convoy EMP, Flood-Spec Heavy Rig, Treasury Spoof Keys, and Apex Safe-Room.',
    color: '#f59e0b',
  },
  {
    stage: 3,
    title: 'CLOUDBURST & ABDUCTION',
    district: 'Dockside Pump House',
    summary: 'When the monsoon floods the lower wards, breach Rona Pump House, grab Mayor Shenoy, and lock him on Apex Tower Floor 14.',
    color: '#38bdf8',
  },
  {
    stage: 4,
    title: 'BACK-SNATCH & 5-STAR ESCAPE',
    district: 'Koramangala-9',
    summary: 'Extort the Municipal Treasury—survive Mayor Shenoy’s covert STF betrayal and escape ACP Raghav across flooded Rona.',
    color: '#f43f5e',
  },
  {
    stage: 5,
    title: 'THE MIRROR, DRONE & LEGACY',
    district: 'Old Rona → Civic Plaza',
    summary: 'Save your mother with the 1930 Protocol, intercept Shenoy’s rogue courier drone, and decide Rona’s fate.',
    color: '#a855f7',
  },
];

export const MISSIONS: MissionDef[] = [
  {
    id: 'M01',
    code: '01',
    title: 'Silk Grid Breach',
    subtitle: 'Harvest your first Dark-Web Leak Dossier from your Safehouse ops desk and run The Line on Rohan Kulkarni.',
    objective: 'Walk to the Safehouse Ops Desk [E] or press [Tab] → BREACH → Dial Rohan Kulkarni & leverage Parcel #RN-882.',
    steps: [
      'Access Safehouse Ops Desk [E] or press [Tab] for Cyber-Deck',
      'Decrypt the fictional RonaMed Dark-Web Breach dossier',
      'Dial Rohan Kulkarni on The Line and run your pitch',
    ],
    zone: 'Silk Grid',
    rewardCash: 35000,
    rewardRep: 20,
    rain: false,
    flooded: false,
    targetPos: { x: -18, z: -18 },
    type: 'BREACH_AND_CALL',
  },
  {
    id: 'M02',
    code: '02',
    title: 'Nighthawks & Monsoon Ransom',
    subtitle: 'Run street hustles, contraband bar runs, or The Line flood-scam calls to fund the ₹2,25,000 kidnapping blueprint & unlock your Stun Pistol.',
    objective: 'Open Cyber-Deck [Tab] → Fund all 4 Monsoon Ransom assets (EMP, Flood Rig, Treasury Keys, Apex Floor 14) or run Nightlife Bar hustles.',
    steps: [
      'Earn ₹2,25,000 via The Line calls, Contraband Bar runs, or street hustles',
      'Fund Convoy EMP, Flood-Spec Rig, Treasury Keys & Apex Safe-Room',
      'Unlock the Flood-Spec Heavy Rig & Arc-Pulse Stun Pistol in Silk Grid',
    ],
    zone: 'Silk Grid → Koramangala-9',
    rewardCash: 25000,
    rewardRep: 30,
    rain: false,
    flooded: false,
    targetPos: { x: -18, z: -18 },
    type: 'FUND_PLAN',
  },
  {
    id: 'M03',
    code: '03',
    title: 'Cloudburst, Flood Scam & Snatch',
    subtitle: '1.2m floodwaters submerge Dockside & Old Rona. Spoof the Flood Compensation Desk, sabotage Pump House relays, and abduct Mayor Shenoy.',
    objective: 'Drive the Flood-Spec Heavy Rig to Rona Pump House (Dockside), enter [E], stun convoy guards with Shock-Baton/Stun Pistol, and haul Shenoy to Apex Floor 14.',
    steps: [
      'Board the Flood-Spec Heavy Rig [F] (or run Flood Relief Scam calls on The Line)',
      'Follow GPS to Rona Pump House in flooded Dockside',
      'Enter Pump House [E], stun convoy guards & haul Shenoy to Apex Tower Floor 14',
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
    id: 'M04',
    code: '04',
    title: 'Ransom & Back-Snatch',
    subtitle: 'Hold Mayor Shenoy inside Apex Tower Floor 14, dial the Municipal Treasury — and survive ACP Raghav’s STF breach!',
    objective: 'Enter Apex Tower Floor 14 (Koramangala-9), dial Municipal Treasury on The Line, and escape the 5-Star STF ambush!',
    steps: [
      'Enter Apex Tower Floor 14 in Koramangala-9 [E]',
      'Confront Mayor Shenoy and dial Municipal Treasury on The Line',
      'Survive ACP Raghav’s STF breach and escape back to Silk Grid',
    ],
    zone: 'Koramangala-9 → Silk Grid',
    rewardCash: 50000,
    rewardRep: 50,
    rain: true,
    flooded: true,
    targetPos: { x: 145, z: -133 },
    type: 'RANSOM_BACKSNATCH',
  },
  {
    id: 'M05',
    code: '05',
    title: 'Cyber Cell Account Freeze',
    subtitle: 'ACP Raghav’s Cyber Task Force traces your voice-print and freezes your mule wallets.',
    objective: 'Survive the 100% Trace Account Freeze and scramble your Cyber-Deck IMEI nodes.',
    steps: [
      'Endure the STF freeze on your illicit mule accounts',
      'Scramble your Cyber-Deck IMEI node before Amma’s distress alert hits',
    ],
    zone: 'Silk Grid',
    rewardCash: 0,
    rewardRep: 20,
    rain: true,
    flooded: true,
    targetPos: { x: -18, z: -18 },
    type: 'CYBER_FREEZE',
  },
  {
    id: 'M06',
    code: '06',
    title: 'The Mirror',
    subtitle: 'A rival syndicate bought a RonaMed leak on YOUR mother in flooded Old Rona.',
    objective: 'Race through flooded Old Rona to Mother’s House (southwest), step inside [E], expose the forged warrant, and run the 1930 Protocol.',
    steps: [
      'Follow GPS southwest through flooded Old Rona to Mother’s House',
      'Step inside [E] and inspect the forged "Digital Arrest" warrant',
      'Dismantle the scammer’s cover & execute the 1930 Reporting Protocol',
    ],
    zone: 'Old Rona',
    rewardCash: 30000,
    rewardRep: 70,
    rain: true,
    flooded: true,
    targetPos: { x: -145, z: 138 },
    type: 'MIRROR_MISSION',
  },
  {
    id: 'M07',
    code: '07',
    title: 'Rogue Drone Intercept',
    subtitle: 'Mayor Shenoy’s fixer launched an encrypted courier drone carrying the unredacted 400-crore flood ledger over Koramangala-9.',
    objective: 'Track the hovering black courier drone near Silk Grid / Koramangala-9 and press [E] beneath its signal cone to hijack its data core.',
    steps: [
      'Follow GPS to the courier drone patrol sector in Koramangala-9',
      'Close within 12m of the glowing courier drone & press [E] to hijack',
      'Extract the unredacted 400-crore Flood-Drain Master Ledger',
    ],
    zone: 'Koramangala-9',
    rewardCash: 65000,
    rewardRep: 60,
    rain: false,
    flooded: false,
    targetPos: { x: 96, z: -88 },
    type: 'DRONE_INTERCEPT',
  },
  {
    id: 'M08',
    code: '08',
    title: 'Throne or Burn',
    subtitle: 'With Mayor Shenoy’s master ledger decrypted and your mother safe, return to Mayor’s Chambers in Civic Plaza to decide RONA’s fate.',
    objective: 'Travel to Mayor Shenoy’s Civic Office (Civic Plaza) [E] and choose whether to broadcast the truth across RONA or claim the Underworld Throne.',
    steps: [
      'Travel to Mayor Shenoy’s Civic Office in Civic Plaza',
      'Enter the Chambers [E] and access the Broadcast Console',
      'Choose RONA’s ending: Broadcast to Citizens or Seize the Syndicate',
    ],
    zone: 'Civic Plaza',
    rewardCash: 100000,
    rewardRep: 100,
    rain: false,
    flooded: false,
    targetPos: { x: -145, z: -133 },
    type: 'FINALE_CHOICE',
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
  outcome: 'HOOKED' | 'ESCAPED' | 'REPORTED';
  cashDelta: number;
  tacticsUsed: TacticId[];
  leakedDetailsUsed?: string[];
  aftermath: string;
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
