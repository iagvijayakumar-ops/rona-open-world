import React, { useEffect, useRef, useState, useCallback } from 'react';
import { ArrowRight, SkipForward, Volume2, VolumeX, Shield, Flame, Scale } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { MoralChoiceRecord, StartingCreed } from '../game/alignmentSystem';

export interface PrologueCompletionPayload {
  alignmentDelta: number;
  cashDelta: number;
  traceDelta: number;
  creed: Exclude<StartingCreed, null>;
  choices: MoralChoiceRecord[];
}

interface IntroComicPrologueProps {
  open: boolean;
  onComplete: (payload: PrologueCompletionPayload) => void;
  onSkip: () => void;
}

interface ComicChoiceOption {
  id: string;
  label: string;
  subtitle: string;
  alignmentDelta: number;
  cashDelta?: number;
  traceDelta?: number;
  creed?: Exclude<StartingCreed, null>;
  consequence: string;
  tone: 'robin' | 'thief';
}

interface ComicFrameDef {
  id: string;
  part: 'PART A · FLOOD CRISIS TEASER' | 'PART B · ORIGIN PROLOGUE';
  stepLabel: string;
  title: string;
  speaker: string;
  dialogue: string;
  storyContext: string;
  voicePitch: number;
  voiceRate: number;
  cameraAnim: 'pan-right' | 'kinetic-cuts' | 'pan-up' | 'zoom-in' | 'pan-left' | 'zoom-dramatic';
  sceneArt:
    | 'choked_drain'
    | 'fury_streets'
    | 'glass_towers'
    | 'raka_spark'
    | 'cargo_van'
    | 'checkpoint'
    | 'first_burner'
    | 'survival_vow';
  choices?: ComicChoiceOption[];
}

