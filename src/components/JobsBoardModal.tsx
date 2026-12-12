import React, { useState } from 'react';
import {
  Briefcase,
  X,
  RefreshCw,
  Clock,
  MapPin,
  Waves,
  Car,
  Shield,
  Cpu,
  Search,
  Zap,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import {
  ActiveJobState,
  JobCategory,
  RepeatableJob,
  WorldEventAlert,
} from '../game/jobSystem';
import { InteriorId, LANDMARK_LOCATIONS, MISSIONS, MissionId } from '../data/gameData';

interface JobsBoardModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: 'contracts' | 'story';
  jobs: RepeatableJob[];
  activeJob: ActiveJobState | null;
  activeWorldEvent: WorldEventAlert | null;
  completedJobsCount: number;
  districtTrust: number;
  floodStage: number;
  floodStageLabel: string;
  activeMissionIdx: number;
  completedMissions: MissionId[];
  onAcceptJob: (job: RepeatableJob) => void;
  onCancelJob: () => void;
  onRefreshJobs: () => void;
  onTrackWorldEvent: () => void;
  onSelectMission: (idx: number) => void;
  onEnterInterior: (id: InteriorId) => void;
  onStartCutscene: (id: 'INTRO' | 'B_BETRAYAL') => void;
  onOpenFinale: () => void;
}

const CATEGORY_META: Record<
  JobCategory,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  detective: { label: 'Detective', icon: Search },
  driving: { label: 'Driving', icon: Car },
  street: { label: 'Street', icon: Zap },
  cyber: { label: 'Cyber Audit', icon: Cpu },
  flood: { label: 'Flood Relief', icon: Waves },
  informant: { label: 'Informant', icon: Shield },
};

