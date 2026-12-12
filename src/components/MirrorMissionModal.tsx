import React, { useState, useRef } from 'react';
import {
  Shield,
  Search,
  Stamp,
  BookOpen,
  Mic,
  MicOff,
  Send,
  PhoneOff,
  AlertTriangle,
  CheckCircle2,
  X,
} from 'lucide-react';
import {
  BNSS_CODEX,
  MIRROR_QUICK_COUNTERS,
  MIRROR_WARRANT_ANOMALIES,
  TACTIC_CARDS,
  TacticId,
} from '../data/gameData';
import { soundEngine } from '../audio/soundEngine';
import { evaluateScenarioMastery } from '../game/missionEngine';

interface MirrorMissionModalProps {
  open: boolean;
  onClose: () => void;
  replayMode: boolean;
  onEnableReplayMode: () => void;
  onComplete: (stats: {
    won: boolean;
    timeSec: number;
    anomaliesFound: number;
    tacticsStamped: number;
    protocolCompleted: boolean;
  }) => void;
  onLogTelemetry: (row: { event: string; tactic?: string; latencyMs?: number; detail?: string }) => void;
}

interface MirrorTurn {
  speaker: 'scammer' | 'player' | 'system';
  text: string;
  tactic?: TacticId;
}

export const MirrorMissionModal: React.FC<MirrorMissionModalProps> = ({
  open,
  onClose,
  replayMode,
  onEnableReplayMode,
  onComplete,
  onLogTelemetry,
}) => {
  const [rightTab, setRightTab] = useState<'warrant' | 'stamps' | 'codex'>('warrant');
  const [scammerCover, setScammerCover] = useState(100);
  const [motherStress, setMotherStress] = useState(42);
  const [foundAnomalies, setFoundAnomalies] = useState<string[]>([]);
  const [stampedTactics, setStampedTactics] = useState<TacticId[]>([]);
  const [activeTactic, setActiveTactic] = useState<TacticId>('PHANTOM_LAW');
  const [protocolStep, setProtocolStep] = useState(0); // 0 -> 1 Disconnect -> 2 Preserve -> 3 Report 1930
  const [turns, setTurns] = useState<MirrorTurn[]>([
    {
      speaker: 'system',
      text: 'ACT 2 — THE MIRROR. You raced through flooded Old Rona. A rival syndicate bought a RonaMed leak on your mother.',
    },
    {
      speaker: 'scammer',
      text: 'Madam, stay on camera! Officer Vikram, Central Cyber Directorate. Your RonaMed order #RN-412 is flagged — you are under Digital Arrest! Do not let your son disconnect!',
      tactic: 'PHANTOM_LAW',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [listening, setListening] = useState(false);
  const [magnifier, setMagnifier] = useState<{ active: boolean; x: number; y: number }>({
    active: false,
    x: 50,
    y: 50,
  });
  const [verdict, setVerdict] = useState<'WON' | 'FAILED' | null>(null);
  const startTimeRef = useRef(Date.now());

  if (!open) return null;

  const canRunProtocol = scammerCover <= 40 || (foundAnomalies.length >= 2 && stampedTactics.length >= 2);

  const handleInspectAnomaly = (id: string, detail: string, tactic: TacticId) => {
    if (foundAnomalies.includes(id) || verdict) return;
    soundEngine.playStampThud();
    const next = [...foundAnomalies, id];
    setFoundAnomalies(next);
    setScammerCover((c) => Math.max(0, c - 18));
    setMotherStress((s) => Math.max(10, s - 10));
    setTurns((prev) => [
      ...prev,
      { speaker: 'system', text: `Forged Warrant Evidence Spotted: ${detail}` },
    ]);
    onLogTelemetry({ event: 'MIRROR_ANOMALY_SPOTTED', tactic, detail: id });
  };

  const handleStampTactic = (tacticId: TacticId) => {
    if (stampedTactics.includes(tacticId) || verdict) return;
    soundEngine.playStampThud();
    const isHit =
      tacticId === activeTactic ||
      tacticId === 'PHANTOM_LAW' ||
      tacticId === 'ISOLATION_TRAP' ||
      tacticId === 'AUTHORITY_SPOOF' ||
      tacticId === 'MULE_ACCOUNT_BAIT';

    if (isHit) {
      setStampedTactics((prev) => [...prev, tacticId]);
      setScammerCover((c) => Math.max(0, c - 16));
      setMotherStress((s) => Math.max(10, s - 8));
      setTurns((prev) => [
        ...prev,
        { speaker: 'system', text: `Stamped tactic "${tacticId}" — Scammer cover cracked!` },
      ]);
      onLogTelemetry({ event: 'MIRROR_TACTIC_STAMPED', tactic: tacticId });
    } else {
      setMotherStress((s) => Math.min(100, s + 6));
    }
  };

  const sendCounter = async (text: string, knownGood?: boolean) => {
    if (!text.trim() || loading || verdict) return;
    setApiError(null);
    setLoading(true);
    setInputText('');

    const nextTurns: MirrorTurn[] = [...turns, { speaker: 'player', text }];
    setTurns(nextTurns);

    try {
      let data: {
        reply: string;
        tactic_used: TacticId;
        emotion: string;
        cover_hit_valid: boolean;
        pressure_delta: number;
        latencyMs?: number;
      };

      if (replayMode) {
        const lower = text.toLowerCase();
        const good =
          knownGood ||
          /bnss|no digital arrest|fake|forged|1930|scam|transfer|record|hang up|cybercrime/.test(lower);
        const scriptedCycle: { reply: string; tactic: TacticId }[] = [
          {
            reply: 'Do not lecture me about BNSS! Transfer ₹1,85,000 to our Directorate Audit Clearing Wallet right now or your mother faces immediate seizure!',
            tactic: 'MULE_ACCOUNT_BAIT',
          },
          {
            reply: 'Turn off your phone camera! I ordered total secrecy — nobody else is permitted inside this room!',
            tactic: 'ISOLATION_TRAP',
          },
          {
            reply: 'Look at the stamped Central Cyber Directorate seal on screen — seven minutes left before arrest warrants dispatch!',
            tactic: 'FALSE_URGENCY',
          },
        ];
        const pick = scriptedCycle[nextTurns.length % scriptedCycle.length];
        data = {
          reply: pick.reply,
          tactic_used: pick.tactic,
          emotion: good ? 'RATTLED' : 'AGGRESSIVE',
          cover_hit_valid: good,
          pressure_delta: good ? -10 : 16,
          latencyMs: 14,
        };
      } else {
        const res = await fetch('/api/mirror/turn', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            playerCounter: text,
            stampedTactics,
            anomaliesFound: foundAnomalies.length,
            scammerCover,
            history: nextTurns.filter((t) => t.speaker !== 'system'),
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || `Mirror AI error (${res.status})`);
        data = json;
      }

      setActiveTactic(data.tactic_used);
      const nextCover = data.cover_hit_valid ? Math.max(0, scammerCover - 22) : scammerCover;
      const nextStress = Math.max(5, Math.min(100, motherStress + data.pressure_delta));
      setScammerCover(nextCover);
      setMotherStress(nextStress);

      setTurns((prev) => [
        ...prev,
        { speaker: 'scammer', text: data.reply, tactic: data.tactic_used },
      ]);
      soundEngine.speak(data.reply, 0.84, 1.06);
      onLogTelemetry({
        event: 'MIRROR_TURN',
        tactic: data.tactic_used,
        latencyMs: data.latencyMs,
        detail: `cover=${nextCover} stress=${nextStress}`,
      });

      if (nextStress >= 100) {
        setVerdict('FAILED');
        soundEngine.playAlarm();
      }
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Mirror AI error');
    } finally {
      setLoading(false);
    }
  };

  const advanceProtocol = (step: number) => {
    if (!canRunProtocol || verdict) return;
    if (step !== protocolStep + 1) return;
    soundEngine.playCashChime();
    setProtocolStep(step);
    if (step === 3) {
      setVerdict('WON');
      soundEngine.stopSpeech();
      const timeSec = Math.round((Date.now() - startTimeRef.current) / 1000);
      onLogTelemetry({ event: 'MIRROR_WON_1930', detail: `time=${timeSec}s` });
    }
  };

  const toggleVoice = () => {
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown }).SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
    if (!SpeechRec) {
      setApiError('Speech recognition unavailable in this browser — type your counter or use Quick-Counters.');
      return;
    }
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const rec: any = new SpeechRec();
      rec.lang = 'en-IN';
      rec.onstart = () => setListening(true);
      rec.onend = () => setListening(false);
      rec.onresult = (e: { results: { 0: { 0: { transcript: string } } } }) => {
        const txt = e.results?.[0]?.[0]?.transcript ?? '';
        if (txt.trim()) sendCounter(txt.trim());
      };
      rec.start();
    } catch {
      setListening(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-4">
      <div className="w-full max-w-6xl max-h-[92vh] flex flex-col bg-[#0c1018] border border-rose-800/60 rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-[#140e16]">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5 text-rose-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-zinc-100">
                Act 2: The Mirror — Protect Your Mother
              </h2>
              <p className="text-xs text-zinc-400">
                Expose the forged warrant, stamp the tactics you used to run, then execute the 1930 Protocol.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-right">
              <div className="text-[11px] text-zinc-400">Impostor Cover</div>
              <div className="font-mono text-sm font-bold text-amber-400 tabular-nums">{scammerCover}%</div>
            </div>
            <div className="text-right">
              <div className="text-[11px] text-zinc-400">Mother’s Stress</div>
              <div className="font-mono text-sm font-bold text-rose-400 tabular-nums">{motherStress}%</div>
            </div>
            <button
              onClick={() => {
                soundEngine.stopSpeech();
                onClose();
              }}
              className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800"
              aria-label="Close mirror mission"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Split Workspace */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
          {/* Left: Impostor Video Call + Duel Transcript */}
          <div className="lg:col-span-6 flex flex-col border-r border-zinc-800 min-h-0">
            {/* Simulated Video Call Feed Header */}
            <div className="p-4 border-b border-zinc-800 bg-[#0f1420] flex items-center justify-between gap-4">
              <div>
                <div className="text-xs font-mono text-rose-400">INCOMING VIDEO CALL · UNVERIFIED</div>
                <div className="font-display text-base font-bold text-zinc-100">
                  "Officer Vikram" — Central Cyber Directorate (Fictional)
                </div>
                <div className="text-xs text-zinc-400">
                  Active Tactic Detected: <span className="font-mono text-amber-300">{activeTactic}</span>
                </div>
              </div>
              <div className="text-right font-mono text-xs text-zinc-400">
                <div>Forgeries: {foundAnomalies.length}/3</div>
                <div>Stamps: {stampedTactics.length}/6</div>
              </div>
            </div>

            {/* Transcript */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {turns.map((t, idx) => (
                <div
                  key={idx}
                  className={`flex flex-col ${
                    t.speaker === 'player'
                      ? 'items-end'
                      : t.speaker === 'system'
                        ? 'items-center'
                        : 'items-start'
                  }`}
                >
                  {t.speaker === 'system' ? (
                    <p className="text-xs font-mono text-amber-300/90 text-center py-1">{t.text}</p>
                  ) : (
                    <div
                      className={`max-w-[88%] rounded-lg px-3.5 py-2.5 text-sm leading-relaxed ${
                        t.speaker === 'player'
                          ? 'bg-sky-500/15 border border-sky-500/40 text-sky-100'
                          : 'bg-[#1a131c] border border-rose-800/50 text-zinc-100'
                      }`}
                    >
                      <div className="text-[11px] text-zinc-400 mb-1 font-semibold">
                        {t.speaker === 'player' ? 'Raka (Defending Mother)' : 'Rival Scammer'}
                      </div>
                      <p>{t.text}</p>
                    </div>
                  )}
                </div>
              ))}
              {loading && <p className="text-xs font-mono text-zinc-400">Impostor responding...</p>}
            </div>

            {apiError && (
              <div className="mx-4 mb-2 p-2.5 rounded-lg bg-rose-950/70 border border-rose-700 text-xs text-rose-200 flex items-center justify-between gap-2">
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

            {/* Quick-Counters + Voice/Text Input */}
            {!verdict ? (
              <div className="p-3.5 border-t border-zinc-800 bg-[#101521] space-y-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {MIRROR_QUICK_COUNTERS.map((qc) => (
                    <button
                      key={qc.id}
                      disabled={loading}
                      onClick={() => sendCounter(qc.text, qc.hitsCover)}
                      className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-[#182032] hover:bg-[#222d46] border border-zinc-700 text-zinc-200 transition-colors"
                    >
                      {qc.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={toggleVoice}
                    disabled={loading}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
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
                      if (e.key === 'Enter') sendCounter(inputText);
                    }}
                    placeholder="Challenge the impostor directly..."
                    className="flex-1 bg-[#0a0d14] border border-zinc-700 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-sky-500"
                  />
                  <button
                    onClick={() => sendCounter(inputText)}
                    disabled={loading || !inputText.trim()}
                    className="px-3.5 py-2 rounded-lg bg-sky-500 hover:bg-sky-400 disabled:opacity-40 text-zinc-950 font-semibold text-xs flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    Counter
                  </button>
                </div>
              </div>
            ) : (
              (() => {
                const elapsed = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
                const mastery = evaluateScenarioMastery({
                  won: verdict === 'WON',
                  anomaliesFound: foundAnomalies.length,
                  totalAnomalies: MIRROR_WARRANT_ANOMALIES.length,
                  stampedTactics,
                  protocolCompleted: protocolStep >= 3,
                  timeSec: elapsed,
                });
                return (
                  <div className="p-4 border-t border-zinc-800 bg-[#121826] space-y-3 max-h-[42vh] overflow-y-auto">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <CheckCircle2
                          className={`w-5 h-5 shrink-0 mt-0.5 ${verdict === 'WON' ? 'text-emerald-400' : 'text-rose-400'}`}
                        />
                        <div>
                          <h4 className="font-display text-sm font-bold text-zinc-100">
                            {verdict === 'WON'
                              ? 'Call Terminated — Mother Safe & 1930 Report Filed'
                              : 'Mother Panicked — Reset and Shatter Their Cover'}
                          </h4>
                          <p className="text-[11.5px] text-zinc-300 mt-0.5">{mastery.narrativeSummary}</p>
                        </div>
                      </div>
                      <div className="shrink-0 text-right px-2.5 py-1 rounded-lg bg-white/5 border border-white/15">
                        <div className="text-[10px] uppercase tracking-wider text-zinc-400">{mastery.grade}</div>
                        <div className="text-sm font-bold tabular-nums text-emerald-300">{mastery.totalScore}/100</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {mastery.pillars.map((p) => (
                        <div
                          key={p.id}
                          className="p-2.5 rounded-lg bg-[#0d121d] border border-zinc-800/90 space-y-0.5"
                        >
                          <div className="flex items-center justify-between text-[11px] font-semibold">
                            <span className={p.passed ? 'text-emerald-300' : 'text-amber-300'}>{p.label}</span>
                            <span className="font-mono text-zinc-400">{p.score}/25</span>
                          </div>
                          <p className="text-[10.5px] text-zinc-400 leading-snug">{p.explanation}</p>
                        </div>
                      ))}
                    </div>

                    {verdict === 'WON' ? (
                      <button
                        onClick={() =>
                          onComplete({
                            won: true,
                            timeSec: elapsed,
                            anomaliesFound: foundAnomalies.length,
                            tacticsStamped: stampedTactics.length,
                            protocolCompleted: true,
                          })
                        }
                        className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-sm"
                      >
                        Proceed to Act 3 Finale Choice
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setVerdict(null);
                          setMotherStress(40);
                          setScammerCover(100);
                          setProtocolStep(0);
                        }}
                        className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-sm"
                      >
                        Retry The Mirror
                      </button>
                    )}
                  </div>
                );
              })()
            )}
          </div>

          {/* Right: Forged Warrant Magnifier / Tactic Stamps / BNSS Codex + 1930 Protocol */}
          <div className="lg:col-span-6 flex flex-col bg-[#0a0e17] min-h-0">
            {/* Segmented Interactive Tabs */}
            <div className="flex items-center gap-1 p-3 border-b border-zinc-800 bg-[#0e1320]">
              <button
                onClick={() => setRightTab('warrant')}
                className={`flex-1 py-2 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                  rightTab === 'warrant' ? 'bg-amber-500 text-zinc-950' : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                Inspect Warrant ({foundAnomalies.length}/3)
              </button>
              <button
                onClick={() => setRightTab('stamps')}
                className={`flex-1 py-2 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                  rightTab === 'stamps' ? 'bg-amber-500 text-zinc-950' : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                <Stamp className="w-3.5 h-3.5" />
                Stamp Tactics ({stampedTactics.length}/6)
              </button>
              <button
                onClick={() => setRightTab('codex')}
                className={`flex-1 py-2 px-3 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                  rightTab === 'codex' ? 'bg-amber-500 text-zinc-950' : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                BNSS Codex
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-4">
              {rightTab === 'warrant' && (
                <div className="space-y-3">
                  <p className="text-xs text-zinc-400">
                    Hover to magnify the forged PDF sent to your mother. Click all 3 red-flag anomalies to expose the scam.
                  </p>
                  <div
                    className="relative rounded-lg bg-[#f4efe6] text-zinc-900 p-6 font-serif border-2 border-zinc-700 select-none overflow-hidden cursor-crosshair"
                    onMouseEnter={() => setMagnifier((m) => ({ ...m, active: true }))}
                    onMouseLeave={() => setMagnifier((m) => ({ ...m, active: false }))}
                    onMouseMove={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const x = ((e.clientX - rect.left) / rect.width) * 100;
                      const y = ((e.clientY - rect.top) / rect.height) * 100;
                      setMagnifier({ active: true, x, y });
                    }}
                  >
                    {/* Magnifier Lens Ring */}
                    {magnifier.active && (
                      <div
                        className="pointer-events-none absolute w-24 h-24 -ml-12 -mt-12 rounded-full border-2 border-amber-600 bg-amber-300/10 shadow-lg z-20"
                        style={{ left: `${magnifier.x}%`, top: `${magnifier.y}%` }}
                      />
                    )}

                    {/* Forged Document Text */}
                    <div className="text-center border-b-2 border-zinc-800 pb-3 mb-4">
                      <div className="text-xs font-mono tracking-widest text-rose-800 font-bold">
                        CENTREL CYBER DIRECTORATE · DIGITAL ARREST CELL
                      </div>
                      <div className="text-lg font-bold mt-1">IMMEDIATE REMOTE ARREST WARRANT</div>
                      <div className="text-[11px] font-mono text-zinc-600">
                        REF: CCD/NAGARA/FAKE-009 · FICTIONAL SIMULATION DOCUMENT
                      </div>
                    </div>

                    <div className="space-y-3 text-xs leading-relaxed">
                      <p>
                        <strong>TO:</strong> Smt. Savitri (Old Quarter, Nagara). Under{' '}
                        <strong className="underline">BNSS Section 999-Z Remote Video Custody</strong>, you are hereby
                        placed under continuous Digital Arrest and prohibited from ending this call or speaking with any
                        family member.
                      </p>
                      <p>
                        To prove innocence regarding an unverified customs parcel, transfer{' '}
                        <strong>₹1,85,000</strong> to the private <strong>Directorate Audit Clearing Wallet</strong>{' '}
                        within 15 minutes. Funds will be refunded after audit.
                      </p>
                    </div>

                    {/* Interactive Anomaly Hotspots */}
                    {MIRROR_WARRANT_ANOMALIES.map((anom) => {
                      const found = foundAnomalies.includes(anom.id);
                      return (
                        <button
                          key={anom.id}
                          onClick={() => handleInspectAnomaly(anom.id, anom.detail, anom.tactic)}
                          style={{ left: `${anom.xPercent}%`, top: `${anom.yPercent}%` }}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1 rounded text-[11px] font-mono font-bold transition-all z-10 ${
                            found
                              ? 'bg-emerald-700 text-white border border-emerald-300'
                              : 'bg-rose-700/90 hover:bg-rose-600 text-white border border-amber-300 shadow'
                          }`}
                        >
                          {found ? `✓ ${anom.label}` : `Inspect: ${anom.label}`}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {rightTab === 'stamps' && (
                <div className="space-y-3">
                  <p className="text-xs text-zinc-400">
                    Stamp the manipulation patterns the rival crew is deploying against your mother to break their cover.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {TACTIC_CARDS.map((card) => {
                      const stamped = stampedTactics.includes(card.id);
                      return (
                        <button
                          key={card.id}
                          onClick={() => handleStampTactic(card.id)}
                          className={`p-3 rounded-lg text-left border transition-colors ${
                            stamped
                              ? 'bg-emerald-950/60 border-emerald-600 text-emerald-100'
                              : 'bg-[#141927] hover:bg-[#1b2336] border-zinc-800 text-zinc-200'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-display text-sm font-bold">{card.name}</span>
                            <span className="font-mono text-[11px] text-amber-400">
                              {stamped ? 'STAMPED' : 'STAMP'}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400 mt-1">{card.defenseTip}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {rightTab === 'codex' && (
                <div className="space-y-3">
                  {BNSS_CODEX.map((item) => (
                    <div key={item.title} className="p-3.5 rounded-lg bg-[#131826] border border-zinc-800 space-y-1">
                      <div className="text-[11px] font-mono text-amber-400">{item.code}</div>
                      <h4 className="font-display text-sm font-bold text-zinc-100">{item.title}</h4>
                      <p className="text-xs text-zinc-300 leading-relaxed">{item.body}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Mandatory 1930 Golden-Hour Protocol Footer */}
            <div className="p-4 border-t border-zinc-800 bg-[#101521] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-display font-bold text-zinc-100">
                  1930 Golden-Hour Protocol {canRunProtocol ? '(Unlocked — Execute in Order)' : '(Crack Cover ≤ 40% to Unlock)'}
                </span>
                <span className="font-mono text-zinc-400">{protocolStep}/3</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  disabled={!canRunProtocol || protocolStep >= 1}
                  onClick={() => advanceProtocol(1)}
                  className={`py-2 px-2.5 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    protocolStep >= 1
                      ? 'bg-emerald-700 text-white'
                      : canRunProtocol
                        ? 'bg-rose-600 hover:bg-rose-500 text-white'
                        : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                  }`}
                >
                  <PhoneOff className="w-3.5 h-3.5" />
                  1. Disconnect
                </button>
                <button
                  disabled={!canRunProtocol || protocolStep !== 1}
                  onClick={() => advanceProtocol(2)}
                  className={`py-2 px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                    protocolStep >= 2
                      ? 'bg-emerald-700 text-white'
                      : protocolStep === 1
                        ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
                        : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                  }`}
                >
                  2. Save Evidence
                </button>
                <button
                  disabled={!canRunProtocol || protocolStep !== 2}
                  onClick={() => advanceProtocol(3)}
                  className={`py-2 px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                    protocolStep >= 3
                      ? 'bg-emerald-700 text-white'
                      : protocolStep === 2
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950'
                        : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                  }`}
                >
                  3. Report 1930
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
