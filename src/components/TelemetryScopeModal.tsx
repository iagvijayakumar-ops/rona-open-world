import React from 'react';
import { Activity, Download, X } from 'lucide-react';
import { TelemetryLogRow } from '../data/gameData';
import { WorldTelemetry } from '../game/NagaraWorld';

interface TelemetryScopeModalProps {
  open: boolean;
  onClose: () => void;
  telemetry: WorldTelemetry;
  aiConfigured: boolean;
  aiModel: string;
  replayMode: boolean;
  onToggleReplayMode: () => void;
  logs: TelemetryLogRow[];
  participantId: string;
}

export const TelemetryScopeModal: React.FC<TelemetryScopeModalProps> = ({
  open,
  onClose,
  telemetry,
  aiConfigured,
  aiModel,
  replayMode,
  onToggleReplayMode,
  logs,
  participantId,
}) => {
  if (!open) return null;

  const latencies = logs.map((l) => l.latencyMs).filter((n): n is number => typeof n === 'number' && n > 0);
  const avgLatency = latencies.length > 0 ? Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length) : null;
  const lastLatency = latencies.length > 0 ? latencies[latencies.length - 1] : null;

  const exportCsv = () => {
    const header = 'participant_id,time_sec,event,tactic,latency_ms,mode,detail';
    const rows = logs.map((l) =>
      [
        participantId,
        l.timeSec,
        l.event,
        l.tactic ?? '',
        l.latencyMs ?? '',
        l.mode,
        `"${(l.detail ?? '').replace(/"/g, '""')}"`,
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `signal_zero_session_${participantId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed top-16 right-4 z-30 w-96 max-w-[92vw] bg-[#0b0f18] border border-zinc-700 rounded-xl shadow-2xl p-4 space-y-3 text-xs">
      <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-sky-400" />
          <span className="font-display font-bold text-sm text-zinc-100">F9 Measured Telemetry</span>
        </div>
        <button onClick={onClose} className="p-1 text-zinc-400 hover:text-white" aria-label="Close telemetry">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-1.5 font-mono">
        <div className="flex justify-between gap-2">
          <span className="text-zinc-400">Measured FPS / Frame</span>
          <span className="text-emerald-400 font-semibold tabular-nums">
            {telemetry.fps} FPS · {telemetry.frameTimeMs} ms
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-zinc-400">Quality Profile</span>
          <span className="text-cyan-300 uppercase">{telemetry.qualityProfile}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-zinc-400">Draw Calls / Tris</span>
          <span className="text-zinc-200 tabular-nums">
            {telemetry.drawCalls} / {telemetry.triangles.toLocaleString()}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-zinc-400">GPU Geos / Textures</span>
          <span className="text-zinc-200 tabular-nums">
            {telemetry.gpuGeometries} / {telemetry.gpuTextures}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-zinc-400">Chunks (Act/Built/Disp)</span>
          <span className="text-zinc-200 tabular-nums">
            {telemetry.activeChunkCoords.streamedCount ?? 0} / {telemetry.activeChunkCoords.builtTotal ?? 0} /{' '}
            {telemetry.activeChunkCoords.disposedTotal ?? 0}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-zinc-400">Police AI / LOS</span>
          <span className="text-zinc-200 uppercase">
            {telemetry.policeState} ({telemetry.policeHasLos ? 'LOS' : 'NO LOS'})
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-zinc-400">WebGL Path</span>
          <span className="text-zinc-200">{telemetry.isSoftwareGl ? 'Software WebGL' : 'Hardware GPU'}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-zinc-400">Renderer</span>
          <span className="text-zinc-300 truncate max-w-[210px]" title={telemetry.gpuRenderer}>
            {telemetry.gpuRenderer}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-zinc-400">AI Runtime</span>
          <span className={replayMode ? 'text-amber-400' : aiConfigured ? 'text-sky-400' : 'text-rose-400'}>
            {replayMode ? 'REPLAY (Scripted)' : aiConfigured ? `LIVE (${aiModel})` : 'LIVE (No Key)'}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-zinc-400">Last / Avg Turn Latency</span>
          <span className="text-zinc-200 tabular-nums">
            {lastLatency !== null ? `${lastLatency} ms` : 'N/A'} / {avgLatency !== null ? `${avgLatency} ms` : 'N/A'}
          </span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-zinc-400">Anonymous Session ID</span>
          <span className="text-zinc-300">{participantId}</span>
        </div>
        <div className="flex justify-between gap-2">
          <span className="text-zinc-400">Events Logged</span>
          <span className="text-zinc-200 tabular-nums">{logs.length}</span>
        </div>
      </div>

      <div className="pt-2 border-t border-zinc-800 flex items-center gap-2">
        <button
          onClick={onToggleReplayMode}
          className={`flex-1 py-2 px-3 rounded-lg font-semibold transition-colors ${
            replayMode
              ? 'bg-amber-500 text-zinc-950 hover:bg-amber-400'
              : 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700'
          }`}
        >
          {replayMode ? 'Switch to Live AI' : 'Switch to Replay Mode'}
        </button>
        <button
          onClick={exportCsv}
          className="py-2 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold flex items-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" />
          CSV
        </button>
      </div>
    </div>
  );
};
