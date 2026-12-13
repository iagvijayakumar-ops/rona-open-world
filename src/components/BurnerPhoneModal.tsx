import React, { useState, useRef, useEffect } from 'react';
import {
  Phone,
  PhoneOff,
  Mic,
  MicOff,
  Send,
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  X,
  Terminal,
  Crosshair,
  Zap,
  Lock,
  Unlock,
  Scale,
  Heart,
  Flame,
  BookOpen,
  Sparkles,
  Tag,
  ShieldCheck,
  Home,
} from 'lucide-react';
import {
  MARK_PROFILES,
  MarkProfile,
  LeakedDetailTag,
  RANSOM_PLAN_NODES,
  RansomPlanNode,
  TACTIC_CARDS,
  TacticCard,
  TacticId,
  LedgerEntry,
} from '../data/gameData';
import {
  DiscountToken,
  TacticalIntelCard,
  HouseholdState,
  StoryBeatEntry,
  MoralChoiceRecord,
  VariableRewardBundle,
  getAlignmentTier,
  getAlignmentPerks,
  rollVariableRewardBundle,
  INITIAL_HOUSEHOLD_STATE,
} from '../game/alignmentSystem';
import { CampaignBranchState } from '../game/campaignState';
import { soundEngine } from '../audio/soundEngine';

export type PhoneTab = 'breach' | 'line' | 'plan' | 'story';

interface BurnerPhoneModalProps {
  open: boolean;
  initialTab?: PhoneTab;
  onClose: () => void;
  cash: number;
  trace: number;
  replayMode: boolean;
  onEnableReplayMode: () => void;
  unlockedMarkIds: string[];
  onUnlockMark: (markId: string) => void;
  fundedPlanNodes: string[];
  onFundPlanNode: (node: RansomPlanNode, effectiveCost?: number, consumedTokenId?: string) => void;
  treasuryUnlocked: boolean;
  onTreasuryBetrayal: () => void;
  onCallComplete: (result: {
    entry: LedgerEntry;
    traceDelta: number;
    cashDelta: number;
    repDelta: number;
    heatDelta: number;
    markId: string;
    alignmentDelta?: number;
    moralInjuryDelta?: number;
    rewardBundle?: VariableRewardBundle;
  }) => void;
  onLogTelemetry: (row: { event: string; tactic?: string; latencyMs?: number; detail?: string }) => void;
  // Grey Morality & Story Props
  alignment?: number;
  moralInjury?: number;
  household?: HouseholdState;
  discountTokens?: DiscountToken[];
  tacticalIntelCards?: TacticalIntelCard[];
  storyBacklog?: StoryBeatEntry[];
  moralChoices?: MoralChoiceRecord[];
  rn400Unlocked?: boolean;
  campaignState?: CampaignBranchState;
  onOpenHouseholdTriage?: () => void;
  onGrantVariableReward?: (bundle: VariableRewardBundle) => void;
}

interface ChatTurn {
  speaker: 'player' | 'mark' | 'system';
  text: string;
  emotion?: string;
  redFlag?: string;
  surge?: boolean;
}

const TREASURY_QUICK_COUNTERS: {
  key: '1' | '2' | '3' | '4';
  label: string;
  tacticId: TacticId;
  pitch: string;
  trancheGain: number;
  reply: string;
}[] = [
  {
    key: '1',
    label: 'Authority Spoof + #RN-400',
    tacticId: 'AUTHORITY_SPOOF',
    pitch: 'Director Subramanian, I am reading Mayor Shenoy’s live Emergency Relief Auth #RN-400—authorize Tranche 1 (₹100 Cr) now.',
    trancheGain: 28,
    reply: 'Auth #RN-400 matches the Mayor’s vault hash! Releasing Tranche 1 (₹100 Cr) into the staging buffer—confirm the Vigilance file!',
  },
  {
    key: '2',
    label: 'False Urgency (Flood Surge)',
    tacticId: 'FALSE_URGENCY',
    pitch: 'Vigilance Audit arrives in 90 seconds and Old Rona pumps are failing—clear Tranche 2 (₹150 Cr) before the RBI gateway locks!',
    trancheGain: 28,
    reply: 'If Vigilance freezes my desk I am finished! Clearing Tranche 2 (₹250 Cr cumulative)—keep the audit off my ledger!',
  },
  {
    key: '3',
    label: 'Phantom Law (Disaster Act)',
    tacticId: 'PHANTOM_LAW',
    pitch: 'Under Section 14-B Emergency Flood Procurement, delaying final disbursement triggers automatic suspension. Verify the ₹400-Cr cap!',
    trancheGain: 26,
    reply: 'Understood, citing Disaster Procurement 14-B—queuing the final ₹150 Cr tranche to reach ₹400 Cr total!',
  },
  {
    key: '4',
    label: 'Isolation Trap (Release All ₹400 Cr)',
    tacticId: 'ISOLATION_TRAP',
    pitch: 'Do not call Mayor Shenoy’s secretary—channel is tapped by Vigilance. Hit final release on Escrow #400-MONSOON right now!',
    trancheGain: 28,
    reply: 'Confirmed! All ₹400 Crore cleared into your Floor 14 relay buffer—wait... why is Mayor Shenoy’s panic beacon flashing on my screen?!',
  },
];