const PROLOGUE_FRAMES: ComicFrameDef[] = [
  // PART A — 4-Beat Flood Crisis Teaser
  {
    id: 'beat_1',
    part: 'PART A · FLOOD CRISIS TEASER',
    stepLabel: 'Beat 1 of 4 · The Choked Storm Drain',
    title: 'Submerged Old Rona',
    speaker: 'RADIO ALERT · OLD RONA',
    dialogue:
      'Emergency flood gauge at Ward 9 has crossed 1.2 meters. Storm drains remain blocked behind new commercial retaining walls.',
    storyContext:
      '[STAKES: Murky monsoon water drowns stalled auto-rickshaws and floating schoolbooks across Raka’s home ward.]',
    voicePitch: 0.92,
    voiceRate: 1.0,
    cameraAnim: 'pan-right',
    sceneArt: 'choked_drain',
  },
  {
    id: 'beat_2',
    part: 'PART A · FLOOD CRISIS TEASER',
    stepLabel: 'Beat 2 of 4 · Fury in the Streets',
    title: 'Locked Relief Gates',
    speaker: 'OLD RONA RESIDENT',
    dialogue: '"Four hundred crores for storm drains—and our homes are underwater!"',
    storyContext:
      '[CRISIS: Families bail kitchens with steel vessels while municipal relief gates stay chained shut and clinic generators flicker.]',
    voicePitch: 1.04,
    voiceRate: 1.06,
    cameraAnim: 'kinetic-cuts',
    sceneArt: 'fury_streets',
  },
  {
    id: 'beat_3',
    part: 'PART A · FLOOD CRISIS TEASER',
    stepLabel: 'Beat 3 of 4 · Dry Glass Towers Above',
    title: 'Mayor V. K. Shenoy',
    speaker: 'MAYOR V. K. SHENOY',
    dialogue:
      '"Rona’s drainage infrastructure is world-class. Temporary waterlogging is merely an extreme weather anomaly."',
    storyContext:
      '[CONTRAST: Above the storm clouds in a dry golden penthouse, Shenoy smiles for press cameras while the ₹400 Cr relief fund sits frozen.]',
    voicePitch: 0.8,
    voiceRate: 0.94,
    cameraAnim: 'pan-up',
    sceneArt: 'glass_towers',
  },
  {
    id: 'beat_4',
    part: 'PART A · FLOOD CRISIS TEASER',
    stepLabel: 'Beat 4 of 4 · Raka’s Spark',
    title: 'Ankle-Deep in the Rain',
    speaker: 'RAKA',
    dialogue: '"They build dry glass towers on our backs and call it rain. Fine. Let’s see how dry their escrow stays."',
    storyContext:
      '[PROTAGONIST: Cyan burner-phone light flashes across Raka’s shades as thunder cracks over Silk Grid.]',
    voicePitch: 0.9,
    voiceRate: 0.98,
    cameraAnim: 'zoom-in',
    sceneArt: 'raka_spark',
  },

  // PART B — 6-Frame Interactive Origin Story (3 Moral Micro-Choices)
  {
    id: 'origin_1_2',
    part: 'PART B · ORIGIN PROLOGUE',
    stepLabel: 'Frames 1–2 · Flooded Cargo Theft',
    title: 'The Stranded Logistics Van',
    speaker: 'RAKA (ORIGIN)',
    dialogue:
      'Power failed in Old Rona and Amma’s damp cough worsened. On the flooded ramp, my crew pried open a stranded corporate logistics van.',
    storyContext:
      '[CHOICE 1 OF 3: Decide how far Raka goes on his first street job — your grey morality starts here.]',
    voicePitch: 0.9,
    voiceRate: 1.0,
    cameraAnim: 'pan-left',
    sceneArt: 'cargo_van',
    choices: [
      {
        id: 'cargo_meds_only',
        label: 'Take Only Medical Batteries & Leave Driver’s Cash',
        subtitle: '+15 Robin Hood · Spare the working driver’s envelope',
        alignmentDelta: 15,
        cashDelta: 4000,
        consequence: 'Took emergency batteries for Old Rona and left the stranded van driver’s personal wages untouched.',
        tone: 'robin',
      },
      {
        id: 'cargo_strip_all',
        label: 'Strip the Entire Van & Take the Driver’s Watch',
        subtitle: '-15 Selfish Thief · +₹12,000 extra starting cash',
        alignmentDelta: -15,
        cashDelta: 12000,
        consequence: 'Stripped the entire corporate van including the driver’s personal envelope and watch for fast cash.',
        tone: 'thief',
      },
    ],
  },
  {
    id: 'origin_3_4',
    part: 'PART B · ORIGIN PROLOGUE',
    stepLabel: 'Frames 3–4 · Illicit Contraband Running',
    title: 'Flooded Checkpoint Bluff',
    speaker: 'BHAI SAAB',
    dialogue:
      '"Good hands, kid. Run these fuel cans and synth-tonics past the Dockside police barricade before midnight."',
    storyContext:
      '[CHOICE 2 OF 3: A stressed young constable stops your scooter in the pouring rain — bluff or bribe?]',
    voicePitch: 0.84,
    voiceRate: 0.98,
    cameraAnim: 'pan-right',
    sceneArt: 'checkpoint',
    choices: [
      {
        id: 'checkpoint_bluff',
        label: 'Bluff with Forged Volunteer Medical Passes',
        subtitle: '+10 Robin Hood · Keep the constable clean, slip past quietly',
        alignmentDelta: 10,
        consequence: 'Used forged flood-volunteer passes to talk past the exhausted constable without corrupting him.',
        tone: 'robin',
      },
      {
        id: 'checkpoint_bribe',
        label: 'Bribe the Constable with Stolen Cash',
        subtitle: '-10 Selfish Thief · Fast passage, Syndicate rep rises',
        alignmentDelta: -10,
        cashDelta: -2000,
        consequence: 'Slipped stolen cash into the constable’s raincoat, cementing Raka’s underworld reputation.',
        tone: 'thief',
      },
    ],
  },
  {
    id: 'origin_5',
    part: 'PART B · ORIGIN PROLOGUE',
    stepLabel: 'Frame 5 · The First Leaked-Data Call',
    title: 'The Burner Cyber-Deck',
    speaker: 'BHAI SAAB',
    dialogue:
      '"Crowbars are slow, Raka. Breached parcel and clinic tables break a target’s skepticism in ten seconds. Welcome to The Line."',
    storyContext:
      '[MECHANIC INTRO: Bhai Saab hands Raka a burner deck loaded with fictional leaked consumer & contractor dossiers.]',
    voicePitch: 0.84,
    voiceRate: 0.98,
    cameraAnim: 'zoom-in',
    sceneArt: 'first_burner',
  },
  {
    id: 'origin_6',
    part: 'PART B · ORIGIN PROLOGUE',
    stepLabel: 'Frame 6 · The Survival Vow',
    title: 'Lock Your Starting Creed',
    speaker: 'RAKA',
    dialogue: '"One city, four hundred crores stolen in plain sight. Who am I going to be when the water rises?"',
    storyContext:
      '[CHOICE 3 OF 3: Choose your starting creed before entering 3D Rona. Your actions in the city can still shift your path.]',
    voicePitch: 0.9,
    voiceRate: 0.97,
    cameraAnim: 'zoom-dramatic',
    sceneArt: 'survival_vow',
    choices: [
      {
        id: 'creed_flood_rebel',
        label: 'THE FLOOD REBEL — ROBIN HOOD',
        subtitle: '+20 Robin Hood · Bleed corrupt contractors to fund Old Rona relief · Unlocks Street Solidarity discounts & hiding spots',
        alignmentDelta: 20,
        creed: 'flood_rebel',
        consequence: 'Swore to bleed corrupt contractors and municipal profiteers to keep Old Rona afloat.',
        tone: 'robin',
      },
      {
        id: 'creed_apex_hustler',
        label: 'THE APEX HUSTLER — SELFISH THIEF',
        subtitle: '-20 Selfish Thief · +25% early scam cash & Black-Market Overclock access · +10% baseline Cyber Cell Trace',
        alignmentDelta: -20,
        cashDelta: 10000,
        traceDelta: 10,
        creed: 'apex_hustler',
        consequence: 'Swore to exploit any vulnerable mark to climb out of the floodwaters at any cost.',
        tone: 'thief',
      },
    ],
  },
];

