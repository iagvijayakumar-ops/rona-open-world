import React, { useEffect, useRef } from 'react';
import {
  ArrowUp,
  CornerUpLeft,
  CornerUpRight,
  RotateCcw,
  Flag,
  ZoomIn,
  Map as MapIcon,
} from 'lucide-react';
import { WorldTelemetry } from '../game/NagaraWorld';
import { LANDMARK_LOCATIONS } from '../data/gameData';

interface MinimapCanvasProps {
  telemetry: WorldTelemetry;
  zoomLevel?: number;
  onChangeZoom?: (next: number) => void;
  onOpenFullMap?: () => void;
}

const ZOOM_SCALES = [0.22, 0.34, 0.5];
const ZOOM_LABELS = ['1×', '2×', '3×'];

function formatDistanceMetric(meters: number): string {
  if (meters >= 1000) {
    return `${(meters / 1000).toFixed(1)} km`;
  }
  return `${Math.max(0, Math.round(meters))} m`;
}

export const MinimapCanvas: React.FC<MinimapCanvasProps> = ({
  telemetry,
  zoomLevel = 1,
  onChangeZoom,
  onOpenFullMap,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssW = 196;
    const cssH = 156;
    if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
      canvas.width = cssW * dpr;
      canvas.height = cssH * dpr;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const halfW = cssW / 2;
    const halfH = cssH / 2;
    const scale = ZOOM_SCALES[zoomLevel] ?? 0.34;

    // Solid dark slate radar canvas
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, cssW, cssH);

    if (telemetry.interiorId !== 'EXTERIOR') {
      // Crisp indoor blueprint radar
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(24, 24, cssW - 48, cssH - 48);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(24, 24, cssW - 48, cssH - 48);

      // Exit threshold highlight
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(halfW - 14, cssH - 24);
      ctx.lineTo(halfW + 14, cssH - 24);
      ctx.stroke();

      ctx.fillStyle = '#38bdf8';
      ctx.font = '600 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText('INDOOR FLOORPLAN', halfW, 15);

      // Player dot centered
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(halfW, halfH, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      return;
    }

    ctx.save();
    ctx.translate(halfW, halfH);
    ctx.rotate(telemetry.heading - Math.PI);

    const toRel = (wx: number, wz: number) => ({
      x: (wx - telemetry.x) * scale,
      y: (wz - telemetry.z) * scale,
    });

    // Monsoon floodwater zone tint
    if (telemetry.floodActive) {
      const fl = toRel(telemetry.x, 18);
      ctx.fillStyle = 'rgba(14, 116, 144, 0.28)';
      ctx.fillRect(-cssW * 2, fl.y, cssW * 4, cssH * 4);
    }

    // Dynamic infinite 60m avenue grid centered on player
    const span = Math.ceil((Math.max(cssW, cssH) / scale) * 0.9 / 60) * 60 + 60;
    const minXRoad = Math.floor((telemetry.x - span) / 60) * 60;
    const maxXRoad = Math.ceil((telemetry.x + span) / 60) * 60;
    const minZRoad = Math.floor((telemetry.z - span) / 60) * 60;
    const maxZRoad = Math.ceil((telemetry.z + span) / 60) * 60;

    // Building footprints
    ctx.fillStyle = '#11192b';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 0.8;
    const bSize = 30 * scale;
    for (let bx = minXRoad + 30; bx <= maxXRoad; bx += 60) {
      for (let bz = minZRoad + 30; bz <= maxZRoad; bz += 60) {
        const p = toRel(bx, bz);
        if (Math.abs(p.x) > cssW || Math.abs(p.y) > cssH) continue;
        ctx.fillRect(p.x - bSize * 0.5, p.y - bSize * 0.5, bSize, bSize);
        ctx.strokeRect(p.x - bSize * 0.5, p.y - bSize * 0.5, bSize, bSize);
      }
    }

    // Avenues & streets
    ctx.strokeStyle = '#2c3b55';
    ctx.lineWidth = Math.max(3, 10 * scale);
    for (let rx = minXRoad; rx <= maxXRoad; rx += 60) {
      const a = toRel(rx, minZRoad);
      const b = toRel(rx, maxZRoad);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    for (let rz = minZRoad; rz <= maxZRoad; rz += 60) {
      const a = toRel(minXRoad, rz);
      const b = toRel(maxXRoad, rz);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // Active GPS route polyline
    if (telemetry.gpsRoute && telemetry.gpsRoute.points.length >= 2) {
      ctx.save();
      ctx.strokeStyle = telemetry.customWaypoint ? '#22d3ee' : '#f59e0b';
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      telemetry.gpsRoute.points.forEach((pt, idx) => {
        const m = toRel(pt.x, pt.z);
        if (idx === 0) ctx.moveTo(m.x, m.y);
        else ctx.lineTo(m.x, m.y);
      });
      ctx.stroke();
      ctx.restore();
    }

    // 11 Enterable Landmarks
    LANDMARK_LOCATIONS.forEach((lm) => {
      const p = toRel(lm.x, lm.z);
      if (Math.abs(p.x) > halfW + 10 || Math.abs(p.y) > halfH + 10) return;
      ctx.fillStyle = lm.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.8, 0, Math.PI * 2);
      ctx.fill();
    });

    // STF Police Units
    const flash = Math.floor(Date.now() / 220) % 2 === 0;
    telemetry.policePositions.forEach((cop) => {
      const p = toRel(cop.x, cop.z);
      if (Math.abs(p.x) > halfW + 8 || Math.abs(p.y) > halfH + 8) return;
      ctx.fillStyle =
        telemetry.heat > 0
          ? flash
            ? '#ef4444'
            : '#3b82f6'
          : '#60a5fa';
      ctx.beginPath();
      ctx.arc(p.x, p.y, telemetry.heat > 0 ? 3.5 : 2.3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Mission / Custom Destination Marker (clamped to minimap border)
    if (telemetry.beaconPos) {
      const raw = toRel(telemetry.beaconPos.x, telemetry.beaconPos.z);
      const bx = Math.max(-halfW + 10, Math.min(halfW - 10, raw.x));
      const by = Math.max(-halfH + 10, Math.min(halfH - 10, raw.y));

      ctx.fillStyle = telemetry.customWaypoint ? '#22d3ee' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(bx, by, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Rotating North Pill
    const northDist = Math.min(halfW, halfH) - 12;
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -northDist, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.font = '700 9px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', 0, -northDist + 0.5);

    ctx.restore();

    // Player heading chevron centered
    ctx.save();
    ctx.translate(halfW, halfH);
    ctx.fillStyle = '#22d3ee';
    ctx.strokeStyle = '#082f49';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 5.5);
    ctx.lineTo(0, 2.5);
    ctx.lineTo(-5, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }, [telemetry, zoomLevel]);

  const maneuver = telemetry.gpsRoute?.maneuver ?? null;
  const distMeters = telemetry.gpsRoute?.totalDistM ?? telemetry.distanceToBeacon ?? null;

  const directionText = (() => {
    if (telemetry.interiorId !== 'EXTERIOR') {
      return 'Inside Building · [E] Exit';
    }
    if (!maneuver && distMeters === null) {
      return 'Free Roam · RONA Grid';
    }
    const label =
      maneuver === 'left'
        ? 'Turn Left'
        : maneuver === 'right'
          ? 'Turn Right'
          : maneuver === 'uturn'
            ? 'Make U-Turn'
            : maneuver === 'arrive'
              ? 'Destination Reached'
              : 'Continue Straight';
    if (distMeters !== null && maneuver !== 'arrive') {
      return `${label} · ${formatDistanceMetric(distMeters)}`;
    }
    return label;
  })();

  const renderDirectionIcon = () => {
    if (telemetry.interiorId !== 'EXTERIOR') return null;
    if (maneuver === 'left') return <CornerUpLeft className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
    if (maneuver === 'right') return <CornerUpRight className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
    if (maneuver === 'uturn') return <RotateCcw className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
    if (maneuver === 'arrive') return <Flag className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
    return <ArrowUp className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
  };

  return (
    <div className="w-[200px] rounded-xl bg-[#090d16]/95 border border-slate-700/90 shadow-xl overflow-hidden select-none">
      {/* Minimap Top Header */}
      <div className="px-2.5 py-1.5 bg-[#0f1626] border-b border-slate-800 flex items-center justify-between text-[10px]">
        <span className="font-mono font-semibold text-cyan-400 tracking-wider uppercase truncate">
          GPS RADAR
        </span>
        <div className="flex items-center gap-1">
          {onChangeZoom && (
            <button
              type="button"
              onClick={() => onChangeZoom((zoomLevel + 1) % 3)}
              className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-mono text-[9.5px] flex items-center gap-0.5 transition-colors"
              title="Cycle Radar Zoom (Z)"
            >
              <ZoomIn className="w-2.5 h-2.5 text-cyan-400" />
              {ZOOM_LABELS[zoomLevel] ?? '2×'}
            </button>
          )}
          {onOpenFullMap && (
            <button
              type="button"
              onClick={onOpenFullMap}
              className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-mono text-[9.5px] flex items-center gap-0.5 transition-colors"
              title="Open Full City Map (M)"
            >
              <MapIcon className="w-2.5 h-2.5 text-amber-400" />M
            </button>
          )}
        </div>
      </div>

      {/* Live Rotating Radar Canvas */}
      <button
        type="button"
        onClick={onOpenFullMap}
        className="block w-full cursor-pointer focus-visible:outline-none"
        title="Click to open Full City Map (M)"
      >
        <canvas ref={canvasRef} className="block w-[196px] h-[156px] mx-auto" />
      </button>

      {/* Turn-by-Turn GPS Readout */}
      <div className="px-2.5 py-1.5 bg-[#0d1424] border-t border-slate-800 flex items-center gap-1.5 text-[11px] font-medium text-slate-100">
        {renderDirectionIcon()}
        <span className="truncate tabular-nums">{directionText}</span>
      </div>
    </div>
  );
};