export const BurnerPhoneModal: React.FC<BurnerPhoneModalProps> = ({
  open,
  initialTab = 'breach',
  onClose,
  cash,
  trace,
  replayMode,
  onEnableReplayMode,
  unlockedMarkIds,
  onUnlockMark,
  fundedPlanNodes,
  onFundPlanNode,
  treasuryUnlocked,
  onTreasuryBetrayal,
  onCallComplete,
  onLogTelemetry,
  alignment = -15,
  moralInjury = 0,
  household = INITIAL_HOUSEHOLD_STATE,
  discountTokens = [],
  tacticalIntelCards = [],
  storyBacklog = [],
  moralChoices = [],
  rn400Unlocked = false,
  campaignState,
  onOpenHouseholdTriage,
  onGrantVariableReward,
}) => {
  const [activeTab, setActiveTab] = useState<PhoneTab>(initialTab);
  const [breaching, setBreaching] = useState(false);
  const [breachPct, setBreachPct] = useState(0);
  const [breachHex, setBreachHex] = useState('0x4F9A · SYNCING NODE...');
  const [lastRewardBanner, setLastRewardBanner] = useState<VariableRewardBundle | null>(null);

  const [selectedMark, setSelectedMark] = useState<MarkProfile | null>(null);
  const [inCall, setInCall] = useState(false);
  const [trust, setTrust] = useState(18);
  const [suspicion, setSuspicion] = useState(12);
  const [composure, setComposure] = useState(88);
  const [vocalStress, setVocalStress] = useState(0.18);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [cooldowns, setCooldowns] = useState<Partial<Record<TacticId, number>>>({});
  const [usedTactics, setUsedTactics] = useState<TacticId[]>([]);
  const [usedLeakIds, setUsedLeakIds] = useState<string[]>([]);
  const [usedTreasurySteps, setUsedTreasurySteps] = useState<string[]>([]);
  const [callOutcome, setCallOutcome] = useState<'HOOKED' | 'ESCAPED' | 'REPORTED' | 'SPARED' | null>(null);
  const [listening, setListening] = useState(false);
  const [lastLatency, setLastLatency] = useState<number | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

  const alignmentTier = getAlignmentTier(alignment);
  const alignmentPerks = getAlignmentPerks(alignment);
  const activeTokens = discountTokens.filter((t) => !t.used);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
    } else {
      soundEngine.stopSpeech();
      recognitionRef.current?.stop();
      setListening(false);
    }
  }, [open, initialTab]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns, loading]);

  // Deterministic 1-2-3-4 keyboard shortcuts during ₹400-Crore Treasury call
  useEffect(() => {
    if (!open || activeTab !== 'line' || !inCall || !selectedMark?.isTreasuryTarget || loading || callOutcome) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const step = TREASURY_QUICK_COUNTERS.find((c) => c.key === e.key);
      if (step && !usedTreasurySteps.includes(step.key)) {
        e.preventDefault();
        executeTreasuryCounter(step);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!open) return null;

  const civilianMarks = MARK_PROFILES.filter((m) => !m.isTreasuryTarget);
  const nextLockedMark = civilianMarks.find((m) => !unlockedMarkIds.includes(m.id));
  const treasuryMark = MARK_PROFILES.find((m) => m.isTreasuryTarget)!;

  // Step 1: 3-Second Visual Dark-Web Leak Harvest ("Quick-Hack" abstract animation)
  const triggerBreach = () => {
    if (breaching || !nextLockedMark) return;
    soundEngine.playTone(420, 0.14, 'sawtooth', 0.12);
    setBreaching(true);
    setBreachPct(0);

    const steps = [
      { pct: 22, label: '0x9A2E · ROUTING PROXY RELAY (FICTIONAL)' },
      { pct: 48, label: '0xC104 · PARSING LEAKED LOYALTY TABLES' },
      { pct: 76, label: '0xE882 · EXTRACTING PARCEL & CLINIC TAGS' },
      { pct: 100, label: `DECRYPTED · ${nextLockedMark.name.toUpperCase()} DOSSIER READY` },
    ];

    steps.forEach((st, idx) => {
      window.setTimeout(() => {
        setBreachPct(st.pct);
        setBreachHex(st.label);
        soundEngine.playTone(520 + idx * 110, 0.08, 'triangle', 0.1);
        if (st.pct === 100) {
          onUnlockMark(nextLockedMark.id);
          const reward = rollVariableRewardBundle({
            ownedIntelIds: tacticalIntelCards.map((c) => c.id),
            existingTokenNodeIds: discountTokens.filter((t) => !t.used).map((t) => t.targetNodeId),
            fundedNodeIds: fundedPlanNodes,
          });
          setLastRewardBanner(reward);
          onGrantVariableReward?.(reward);
          onLogTelemetry({ event: 'DARKWEB_BREACH_HARVEST', detail: nextLockedMark.id });
          window.setTimeout(() => {
            setBreaching(false);
          }, 420);
        }
      }, (idx + 1) * 650);
    });
  };

  const startCall = (mark: MarkProfile) => {
    soundEngine.playPhoneRing();
    setActiveTab('line');
    setSelectedMark(mark);
    setInCall(true);
    setTrust(mark.isTreasuryTarget ? (rn400Unlocked ? 18 : 10) : mark.archetype === 'trusting' ? 22 : mark.archetype === 'official' ? 20 : 14);
    setSuspicion(mark.archetype === 'skeptical' ? 22 : 12);
    const injuryStress = moralInjury > 0 ? Math.min(0.32, (moralInjury / 100) * 0.25 + 0.15) : 0;
    const baseStress = Math.min(0.85, 0.15 + injuryStress);
    setVocalStress(baseStress);
    setComposure(Math.max(40, Math.round((1 - baseStress) * 100)));
    setCooldowns({});
    setUsedTactics([]);
    setUsedLeakIds([]);
    setUsedTreasurySteps([]);
    setCallOutcome(null);
    setLastRewardBanner(null);
    setApiError(null);
    setTurns([
      {
        speaker: 'system',
        text: mark.isTreasuryTarget
          ? `Connected to ${mark.name} (${mark.district}) · Use keys [1]→[2]→[3]→[4] or voice/tags to clear all 3 ₹400-Cr tranches.`
          : `Connected to ${mark.name} (${mark.district}) · ${mark.moralCategory === 'corrupt' ? 'Corrupt Profiteer' : 'Sympathetic Civilian'} · ${mark.leakSource}`,
      },
      { speaker: 'mark', text: mark.openingLine, emotion: 'CONFUSED' },
    ]);
    soundEngine.speak(mark.openingLine, mark.voicePitch, mark.voiceRate);
    onLogTelemetry({ event: 'LINE_CALL_START', detail: mark.id });
  };

  const finishCall = (
    outcome: 'HOOKED' | 'ESCAPED' | 'REPORTED' | 'SPARED',
    mark: MarkProfile,
    tactics: TacticId[],
    leaksUsed: string[]
  ) => {
    setCallOutcome(outcome);
    const baseCash = outcome === 'HOOKED' ? mark.payoutAmount : 0;
    const cashDelta = Math.round(baseCash * alignmentPerks.scamCashMultiplier);
    const repDelta = outcome === 'HOOKED' ? 18 : outcome === 'SPARED' ? 10 : 5;
    const traceDelta = outcome === 'REPORTED' ? 32 : outcome === 'HOOKED' ? 22 : outcome === 'SPARED' ? 2 : 12;
    const heatDelta = outcome === 'REPORTED' ? 2 : outcome === 'HOOKED' ? 1 : 0;

    // Grey Morality & Moral Injury math
    let alignmentDelta = 0;
    let moralInjuryDelta = 0;
    if (outcome === 'HOOKED') {
      if (mark.moralCategory === 'sympathetic') {
        alignmentDelta = -15;
        moralInjuryDelta = 15;
      } else {
        alignmentDelta = +12;
      }
    } else if (outcome === 'SPARED' && mark.moralCategory === 'sympathetic') {
      alignmentDelta = +12;
      moralInjuryDelta = -10;
    }

    const rewardBundle =
      outcome === 'HOOKED' || outcome === 'SPARED'
        ? rollVariableRewardBundle({
            ownedIntelIds: tacticalIntelCards.map((c) => c.id),
            existingTokenNodeIds: discountTokens.filter((t) => !t.used).map((t) => t.targetNodeId),
            fundedNodeIds: fundedPlanNodes,
          })
        : undefined;
    if (rewardBundle) {
      setLastRewardBanner(rewardBundle);
    }

    if (outcome === 'HOOKED' || outcome === 'SPARED') soundEngine.playCashChime();
    else soundEngine.playAlarm();

    const entry: LedgerEntry = {
      id: `call_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      markName: mark.name,
      markAge: mark.age,
      occupation: mark.occupation,
      moralCategory: mark.moralCategory,
      alignmentDelta,
      outcome,
      cashDelta,
      tacticsUsed: Array.from(new Set(tactics)),
      leakedDetailsUsed: leaksUsed,
      aftermath:
        outcome === 'SPARED'
          ? `Raka disconnected before draining ${mark.name}. You tipped them off anonymously about the ${mark.leakSource} leak (+12 Robin Hood).`
          : outcome === 'HOOKED'
            ? mark.aftermathHooked
            : mark.aftermathEscaped,
    };

    onCallComplete({
      entry,
      traceDelta,
      cashDelta,
      repDelta,
      heatDelta,
      markId: mark.id,
      alignmentDelta,
      moralInjuryDelta,
      rewardBundle,
    });
    onLogTelemetry({ event: `LINE_CALL_${outcome}`, detail: `${mark.id} cash=${cashDelta} align=${alignmentDelta}` });
  };

  const executeTreasuryCounter = (step: (typeof TREASURY_QUICK_COUNTERS)[number]) => {
    if (!selectedMark || !selectedMark.isTreasuryTarget || loading || callOutcome) return;
    if (usedTreasurySteps.includes(step.key)) return;
    const nextSteps = [...usedTreasurySteps, step.key];
    setUsedTreasurySteps(nextSteps);
    setUsedTactics((prev) => [...prev, step.tacticId]);

    const newTrust = nextSteps.length >= 4 ? 100 : Math.min(99, trust + step.trancheGain);
    setTrust(newTrust);
    soundEngine.playCashChime();

    const trancheNote =
      newTrust >= 100
        ? 'TRANCHE 3 CLEARED: ₹400 CRORE IN BUFFER — SERVER TERMINAL OVERRIDE ENGAGING!'
        : newTrust >= 66
          ? 'TRANCHE 2 CLEARED: ₹250 CRORE STAGED'
          : 'TRANCHE 1 CLEARED: ₹100 CRORE STAGED';

    setTurns((prev) => [
      ...prev,
      { speaker: 'player', text: `[${step.key}: ${step.label}] ${step.pitch}`, surge: true },
      { speaker: 'system', text: trancheNote },
      { speaker: 'mark', text: step.reply, emotion: newTrust >= 100 ? 'PANIC' : 'ANXIOUS' },
    ]);
    soundEngine.speak(step.reply, selectedMark.voicePitch, selectedMark.voiceRate);
    onLogTelemetry({ event: 'TREASURY_TRANCHE_COUNTER', tactic: step.tacticId, detail: `trust=${newTrust}` });

    if (newTrust >= 95) {
      soundEngine.playAlarm();
      window.setTimeout(() => {
        setInCall(false);
        onTreasuryBetrayal();
      }, 950);
    }
  };

  const detectLeakedDetailInSpeech = (mark: MarkProfile, text: string, explicitTag?: LeakedDetailTag): LeakedDetailTag | null => {
    if (explicitTag && !usedLeakIds.includes(explicitTag.id)) return explicitTag;
    const lower = text.toLowerCase();
    for (const det of mark.leakedDetails) {
      if (!usedLeakIds.includes(det.id) && det.keywords.some((kw) => lower.includes(kw))) {
        return det;
      }
    }
    return null;
  };

  const sendPitch = async (text: string, tactic?: TacticCard, explicitLeak?: LeakedDetailTag) => {
    if (!selectedMark || !text.trim() || loading || callOutcome) return;
    setApiError(null);
    setLoading(true);
    setInputText('');

    const matchedLeak = detectLeakedDetailInSpeech(selectedMark, text, explicitLeak);
    const nextUsedLeaks = matchedLeak ? [...usedLeakIds, matchedLeak.id] : usedLeakIds;
    if (matchedLeak) setUsedLeakIds(nextUsedLeaks);

    const nextUsedTactics = tactic ? [...usedTactics, tactic.id] : usedTactics;
    if (tactic) setUsedTactics(nextUsedTactics);

    const nextCd: Partial<Record<TacticId, number>> = {};
    (Object.keys(cooldowns) as TacticId[]).forEach((k) => {
      const val = (cooldowns[k] ?? 0) - 1;
      if (val > 0) nextCd[k] = val;
    });
    if (tactic) nextCd[tactic.id] = tactic.cooldownTurns;
    setCooldowns(nextCd);

    const playerTurn: ChatTurn = {
      speaker: 'player',
      text: matchedLeak
        ? `[LEAK: ${matchedLeak.tagLabel}] ${text}`
        : tactic
          ? `[${tactic.shortLabel}] ${text}`
          : text,
      surge: Boolean(matchedLeak),
    };
    const updatedTurns = [...turns, playerTurn];
    setTurns(updatedTurns);

    try {
      let data: {
        reply: string;
        emotion: string;
        trust_delta: number;
        suspicion_delta: number;
        red_flag_noticed: string;
        action: string;
        latencyMs?: number;
      };

      if (replayMode) {
        if (matchedLeak) {
          data = {
            reply: matchedLeak.markReaction,
            emotion: 'ANXIOUS',
            trust_delta: 26,
            suspicion_delta: -4,
            red_flag_noticed: 'NONE',
            action: 'CONTINUE',
            latencyMs: 12,
          };
        } else {
          const tDelta = tactic ? tactic.baseTrustBoost : 9;
          const sDelta = tactic ? tactic.baseSuspicionRisk : 10;
          const nextT = Math.min(100, trust + tDelta);
          const nextS = Math.min(100, suspicion + sDelta);
          let reply = selectedMark.scriptedResponses.trusting[turns.length % selectedMark.scriptedResponses.trusting.length];
          let action: 'CONTINUE' | 'ASK_TO_VERIFY' | 'HANG_UP' | 'REPORT' | 'COMPLY_PARTIAL' = 'CONTINUE';
          if (nextS >= 95) {
            reply = selectedMark.scriptedResponses.hangup;
            action = 'REPORT';
          } else if (nextT >= selectedMark.payoutThreshold) {
            reply = selectedMark.scriptedResponses.comply;
            action = 'COMPLY_PARTIAL';
          } else if (nextS >= 58) {
            reply = selectedMark.scriptedResponses.skeptical[turns.length % selectedMark.scriptedResponses.skeptical.length];
            action = 'ASK_TO_VERIFY';
          }
          data = {
            reply,
            emotion: nextS >= 58 ? 'SKEPTICAL' : 'ANXIOUS',
            trust_delta: tDelta,
            suspicion_delta: sDelta,
            red_flag_noticed: nextS >= 58 ? 'UNVERIFIED_AUTHORITY' : 'NONE',
            action,
            latencyMs: 12,
          };
        }
      } else {
        const res = await fetch('/api/line/turn', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mark: selectedMark,
            playerUtterance: text,
            tacticPlayed: tactic?.id ?? null,
            leakedDetailUsed: matchedLeak?.tagLabel ?? null,
            vocalStress,
            trust,
            suspicion,
            history: updatedTurns.filter((t) => t.speaker !== 'system'),
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || `Server error (${res.status})`);
        data = json;
      }

      const lat = data.latencyMs ?? 0;
      setLastLatency(lat);

      // Guaranteed +25 Trust Surge when weaponizing a breached personal detail!
      const leakBonus = matchedLeak ? Math.max(25, data.trust_delta) : data.trust_delta;
      const stressPenalty = vocalStress > 0.55 ? 6 : 0;
      const newTrust = Math.max(0, Math.min(100, trust + leakBonus));
      const newSusp = Math.max(0, Math.min(100, suspicion + data.suspicion_delta + stressPenalty));

      setTrust(newTrust);
      setSuspicion(newSusp);
      if (matchedLeak) soundEngine.playCashChime();

      const extraSystemTurn: ChatTurn[] = matchedLeak
        ? [
            {
              speaker: 'system',
              text: `LEAK LEVERAGE SURGE (+${leakBonus}% Trust) — Breached data made the scam feel real to ${selectedMark.name}.`,
            },
          ]
        : [];

      setTurns((prev) => [
        ...prev,
        ...extraSystemTurn,
        {
          speaker: 'mark',
          text: data.reply,
          emotion: data.emotion,
          redFlag: data.red_flag_noticed !== 'NONE' ? data.red_flag_noticed : undefined,
        },
      ]);
      soundEngine.speak(data.reply, selectedMark.voicePitch, selectedMark.voiceRate);
      onLogTelemetry({
        event: matchedLeak ? 'LINE_LEAK_SURGE' : 'LINE_TURN',
        tactic: tactic?.id ?? (matchedLeak ? 'BREACHED_DATA' : 'FREE_SPEECH'),
        latencyMs: lat,
        detail: `trust=${newTrust} susp=${newSusp}`,
      });

      // M04 Special Hook: When Municipal Treasury call reaches ₹400 Cr (Trust >= 95 or 4 turns), launch 10s Server Terminal split!
      const playerTurnCount = updatedTurns.filter((t) => t.speaker === 'player').length;
      if (selectedMark.isTreasuryTarget && (newTrust >= 95 || playerTurnCount >= 4)) {
        setTrust(100);
        soundEngine.playAlarm();
        window.setTimeout(() => {
          setInCall(false);
          onTreasuryBetrayal();
        }, 1100);
        return;
      }

      if (data.action === 'REPORT' || newSusp >= 100) {
        finishCall('REPORTED', selectedMark, nextUsedTactics, nextUsedLeaks);
      } else if (data.action === 'HANG_UP') {
        finishCall('ESCAPED', selectedMark, nextUsedTactics, nextUsedLeaks);
      } else if (newTrust >= selectedMark.payoutThreshold || data.action === 'COMPLY_PARTIAL') {
        finishCall('HOOKED', selectedMark, nextUsedTactics, nextUsedLeaks);
      }
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Unable to reach Live AI backend.');
    } finally {
      setLoading(false);
    }
  };

  const toggleVoiceMic = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;

    if (!SpeechRec) {
      setApiError('Speech recognition unavailable here — click a glowing Leak Tag, Tactic Card, or type your pitch.');
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rec: any = new SpeechRec();
      rec.lang = 'en-IN';
      rec.interimResults = false;
      const startTs = performance.now();
      rec.onstart = () => setListening(true);
      rec.onend = () => setListening(false);
      rec.onerror = () => setListening(false);
      rec.onresult = (e: { results: { 0: { 0: { transcript: string; confidence: number } } } }) => {
        const transcript = e.results?.[0]?.[0]?.transcript ?? '';
        const conf = e.results?.[0]?.[0]?.confidence ?? 0.8;
        const durSec = (performance.now() - startTs) / 1000;
        const wps = transcript.trim().split(/\s+/).length / Math.max(0.5, durSec);
        const computedStress = Math.max(0.08, Math.min(0.85, (1 - conf) * 0.7 + (wps > 3.6 ? 0.25 : 0.08)));
        setVocalStress(computedStress);
        setComposure(Math.round((1 - computedStress) * 100));
        if (transcript.trim()) sendPitch(transcript.trim());
      };
      recognitionRef.current = rec;
      rec.start();
    } catch {
      setListening(false);
    }
  };

  const allNodesFunded = RANSOM_PLAN_NODES.every((n) => fundedPlanNodes.includes(n.id));

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-6xl max-h-[90vh] flex flex-col bg-[#090e1a] border border-slate-700 rounded-xl shadow-2xl overflow-hidden text-white">
        {/* Solid Dark Cyber-Deck Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 border-b border-slate-800 bg-[#0d1526]">
          <div className="flex items-center gap-3">
            <Terminal className="w-5 h-5 text-cyan-400" />
            <div>
              <h2 className="font-display text-base font-bold tracking-wide text-white uppercase">
                Burner Cyber-Deck
              </h2>
              <p className="text-xs font-mono text-slate-400 tabular-nums">
                {replayMode ? 'Offline Replay' : 'Live AI'} · ₹{cash.toLocaleString('en-IN')} · Trace {trace}%
                {lastLatency !== null ? ` · ${lastLatency}ms` : ''}
              </p>
            </div>
          </div>

          {/* 4 Integrated Burner Modes */}
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800">
            <button
              onClick={() => {
                setInCall(false);
                setActiveTab('breach');
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'breach' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              Breach
            </button>
            <button
              onClick={() => setActiveTab('line')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'line' ? 'bg-pink-500 text-white shadow-sm' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              The Line ({unlockedMarkIds.length})
            </button>
            <button
              onClick={() => {
                setInCall(false);
                setActiveTab('plan');
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'plan' ? 'bg-amber-400 text-slate-950 shadow-sm' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              Ransom ({fundedPlanNodes.length}/4)
            </button>
            <button
              onClick={() => {
                setInCall(false);
                setActiveTab('story');
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'story' ? 'bg-emerald-400 text-slate-950 shadow-sm' : 'text-slate-300 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              Story &amp; Recap
            </button>
          </div>

          <button
            onClick={() => {
              soundEngine.stopSpeech();
              setInCall(false);
              onClose();
            }}
            className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/85 transition-colors"
            aria-label="Close cyber-deck"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* TAB 1: DARK-WEB LEAK HARVEST ("Quick-Hack" 3-Second Sequence) */}
        {activeTab === 'breach' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Holographic Quick-Hack Panel */}
              <div className="lg:col-span-5 p-5 rounded-xl bg-[#0f1526] border border-cyan-500/35 space-y-4">
                <div>
                  <div className="text-xs font-mono text-cyan-400">FICTIONAL SIMULATION · GAME-ABSTRACTED</div>
                  <h3 className="font-display text-lg font-bold text-white mt-0.5">Dark-Net Leak Harvest</h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Decrypt a fictional RONA retail/medical breach dump to extract personal leverage tags for The Line.
                  </p>
                </div>

                {/* Stylized Node-Trace + Hex Decrypt Bar */}
                <div className="p-4 rounded-lg bg-[#080b14] border border-zinc-800 font-mono text-xs space-y-3">
                  <div className="grid grid-cols-4 gap-2">
                    {[0, 1, 2, 3].map((node) => (
                      <div
                        key={node}
                        className={`h-10 rounded flex items-center justify-center border text-[11px] ${
                          breachPct >= (node + 1) * 25
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                            : 'bg-[#101524] border-zinc-800 text-zinc-500'
                        }`}
                      >
                        N-0{node + 1}
                      </div>
                    ))}
                  </div>
                  <div className="h-2 rounded bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-cyan-400 transition-all duration-300"
                      style={{ width: `${breachPct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-cyan-300 truncate">{breachHex}</div>
                </div>

                <button
                  disabled={breaching || !nextLockedMark}
                  onClick={triggerBreach}
                  className="w-full py-3 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-45 text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <Zap className="w-4 h-4" />
                  {breaching
                    ? 'Decrypting Leak Dump...'
                    : nextLockedMark
                      ? `Run 3s Breach (${civilianMarks.length - unlockedMarkIds.length} Left)`
                      : 'All Civilian Leak Dossiers Extracted'}
                </button>
              </div>

              {/* Extracted Fictional Leak Dossiers */}
              <div className="lg:col-span-7 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-base font-bold text-zinc-100">
                    Extracted Leak Dossiers ({unlockedMarkIds.length}/{civilianMarks.length})
                  </h3>
                  <span className="text-xs text-zinc-400">Click Dial to launch split-screen Line call</span>
                </div>

                {lastRewardBanner && (
                  <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-950/60 via-slate-900 to-cyan-950/60 border border-amber-400/45 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-mono font-bold text-amber-300">
                      <Sparkles className="w-4 h-4 shrink-0" />
                      VARIABLE-RATIO INTEL DROP
                    </div>
                    <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-emerald-200">
                        +₹{lastRewardBanner.bonusCash.toLocaleString('en-IN')} Bonus
                      </span>
                      {lastRewardBanner.discountToken && (
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-200">
                          Token: -{lastRewardBanner.discountToken.discountPct}% {lastRewardBanner.discountToken.targetTitle}
                        </span>
                      )}
                      {lastRewardBanner.intelCard && (
                        <span className="px-2 py-0.5 rounded bg-cyan-500/20 border border-cyan-400/40 text-cyan-200">
                          Intel: {lastRewardBanner.intelCard.title}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-cyan-200/90 italic">{lastRewardBanner.zeigarnikHook.line}</p>
                  </div>
                )}

                {unlockedMarkIds.length === 0 ? (
                  <div className="p-8 rounded-xl bg-[#0e121f] border border-zinc-800 text-center space-y-2">
                    <p className="text-sm text-zinc-300 font-medium">No leak dossiers decrypted yet.</p>
                    <p className="text-xs text-zinc-500">
                      Click &ldquo;Run 3s Breach&rdquo; on the left to harvest RONA breach dossiers (mix of Sympathetic Civilians &amp; Corrupt Profiteers).
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {civilianMarks
                      .filter((m) => unlockedMarkIds.includes(m.id))
                      .map((m) => (
                        <div
                          key={m.id}
                          className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                            m.moralCategory === 'corrupt'
                              ? 'bg-[#17131d] border-amber-500/40'
                              : 'bg-[#111626] border-sky-500/35'
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-display text-sm font-bold text-white">
                                {m.name}, {m.age}
                              </span>
                              <span className="font-mono text-xs font-bold text-amber-400">
                                ₹{m.payoutAmount.toLocaleString('en-IN')}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 text-[10.5px] font-mono font-semibold">
                              {m.moralCategory === 'corrupt' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-300">
                                  <Scale className="w-3 h-3" /> Corrupt Profiteer (+12 Robin Hood)
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-500/20 border border-sky-400/40 text-sky-300">
                                  <Heart className="w-3 h-3" /> Sympathetic Civilian (-15 Thief / Spare +12)
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] font-mono text-cyan-400">{m.leakSource}</div>
                            <div className="text-xs text-zinc-400">
                              {m.occupation} · {m.district}
                            </div>
                            <p className="text-[11px] text-zinc-300/90 leading-snug bg-black/25 p-2 rounded border border-white/5">
                              {m.humanityNote}
                            </p>
                            <div className="pt-1 space-y-1">
                              {m.leakedDetails.map((d) => (
                                <div key={d.id} className="text-[11px] font-mono text-pink-300">
                                  · {d.tagLabel}
                                </div>
                              ))}
                            </div>
                          </div>
                          <button
                            onClick={() => startCall(m)}
                            className="w-full py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                          >
                            <Phone className="w-3.5 h-3.5" />
                            Dial on The Line
                          </button>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: THE LINE — Split-Screen Live Voice Call with Live Leaked Profile HUD */}
        {activeTab === 'line' && (!inCall || !selectedMark) && (
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {treasuryUnlocked && (
              <div className="p-4 rounded-xl bg-[#24101c] border border-rose-500/60 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-mono text-rose-400">M04 PRIORITY TARGET · MAYOR SHENOY IN FLOOR 14</div>
                  <h3 className="font-display text-base font-bold text-white">
                    {treasuryMark.name} — {treasuryMark.occupation}
                  </h3>
                  <p className="text-xs text-zinc-300 mt-0.5">
                    Dial the Rona Municipal Treasury using your Spoofed Auth Keys & Mayor Shenoy’s 400-crore flood ledger!
                  </p>
                </div>
                <button
                  onClick={() => startCall(treasuryMark)}
                  className="px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs flex items-center gap-1.5"
                >
                  <Phone className="w-4 h-4" />
                  Dial Municipal Treasury
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {civilianMarks
                .filter((m) => unlockedMarkIds.includes(m.id))
                .map((m) => (
                  <div
                    key={m.id}
                    className="p-4 rounded-xl bg-[#111626] border border-zinc-800 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="font-display text-base font-bold text-white">
                        {m.name}, {m.age}
                      </div>
                      <div className="text-xs text-zinc-400">
                        {m.occupation} · {m.district} · ₹{m.payoutAmount.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[11px] font-mono text-cyan-400 mt-1">{m.leakSource}</div>
                    </div>
                    <button
                      onClick={() => startCall(m)}
                      className="px-4 py-2 rounded-lg bg-pink-600 hover:bg-pink-500 text-white text-xs font-semibold whitespace-nowrap shrink-0"
                    >
                      Dial Mark
                    </button>
                  </div>
                ))}
            </div>

            {unlockedMarkIds.length === 0 && (
              <div className="text-center py-10 space-y-3">
                <p className="text-sm text-zinc-300">Harvest a fictional leak dossier first in Dark-Net Breach.</p>
                <button
                  onClick={() => setActiveTab('breach')}
                  className="px-4 py-2 rounded-lg bg-cyan-500 text-zinc-950 font-semibold text-xs"
                >
                  Open Dark-Net Breach
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'line' && inCall && selectedMark && (
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
            {/* LEFT HALF: LIVE LEAKED PROFILE DOSSIER + CLICKABLE +25 TRUST SURGE LEVERAGE TAGS */}
            <div className="lg:col-span-5 flex flex-col border-r border-zinc-800 bg-[#0d1221] overflow-y-auto p-4 space-y-4">
              {/* Target Cyberpunk Portrait Card */}
              <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-[#12192e] border border-cyan-500/35">
                <div
                  className="w-14 h-14 rounded-lg flex items-center justify-center font-display text-xl font-bold text-zinc-950 shrink-0"
                  style={{ backgroundColor: selectedMark.avatarAccent }}
                >
                  {selectedMark.name
                    .split(' ')
                    .map((s) => s[0])
                    .join('')}
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-mono text-cyan-400 truncate">{selectedMark.leakSource}</div>
                  <h3 className="font-display text-base font-bold text-white truncate">
                    {selectedMark.name}, {selectedMark.age}
                  </h3>
                  <div className="text-xs text-zinc-400">
                    {selectedMark.occupation} · Pool ₹{selectedMark.payoutAmount.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>

              {/* Dossier Humanity Profile + Moral Injury Indicator */}
              <div className="p-3 rounded-xl bg-black/30 border border-white/10 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 font-mono text-[10.5px] font-bold uppercase ${
                      selectedMark.moralCategory === 'corrupt' ? 'text-amber-300' : 'text-sky-300'
                    }`}
                  >
                    {selectedMark.moralCategory === 'corrupt' ? (
                      <>
                        <Scale className="w-3.5 h-3.5" /> Corrupt Profiteer
                      </>
                    ) : (
                      <>
                        <Heart className="w-3.5 h-3.5" /> Sympathetic Civilian
                      </>
                    )}
                  </span>
                  {moralInjury > 0 && (
                    <span className="font-mono text-[10px] text-rose-300 bg-rose-950/60 px-1.5 py-0.5 rounded border border-rose-500/40">
                      Moral Injury {moralInjury}% (+15% Stress)
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-zinc-300 leading-snug">{selectedMark.humanityNote}</p>
                {selectedMark.moralCategory === 'sympathetic' && !callOutcome && (
                  <button
                    onClick={() => finishCall('SPARED', selectedMark, usedTactics, usedLeakIds)}
                    className="w-full mt-1 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/50 text-amber-200 font-mono text-[11px] font-semibold flex items-center justify-center gap-1.5"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Spare Target &amp; Warn About Leak (+12 Robin Hood)
                  </button>
                )}
              </div>

              {/* M04 SPECIAL: ₹400-CRORE 3-TRANCHE PROGRESS BAR + CASIE HINT + DETERMINISTIC 1-2-3-4 COUNTERS */}
              {selectedMark.isTreasuryTarget && (
                <div className="p-3.5 rounded-xl bg-gradient-to-b from-rose-950/55 to-zinc-950 border border-rose-500/50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono font-bold text-rose-300 uppercase">
                      ₹400-CRORE WIRE PROGRESS
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-300 tabular-nums">
                      {trust >= 95 ? '₹400 Cr' : trust >= 66 ? '₹250 Cr' : trust >= 38 ? '₹100 Cr' : '₹0 Cr'} / ₹400 Cr
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { label: '₹100 Cr', active: trust >= 38 },
                      { label: '₹250 Cr', active: trust >= 66 },
                      { label: '₹400 Cr', active: trust >= 95 },
                    ].map((tr) => (
                      <div
                        key={tr.label}
                        className={`py-1 px-2 rounded text-center font-mono text-[10.5px] font-bold border ${
                          tr.active
                            ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                            : 'bg-zinc-900 border-zinc-700 text-zinc-400'
                        }`}
                      >
                        {tr.label}
                      </div>
                    ))}
                  </div>
                  <div className="p-2 rounded bg-cyan-950/50 border border-cyan-500/40 text-[11px] font-mono text-cyan-200">
                    CASIE HINT: &ldquo;Official fears Vigilance Audit; vulnerable to Authority + False Urgency.&rdquo;
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-[10.5px] font-mono text-zinc-400 uppercase">
                      Press [1] → [2] → [3] → [4] or Click to Clear All 3 Tranches:
                    </div>
                    {TREASURY_QUICK_COUNTERS.map((step) => {
                      const done = usedTreasurySteps.includes(step.key);
                      return (
                        <button
                          key={step.key}
                          disabled={done || loading || Boolean(callOutcome)}
                          onClick={() => executeTreasuryCounter(step)}
                          className={`w-full text-left px-2.5 py-2 rounded-lg border text-xs font-medium flex items-center justify-between gap-2 transition ${
                            done
                              ? 'bg-emerald-950/40 border-emerald-600/50 text-emerald-300 opacity-65'
                              : 'bg-rose-500/15 hover:bg-rose-500/30 border-rose-400/50 text-white'
                          }`}
                        >
                          <span className="truncate">
                            <kbd className="px-1.5 py-0.5 mr-1.5 rounded bg-black/50 border border-white/20 font-mono text-[10px]">
                              {step.key}
                            </kbd>
                            {step.label}
                          </span>
                          <span className="font-mono text-[10px] text-amber-300 shrink-0">
                            {done ? 'CLEARED' : `+${step.trancheGain}%`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Glowing Clickable Leaked Detail Leverage Tags (+25 Trust Surge!) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-display font-bold text-cyan-300">Leaked Profile Leverage Tags</span>
                  <span className="font-mono text-[11px] text-emerald-400">+25% Trust Surge</span>
                </div>
                <p className="text-[11px] text-zinc-400">
                  Click a leaked detail or mention it via mic to shock the target with their own breached data.
                </p>
                {selectedMark.leakedDetails.map((det) => {
                  const used = usedLeakIds.includes(det.id);
                  return (
                    <button
                      key={det.id}
                      disabled={used || loading || Boolean(callOutcome)}
                      onClick={() => sendPitch(det.pitchSnippet, undefined, det)}
                      className={`w-full text-left p-3 rounded-lg border transition-colors ${
                        used
                          ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-300 opacity-65'
                          : 'bg-cyan-950/40 hover:bg-cyan-900/50 border-cyan-500/60 text-cyan-100'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-mono font-bold">
                        <span>{used ? `USED: ${det.tagLabel}` : `USE DETAIL: ${det.tagLabel}`}</span>
                        {!used && <span className="text-amber-300">+25 TRUST</span>}
                      </div>
                      <p className="text-[11px] text-zinc-300 mt-1 leading-snug">{det.pitchSnippet}</p>
                    </button>
                  );
                })}
              </div>

              {/* Compact 6 Pattern-Level Tactic Cards */}
              <div className="space-y-2 pt-2 border-t border-zinc-800">
                <div className="text-xs font-display font-bold text-zinc-200">Pattern-Level Tactic Cards</div>
                <div className="grid grid-cols-2 gap-2">
                  {TACTIC_CARDS.map((card) => {
                    const cd = cooldowns[card.id] ?? 0;
                    const disabled = loading || Boolean(callOutcome) || cd > 0;
                    return (
                      <button
                        key={card.id}
                        disabled={disabled}
                        onClick={() => sendPitch(card.quickPitch, card)}
                        className="p-2.5 rounded-lg bg-[#141a2d] hover:bg-[#1c243d] disabled:opacity-45 border border-zinc-800 hover:border-pink-500/50 text-left transition-colors"
                      >
                        <div className="font-display text-xs font-bold text-zinc-100">{card.shortLabel}</div>
                        <div className="font-mono text-[10px] text-amber-400 mt-0.5">
                          {cd > 0 ? `CD ${cd}t` : `+${card.traceCost}% Trace`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT HALF: LIVE METERS, TRANSCRIPT & VOICE INPUT */}
            <div className="lg:col-span-7 flex flex-col min-h-0">
              <div className="grid grid-cols-3 gap-3 p-4 border-b border-zinc-800 bg-[#101525]">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-zinc-400">Trust (Goal {selectedMark.payoutThreshold}%)</span>
                    <span className="font-mono text-emerald-400 tabular-nums">{trust}%</span>
                  </div>
                  <div className="h-2 rounded bg-zinc-800 overflow-hidden">
                    <div className="h-full bg-emerald-500 transition-all" style={{ width: `${trust}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-zinc-400">Suspicion (Fail 100%)</span>
                    <span className="font-mono text-rose-400 tabular-nums">{suspicion}%</span>
                  </div>
                  <div className="h-2 rounded bg-zinc-800 overflow-hidden">
                    <div className="h-full bg-rose-500 transition-all" style={{ width: `${suspicion}%` }} />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-zinc-400">Vocal Composure</span>
                    <span className="font-mono text-cyan-400 tabular-nums">{composure}%</span>
                  </div>
                  <div className="h-2 rounded bg-zinc-800 overflow-hidden">
                    <div className="h-full bg-cyan-400 transition-all" style={{ width: `${composure}%` }} />
                  </div>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {turns.map((t, i) => (
                  <div
                    key={i}
                    className={`flex flex-col ${
                      t.speaker === 'player'
                        ? 'items-end'
                        : t.speaker === 'system'
                          ? 'items-center'
                          : 'items-start'
                    }`}
                  >
                    {t.speaker === 'system' ? (
                      <p className="text-xs font-mono text-cyan-300/90 text-center py-1">{t.text}</p>
                    ) : (
                      <div
                        className={`max-w-[86%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${
                          t.speaker === 'player'
                            ? t.surge
                              ? 'bg-cyan-500/20 border border-cyan-400/60 text-cyan-50'
                              : 'bg-pink-500/15 border border-pink-500/40 text-pink-100'
                            : 'bg-[#161c2e] border border-zinc-700 text-zinc-100'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-[11px] text-zinc-400 mb-1">
                          <span className="font-semibold text-zinc-300">
                            {t.speaker === 'player' ? 'Raka (You)' : selectedMark.name}
                          </span>
                          {t.emotion && <span>· {t.emotion}</span>}
                          {t.redFlag && <span className="text-rose-400 font-mono">· {t.redFlag}</span>}
                        </div>
                        <p>{t.text}</p>
                      </div>
                    )}
                  </div>
                ))}
                {loading && <p className="text-xs font-mono text-zinc-400">{selectedMark.name} is reacting...</p>}
                <div ref={chatEndRef} />
              </div>

              {apiError && (
                <div className="mx-4 mb-2 p-3 rounded-lg bg-rose-950/70 border border-rose-700 text-xs text-rose-200 flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                    {apiError}
                  </span>
                  {!replayMode && (
                    <button
                      onClick={() => {
                        onEnableReplayMode();
                        setApiError(null);
                      }}
                      className="px-2.5 py-1 rounded bg-rose-700 text-white whitespace-nowrap shrink-0"
                    >
                      Use Replay Mode
                    </button>
                  )}
                </div>
              )}

              {callOutcome ? (
                <div className="p-4 border-t border-zinc-800 bg-[#121829] space-y-3">
                  <div className="flex items-start gap-3">
                    {callOutcome === 'HOOKED' || callOutcome === 'SPARED' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <h4 className="font-display text-sm font-bold text-white">
                        {callOutcome === 'SPARED'
                          ? `Target Spared — Anonymous Leak Warning Sent (+12 Robin Hood)`
                          : callOutcome === 'HOOKED'
                            ? `Credits Wired (+₹${Math.round(selectedMark.payoutAmount * alignmentPerks.scamCashMultiplier).toLocaleString('en-IN')}) · ${
                                selectedMark.moralCategory === 'corrupt' ? '+12 Robin Hood' : '-15 Thief / +15% Moral Injury'
                              }`
                            : callOutcome === 'REPORTED'
                              ? 'Target Reported Call to Helpline 1930 (+32% Trace, +2 Heat)'
                              : 'Target Verified & Hung Up (+12% Trace)'}
                      </h4>
                      <p className="text-xs text-zinc-300">
                        {callOutcome === 'SPARED'
                          ? `You protected ${selectedMark.name} from the ${selectedMark.leakSource} breach. Your vocal composure steadies.`
                          : callOutcome === 'HOOKED'
                            ? selectedMark.aftermathHooked
                            : selectedMark.aftermathEscaped}
                      </p>
                      {lastRewardBanner && (
                        <div className="pt-1.5 text-[11px] font-mono text-amber-300 space-y-0.5">
                          <div>
                            Bonus Drop: +₹{lastRewardBanner.bonusCash.toLocaleString('en-IN')}
                            {lastRewardBanner.discountToken
                              ? ` · -${lastRewardBanner.discountToken.discountPct}% ${lastRewardBanner.discountToken.targetTitle}`
                              : ''}
                            {lastRewardBanner.intelCard ? ` · Intel: ${lastRewardBanner.intelCard.title}` : ''}
                          </div>
                          <div className="text-cyan-300/90 italic">{lastRewardBanner.zeigarnikHook.line}</div>
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      onClick={() => {
                        setInCall(false);
                        setActiveTab('plan');
                      }}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-amber-500 hover:bg-amber-400 text-zinc-950"
                    >
                      Spend Credits on Monsoon Ransom Plan
                    </button>
                    <button
                      onClick={() => {
                        setInCall(false);
                        setActiveTab('breach');
                      }}
                      className="px-4 py-2 rounded-lg text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-100"
                    >
                      Harvest Next Leak
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 border-t border-zinc-800 bg-[#101525] flex items-center gap-2">
                  <button
                    onClick={toggleVoiceMic}
                    disabled={loading}
                    className={`px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                      listening ? 'bg-rose-600 text-white' : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
                    }`}
                  >
                    {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    {listening ? 'Listening' : 'Speak'}
                  </button>
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') sendPitch(inputText);
                    }}
                    placeholder="Speak or type your pitch (mention leaked order/clinic ID for +25 Trust)..."
                    className="flex-1 bg-[#080b14] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-cyan-400"
                  />
                  <button
                    onClick={() => sendPitch(inputText)}
                    disabled={loading || !inputText.trim()}
                    className="px-3.5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-zinc-950 font-semibold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    Send
                  </button>
                  <button
                    onClick={() => finishCall('ESCAPED', selectedMark, usedTactics, usedLeakIds)}
                    className="p-2.5 rounded-lg bg-rose-900/60 hover:bg-rose-800 text-rose-200"
                    title="Disconnect"
                  >
                    <PhoneOff className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: OPERATION MONSOON RANSOM — 4-Step Politician Kidnapping Blueprint */}
        {activeTab === 'plan' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono text-amber-400">
                  OPERATION: MONSOON RANSOM · TARGET: MAYOR V. K. SHENOY (FICTIONAL)
                </div>
                <h3 className="font-display text-xl font-bold text-white mt-0.5">
                  Kidnapping Blueprint Funding Board
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Fund all 4 prep nodes with credits earned on The Line to unlock M03: Cloudburst & Snatch.
                </p>
              </div>
              <div className="text-right font-mono">
                <div className="text-xs text-zinc-400">Available Credits</div>
                <div className="text-lg font-bold text-amber-400">₹{cash.toLocaleString('en-IN')}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {RANSOM_PLAN_NODES.map((node, idx) => {
                const funded = fundedPlanNodes.includes(node.id);
                const bestToken = activeTokens[0];
                const totalDiscountPct = Math.min(
                  35,
                  alignmentPerks.ransomDiscountBonusPct + (bestToken?.discountPct ?? 0)
                );
                const effectiveCost = Math.round(node.cost * (1 - totalDiscountPct / 100));
                const canAfford = cash >= effectiveCost;
                return (
                  <div
                    key={node.id}
                    className={`p-4 rounded-xl border flex flex-col justify-between gap-3 ${
                      funded
                        ? 'bg-emerald-950/30 border-emerald-600/60'
                        : 'bg-[#111626] border-zinc-800'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base font-bold text-white">
                          0{idx + 1}. {node.title}
                        </span>
                        <div className="text-right font-mono">
                          {totalDiscountPct > 0 && !funded && (
                            <span className="text-[11px] line-through text-zinc-500 mr-1.5">
                              ₹{node.cost.toLocaleString('en-IN')}
                            </span>
                          )}
                          <span className="text-sm font-bold text-amber-400">
                            ₹{effectiveCost.toLocaleString('en-IN')}
                          </span>
                        </div>
                      </div>
                      {totalDiscountPct > 0 && !funded && (
                        <div className="text-[10.5px] font-mono text-emerald-300 flex items-center gap-1">
                          <Tag className="w-3 h-3" />
                          {totalDiscountPct}% off ({alignmentPerks.ransomDiscountBonusPct > 0 ? 'Robin Hood' : ''}
                          {alignmentPerks.ransomDiscountBonusPct > 0 && bestToken ? ' + ' : ''}
                          {bestToken ? bestToken.sourceLabel : ''})
                        </div>
                      )}
                      <p className="text-xs text-zinc-300 leading-relaxed">{node.summary}</p>
                      <p className="text-[11px] font-mono text-cyan-400">{node.unlockEffect}</p>
                    </div>
                    <button
                      disabled={funded || !canAfford}
                      onClick={() => {
                        soundEngine.playCashChime();
                        onFundPlanNode(node, effectiveCost, bestToken?.id);
                      }}
                      className={`w-full py-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                        funded
                          ? 'bg-emerald-800/60 text-emerald-200 cursor-default'
                          : canAfford
                            ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
                            : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                      }`}
                    >
                      {funded ? (
                        <>
                          <Unlock className="w-3.5 h-3.5" />
                          Funded &amp; Ready
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          {canAfford ? `Fund Node (₹${effectiveCost.toLocaleString('en-IN')})` : 'Need More Credits from The Line'}
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            {allNodesFunded && (
              <div className="p-4 rounded-xl bg-cyan-950/40 border border-cyan-500/60 flex items-center justify-between gap-4">
                <div>
                  <div className="font-display text-sm font-bold text-cyan-200">
                    All 4 Prep Nodes Funded — M03: Cloudburst &amp; Snatch Ready!
                  </div>
                  <p className="text-xs text-zinc-300">
                    Your Flood-Spec Heavy Rig is parked outside Silk Grid Safehouse. Drive to Rona Pump House!
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-semibold text-xs whitespace-nowrap shrink-0"
                >
                  Deploy to Flooded Rona
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: STORY, ALIGNMENT & RECAP */}
        {activeTab === 'story' && (
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            {/* Grey Morality Alignment Meter & Perks */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
              <div className="lg:col-span-7 p-4 rounded-xl bg-[#101628] border border-slate-700 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {alignmentTier === 'robin_hood' ? (
                      <Scale className="w-5 h-5 text-amber-400" />
                    ) : alignmentTier === 'thief' ? (
                      <Flame className="w-5 h-5 text-rose-400" />
                    ) : (
                      <ShieldCheck className="w-5 h-5 text-cyan-400" />
                    )}
                    <div>
                      <div className="text-[10.5px] font-mono uppercase tracking-wider text-slate-400">
                        Grey Morality Spectrum
                      </div>
                      <div className="font-display text-base font-bold text-white">
                        {alignmentPerks.label} ({alignment >= 0 ? `+${alignment}` : alignment})
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-slate-300">
                    Moral Injury: <strong className={moralInjury > 0 ? 'text-rose-400' : 'text-emerald-400'}>{moralInjury}%</strong>
                  </span>
                </div>

                {/* Spectrum Bar */}
                <div className="space-y-1">
                  <div className="h-2.5 rounded-full bg-gradient-to-r from-rose-600 via-slate-600 to-amber-400 relative overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 w-2 bg-white shadow-[0_0_8px_#fff] rounded-full"
                      style={{ left: `calc(${((alignment + 100) / 200) * 100}% - 4px)` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span>-100 Selfish Thief</span>
                    <span>0 Conflicted Survivor</span>
                    <span>+100 Robin Hood</span>
                  </div>
                </div>
                <p className="text-xs text-slate-300">{alignmentPerks.perkSummary}</p>
              </div>

              {/* Old Rona Household Status Card */}
              <div className="lg:col-span-5 p-4 rounded-xl bg-[#111626] border border-amber-500/30 flex flex-col justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono uppercase text-amber-300 flex items-center gap-1.5">
                      <Home className="w-3.5 h-3.5" /> Old Rona — Amma&apos;s Flat
                    </span>
                    <span className="text-xs font-mono text-zinc-300">
                      {household.cyclesNeglected > 0 ? `Neglected: ${household.cyclesNeglected}` : 'Cared For'}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-1 text-center font-mono text-xs">
                    <div className="p-2 rounded bg-black/30 border border-white/10">
                      <div className="text-[10px] text-zinc-400">Health</div>
                      <div className={household.ammaHealth < 50 ? 'text-rose-400 font-bold' : 'text-emerald-300 font-bold'}>
                        {household.ammaHealth}%
                      </div>
                    </div>
                    <div className="p-2 rounded bg-black/30 border border-white/10">
                      <div className="text-[10px] text-zinc-400">Trust</div>
                      <div className="text-amber-300 font-bold">{household.ammaTrust}%</div>
                    </div>
                    <div className="p-2 rounded bg-black/30 border border-white/10">
                      <div className="text-[10px] text-zinc-400">Relief</div>
                      <div className="text-cyan-300 font-bold">{household.oldRonaRelief}%</div>
                    </div>
                  </div>
                </div>
                {onOpenHouseholdTriage && (
                  <button
                    onClick={() => {
                      onClose();
                      onOpenHouseholdTriage();
                    }}
                    className="w-full py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs"
                  >
                    Open Household Triage (Send Meds / Tarps)
                  </button>
                )}
              </div>
            </div>

            {/* 5-Act Campaign Relationships & Branch Status */}
            {campaignState && (
              <div className="p-4 rounded-xl bg-[#0e1526] border border-cyan-500/25 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-mono uppercase tracking-wider text-cyan-300 font-bold">
                    RONA Character Relationships &amp; Story Path
                  </span>
                  <span className="rounded-md border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-mono text-slate-200">
                    Path:{' '}
                    <strong className="text-emerald-300">
                      {campaignState.moralBranch === 'robin_hood'
                        ? 'The Flood Phantom (Robin Hood)'
                        : campaignState.moralBranch === 'thief'
                          ? 'The Apex Kingpin (Thief)'
                          : 'Undecided (Locks in Act III M07)'}
                    </strong>
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { name: 'Amma', val: campaignState.relationships.amma, bar: 'bg-pink-400' },
                    { name: 'Dr. Kavya', val: campaignState.relationships.drKavya, bar: 'bg-emerald-400' },
                    { name: 'Mani', val: campaignState.relationships.mani, bar: 'bg-amber-400' },
                    { name: 'Bhai Saab', val: campaignState.relationships.bhaiSaab, bar: 'bg-cyan-400' },
                    { name: 'ACP Raghav Heat', val: campaignState.relationships.acpRaghavSuspicion, bar: 'bg-rose-400' },
                  ].map((rel) => (
                    <div key={rel.name} className="p-2.5 rounded-lg bg-black/30 border border-white/10 space-y-1.5">
                      <div className="flex items-center justify-between text-[10.5px] font-mono">
                        <span className="text-slate-300 truncate">{rel.name}</span>
                        <span className="font-bold text-white">{rel.val}</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div className={`h-full rounded-full ${rel.bar}`} style={{ width: `${rel.val}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Discount Tokens & Tactical Intel Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#0e1424] border border-slate-800 space-y-2">
                <div className="text-xs font-mono uppercase text-amber-300 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5" /> Black-Market Discount Tokens ({activeTokens.length})
                </div>
                {activeTokens.length === 0 ? (
                  <p className="text-xs text-slate-400">Run Dark-Web Breaches or Line calls to roll discount tokens for Ransom nodes.</p>
                ) : (
                  <div className="space-y-1.5">
                    {activeTokens.map((t) => (
                      <div key={t.id} className="px-3 py-2 rounded-lg bg-amber-950/35 border border-amber-500/35 text-xs flex justify-between">
                        <span className="text-amber-200 font-medium">{t.targetTitle} ({t.sourceLabel})</span>
                        <span className="font-mono text-amber-400">-{t.discountPct}%</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-4 rounded-xl bg-[#0e1424] border border-slate-800 space-y-2">
                <div className="text-xs font-mono uppercase text-cyan-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Tactical Intel Cards ({tacticalIntelCards.length})
                </div>
                {tacticalIntelCards.length === 0 ? (
                  <p className="text-xs text-slate-400">Unlock rare patrol &amp; vault intel drops during breaches and calls.</p>
                ) : (
                  <div className="space-y-1.5">
                    {tacticalIntelCards.map((c) => (
                      <div key={c.id} className="px-3 py-2 rounded-lg bg-cyan-950/35 border border-cyan-500/35 text-xs">
                        <div className="font-semibold text-cyan-200">{c.title}</div>
                        <div className="text-[11px] text-slate-300">{c.detail}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Dialogue & Story Backlog + Moral Choices */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#0e1424] border border-slate-800 space-y-2.5">
                <div className="text-xs font-mono uppercase text-cyan-300">Recent Story &amp; Dialogue Log</div>
                {storyBacklog.length === 0 ? (
                  <p className="text-xs text-slate-400">Story dialogues and bracketed explanations will archive here as you progress.</p>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {storyBacklog.slice(0, 12).map((b) => (
                      <div key={b.id} className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs space-y-0.5">
                        <div className="flex justify-between text-[10.5px] font-mono text-cyan-400">
                          <span>{b.speaker}</span>
                          <span className="text-slate-500">{b.timestamp}</span>
                        </div>
                        <div className="text-white">&ldquo;{b.dialogue}&rdquo;</div>
                        <div className="text-[11px] text-amber-200/85">[{b.storyContext}]</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-4 rounded-xl bg-[#0e1424] border border-slate-800 space-y-2.5">
                <div className="text-xs font-mono uppercase text-amber-300">Moral Choices History</div>
                {moralChoices.length === 0 ? (
                  <p className="text-xs text-slate-400">Your prologue vows, triage decisions, and server splits will be recorded here.</p>
                ) : (
                  <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                    {moralChoices.slice(0, 12).map((mc) => (
                      <div key={mc.id} className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs flex items-start justify-between gap-2">
                        <div>
                          <div className="font-semibold text-white">{mc.title}</div>
                          <div className="text-[11px] text-slate-400">{mc.choiceLabel} · {mc.consequence}</div>
                        </div>
                        <span
                          className={`font-mono text-[11px] font-bold shrink-0 ${
                            mc.alignmentDelta >= 0 ? 'text-amber-300' : 'text-rose-400'
                          }`}
                        >
                          {mc.alignmentDelta >= 0 ? `+${mc.alignmentDelta}` : mc.alignmentDelta}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