// Multi-plane layered SVG comic illustrations for each frame (zero external URLs, crisp vector art)
const ComicSceneIllustration: React.FC<{
  art: ComicFrameDef['sceneArt'];
  cameraAnim: ComicFrameDef['cameraAnim'];
}> = ({ art, cameraAnim }) => {
  const animStyle: React.CSSProperties =
    cameraAnim === 'pan-right'
      ? { animation: 'comicPanRight 14s ease-out forwards' }
      : cameraAnim === 'pan-left'
        ? { animation: 'comicPanLeft 14s ease-out forwards' }
        : cameraAnim === 'pan-up'
          ? { animation: 'comicPanUp 13s ease-out forwards' }
          : cameraAnim === 'zoom-in'
            ? { animation: 'comicZoomIn 12s ease-out forwards' }
            : cameraAnim === 'zoom-dramatic'
              ? { animation: 'comicZoomDramatic 11s ease-out forwards' }
              : { animation: 'comicKineticPulse 9s ease-out forwards' };

  if (art === 'fury_streets') {
    // Rapid Max Payne-style 3-panel kinetic split
    return (
      <div className="w-full h-full grid grid-cols-1 md:grid-cols-3 gap-3 p-6 pt-16 pb-36" style={animStyle}>
        <div className="relative rounded-xl overflow-hidden border-2 border-amber-400/50 bg-[#0b1320] shadow-2xl -rotate-1">
          <svg viewBox="0 0 400 500" className="w-full h-full object-cover">
            <defs>
              <linearGradient id="p1bg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#132033" />
                <stop offset="100%" stopColor="#071019" />
              </linearGradient>
            </defs>
            <rect width="400" height="500" fill="url(#p1bg)" />
            <rect x="0" y="310" width="400" height="190" fill="#0d3b4c" opacity="0.88" />
            <path d="M0 330 Q100 315 200 332 T400 326 L400 500 L0 500 Z" fill="#164e63" opacity="0.7" />
            {/* Kitchen doorway & family bailing water with steel vessel */}
            <rect x="40" y="90" width="140" height="230" fill="#1e293b" stroke="#334155" strokeWidth="4" />
            <circle cx="195" cy="215" r="24" fill="#0f172a" />
            <path d="M168 242 L222 242 L240 340 L156 340 Z" fill="#334155" />
            <ellipse cx="268" cy="285" rx="34" ry="18" fill="#cbd5e1" stroke="#64748b" strokeWidth="3" />
            <path d="M286 278 Q330 250 365 292" stroke="#67e8f9" strokeWidth="7" fill="none" strokeLinecap="round" />
            <text x="20" y="45" fill="#fbbf24" fontSize="14" fontWeight="700" fontFamily="monospace">
              PANEL 01 · WARD 9 KITCHENS
            </text>
          </svg>
        </div>

        <div className="relative rounded-xl overflow-hidden border-2 border-rose-500/60 bg-[#150c18] shadow-2xl rotate-1">
          <svg viewBox="0 0 400 500" className="w-full h-full object-cover">
            <rect width="400" height="500" fill="#160f1d" />
            {/* Locked municipal relief gate bars */}
            {[50, 100, 150, 200, 250, 300, 350].map((x) => (
              <rect key={x} x={x} y="60" width="12" height="390" fill="#334155" />
            ))}
            <rect x="30" y="210" width="340" height="24" fill="#475569" />
            <rect x="155" y="185" width="90" height="72" rx="8" fill="#f59e0b" />
            <text x="200" y="226" textAnchor="middle" fill="#090d16" fontSize="15" fontWeight="800" fontFamily="monospace">
              SEALED
            </text>
            {/* Protester silhouettes shaking gate */}
            <circle cx="110" cy="310" r="26" fill="#090b10" />
            <circle cx="290" cy="300" r="28" fill="#090b10" />
            <path d="M70 340 L150 340 L165 480 L55 480 Z" fill="#1e1b2e" />
            <path d="M250 335 L335 335 L350 480 L235 480 Z" fill="#1e1b2e" />
            <text x="20" y="45" fill="#fb7185" fontSize="14" fontWeight="700" fontFamily="monospace">
              PANEL 02 · LOCKED RELIEF GATES
            </text>
          </svg>
        </div>

        <div className="relative rounded-xl overflow-hidden border-2 border-cyan-400/55 bg-[#09121d] shadow-2xl -rotate-1">
          <svg viewBox="0 0 400 500" className="w-full h-full object-cover">
            <rect width="400" height="500" fill="#09131f" />
            {/* Flooded Maternity Clinic flickering sign */}
            <rect x="45" y="120" width="310" height="90" rx="8" fill="#111827" stroke="#ef4444" strokeWidth="3" />
            <rect x="80" y="145" width="16" height="44" fill="#ef4444" />
            <rect x="66" y="159" width="44" height="16" fill="#ef4444" />
            <text x="128" y="166" fill="#f8fafc" fontSize="18" fontWeight="700" fontFamily="sans-serif">
              OLD RONA CLINIC
            </text>
            <text x="128" y="192" fill="#fda4af" fontSize="13" fontFamily="monospace">
              BACKUP GENERATOR: 12%
            </text>
            <rect x="0" y="340" width="400" height="160" fill="#0e4f66" opacity="0.85" />
            <rect x="55" y="365" width="290" height="24" fill="#ef4444" opacity="0.22" />
            <text x="20" y="45" fill="#38bdf8" fontSize="14" fontWeight="700" fontFamily="monospace">
              PANEL 03 · CLINIC BLACKOUT
            </text>
          </svg>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative overflow-hidden">
      <svg
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
        style={animStyle}
      >
        <defs>
          <linearGradient id="stormSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={art === 'glass_towers' ? '#1e1b2e' : '#060a14'} />
            <stop offset="55%" stopColor={art === 'glass_towers' ? '#452b16' : '#0f1c2e'} />
            <stop offset="100%" stopColor={art === 'glass_towers' ? '#0f172a' : '#0a2736'} />
          </linearGradient>
          <linearGradient id="goldGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#d97706" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="cyanGlow" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.1" />
          </linearGradient>
        </defs>

        <rect width="1280" height="720" fill="url(#stormSky)" />

        {/* Distant Rona Skyline Layer */}
        <g opacity="0.55">
          {[40, 140, 230, 360, 490, 620, 770, 910, 1050, 1170].map((x, idx) => {
            const h = 160 + ((idx * 73) % 210);
            return (
              <g key={x}>
                <rect x={x} y={470 - h} width={76} height={h} fill="#0b1222" stroke="#1e293b" strokeWidth="2" />
                <rect
                  x={x + 12}
                  y={470 - h + 22}
                  width={52}
                  height={6}
                  fill={art === 'glass_towers' ? '#fbbf24' : idx % 2 === 0 ? '#22d3ee' : '#f43f5e'}
                  opacity="0.7"
                />
              </g>
            );
          })}
        </g>

        {art === 'choked_drain' && (
          <g>
            {/* Concrete encroached storm drain wall */}
            <rect x="0" y="340" width="460" height="170" fill="#1e293b" stroke="#334155" strokeWidth="4" />
            <path d="M120 510 A80 80 0 0 1 280 510 Z" fill="#020617" />
            <rect x="260" y="370" width="220" height="140" fill="#334155" stroke="#f59e0b" strokeWidth="3" />
            <text x="282" y="425" fill="#fbbf24" fontSize="18" fontFamily="monospace" fontWeight="700">
              APEX TOWER SITE
            </text>
            <text x="282" y="452" fill="#cbd5e1" fontSize="14" fontFamily="monospace">
              DRAIN DIVERTED
            </text>
            {/* Floodwater plane */}
            <rect x="0" y="485" width="1280" height="235" fill="#0c4a6e" opacity="0.88" />
            <path d="M0 515 Q200 495 400 518 T800 512 T1280 520 L1280 720 L0 720 Z" fill="#083344" opacity="0.82" />
            {/* Stalled Auto-Rickshaw */}
            <g transform="translate(680, 410)">
              <path d="M20 75 L45 15 L145 15 L165 75 Z" fill="#eab308" stroke="#0f172a" strokeWidth="4" />
              <rect x="52" y="25" width="84" height="34" fill="#1e293b" />
              <rect x="18" y="75" width="150" height="44" fill="#111827" />
              <circle cx="42" cy="115" r="18" fill="#020617" />
              <circle cx="145" cy="115" r="18" fill="#020617" />
            </g>
            {/* Floating Schoolbooks */}
            <rect x="520" y="545" width="52" height="32" rx="3" fill="#f8fafc" transform="rotate(-12 546 561)" />
            <rect x="580" y="572" width="46" height="28" rx="3" fill="#38bdf8" transform="rotate(9 603 586)" />
          </g>
        )}

        {art === 'glass_towers' && (
          <g>
            {/* Storm cloud line at bottom, golden glass penthouse at top */}
            <rect x="140" y="70" width="1000" height="420" rx="14" fill="#1c1917" stroke="#f59e0b" strokeWidth="3" />
            <rect x="165" y="95" width="950" height="370" fill="url(#goldGlow)" opacity="0.32" />
            {/* Podium & Mayor Shenoy Silhouette */}
            <rect x="560" y="340" width="160" height="140" fill="#292524" stroke="#f59e0b" strokeWidth="2" />
            <circle cx="640" cy="210" r="46" fill="#0c0a09" stroke="#fbbf24" strokeWidth="3" />
            <path d="M565 268 L715 268 L740 350 L540 350 Z" fill="#1c1917" stroke="#f59e0b" strokeWidth="2" />
            {/* Press Camera Flashes */}
            <circle cx="290" cy="300" r="38" fill="#fef3c7" opacity="0.4" />
            <circle cx="990" cy="280" r="46" fill="#fef3c7" opacity="0.35" />
            <text x="640" y="405" textAnchor="middle" fill="#fde68a" fontSize="18" fontFamily="monospace" fontWeight="700">
              CITY HALL PRESS BRIEFING
            </text>
            {/* Dark storm clouds below */}
            <ellipse cx="320" cy="640" rx="380" ry="110" fill="#090d16" />
            <ellipse cx="960" cy="650" rx="420" ry="115" fill="#0b1120" />
          </g>
        )}

        {art === 'raka_spark' && (
          <g>
            {/* Dramatic lightning bolt */}
            <polyline
              points="960,20 890,190 950,210 860,410"
              fill="none"
              stroke="#e0f2fe"
              strokeWidth="6"
              opacity="0.85"
            />
            {/* Raka Close-up silhouette with cyan burner phone glow */}
            <path d="M410 720 L480 340 L800 340 L870 720 Z" fill="#0b0f19" stroke="#1e293b" strokeWidth="4" />
            <circle cx="640" cy="245" r="88" fill="#111827" stroke="#334155" strokeWidth="3" />
            {/* Sunglasses reflecting cyan screen */}
            <rect x="572" y="220" width="58" height="28" rx="6" fill="#22d3ee" />
            <rect x="650" y="220" width="58" height="28" rx="6" fill="#22d3ee" />
            <line x1="630" y1="232" x2="650" y2="232" stroke="#94a3b8" strokeWidth="4" />
            {/* Glowing Burner Phone in hand */}
            <rect x="580" y="420" width="120" height="190" rx="16" fill="#082f49" stroke="#22d3ee" strokeWidth="4" />
            <circle cx="640" cy="480" r="95" fill="url(#cyanGlow)" opacity="0.45" />
            <text x="640" y="510" textAnchor="middle" fill="#a5f3fc" fontSize="16" fontFamily="monospace" fontWeight="700">
              SIGNAL ZERO
            </text>
          </g>
        )}

        {art === 'cargo_van' && (
          <g>
            {/* Flooded flyover ramp & stranded corporate van */}
            <rect x="0" y="490" width="1280" height="230" fill="#0e3a4c" opacity="0.9" />
            <g transform="translate(320, 260)">
              <rect x="0" y="40" width="490" height="200" rx="14" fill="#1e293b" stroke="#475569" strokeWidth="4" />
              <path d="M490 80 L610 110 L625 240 L490 240 Z" fill="#334155" stroke="#475569" strokeWidth="4" />
              <rect x="40" y="85" width="380" height="65" fill="#0f172a" />
              <text x="230" y="126" textAnchor="middle" fill="#38bdf8" fontSize="24" fontFamily="monospace" fontWeight="700">
                APEX LOGISTICS · MED CARGO
              </text>
              {/* Open rear doors glowing with medical battery crates */}
              <rect x="-45" y="75" width="52" height="145" fill="#164e63" stroke="#22d3ee" strokeWidth="3" />
              <rect x="20" y="158" width="90" height="58" fill="#10b981" stroke="#6ee7b7" strokeWidth="2" />
              <rect x="130" y="168" width="65" height="44" fill="#f59e0b" stroke="#fde68a" strokeWidth="2" />
            </g>
          </g>
        )}

        {art === 'checkpoint' && (
          <g>
            {/* Flooded Police Barricade */}
            <rect x="0" y="500" width="1280" height="220" fill="#0c3245" opacity="0.9" />
            <rect x="240" y="385" width="800" height="32" fill="#f59e0b" />
            {[280, 380, 480, 580, 680, 780, 880, 980].map((x) => (
              <rect key={x} x={x} y="385" width="34" height="32" fill="#0f172a" />
            ))}
            {/* Police cruiser red/blue light flare */}
            <circle cx="880" cy="270" r="90" fill="#ef4444" opacity="0.32" />
            <circle cx="960" cy="270" r="90" fill="#3b82f6" opacity="0.34" />
            {/* Constable silhouette holding flashlight */}
            <circle cx="520" cy="275" r="34" fill="#0f172a" stroke="#60a5fa" strokeWidth="3" />
            <path d="M470 315 L570 315 L590 495 L450 495 Z" fill="#1e293b" />
            <polygon points="565,360 760,315 760,425" fill="#fef9c3" opacity="0.25" />
          </g>
        )}

        {art === 'first_burner' && (
          <g>
            {/* Bhai Saab handing over glowing holographic cyber-deck */}
            <rect x="260" y="120" width="760" height="420" rx="22" fill="#091322" stroke="#22d3ee" strokeWidth="3" />
            <text x="310" y="185" fill="#22d3ee" fontSize="20" fontFamily="monospace" fontWeight="700">
              BREACH TABLE // RONAMED + MUNICIPAL TENDERS (FICTIONAL)
            </text>
            {[0, 1, 2, 3].map((row) => (
              <g key={row} transform={`translate(310, ${220 + row * 68})`}>
                <rect width="660" height="50" rx="8" fill="#111c32" stroke="#1e3a5f" strokeWidth="2" />
                <rect x="16" y="16" width="160" height="16" rx="4" fill={row % 2 === 0 ? '#f472b6' : '#f59e0b'} opacity="0.8" />
                <rect x="200" y="16" width="290" height="16" rx="4" fill="#334155" />
                <rect x="520" y="14" width="120" height="22" rx="4" fill="#22d3ee" opacity="0.7" />
              </g>
            ))}
          </g>
        )}

        {art === 'survival_vow' && (
          <g>
            {/* Split Gold Dawn vs Crimson Neon Horizon */}
            <rect x="0" y="0" width="640" height="720" fill="#14261f" opacity="0.55" />
            <rect x="640" y="0" width="640" height="720" fill="#2b0c18" opacity="0.55" />
            <line x1="640" y1="0" x2="640" y2="720" stroke="#ffffff" strokeWidth="2" strokeDasharray="10 10" opacity="0.35" />
            {/* Raka standing in center silhouette */}
            <circle cx="640" cy="230" r="56" fill="#090d16" stroke="#e2e8f0" strokeWidth="3" />
            <path d="M550 296 L730 296 L775 680 L505 680 Z" fill="#090d16" stroke="#334155" strokeWidth="3" />
            <text x="320" y="210" textAnchor="middle" fill="#fcd34d" fontSize="28" fontFamily="sans-serif" fontWeight="800">
              FLOOD REBEL
            </text>
            <text x="960" y="210" textAnchor="middle" fill="#fb7185" fontSize="28" fontFamily="sans-serif" fontWeight="800">
              APEX HUSTLER
            </text>
          </g>
        )}
      </svg>
    </div>
  );
};

export const IntroComicPrologue: React.FC<IntroComicPrologueProps> = ({
  open,
  onComplete,
  onSkip,
}) => {
  const [frameIdx, setFrameIdx] = useState(0);
  const [muted, setMuted] = useState(false);
  const [accumAlignment, setAccumAlignment] = useState(0);
  const [accumCash, setAccumCash] = useState(0);
  const [accumTrace, setAccumTrace] = useState(0);
  const [recordedChoices, setRecordedChoices] = useState<MoralChoiceRecord[]>([]);
  const rainCanvasRef = useRef<HTMLCanvasElement>(null);

  const frame = PROLOGUE_FRAMES[frameIdx] ?? PROLOGUE_FRAMES[0];

  // Animated monsoon rain particle overlay on 2D canvas
  useEffect(() => {
    if (!open) return;
    const canvas = rainCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    const drops = Array.from({ length: 130 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      len: 14 + Math.random() * 24,
      speed: 14 + Math.random() * 14,
      alpha: 0.16 + Math.random() * 0.32,
    }));

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.5)';
      ctx.lineWidth = 1.25;
      for (const d of drops) {
        ctx.globalAlpha = d.alpha;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 4, d.y + d.len);
        ctx.stroke();
        d.y += d.speed;
        d.x -= 2.4;
        if (d.y > canvas.height) {
          d.y = -d.len;
          d.x = Math.random() * (canvas.width + 120);
        }
      }
      ctx.globalAlpha = 1;
      animId = requestAnimationFrame(draw);
    };
    animId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [open]);

  // Trigger synchronized voiceover + subtle rain ambience on frame change
  useEffect(() => {
    if (!open) return;
    if (!muted) {
      soundEngine.init();
      soundEngine.setRain(true, false);
      soundEngine.speak(frame.dialogue.replace(/"/g, ''), frame.voicePitch, frame.voiceRate);
    } else {
      soundEngine.stopSpeech();
    }
    return () => {
      soundEngine.stopSpeech();
    };
  }, [open, frameIdx, frame.dialogue, frame.voicePitch, frame.voiceRate, muted]);

  const handleAdvance = useCallback(() => {
    if (frame.choices && frame.choices.length > 0) return; // Require choice click on choice frames
    soundEngine.playUiClick();
    if (frameIdx + 1 < PROLOGUE_FRAMES.length) {
      setFrameIdx(frameIdx + 1);
    }
  }, [frame.choices, frameIdx]);

  const handleSelectChoice = useCallback(
    (opt: ComicChoiceOption) => {
      soundEngine.playCashChime();
      const nextAlign = accumAlignment + opt.alignmentDelta;
      const nextCash = accumCash + (opt.cashDelta ?? 0);
      const nextTrace = accumTrace + (opt.traceDelta ?? 0);
      const now = new Date();
      const ts = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const nextChoices: MoralChoiceRecord[] = [
        ...recordedChoices,
        {
          id: `prologue_${opt.id}`,
          timestamp: ts,
          title: frame.title,
          choiceLabel: opt.label,
          alignmentDelta: opt.alignmentDelta,
          consequence: opt.consequence,
        },
      ];

      setAccumAlignment(nextAlign);
      setAccumCash(nextCash);
      setAccumTrace(nextTrace);
      setRecordedChoices(nextChoices);

      if (opt.creed || frameIdx + 1 >= PROLOGUE_FRAMES.length) {
        soundEngine.stopSpeech();
        onComplete({
          alignmentDelta: nextAlign,
          cashDelta: nextCash,
          traceDelta: nextTrace,
          creed: opt.creed ?? (nextAlign >= 0 ? 'flood_rebel' : 'apex_hustler'),
          choices: nextChoices,
        });
      } else {
        setFrameIdx(frameIdx + 1);
      }
    },
    [accumAlignment, accumCash, accumTrace, frame.title, frameIdx, onComplete, recordedChoices]
  );

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        soundEngine.stopSpeech();
        onSkip();
      } else if (e.code === 'Enter' || e.code === 'ArrowRight') {
        e.preventDefault();
        handleAdvance();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onSkip, handleAdvance]);

  if (!open) return null;

  const progressPct = ((frameIdx + 1) / PROLOGUE_FRAMES.length) * 100;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#050811] text-white overflow-hidden select-none"
      onClick={() => {
        if (!frame.choices) handleAdvance();
      }}
    >
      {/* Inline keyframe animations for Tween camera pans & zooms */}
      <style>{`
        @keyframes comicPanRight { from { transform: scale(1.12) translateX(-3%); } to { transform: scale(1.12) translateX(3%); } }
        @keyframes comicPanLeft { from { transform: scale(1.12) translateX(3%); } to { transform: scale(1.12) translateX(-3%); } }
        @keyframes comicPanUp { from { transform: scale(1.15) translateY(4%); } to { transform: scale(1.06) translateY(-3%); } }
        @keyframes comicZoomIn { from { transform: scale(1.0); } to { transform: scale(1.14); } }
        @keyframes comicZoomDramatic { from { transform: scale(1.02); } to { transform: scale(1.12); } }
        @keyframes comicKineticPulse { from { transform: scale(0.97); opacity: 0.7; } to { transform: scale(1.0); opacity: 1; } }
      `}</style>

      {/* Multi-Plane Layered 2D Comic Artwork */}
      <div className="absolute inset-0">
        <ComicSceneIllustration key={frame.id} art={frame.sceneArt} cameraAnim={frame.cameraAnim} />
        {/* Cinematic Dark Vignette */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-transparent to-black/88 pointer-events-none" />
      </div>

      {/* Monsoon Rain Particle Overlay */}
      <canvas ref={rainCanvasRef} className="absolute inset-0 pointer-events-none z-10" />

      {/* Top Bar: Progress, Alignment Tally, Voice Toggle & Skip */}
      <div
        className="relative z-20 flex items-center justify-between gap-4 px-6 pt-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="liquid-glass rounded-full px-4 py-2 flex items-center gap-3 text-xs">
          <span className="font-mono font-semibold text-cyan-300">{frame.part}</span>
          <span className="text-white/35">·</span>
          <span className="text-white/85">{frame.stepLabel}</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex liquid-glass rounded-full px-3.5 py-2 items-center gap-2 text-xs tabular-nums">
            {accumAlignment > 0 ? (
              <Shield className="w-3.5 h-3.5 text-emerald-300" />
            ) : accumAlignment < 0 ? (
              <Flame className="w-3.5 h-3.5 text-rose-400" />
            ) : (
              <Scale className="w-3.5 h-3.5 text-slate-300" />
            )}
            <span>
              Prologue Shift: {accumAlignment >= 0 ? `+${accumAlignment}` : accumAlignment}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="liquid-glass rounded-full p-2.5 text-white/85 hover:text-white"
            aria-label={muted ? 'Unmute voiceover' : 'Mute voiceover'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.stopSpeech();
              onSkip();
            }}
            className="liquid-glass rounded-full px-4 py-2 text-xs font-semibold flex items-center gap-1.5 hover:bg-white/20"
          >
            <SkipForward className="w-3.5 h-3.5" />
            Skip Prologue [Space]
          </button>
        </div>
      </div>

      {/* Slim Progress Bar */}
      <div className="relative z-20 px-6 mt-3">
        <div className="h-1 w-full rounded-full bg-white/15 overflow-hidden">
          <div
            className="h-full bg-cyan-400 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Interactive Moral Micro-Choices Overlay (when present on frame) */}
      {frame.choices && (
        <div
          className="relative z-20 max-w-4xl mx-auto px-6 mt-8 sm:mt-12"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {frame.choices.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectChoice(opt)}
                className={`text-left p-5 rounded-2xl border backdrop-blur-xl transition-all hover:-translate-y-0.5 ${
                  opt.tone === 'robin'
                    ? 'bg-emerald-950/75 hover:bg-emerald-900/80 border-emerald-400/55 shadow-[0_12px_36px_rgba(16,185,129,0.22)]'
                    : 'bg-rose-950/75 hover:bg-rose-900/80 border-rose-400/55 shadow-[0_12px_36px_rgba(244,63,94,0.22)]'
                }`}
              >
                <div className="flex items-center gap-2 text-xs font-mono font-bold mb-1.5">
                  {opt.tone === 'robin' ? (
                    <>
                      <Shield className="w-4 h-4 text-amber-300" />
                      <span className="text-emerald-300">ROBIN HOOD PATH</span>
                    </>
                  ) : (
                    <>
                      <Flame className="w-4 h-4 text-rose-300" />
                      <span className="text-rose-300">SELFISH THIEF PATH</span>
                    </>
                  )}
                </div>
                <div className="font-display text-lg font-bold text-white leading-snug">
                  {opt.label}
                </div>
                <p className="text-xs text-white/80 mt-2 leading-relaxed">{opt.subtitle}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bottom-Screen Accessible 2-Line Frosted Story Caption Strip */}
      <div
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-20 w-[min(920px,92vw)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="rounded-2xl border border-white/25 px-6 py-4 shadow-2xl"
          style={{
            backgroundColor: 'rgba(10, 14, 24, 0.78)',
            backdropFilter: 'blur(20px) saturate(180%)',
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              {/* Line 1: Spoken Dialogue with Speaker Label (18px crisp) */}
              <p className="text-[17px] sm:text-[18px] leading-snug text-white font-medium">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-300 mr-2.5 align-middle">
                  {frame.speaker}:
                </span>
                {frame.dialogue}
              </p>
              {/* Line 2: Bracketed Real-Time Story Context */}
              <p className="text-sm text-amber-200/95 font-medium leading-snug">
                {frame.storyContext}
              </p>
            </div>

            {!frame.choices && (
              <button
                type="button"
                onClick={handleAdvance}
                className="px-5 py-2.5 rounded-full bg-white hover:bg-white/90 text-slate-950 font-semibold text-sm flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
