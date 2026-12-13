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
import { CAMPAIGN_COORDS } from '../game/skyAndEnvironment';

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
    const size = 188;
    const radius = size / 2;
    if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
      canvas.width = size * dpr;
      canvas.height = size * dpr;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, size, size);

    const scale = ZOOM_SCALES[zoomLevel] ?? 0.34;
    const nowSec = performance.now() * 0.001;

    // Circular radar clip
    ctx.save();
    ctx.beginPath();
    ctx.arc(radius, radius, radius - 2, 0, Math.PI * 2);
    ctx.clip();

    // Deep translucent slate-indigo radar backing
    const bgGrad = ctx.createRadialGradient(radius, radius - 24, 14, radius, radius, radius);
    bgGrad.addColorStop(0, 'rgba(14, 24, 44, 0.92)');
    bgGrad.addColorStop(1, 'rgba(5, 9, 18, 0.96)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    if (telemetry.interiorId !== 'EXTERIOR') {
      // Crisp indoor blueprint radar centered inside circle
      const rx = 30;
      const ry = 36;
      const rw = size - 60;
      const rh = size - 72;
      ctx.strokeStyle =
        telemetry.pumpStealthState === 'investigating'
          ? 'rgba(245, 158, 11, 0.9)'
          : 'rgba(56, 189, 248, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(rx, ry, rw, rh);

      // Exit threshold highlight
      ctx.strokeStyle = telemetry.interiorId === 'APEX_FLOOR14' ? '#ef4444' : '#10b981';
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (telemetry.interiorId === 'APEX_FLOOR14') {
        ctx.moveTo(rx + rw, ry + rh * 0.58);
        ctx.lineTo(rx + rw, ry + rh * 0.82);
      } else {
        ctx.moveTo(radius - 14, ry + rh);
        ctx.lineTo(radius + 14, ry + rh);
      }
      ctx.stroke();

      ctx.fillStyle = telemetry.pumpStealthState === 'investigating' ? '#fbbf24' : '#38bdf8';
      ctx.font = '700 8.5px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        telemetry.interiorId === 'PUMP_HOUSE'
          ? telemetry.pumpStealthState === 'investigating'
            ? `ALERT ${telemetry.pumpInvestigateTimer.toFixed(0)}s`
            : 'PUMP HOUSE'
          : 'INTERIOR',
        radius,
        26
      );

      if (
        telemetry.interiorId === 'PUMP_HOUSE' &&
        telemetry.guardCones &&
        telemetry.guardCones.length > 0
      ) {
        const mapLocal = (lx: number, lz: number) => ({
          x: rx + ((lx + 9) / 18) * rw,
          y: ry + ((lz + 7) / 14) * rh,
        });

        telemetry.guardCones.forEach((gc) => {
          const gp = mapLocal(gc.x, gc.z);
          const radiusPx = (gc.range / 18) * rw;
          const angle = Math.atan2(Math.cos(gc.yaw), Math.sin(gc.yaw));
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(gp.x, gp.y);
          ctx.arc(gp.x, gp.y, radiusPx, angle - 0.52, angle + 0.52);
          ctx.closePath();
          ctx.fillStyle =
            gc.state === 'stunned'
              ? 'rgba(56, 189, 248, 0.16)'
              : gc.state === 'investigating'
                ? 'rgba(245, 158, 11, 0.36)'
                : 'rgba(34, 197, 94, 0.28)';
          ctx.fill();
          ctx.fillStyle =
            gc.state === 'stunned'
              ? '#38bdf8'
              : gc.state === 'investigating'
                ? '#f59e0b'
                : '#ef4444';
          ctx.beginPath();
          ctx.arc(gp.x, gp.y, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });
      }

      // Player dot centered
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.arc(radius, radius + 6, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.restore();
      return;
    }

    // World-space rotated radar layer
    ctx.save();
    ctx.translate(radius, radius);
    ctx.rotate(telemetry.heading - Math.PI);

    const toRel = (wx: number, wz: number) => ({
      x: (wx - telemetry.x) * scale,
      y: (wz - telemetry.z) * scale,
    });

    // Karnataka Countryside lush green paddy belt (south of Old Rona, z >= 205, x <= -45)
    const ruralTL = toRel(-340, 205);
    ctx.fillStyle = 'rgba(22, 101, 52, 0.36)';
    ctx.fillRect(ruralTL.x, ruralTL.y, 300 * scale, 220 * scale);

    // Monsoon floodwater zone tint
    if (telemetry.floodActive) {
      const fl = toRel(telemetry.x, 18);
      ctx.fillStyle = 'rgba(14, 116, 144, 0.32)';
      ctx.fillRect(-size * 2.2, fl.y, size * 4.4, size * 4.4);
    }

    // Infinite 60m avenue grid centered on player
    const span = Math.ceil(((size / scale) * 0.9) / 60) * 60 + 60;
    const minXRoad = Math.floor((telemetry.x - span) / 60) * 60;
    const maxXRoad = Math.ceil((telemetry.x + span) / 60) * 60;
    const minZRoad = Math.floor((telemetry.z - span) / 60) * 60;
    const maxZRoad = Math.ceil((telemetry.z + span) / 60) * 60;

    // Building footprints
    ctx.fillStyle = 'rgba(23, 34, 56, 0.85)';
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.7)';
    ctx.lineWidth = 0.7;
    const bSize = 30 * scale;
    for (let bx = minXRoad + 30; bx <= maxXRoad; bx += 60) {
      for (let bz = minZRoad + 30; bz <= maxZRoad; bz += 60) {
        if (bz >= 205 && bx <= -55) continue; // Keep countryside open on radar
        const p = toRel(bx, bz);
        if (Math.hypot(p.x, p.y) > radius + 24) continue;
        ctx.fillRect(p.x - bSize * 0.5, p.y - bSize * 0.5, bSize, bSize);
        ctx.strokeRect(p.x - bSize * 0.5, p.y - bSize * 0.5, bSize, bSize);
      }
    }

    // Avenues & streets
    ctx.strokeStyle = 'rgba(71, 85, 105, 0.78)';
    ctx.lineWidth = Math.max(2.6, 9 * scale);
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

    // Active glowing GPS route polyline
    if (telemetry.gpsRoute && telemetry.gpsRoute.points.length >= 2) {
      ctx.save();
      const routeColor = telemetry.customWaypoint ? '#22d3ee' : '#facc15';
      ctx.shadowColor = routeColor;
      ctx.shadowBlur = 8;
      ctx.strokeStyle = routeColor;
      ctx.lineWidth = 3.2;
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

    // Landmarks + Campaign Key Points (Dam, Clinics, Vault #04)
    LANDMARK_LOCATIONS.forEach((lm) => {
      const p = toRel(lm.x, lm.z);
      if (Math.hypot(p.x, p.y) > radius - 10) return;
      ctx.fillStyle = lm.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.6, 0, Math.PI * 2);
      ctx.fill();
    });

    const specialPts = [
      { pt: CAMPAIGN_COORDS.FLOOD_DAM, color: '#38bdf8' },
      { pt: CAMPAIGN_COORDS.DR_KAVYA_CLINIC, color: '#10b981' },
      { pt: CAMPAIGN_COORDS.SHADY_VAULT_04, color: '#f59e0b' },
    ];
    specialPts.forEach(({ pt, color }) => {
      const p = toRel(pt.x, pt.z);
      if (Math.hypot(p.x, p.y) > radius - 10) return;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.0, 0, Math.PI * 2);
      ctx.fill();
    });

    // STF Police Units
    const flash = Math.floor(Date.now() / 220) % 2 === 0;
    telemetry.policePositions.forEach((cop) => {
      const p = toRel(cop.x, cop.z);
      if (Math.hypot(p.x, p.y) > radius - 8) return;
      ctx.fillStyle = telemetry.heat > 0 ? (flash ? '#ef4444' : '#3b82f6') : '#60a5fa';
      ctx.beginPath();
      ctx.arc(p.x, p.y, telemetry.heat > 0 ? 3.5 : 2.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // Pulsing Destination Beacon (radially clamped to circular rim)
    if (telemetry.beaconPos) {
      const raw = toRel(telemetry.beaconPos.x, telemetry.beaconPos.z);
      const rawDist = Math.hypot(raw.x, raw.y);
      const maxRim = radius - 17;
      const clampedScale = rawDist > maxRim && rawDist > 0.001 ? maxRim / rawDist : 1;
      const bx = raw.x * clampedScale;
      const by = raw.y * clampedScale;

      const pulse = 0.5 + 0.5 * Math.sin(nowSec * 5.2);
      const beaconColor = telemetry.customWaypoint ? '#22d3ee' : '#facc15';

      ctx.strokeStyle = telemetry.customWaypoint
        ? `rgba(34, 211, 238, ${0.35 + pulse * 0.45})`
        : `rgba(250, 204, 21, ${0.35 + pulse * 0.45})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(bx, by, 5.5 + pulse * 4.2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = beaconColor;
      ctx.beginPath();
      ctx.arc(bx, by, 4.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    }

    // Rotating N / E / S / W Compass Ticks on Circular Perimeter
    const compassR = radius - 11;
    const dirs = [
      { label: 'N', x: 0, y: -compassR, color: '#38bdf8', badge: true },
      { label: 'E', x: compassR, y: 0, color: '#94a3b8', badge: false },
      { label: 'S', x: 0, y: compassR, color: '#94a3b8', badge: false },
      { label: 'W', x: -compassR, y: 0, color: '#94a3b8', badge: false },
    ];
    dirs.forEach((d) => {
      if (d.badge) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.beginPath();
        ctx.arc(d.x, d.y, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.fillStyle = d.color;
      ctx.font = d.badge ? '800 9px monospace' : '700 8px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.label, d.x, d.y + 0.5);
    });

    ctx.restore();

    // Subtle concentric radar range ring
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(radius, radius, radius * 0.52, 0, Math.PI * 2);
    ctx.stroke();

    // Player heading chevron centered
    ctx.save();
    ctx.translate(radius, radius);
    ctx.shadowColor = '#22d3ee';
    ctx.shadowBlur = 6;
    ctx.fillStyle = '#22d3ee';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, -7.5);
    ctx.lineTo(5.2, 5.5);
    ctx.lineTo(0, 2.6);
    ctx.lineTo(-5.2, 5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Upper specular glass highlight sheen
    const sheen = ctx.createLinearGradient(0, 0, 0, radius * 0.8);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.beginPath();
    ctx.ellipse(radius, radius * 0.36, radius * 0.72, radius * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }, [telemetry, zoomLevel]);

  const maneuver = telemetry.gpsRoute?.maneuver ?? null;
  const distMeters = telemetry.gpsRoute?.totalDistM ?? telemetry.distanceToBeacon ?? null;

  const directionText = (() => {
    if (telemetry.interiorId !== 'EXTERIOR') {
      return 'Inside · [E] Exit';
    }
    if (!maneuver && distMeters === null) {
      return 'RONA Free Roam';
    }
    const label =
      maneuver === 'left'
        ? 'Turn Left'
        : maneuver === 'right'
          ? 'Turn Right'
          : maneuver === 'uturn'
            ? 'U-Turn'
            : maneuver === 'arrive'
              ? 'Arrived'
              : 'Straight';
    if (distMeters !== null && maneuver !== 'arrive') {
      return `${label} · ${formatDistanceMetric(distMeters)}`;
    }
    return label;
  })();

  const renderDirectionIcon = () => {
    if (telemetry.interiorId !== 'EXTERIOR') return null;
    if (maneuver === 'left') return <CornerUpLeft className="w-3.5 h-3.5 text-amber-300 shrink-0" />;
    if (maneuver === 'right') return <CornerUpRight className="w-3.5 h-3.5 text-amber-300 shrink-0" />;
    if (maneuver === 'uturn') return <RotateCcw className="w-3.5 h-3.5 text-amber-300 shrink-0" />;
    if (maneuver === 'arrive') return <Flag className="w-3.5 h-3.5 text-emerald-300 shrink-0" />;
    return <ArrowUp className="w-3.5 h-3.5 text-cyan-300 shrink-0" />;
  };

  return (
    <div className="flex flex-col items-center gap-1.5 select-none">
      {/* Circular Liquid Glass Radar Bezel */}
      <div className="relative h-[196px] w-[196px] rounded-full p-1 border border-white/25 bg-slate-950/55 shadow-[0_14px_40px_rgba(0,0,0,0.6),inset_0_1px_1px_rgba(255,255,255,0.28)] backdrop-blur-xl">
        <button
          type="button"
          onClick={onOpenFullMap}
          className="block h-full w-full rounded-full overflow-hidden cursor-pointer focus-visible:outline-none"
          title="Click to open Full City Map (M)"
        >
          <canvas ref={canvasRef} className="block h-[188px] w-[188px] rounded-full" />
        </button>

        {/* Compact Zoom & Full-Map Glass Buttons perched on top-right arc */}
        <div className="absolute -top-1 -right-1 flex items-center gap-1">
          {onChangeZoom && (
            <button
              type="button"
              onClick={() => onChangeZoom((zoomLevel + 1) % 3)}
              className="rounded-full border border-white/25 bg-slate-950/80 px-2 py-0.5 font-mono text-[9.5px] font-bold text-cyan-200 backdrop-blur-md hover:bg-slate-800/90 flex items-center gap-0.5 shadow"
              title="Cycle Radar Zoom (Z)"
            >
              <ZoomIn className="w-2.5 h-2.5 text-cyan-300" />
              {ZOOM_LABELS[zoomLevel] ?? '2×'}
            </button>
          )}
          {onOpenFullMap && (
            <button
              type="button"
              onClick={onOpenFullMap}
              className="rounded-full border border-white/25 bg-slate-950/80 px-2 py-0.5 font-mono text-[9.5px] font-bold text-amber-200 backdrop-blur-md hover:bg-slate-800/90 flex items-center gap-0.5 shadow"
              title="Open Full City Map (M)"
            >
              <MapIcon className="w-2.5 h-2.5 text-amber-300" />M
            </button>
          )}
        </div>
      </div>

      {/* Liquid Glass Turn-by-Turn GPS Pill */}
      <div className="w-[196px] rounded-full border border-white/20 bg-slate-950/65 px-3 py-1 backdrop-blur-xl shadow-lg flex items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-100">
        {renderDirectionIcon()}
        <span className="truncate tabular-nums">{directionText}</span>
      </div>
    </div>
  );
};
