import React, { useEffect, useState } from 'react';
import { ShieldAlert, Cpu, CheckCircle2 } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';

interface CyberFreezeModalProps {
  open: boolean;
  topTactics: string[];
  ledgerCount: number;
  cash: number;
  district: string;
  replayMode: boolean;
  onResolved: (frozenLoss: number) => void;
}

const CODES = ['NGR-19', 'CYB-30', 'KAV-88', 'SIG-04', 'TRK-72', 'MLK-51'];

export const CyberFreezeModal: React.FC<CyberFreezeModalProps> = ({
  open,
  topTactics,
  ledgerCount,
  cash,
  district,
  replayMode,
  onResolved,
}) => {
  const [briefing, setBriefing] = useState<string>('Analyzing Nagara Cyber Cell warrant dispatch...');
  const [targetCodes, setTargetCodes] = useState<string[]>([]);
  const [matched, setMatched] = useState<number>(0);

  useEffect(() => {
    if (!open) return;
    soundEngine.playAlarm();
    const shuffled = [...CODES].sort(() => Math.random() - 0.5).slice(0, 3);
    setTargetCodes(shuffled);
    setMatched(0);

    if (replayMode) {
      setBriefing(
        `ACP Raghav's RONA Cyber Task Force froze your mule wallet in ${district}. Pattern signature matched (${topTactics.join(', ') || 'FALSE_URGENCY'}) across ${ledgerCount} burner calls.`
      );
      return;
    }

    fetch('/api/cyber/briefing', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topTactics, ledgerCount, cash, district }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.briefing) {
          setBriefing(data.briefing);
        } else {
          setBriefing(
            `ACP Raghav's RONA Cyber Task Force issued an immediate 1930-style mule freeze in ${district} targeting your recurring tactics (${topTactics.join(', ') || 'AUTHORITY_SPOOF'}).`
          );
        }
      })
      .catch(() => {
        setBriefing(
          `ACP Raghav's RONA Cyber Task Force issued a rapid mule-account freeze after tracing your voice-print in ${district}.`
        );
      });
  }, [open, topTactics, ledgerCount, cash, district, replayMode]);

  if (!open) return null;

  const frozenLoss = Math.round(cash * 0.3);
  const currentNeeded = targetCodes[matched];

  const handleCodeClick = (code: string) => {
    if (code === currentNeeded) {
      soundEngine.playTone(640 + matched * 140, 0.12, 'sine', 0.16);
      const next = matched + 1;
      setMatched(next);
      if (next >= 3) {
        onResolved(frozenLoss);
      }
    } else {
      soundEngine.playAlarm();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4">
      <div className="w-full max-w-xl bg-[#10121c] border border-rose-700 rounded-xl p-6 space-y-5 shadow-2xl">
        <div className="flex items-start gap-3">
          <ShieldAlert className="w-6 h-6 text-rose-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-xl font-bold text-rose-100">
              CYBER CELL ACCOUNT FREEZE — TRACE 100%
            </h2>
            <p className="text-xs text-rose-300 mt-0.5">
              30% of your mule balance (₹{frozenLoss.toLocaleString('en-IN')}) has been locked by rapid freeze protocol.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-lg bg-[#171b29] border border-zinc-800 space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
            <Cpu className="w-3.5 h-3.5" />
            Adaptive Cyber Cell Investigator Briefing
          </div>
          <p className="text-sm text-zinc-200 leading-relaxed">{briefing}</p>
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-300">
              Scramble your burner IMEI to drop Trace: click node{' '}
              <strong className="font-mono text-amber-400">{currentNeeded ?? 'DONE'}</strong>
            </span>
            <span className="font-mono text-emerald-400">{matched} / 3 Cleared</span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {CODES.map((code) => {
              const isCleared = targetCodes.slice(0, matched).includes(code);
              return (
                <button
                  key={code}
                  onClick={() => handleCodeClick(code)}
                  disabled={isCleared}
                  className={`py-3 rounded-lg font-mono text-sm font-bold border transition-colors flex items-center justify-center gap-1.5 ${
                    isCleared
                      ? 'bg-emerald-900/50 border-emerald-600 text-emerald-300'
                      : 'bg-[#181e2e] hover:bg-[#232b42] border-zinc-700 text-zinc-100'
                  }`}
                >
                  {isCleared && <CheckCircle2 className="w-4 h-4" />}
                  {code}
                </button>
              );
            })}
          </div>
        </div>

        <p className="text-[11px] text-zinc-500">
          Educational note: In real life, reporting fraud quickly to Helpline 1930 enables banks and cyber units to freeze mule accounts before funds are cashed out.
        </p>
      </div>
    </div>
  );
};