export const JobsBoardModal: React.FC<JobsBoardModalProps> = ({
  open,
  onClose,
  initialTab = 'contracts',
  jobs,
  activeJob,
  activeWorldEvent,
  completedJobsCount,
  districtTrust,
  floodStage,
  floodStageLabel,
  activeMissionIdx,
  completedMissions,
  onAcceptJob,
  onCancelJob,
  onRefreshJobs,
  onTrackWorldEvent,
  onSelectMission,
  onEnterInterior,
  onStartCutscene,
  onOpenFinale,
}) => {
  const [tab, setTab] = useState<'contracts' | 'story'>(initialTab);
  const [filterCat, setFilterCat] = useState<JobCategory | 'all'>('all');

  if (!open) return null;

  const filteredJobs =
    filterCat === 'all' ? jobs : jobs.filter((j) => j.category === filterCat);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[86vh] flex flex-col liquid-glass-modal rounded-[28px] overflow-hidden text-white animate-glass-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/15 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/14 border border-white/26 flex items-center justify-center">
              <Briefcase className="w-4.5 h-4.5 text-white" />
            </div>
            <div>
              <h2 className="text-[18px] font-semibold tracking-tight leading-tight">
                RONA Dispatch &amp; Job Board
              </h2>
              <p className="text-[12px] text-white/65 mt-0.5">
                Completed Contracts: {completedJobsCount} · District Trust: {districtTrust}% · Weather: Stage {floodStage} ({floodStageLabel})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/85 transition-colors"
            aria-label="Close job board"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top Switcher */}
        <div className="px-6 pt-3 pb-2 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="inline-flex p-1 rounded-full bg-white/8 border border-white/16">
            <button
              type="button"
              onClick={() => setTab('contracts')}
              className={`px-4 py-1.5 rounded-full text-[12.5px] font-medium transition-all ${
                tab === 'contracts'
                  ? 'bg-white/24 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              Repeatable Contracts ({jobs.length})
            </button>
            <button
              type="button"
              onClick={() => setTab('story')}
              className={`px-4 py-1.5 rounded-full text-[12.5px] font-medium transition-all ${
                tab === 'story'
                  ? 'bg-white/24 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              Story Campaign &amp; Interiors
            </button>
          </div>

          {tab === 'contracts' && (
            <button
              type="button"
              onClick={onRefreshJobs}
              className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/18 border border-white/18 text-[12px] font-medium flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh Leads
            </button>
          )}
        </div>

        {/* Body */}
        <div className="px-6 pb-6 pt-2 overflow-y-auto space-y-4 flex-1">
          {tab === 'contracts' && (
            <>
              {/* Active Contract Banner */}
              {activeJob && (
                <div className="p-4 rounded-[20px] bg-white/16 border border-white/35 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-[11px] uppercase tracking-wider text-white/75 font-semibold">
                      Active Contract · {activeJob.job.district}
                    </div>
                    <div className="text-[15px] font-semibold text-white">
                      {activeJob.job.title}
                    </div>
                    <div className="text-[12.5px] text-white/80">
                      {activeJob.phase === 'pickup'
                        ? 'Reach pickup marker on radar [E]'
                        : activeJob.job.objectivePrompt}{' '}
                      · <span className="tabular-nums font-medium">{Math.ceil(activeJob.timeRemainingSec)}s left</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-semibold tabular-nums px-3 py-1.5 rounded-full bg-white/15">
                      ₹{activeJob.job.rewardCash.toLocaleString('en-IN')}
                    </span>
                    <button
                      type="button"
                      onClick={onCancelJob}
                      className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-[12px] flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Abandon
                    </button>
                  </div>
                </div>
              )}

              {/* Live Random World Event Card */}
              {activeWorldEvent && !activeJob && (
                <div className="p-3.5 rounded-[18px] bg-white/12 border border-white/30 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[11px] uppercase tracking-wider text-white/70 font-semibold">
                      Live Street Alert · {activeWorldEvent.district}
                    </div>
                    <div className="text-[14px] font-semibold text-white">
                      {activeWorldEvent.title}
                    </div>
                    <div className="text-[12px] text-white/75 mt-0.5">
                      {activeWorldEvent.detail}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onTrackWorldEvent();
                      onClose();
                    }}
                    className="px-3.5 py-2 rounded-full bg-white/22 hover:bg-white/30 border border-white/35 text-[12px] font-medium shrink-0"
                  >
                    Pin GPS
                  </button>
                </div>
              )}

              {/* Category Filters */}
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setFilterCat('all')}
                  className={`px-3 py-1 rounded-full text-[11.5px] font-medium border transition-colors ${
                    filterCat === 'all'
                      ? 'bg-white/24 border-white/45 text-white'
                      : 'bg-white/7 border-white/15 text-white/70 hover:text-white'
                  }`}
                >
                  All
                </button>
                {(Object.keys(CATEGORY_META) as JobCategory[]).map((cat) => {
                  const Meta = CATEGORY_META[cat];
                  const Icon = Meta.icon;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFilterCat(cat)}
                      className={`px-3 py-1 rounded-full text-[11.5px] font-medium border flex items-center gap-1.5 transition-colors ${
                        filterCat === cat
                          ? 'bg-white/24 border-white/45 text-white'
                          : 'bg-white/7 border-white/15 text-white/70 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3 h-3" /> {Meta.label}
                    </button>
                  );
                })}
              </div>

              {/* Contract List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredJobs.map((job) => {
                  const Meta = CATEGORY_META[job.category];
                  const Icon = Meta.icon;
                  const isCurrent = activeJob?.job.id === job.id;
                  return (
                    <div
                      key={job.id}
                      className="p-4 rounded-[20px] liquid-glass-card flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-white/70">
                          <span className="flex items-center gap-1 font-medium text-white/85">
                            <Icon className="w-3.5 h-3.5" /> {Meta.label}
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-white/12 border border-white/18">
                            {job.difficulty}
                          </span>
                        </div>
                        <div className="text-[14.5px] font-semibold text-white leading-snug">
                          {job.title}
                        </div>
                        <div className="text-[12px] text-white/70 leading-relaxed">
                          {job.description}
                        </div>
                      </div>

                      <div className="pt-2.5 border-t border-white/12 flex items-center justify-between gap-2">
                        <div className="space-y-0.5">
                          <div className="text-[14px] font-semibold tabular-nums text-white">
                            ₹{job.rewardCash.toLocaleString('en-IN')}
                            <span className="text-[11px] font-normal text-white/65 ml-1.5">
                              +{job.rewardRep} Rep
                            </span>
                          </div>
                          <div className="text-[11px] text-white/60 flex items-center gap-2">
                            <span className="flex items-center gap-0.5">
                              <MapPin className="w-3 h-3" /> {job.district}
                            </span>
                            <span className="flex items-center gap-0.5">
                              <Clock className="w-3 h-3" /> {job.timeLimitSec}s
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={isCurrent}
                          onClick={() => {
                            onAcceptJob(job);
                            onClose();
                          }}
                          className={`px-3.5 py-2 rounded-full text-[12px] font-semibold border transition-all ${
                            isCurrent
                              ? 'bg-white/15 border-white/25 text-white/60 cursor-default'
                              : 'bg-white/22 hover:bg-white/32 border-white/38 text-white'
                          }`}
                        >
                          {isCurrent ? 'Active' : 'Accept'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'story' && (
            <>
              <div>
                <div className="text-[11px] font-medium uppercase tracking-wider text-white/60 mb-2">
                  Enterable 3D Interiors (11)
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
                  {LANDMARK_LOCATIONS.map((loc) => (
                    <button
                      key={loc.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onEnterInterior(loc.id);
                      }}
                      className="p-2.5 rounded-[14px] liquid-glass-card text-left"
                    >
                      <div className="text-xs font-medium text-white truncate">
                        {loc.shortName}
                      </div>
                      <div className="text-[10.5px] text-white/60 truncate">
                        {loc.district}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-medium uppercase tracking-wider text-white/60">
                  Story Campaign (M01–M08)
                </div>
                {MISSIONS.map((m, idx) => {
                  const done = completedMissions.includes(m.id);
                  const active = idx === activeMissionIdx;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onSelectMission(idx)}
                      className={`w-full text-left p-3.5 rounded-[18px] border transition-colors flex items-center justify-between gap-4 ${
                        active
                          ? 'bg-white/20 border-white/40'
                          : 'bg-white/8 border-white/15 hover:bg-white/14'
                      }`}
                    >
                      <div>
                        <div className="text-sm font-semibold text-white flex items-center gap-1.5">
                          {done && <CheckCircle2 className="w-3.5 h-3.5 text-white" />}
                          <span>
                            {m.code}. {m.title}
                          </span>
                          <span className="text-xs font-normal text-white/60">
                            · {m.zone}
                          </span>
                        </div>
                        <div className="text-xs text-white/70 mt-0.5">{m.subtitle}</div>
                      </div>
                      <div className="text-right text-xs shrink-0 tabular-nums">
                        <div className="text-white/90 font-medium">
                          {done ? 'Complete' : active ? 'Active' : 'Play'}
                        </div>
                        {m.rewardCash > 0 && (
                          <div className="text-white/65">
                            ₹{m.rewardCash.toLocaleString('en-IN')}
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onStartCutscene('INTRO')}
                    className="text-white/80 hover:text-white font-medium"
                  >
                    Replay Opening Cinematic
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartCutscene('B_BETRAYAL')}
                    className="text-white/80 hover:text-white font-medium"
                  >
                    Replay STF Breach
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenFinale();
                  }}
                  className="text-white font-medium hover:underline"
                >
                  Finale &amp; Scorecard
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
