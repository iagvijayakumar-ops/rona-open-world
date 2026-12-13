import React from 'react';
import { BookOpen, X } from 'lucide-react';
import { LedgerEntry } from '../data/gameData';

interface LedgerModalProps {
  open: boolean;
  onClose: () => void;
  entries: LedgerEntry[];
  cash: number;
  rep: number;
  trace: number;
  territoryCount: number;
  alignment?: number;
}

export const LedgerModal: React.FC<LedgerModalProps> = ({
  open,
  onClose,
  entries,
  cash,
  rep,
  trace,
  territoryCount,
  alignment = -15,
}) => {
  if (!open) return null;

  const totalTaken = entries.reduce((sum, e) => sum + e.cashDelta, 0);
  const hookedCount = entries.filter((e) => e.outcome === 'HOOKED').length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[86vh] flex flex-col bg-[#0a101d] border border-slate-700 rounded-xl shadow-2xl overflow-hidden text-white">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-[#0e1628]">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-display text-base font-bold text-white uppercase tracking-wide">
                The Ledger of Consequences
              </h2>
              <p className="text-xs text-slate-400">
                Every call leaves a human mark — and a footprint the Cyber Cell reads.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            aria-label="Close ledger"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary Metrics Row */}
        <div className="grid grid-cols-4 gap-4 px-5 py-3.5 border-b border-slate-800 bg-[#0c1322] text-sm">
          <div>
            <div className="text-[10.5px] font-mono uppercase text-slate-400">Mule Balance</div>
            <div className="font-mono font-bold text-emerald-400 tabular-nums">₹{cash.toLocaleString('en-IN')}</div>
          </div>
          <div>
            <div className="text-[10.5px] font-mono uppercase text-slate-400">Victims Hooked</div>
            <div className="font-mono font-bold text-amber-400 tabular-nums">{hookedCount} / {entries.length}</div>
          </div>
          <div>
            <div className="text-[10.5px] font-mono uppercase text-slate-400">Territory / Rep</div>
            <div className="font-mono font-bold text-cyan-400 tabular-nums">{territoryCount} Blocks · {rep} Rep</div>
          </div>
          <div>
            <div className="text-[10.5px] font-mono uppercase text-slate-400">Cyber Cell Trace</div>
            <div className="font-mono font-bold text-rose-400 tabular-nums">{trace}%</div>
          </div>
        </div>

        {/* Entries List */}
        <div className="flex-1 overflow-y-auto p-5 space-y-3">
          {entries.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-sm text-slate-200 font-medium">No calls recorded yet.</p>
              <p className="text-xs text-slate-400">
                Open Cyber-Deck (Tab) to run The Line. Every outcome and aftermath will be documented here.
              </p>
            </div>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.id}
                className="p-4 rounded-lg bg-slate-900/90 border border-slate-800 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-white flex flex-wrap items-center gap-2">
                    <span>
                      {entry.markName}, {entry.markAge} · <span className="text-slate-400 font-normal">{entry.occupation}</span>
                    </span>
                    {entry.moralCategory && (
                      <span
                        className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                          entry.moralCategory === 'corrupt'
                            ? 'bg-amber-950/60 border-amber-500/40 text-amber-300'
                            : 'bg-sky-950/60 border-sky-500/40 text-sky-300'
                        }`}
                      >
                        {entry.moralCategory === 'corrupt' ? 'Corrupt Profiteer' : 'Sympathetic Civilian'}
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-mono tabular-nums">
                    <span
                      className={
                        entry.outcome === 'SPARED'
                          ? 'text-cyan-300 font-semibold'
                          : entry.outcome === 'HOOKED'
                            ? 'text-emerald-400 font-semibold'
                            : entry.outcome === 'REPORTED'
                              ? 'text-rose-400 font-semibold'
                              : 'text-amber-300 font-semibold'
                      }
                    >
                      {entry.outcome === 'SPARED'
                        ? 'Spared (+12 Robin Hood)'
                        : entry.outcome === 'HOOKED'
                          ? `Lost ₹${entry.cashDelta.toLocaleString('en-IN')}`
                          : entry.outcome === 'REPORTED'
                            ? 'Reported to 1930'
                            : 'Verified & Hung Up'}
                    </span>
                    <span className="text-slate-500 ml-2">{entry.timestamp}</span>
                  </div>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{entry.aftermath}</p>
                {entry.tacticsUsed.length > 0 && (
                  <p className="text-[11px] font-mono text-cyan-400/80">
                    Patterns logged: {entry.tacticsUsed.join(' · ')}
                  </p>
                )}
              </div>
            ))
          )}
        </div>

        <div className="px-6 py-3 border-t border-white/15 bg-white/4 flex flex-wrap items-center justify-between gap-2 text-xs text-white/60 tabular-nums">
          <span>
            Total extracted: ₹{totalTaken.toLocaleString('en-IN')} · Alignment:{' '}
            <strong className={alignment > 25 ? 'text-amber-300' : alignment < -25 ? 'text-rose-300' : 'text-cyan-300'}>
              {alignment >= 0 ? `+${alignment}` : alignment}
            </strong>
          </span>
          <span>Real fraud harms real people · Report at 1930 / cybercrime.gov.in</span>
        </div>
      </div>
    </div>
  );
};
