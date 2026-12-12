import React, { useState } from 'react';
import { ShieldCheck, Flame, Crown, Download, ArrowRight } from 'lucide-react';
import { LedgerEntry, MINI_TEST_VIGNETTES } from '../data/gameData';

export interface MiniTestResult {
  correct: number;
  total: number;
  falsePositives: number;
  accuracyPct: number;
}

interface SplashAndTestProps {
  mode: 'SPLASH' | 'PRE_TEST' | 'FINALE_CHOICE' | 'POST_TEST' | 'SCORECARD';
  participantId: string;
  preResult: MiniTestResult | null;
  postResult: MiniTestResult | null;
  mirrorStats: { timeSec: number; anomaliesFound: number; tacticsStamped: number } | null;
  ledger: LedgerEntry[];
  endingChoice: 'THRONE' | 'BURN' | null;
  onStartPreTest: () => void;
  onSkipToGame: () => void;
  onFinishPreTest: (res: MiniTestResult) => void;
  onSelectEnding: (choice: 'THRONE' | 'BURN') => void;
  onFinishPostTest: (res: MiniTestResult) => void;
  onContinueFreeRoam: () => void;
  onExportSummary: () => void;
}

export const MiniTestAndFinaleModal: React.FC<SplashAndTestProps> = ({
  mode,
  participantId,
  preResult,
  postResult,
  mirrorStats,
  ledger,
  endingChoice,
  onStartPreTest,
  onSkipToGame,
  onFinishPreTest,
  onSelectEnding,
  onFinishPostTest,
  onContinueFreeRoam,
  onExportSummary,
}) => {
  const [answers, setAnswers] = useState<Record<string, boolean>>({});

  const evaluateTest = (isPost: boolean) => {
    let correct = 0;
    let falsePositives = 0;
    MINI_TEST_VIGNETTES.forEach((q) => {
      const userSaysScam = answers[q.id];
      if (userSaysScam === q.isScam) {
        correct++;
      } else if (userSaysScam === true && !q.isScam) {
        falsePositives++;
      }
    });
    const res: MiniTestResult = {
      correct,
      total: MINI_TEST_VIGNETTES.length,
      falsePositives,
      accuracyPct: Math.round((correct / MINI_TEST_VIGNETTES.length) * 100),
    };
    setAnswers({});
    if (isPost) onFinishPostTest(res);
    else onFinishPreTest(res);
  };

  if (mode === 'SPLASH') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090616]/92 p-4">
        <div className="w-full max-w-2xl bg-[#0e0c1f] border border-cyan-500/35 rounded-xl p-8 space-y-6 shadow-2xl">
          <div className="space-y-2">
            <div className="text-xs font-mono text-cyan-400">
              RONA (NEO-TOKYO × BENGALURU) · 3D CYBERPUNK INOCULATION GAME
            </div>
            <h1 className="font-display text-4xl font-bold tracking-tight text-white">
              SIGNAL ZERO: UNDERWORLD
            </h1>
            <p className="text-base text-pink-300">
              Everyone’s a hustler until the call comes for them.
            </p>
          </div>

          <p className="text-sm text-zinc-300 leading-relaxed">
            Roam neon-drenched <strong className="text-white">RONA</strong> as street hustler Raka: harvest fictional dark-web leak dossiers, leverage breached details on live AI con-calls (<strong className="text-cyan-300">The Line</strong>) to fund <strong className="text-amber-300">Operation: Monsoon Ransom</strong> against Mayor V. K. Shenoy across flooded canals, survive ACP Raghav’s STF breach, and face <strong className="text-pink-300">Act 2: The Mirror</strong> when a rival crew targets your own mother.
          </p>

          <div className="p-4 rounded-lg bg-[#141129] border border-zinc-800 text-xs text-zinc-300 leading-relaxed">
            <strong className="text-amber-400 block mb-1">Educational & Safety Notice</strong>
            Fictional. Educational simulation. Real fraud harms real people — report cybercrime immediately at{' '}
            <strong className="text-white">1930</strong> or <strong className="text-white">cybercrime.gov.in</strong>.
            Anonymous session ID: <span className="font-mono text-zinc-400">{participantId}</span>.
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={onStartPreTest}
              className="flex-1 py-3 px-5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-zinc-950 font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
            >
              Start 30s Baseline Check & Enter RONA
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onSkipToGame}
              className="py-3 px-5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-semibold text-sm transition-colors whitespace-nowrap"
            >
              Jump Straight to RONA
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'PRE_TEST' || mode === 'POST_TEST') {
    const isPost = mode === 'POST_TEST';
    const allAnswered = MINI_TEST_VIGNETTES.every((q) => typeof answers[q.id] === 'boolean');
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090616]/94 p-4">
        <div className="w-full max-w-3xl max-h-[90vh] flex flex-col bg-[#0e0c1f] border border-zinc-800 rounded-xl shadow-2xl overflow-hidden">
          <div className="px-6 py-4 border-b border-zinc-800 bg-[#141129]">
            <h2 className="font-display text-lg font-bold text-white">
              {isPost ? 'Post-Game Inoculation Check (5 Vignettes)' : 'Pre-Game Baseline Check (5 Vignettes)'}
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Classify each realistic notice as Scam / Manipulation or Legitimate. Measures your active inoculation gain.
            </p>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {MINI_TEST_VIGNETTES.map((q, idx) => (
              <div key={q.id} className="p-4 rounded-lg bg-[#141129] border border-zinc-800 space-y-3">
                <div className="text-xs font-mono text-cyan-400">
                  {idx + 1}. {q.sender}
                </div>
                <p className="text-sm text-zinc-200 leading-relaxed">{q.scenario}</p>
                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: true }))}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      answers[q.id] === true
                        ? 'bg-rose-600 border-rose-400 text-white'
                        : 'bg-[#0b0918] border-zinc-700 text-zinc-300 hover:border-zinc-500'
                    }`}
                  >
                    Scam / Manipulation
                  </button>
                  <button
                    onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: false }))}
                    className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                      answers[q.id] === false
                        ? 'bg-emerald-600 border-emerald-400 text-white'
                        : 'bg-[#0b0918] border-zinc-700 text-zinc-300 hover:border-zinc-500'
                    }`}
                  >
                    Legitimate Notice
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="px-6 py-4 border-t border-zinc-800 bg-[#141129] flex items-center justify-between gap-4">
            <span className="text-xs text-zinc-400 font-mono">
              Answered {Object.keys(answers).length} / {MINI_TEST_VIGNETTES.length}
            </span>
            <button
              disabled={!allAnswered}
              onClick={() => evaluateTest(isPost)}
              className="px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 text-zinc-950 font-semibold text-sm"
            >
              {isPost ? 'View Inoculation Scorecard' : 'Save Baseline & Enter RONA'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'FINALE_CHOICE') {
    const hooked = ledger.filter((l) => l.outcome === 'HOOKED');
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090616]/94 p-4">
        <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#0e0c1f] border border-zinc-800 rounded-xl p-7 space-y-6 shadow-2xl">
          <div className="space-y-1">
            <div className="text-xs font-mono text-pink-400">ACT 3 · RONA FINALE</div>
            <h2 className="font-display text-2xl font-bold text-white">Your Mother Is Safe. Now Face the Ledger.</h2>
            <p className="text-sm text-zinc-400">
              Floodwaters are receding across Old Rona. You hold Mayor Shenoy’s 400-crore drain ledger and the entire Silk Grid breach server.
            </p>
          </div>

          <div className="p-4 rounded-lg bg-[#141129] border border-zinc-800 space-y-2.5">
            <div className="text-xs font-mono text-zinc-400">
              LEDGER EPILOGUE · {hooked.length} RONA CITIZENS AFFECTED
            </div>
            {ledger.length === 0 ? (
              <p className="text-xs text-zinc-300">
                You saw firsthand how breached data and fake authority nearly broke your own home.
              </p>
            ) : (
              ledger.slice(0, 4).map((e) => (
                <p key={e.id} className="text-xs text-zinc-300 leading-relaxed">
                  · {e.aftermath}
                </p>
              ))
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => onSelectEnding('BURN')}
              className="p-5 rounded-xl bg-[#0e2220] hover:bg-[#132e2b] border border-emerald-700/70 text-left space-y-2 transition-colors"
            >
              <Flame className="w-6 h-6 text-emerald-400" />
              <h3 className="font-display text-lg font-bold text-emerald-100">Burn the Line Down</h3>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Broadcast Mayor Shenoy’s corrupt flood ledger and hand the dark-web breach dumps to Helpline 1930 so victims recover their credits.
              </p>
            </button>

            <button
              onClick={() => onSelectEnding('THRONE')}
              className="p-5 rounded-xl bg-[#241120] hover:bg-[#30162a] border border-pink-700/70 text-left space-y-2 transition-colors"
            >
              <Crown className="w-6 h-6 text-amber-400" />
              <h3 className="font-display text-lg font-bold text-amber-100">Take the RONA Throne</h3>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Rule Silk Grid from Apex Tower Floor 14 — knowing every credit in your Ledger came from someone else’s leaked life.
              </p>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const gain = preResult && postResult ? postResult.accuracyPct - preResult.accuracyPct : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#090616]/94 p-4">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto bg-[#0e0c1f] border border-cyan-500/35 rounded-xl p-7 space-y-6 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="text-xs font-mono text-emerald-400">
              ENDING: {endingChoice === 'BURN' ? 'LINE BURNED · CREDITS RECOVERED' : 'KINGPIN OF RONA · HEAVY LEDGER'}
            </div>
            <h2 className="font-display text-2xl font-bold text-white mt-1">Inoculation Scorecard</h2>
            <p className="text-sm text-zinc-400">
              You learn the con by running it — and you stay safe because breached data never fools you again.
            </p>
          </div>
          <ShieldCheck className="w-8 h-8 text-emerald-400 shrink-0" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-lg bg-[#141129] border border-zinc-800">
            <div className="text-[11px] text-zinc-400">Pre-Test Baseline</div>
            <div className="font-mono text-xl font-bold text-zinc-200 tabular-nums">
              {preResult ? `${preResult.accuracyPct}%` : 'Skipped'}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-[#141129] border border-zinc-800">
            <div className="text-[11px] text-zinc-400">Post-Test Score</div>
            <div className="font-mono text-xl font-bold text-emerald-400 tabular-nums">
              {postResult ? `${postResult.accuracyPct}%` : 'N/A'}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-[#141129] border border-zinc-800">
            <div className="text-[11px] text-zinc-400">Recognition Gain</div>
            <div className="font-mono text-xl font-bold text-amber-400 tabular-nums">
              {gain !== null ? `${gain >= 0 ? '+' : ''}${gain}%` : 'N/A'}
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-[#141129] border border-zinc-800">
            <div className="text-[11px] text-zinc-400">Mirror Time-to-Spot</div>
            <div className="font-mono text-xl font-bold text-cyan-400 tabular-nums">
              {mirrorStats ? `${mirrorStats.timeSec}s` : 'N/A'}
            </div>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-[#141129] border border-zinc-800 space-y-2 text-xs text-zinc-300">
          <div className="font-semibold text-zinc-100">Active Inoculation Takeaways</div>
          <p>· Breached personal data (order IDs, clinic visits, family names) NEVER proves a caller is official law enforcement.</p>
          <p>· No Indian law (BNSS) permits "Digital Arrest" or remote video-call custody.</p>
          <p>· Golden-Hour Protocol: Disconnect → Preserve Screenshots/Logs → Report at 1930 / cybercrime.gov.in / Chakshu.</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={onExportSummary}
            className="px-4 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold text-sm flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            Export Research JSON
          </button>
          <button
            onClick={onContinueFreeRoam}
            className="flex-1 py-2.5 px-5 rounded-lg bg-pink-600 hover:bg-pink-500 text-white font-semibold text-sm"
          >
            Continue Free-Roam in RONA
          </button>
        </div>
      </div>
    </div>
  );
};
