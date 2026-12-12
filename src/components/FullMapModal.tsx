import React, { useEffect, useRef } from 'react';
import { X, Navigation, MapPin, Trash2 } from 'lucide-react';
import { LANDMARK_LOCATIONS } from '../data/gameData';
import { WorldTelemetry } from '../game/NagaraWorld';

interface FullMapModalProps {
  open: boolean;
  telemetry: WorldTelemetry;
  onSetWaypoint: (wp: { x: number; z: number; label: string } | null) => void;
  onClose: () => void;
}

export const FullMapModal: React.FC<FullMapModalProps> = ({
  open,
  telemetry,
  onSetWaypoint,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // World span rendered in the interactive full map centered around (0,0) or player if far out
  const centerX = Math.abs(telemetry.x) > 220 ? Math.round(telemetry.x / 60) * 60 : 0;
  const centerZ = Math.abs(telemetry.z) > 220 ? Math.round(telemetry.z / 60) * 60 : 0;
  const worldSpan = 560; // -280..+280m around center

  useEffect(() => {
    if (!open) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const scale = W / worldSpan;
    const toPx = (wx: number, wz: number) => ({
      x: W / 2 + (wx - centerX) * scale,
      y: H / 2 + (wz - centerZ) * scale,
    });

    ctx.fillStyle = '#080d18';
    ctx.fillRect(0, 0, W, H);

    // Flood overlay
    if (telemetry.floodActive) {
      const fl = toPx(centerX, 18);
      ctx.fillStyle = 'rgba(14, 116, 144, 0.22)';
      ctx.fillRect(0, fl.y, W, H - fl.y);
    }

    // 60m Infinite Avenue Grid
    const minX = Math.floor((centerX - worldSpan / 2) / 60) * 60;
    const maxX = Math.ceil((centerX + worldSpan / 2) / 60) * 60;
    const minZ = Math.floor((centerZ - worldSpan / 2) / 60) * 60;
    const maxZ = Math.ceil((centerZ + worldSpan / 2) / 60) * 60;

    // Blocks
    ctx.fillStyle = '#111a2b';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    const bSize = 32 * scale;
    for (let bx = minX + 30; bx <= maxX; bx += 60) {
      for (let bz = minZ + 30; bz <= maxZ; bz += 60) {
        const p = toPx(bx, bz);
        ctx.fillRect(p.x - bSize / 2, p.y - bSize / 2, bSize, bSize);
        ctx.strokeRect(p.x - bSize / 2, p.y - bSize / 2, bSize, bSize);
      }
    }

    // Roads
    ctx.strokeStyle = '#2a384f';
    ctx.lineWidth = Math.max(4, 12 * scale);
    for (let rx = minX; rx <= maxX; rx += 60) {
      const a = toPx(rx, minZ);
      const b = toPx(rx, maxZ);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    for (let rz = minZ; rz <= maxZ; rz += 60) {
      const a = toPx(minX, rz);
      const b = toPx(maxX, rz);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // District labels
    ctx.fillStyle = 'rgba(148, 163, 184, 0.45)';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    [
      { name: 'SILK GRID', x: 0, z: 0 },
      { name: 'KORAMANGALA-9', x: 145, z: -145 },
      { name: 'CIVIC PLAZA', x: -145, z: -145 },
      { name: 'DOCKSIDE', x: 148, z: 145 },
      { name: 'OLD RONA', x: -145, z: 145 },
    ].forEach((d) => {
      const p = toPx(d.x, d.z);
      ctx.fillText(d.name, p.x, p.y - 18);
    });

    // GPS Route
    if (telemetry.gpsRoute && telemetry.gpsRoute.points.length >= 2) {
      ctx.strokeStyle = telemetry.customWaypoint ? '#22d3ee' : '#f59e0b';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      telemetry.gpsRoute.points.forEach((pt, idx) => {
        const m = toPx(pt.x, pt.z);
        if (idx === 0) ctx.moveTo(m.x, m.y);
        else ctx.lineTo(m.x, m.y);
      });
      ctx.stroke();
    }

    // 11 Enterable Landmarks
    LANDMARK_LOCATIONS.forEach((lm) => {
      const p = toPx(lm.x, lm.z);
      ctx.fillStyle = lm.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(lm.shortName, p.x, p.y + 15);
    });

    // Active Mission / Custom Beacon
    if (telemetry.beaconPos) {
      const bp = toPx(telemetry.beaconPos.x, telemetry.beaconPos.z);
      ctx.strokeStyle = telemetry.customWaypoint ? '#22d3ee' : '#f59e0b';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(bp.x, bp.y, 10, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Player Marker
    const pp = toPx(telemetry.x, telemetry.z);
    ctx.save();
    ctx.translate(pp.x, pp.y);
    ctx.rotate(-telemetry.heading + Math.PI);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(6, 7);
    ctx.lineTo(0, 3);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }, [open, telemetry, centerX, centerZ]);

  if (!open) return null;

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const py = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const scale = canvas.width / worldSpan;
    const wx = Math.round(centerX + (px - canvas.width / 2) / scale);
    const wz = Math.round(centerZ + (py - canvas.height / 2) / scale);
    onSetWaypoint({ x: wx, z: wz, label: `Custom Pin (${wx}, ${wz})` });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-4xl rounded-xl bg-[#0a101d] border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[88vh] text-white">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-[#0e1628]">
          <div className="flex items-center gap-2.5">
            <Navigation className="w-4 h-4 text-cyan-400" />
            <div>
              <div className="font-display text-sm font-bold tracking-wide text-white uppercase">
                Rona City GPS Map
              </div>
              <div className="text-xs text-slate-400">
                Click anywhere or select a location to plot a live GPS route
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {telemetry.customWaypoint && (
              <button
                onClick={() => onSetWaypoint(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-rose-950 border border-slate-700 text-slate-200 text-xs font-medium flex items-center gap-1.5 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-400" /> Clear Pin
              </button>
            )}
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
              aria-label="Close map"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1fr_270px] flex-1 overflow-hidden">
          <div className="flex items-center justify-center p-5 bg-[#060a12]">
            <canvas
              ref={canvasRef}
              width={520}
              height={520}
              onClick={handleCanvasClick}
              className="w-full max-w-[520px] aspect-square rounded-lg border border-slate-700 cursor-crosshair"
            />
          </div>

          <div className="border-l border-slate-800 p-4 overflow-y-auto space-y-2 bg-[#0c1322]">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-1.5">
              11 Enterable Locations
            </div>
            {LANDMARK_LOCATIONS.map((lm) => {
              const dist = Math.round(Math.hypot(lm.x - telemetry.x, lm.z - telemetry.z));
              return (
                <button
                  key={lm.id}
                  onClick={() => {
                    onSetWaypoint({ x: lm.x, z: lm.z, label: lm.name });
                    onClose();
                  }}
                  className="w-full text-left rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/60 p-2.5 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white flex items-center gap-1.5 truncate">
                      <MapPin className="w-3 h-3 shrink-0" style={{ color: lm.color }} />
                      {lm.shortName}
                    </span>
                    <span className="text-[11px] font-mono text-cyan-400 tabular-nums shrink-0">{dist} m</span>
                  </div>
                  <div className="text-[10.5px] text-slate-400 truncate mt-0.5">{lm.district}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
