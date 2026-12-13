import React from 'react';
import {
  CheckCircle2,
  Compass,
  Crown,
  Film,
  Layers,
  Play,
  Shield,
  SkipForward,
  Waves,
  X,
} from 'lucide-react';
import { MISSIONS, MissionId } from '../data/gameData';
import { CampaignBranchState, MoralBranch } from '../game/campaignState';

interface LevelSelectorModalProps {
  open: boolean;
  activeMissionIdx: number;
  completedMissions: MissionId[];
  campaignState: CampaignBranchState;
  onClose: () => void;
  onSelectMission: (idx: number) => void;
  onSkipCurrentLevel: () => void;
  onSetBranch: (branch: MoralBranch) => void;
  onJumpToDamDemo: () => void;
  onReplayPrologue: () => void;
}

const ACT_META: Record<number, { label: string; accent: string }> = {
  1: { label: 'Act I · The Drowned Ward', accent: 'text-cyan-300 border-cyan-400/35 bg-cyan-500/10' },
  2: { label: 'Act II · The Cloudburst Heist', accent: 'text-amber-300 border-amber-400/35 bg-amber-500/10' },
  3: { label: 'Act III · Blood in the Alley', accent: 'text-sky-300 border-sky-400/35 bg-sky-500/10' },
  4: { label: 'Act IV · The Mirror & The Dam', accent: 'text-emerald-300 border-emerald-400/35 bg-emerald-500/10' },
  5: { label: 'Act V · The Last Signal', accent: 'text-rose-300 border-rose-400/35 bg-rose-500/10' },
};

export const LevelSelectorModal: React.FC<LevelSelectorModalProps> = ({
  open,
  activeMissionIdx,
  completedMissions,
  campaignState,
  onClose,
  onSelectMission,
  onSkipCurrentLevel,
  onSetBranch,
  onJumpToDamDemo,
  onReplayPrologue,
}) => {
  if (!open) return null;

  const activeMission = MISSIONS[Math.min(activeMissionIdx, MISSIONS.length - 1)];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-cyan-400/30 bg-slate-950/94 text-slate-100 shadow-[0_24px_90px_rgba(0,0,0,0.85)] overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-gradient-to-r from-slate-900 via-cyan-950/45 to-slate-950 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/15 text-cyan-300">
              <Layers className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-300">
                Playtest Level Navigator · 5 Acts · 10 Missions
              </div>
              <h2 className="text-lg font-extrabold text-white">
                All Levels — Jump &amp; Inspect Every Mission
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onSkipCurrentLevel();
              }}
              className="rounded-xl border border-amber-400/45 bg-amber-500/20 px-3.5 py-2 text-xs font-extrabold text-amber-200 hover:bg-amber-500/35 transition flex items-center gap-1.5"
            >
              <SkipForward className="h-3.5 w-3.5" />
              Skip Current ({activeMission.id}) →
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              aria-label="Close all levels"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Branch Switcher & Quick Playtest Shortcuts */}
        <div className="border-b border-white/10 bg-slate-900/75 px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Act IV &amp; V Branch Preview:
            </span>
            <button
              type="button"
              onClick={() => onSetBranch('robin_hood')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 transition ${
                campaignState.moralBranch === 'robin_hood'
                  ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                  : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Waves className="h-3.5 w-3.5" />
              Branch A: Robin Hood
            </button>
            <button
              type="button"
              onClick={() => onSetBranch('thief')}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 transition ${
                campaignState.moralBranch === 'thief'
                  ? 'border-rose-400 bg-rose-500/25 text-rose-200'
                  : 'border-white/15 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              <Crown className="h-3.5 w-3.5" />
              Branch B: Iron Throne (Thief)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onReplayPrologue();
              }}
              className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/15 flex items-center gap-1.5"
            >
              <Film className="h-3.5 w-3.5 text-cyan-300" />
              2D Prologue
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onJumpToDamDemo();
              }}
              className="rounded-lg border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 flex items-center gap-1.5"
            >
              <Compass className="h-3.5 w-3.5 text-emerald-300" />
              Countryside Flood Dam
            </button>
          </div>
        </div>

        {/* All 10 Missions Grid */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {[1, 2, 3, 4, 5].map((actNum) => {
            const actMissions = MISSIONS.map((m, idx) => ({ m, idx })).filter(
              ({ m }) => m.act === actNum
            );
            const meta = ACT_META[actNum];
            return (
              <div key={actNum} className="space-y-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-md border px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase tracking-wider ${meta.accent}`}
                  >
                    {meta.label}
                  </span>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  {actMissions.map(({ m, idx }) => {
                    const isActive = idx === activeMissionIdx;
                    const isDone = completedMissions.includes(m.id);
                    return (
                      <div
                        key={m.id}
                        className={`rounded-xl border p-4 flex flex-col justify-between gap-3 transition ${
                          isActive
                            ? 'border-cyan-400/60 bg-cyan-950/30 shadow-[0_0_24px_rgba(34,211,238,0.12)]'
                            : isDone
                              ? 'border-emerald-400/30 bg-emerald-950/15'
                              : 'border-white/10 bg-slate-900/70 hover:border-white/25'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-extrabold text-cyan-300">
                                {m.id}
                              </span>
                              <span className="text-sm font-bold text-white">{m.title}</span>
                            </div>
                            {isDone ? (
                              <span className="inline-flex items-center gap-1 text-[10.5px] font-bold text-emerald-300">
                                <CheckCircle2 className="h-3.5 w-3.5" /> Done
                              </span>
                            ) : isActive ? (
                              <span className="rounded bg-cyan-400/20 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-cyan-200">
                                Active
                              </span>
                            ) : null}
                          </div>

                          <p className="text-xs text-slate-300 leading-relaxed">{m.subtitle}</p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400 pt-0.5">
                            <span>Zone: {m.zone}</span>
                            <span>Reward: ₹{m.rewardCash.toLocaleString('en-IN')}</span>
                            {m.id === 'M09' && (
                              <span className="inline-flex items-center gap-1 text-emerald-300">
                                <Shield className="h-3 w-3" /> 1930 Protocol
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectMission(idx);
                          }}
                          className={`w-full rounded-lg py-2 px-3 text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 transition ${
                            isActive
                              ? 'bg-cyan-400 text-slate-950 hover:bg-cyan-300'
                              : 'bg-white/10 text-white hover:bg-cyan-400 hover:text-slate-950'
                          }`}
                        >
                          <Play className="h-3.5 w-3.5" />
                          {isActive ? `Jump to ${m.id} Start` : `Load & Play ${m.id}`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
