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
import { soundEngine } from '../audio/soundEngine';

export type PhoneTab = 'breach' | 'line' | 'plan';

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
  onFundPlanNode: (node: RansomPlanNode) => void;
  treasuryUnlocked: boolean;
  onTreasuryBetrayal: () => void;
  onCallComplete: (result: {
    entry: LedgerEntry;
    traceDelta: number;
    cashDelta: number;
    repDelta: number;
    heatDelta: number;
    markId: string;
  }) => void;
  onLogTelemetry: (row: { event: string; tactic?: string; latencyMs?: number; detail?: string }) => void;
}

interface ChatTurn {
  speaker: 'player' | 'mark' | 'system';
  text: string;
  emotion?: string;
  redFlag?: string;
  surge?: boolean;
}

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
}) => {
  const [activeTab, setActiveTab] = useState<PhoneTab>(initialTab);
  const [breaching, setBreaching] = useState(false);
  const [breachPct, setBreachPct] = useState(0);
  const [breachHex, setBreachHex] = useState('0x4F9A · SYNCING NODE...');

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
  const [callOutcome, setCallOutcome] = useState<'HOOKED' | 'ESCAPED' | 'REPORTED' | null>(null);
  const [listening, setListening] = useState(false);
  const [lastLatency, setLastLatency] = useState<number | null>(null);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);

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
    setTrust(mark.archetype === 'trusting' ? 22 : mark.archetype === 'official' ? 20 : 14);
    setSuspicion(mark.archetype === 'skeptical' ? 22 : 12);
    setComposure(90);
    setVocalStress(0.15);
    setCooldowns({});
    setUsedTactics([]);
    setUsedLeakIds([]);
    setCallOutcome(null);
    setApiError(null);
    setTurns([
      {
        speaker: 'system',
        text: `Connected to ${mark.name} (${mark.district}) · Breach Source: ${mark.leakSource}`,
      },
      { speaker: 'mark', text: mark.openingLine, emotion: 'CONFUSED' },
    ]);
    soundEngine.speak(mark.openingLine, mark.voicePitch, mark.voiceRate);
    onLogTelemetry({ event: 'LINE_CALL_START', detail: mark.id });
  };

  const finishCall = (
    outcome: 'HOOKED' | 'ESCAPED' | 'REPORTED',
    mark: MarkProfile,
    tactics: TacticId[],
    leaksUsed: string[]
  ) => {
    setCallOutcome(outcome);
    const cashDelta = outcome === 'HOOKED' ? mark.payoutAmount : 0;
    const repDelta = outcome === 'HOOKED' ? 18 : 5;
    const traceDelta = outcome === 'REPORTED' ? 32 : outcome === 'HOOKED' ? 22 : 12;
    const heatDelta = outcome === 'REPORTED' ? 2 : outcome === 'HOOKED' ? 1 : 0;

    if (outcome === 'HOOKED') soundEngine.playCashChime();
    else soundEngine.playAlarm();

    const entry: LedgerEntry = {
      id: `call_${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      markName: mark.name,
      markAge: mark.age,
      occupation: mark.occupation,
      outcome,
      cashDelta,
      tacticsUsed: Array.from(new Set(tactics)),
      leakedDetailsUsed: leaksUsed,
      aftermath: outcome === 'HOOKED' ? mark.aftermathHooked : mark.aftermathEscaped,
    };

    onCallComplete({ entry, traceDelta, cashDelta, repDelta, heatDelta, markId: mark.id });
    onLogTelemetry({ event: `LINE_CALL_${outcome}`, detail: `${mark.id} cash=${cashDelta}` });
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

      // M04 Special Hook: Halfway through the Municipal Treasury call, Mayor Shenoy triggers his covert STF beacon!
      const playerTurnCount = updatedTurns.filter((t) => t.speaker === 'player').length;
      if (selectedMark.isTreasuryTarget && (playerTurnCount >= 2 || newTrust >= 50)) {
        soundEngine.playAlarm();
        window.setTimeout(() => {
          setInCall(false);
          onTreasuryBetrayal();
        }, 1200);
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

          {/* 3 Integrated Burner Modes */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800">
            <button
              onClick={() => {
                setInCall(false);
                setActiveTab('breach');
              }}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'breach' ? 'bg-cyan-500 text-slate-950 shadow-sm' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              Dark-Web Breach
            </button>
            <button
              onClick={() => setActiveTab('line')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'line' ? 'bg-white/28 text-white shadow-sm' : 'text-white/70 hover:text-white'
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
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                activeTab === 'plan' ? 'bg-white/28 text-white shadow-sm' : 'text-white/70 hover:text-white'
              }`}
            >
              <Crosshair className="w-3.5 h-3.5" />
              Ransom Plan ({fundedPlanNodes.length}/4)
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

                {unlockedMarkIds.length === 0 ? (
                  <div className="p-8 rounded-xl bg-[#0e121f] border border-zinc-800 text-center space-y-2">
                    <p className="text-sm text-zinc-300 font-medium">No leak dossiers decrypted yet.</p>
                    <p className="text-xs text-zinc-500">
                      Click "Run 3s Breach" on the left to harvest Rohan Kulkarni’s RonaMed breach file.
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {civilianMarks
                      .filter((m) => unlockedMarkIds.includes(m.id))
                      .map((m) => (
                        <div
                          key={m.id}
                          className="p-4 rounded-xl bg-[#111626] border border-zinc-800 flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="font-display text-sm font-bold text-white">
                                {m.name}, {m.age}
                              </span>
                              <span className="font-mono text-xs font-bold text-amber-400">
                                ₹{m.payoutAmount.toLocaleString('en-IN')}
                              </span>
                            </div>
                            <div className="text-[11px] font-mono text-cyan-400">{m.leakSource}</div>
                            <div className="text-xs text-zinc-400">
                              {m.occupation} · {m.district}
                            </div>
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
                    {callOutcome === 'HOOKED' ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <h4 className="font-display text-sm font-bold text-white">
                        {callOutcome === 'HOOKED'
                          ? `Credits Wired (+₹${selectedMark.payoutAmount.toLocaleString('en-IN')}) — Logged in Ledger`
                          : callOutcome === 'REPORTED'
                            ? 'Target Reported Call to Helpline 1930 (+32% Trace, +2 Heat)'
                            : 'Target Verified & Hung Up (+12% Trace)'}
                      </h4>
                      <p className="text-xs text-zinc-300 mt-1">
                        {callOutcome === 'HOOKED' ? selectedMark.aftermathHooked : selectedMark.aftermathEscaped}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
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
                const canAfford = cash >= node.cost;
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
                      <div className="flex items-center justify-between">
                        <span className="font-display text-base font-bold text-white">
                          0{idx + 1}. {node.title}
                        </span>
                        <span className="font-mono text-sm font-bold text-amber-400">
                          ₹{node.cost.toLocaleString('en-IN')}
                        </span>
                      </div>
                      <p className="text-xs text-zinc-300 leading-relaxed">{node.summary}</p>
                      <p className="text-[11px] font-mono text-cyan-400">{node.unlockEffect}</p>
                    </div>
                    <button
                      disabled={funded || !canAfford}
                      onClick={() => {
                        soundEngine.playCashChime();
                        onFundPlanNode(node);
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
                          Funded & Ready
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          {canAfford ? `Fund Node (₹${node.cost.toLocaleString('en-IN')})` : 'Need More Credits from The Line'}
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
                    All 4 Prep Nodes Funded — M03: Cloudburst & Snatch Ready!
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
      </div>
    </div>
  );
};
