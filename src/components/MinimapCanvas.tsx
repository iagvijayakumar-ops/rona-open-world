import React, { useEffect, useRef } from 'react';
import {
  ArrowUp,
  CornerUpLeft,
  CornerUpRight,
  RotateCcw,
  Flag,
} from 'lucide-react';
import { WorldTelemetry } from '../game/NagaraWorld';
import { LANDMARK_LOCATIONS } from '../data/gameData';
import { CAMPAIGN_COORDS } from '../game/skyAndEnvironment';

interface MinimapCanvasProps {
  telemetry: WorldTelemetry;
  zoomLevel?: number;
  sizePx?: number;
  opacity?: number;
  rotateWithHeading?: boolean;
  showPois?: boolean;
  roadGuidance?: boolean;
  onChangeZoom?: (next: number) => void;
  onOpenFullMap?: () => void;
}

const ZOOM_SCALES = [0.22, 0.34, 0.5];

function formatDistanceMetric(meters: number): string {
  if (meters >= 1000) return `${(meters / 1000).toFixed(1)} km`;
  return `${Math.max(0, Math.round(meters))} m`;
}

/**
 * Compact Circular Retro Pixel Minimap (default 144px desktop, configurable via unified Settings panel).
 * Renders on a crisp native pixel grid upscaled 2x with nearest-neighbor pixelation.
 */
export const MinimapCanvas: React.FC<MinimapCanvasProps> = ({
  telemetry,
  zoomLevel = 1,
  sizePx = 144,
  opacity = 0.88,
  rotateWithHeading = true,
  showPois = true,
  roadGuidance = true,
  onOpenFullMap,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const clampedSize = Math.max(120, Math.min(184, Math.round(sizePx)));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = 84;
    const radius = size / 2;
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = size;
      canvas.height = size;
    }

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, size, size);

    const scale = (ZOOM_SCALES[zoomLevel] ?? 0.34) * 0.44;
    const nowSec = performance.now() * 0.001;

    // Circular retro pixel clip mask
    ctx.save();
    ctx.beginPath();
    ctx.arc(radius, radius, radius - 1, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#120e24';
    ctx.fillRect(0, 0, size, size);

    // Subtle pixel grid
    ctx.fillStyle = 'rgba(255, 210, 63, 0.06)';
    for (let g = 10; g < size; g += 12) {
      ctx.fillRect(g, 0, 1, size);
      ctx.fillRect(0, g, size, 1);
    }

    if (telemetry.interiorId !== 'EXTERIOR') {
      const rx = 14;
      const ry = 18;
      const rw = size - 28;
      const rh = size - 32;
      ctx.fillStyle = '#1b1433';
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle =
        telemetry.pumpStealthState === 'investigating' ? '#ffd23f' : '#2ce8f5';
      ctx.lineWidth = 1;
      ctx.strokeRect(rx + 0.5, ry + 0.5, rw - 1, rh - 1);

      ctx.fillStyle = telemetry.interiorId === 'APEX_FLOOR14' ? '#ff3b5c' : '#39ff88';
      if (telemetry.interiorId === 'APEX_FLOOR14') {
        ctx.fillRect(rx + rw - 2, Math.round(ry + rh * 0.58), 3, Math.round(rh * 0.24));
      } else {
        ctx.fillRect(Math.round(radius - 8), ry + rh - 2, 16, 3);
      }

      if (
        telemetry.interiorId === 'PUMP_HOUSE' &&
        telemetry.guardCones &&
        telemetry.guardCones.length > 0
      ) {
        const mapLocal = (lx: number, lz: number) => ({
          x: Math.round(rx + ((lx + 9) / 18) * rw),
          y: Math.round(ry + ((lz + 7) / 14) * rh),
        });
        telemetry.guardCones.forEach((gc) => {
          const gp = mapLocal(gc.x, gc.z);
          const radiusPx = Math.max(7, (gc.range / 18) * rw);
          const angle = Math.atan2(Math.cos(gc.yaw), Math.sin(gc.yaw));
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(gp.x, gp.y);
          ctx.arc(gp.x, gp.y, radiusPx, angle - 0.52, angle + 0.52);
          ctx.closePath();
          ctx.fillStyle =
            gc.state === 'stunned'
              ? 'rgba(44, 232, 245, 0.25)'
              : gc.state === 'investigating'
                ? 'rgba(255, 210, 63, 0.42)'
                : 'rgba(57, 255, 136, 0.32)';
          ctx.fill();
          ctx.fillStyle =
            gc.state === 'stunned'
              ? '#2ce8f5'
              : gc.state === 'investigating'
                ? '#ffd23f'
                : '#ff3b5c';
          ctx.fillRect(gp.x - 2, gp.y - 2, 4, 4);
          ctx.restore();
        });
      }

      ctx.fillStyle = '#09070f';
      ctx.fillRect(Math.round(radius) - 3, Math.round(radius) - 1, 6, 6);
      ctx.fillStyle = '#ffd23f';
      ctx.fillRect(Math.round(radius) - 2, Math.round(radius), 4, 4);
      ctx.restore();
      return;
    }

    // World-space rotated (or North-Up) radar layer
    ctx.save();
    ctx.translate(radius, radius);
    if (rotateWithHeading) {
      ctx.rotate(telemetry.heading - Math.PI);
    }

    const toRel = (wx: number, wz: number) => ({
      x: (wx - telemetry.x) * scale,
      y: (wz - telemetry.z) * scale,
    });

    // Karnataka Countryside paddy belt
    const ruralTL = toRel(-340, 205);
    ctx.fillStyle = 'rgba(28, 122, 68, 0.5)';
    ctx.fillRect(ruralTL.x, ruralTL.y, 300 * scale, 220 * scale);

    // Monsoon flood zone tint (dark muted slate-navy matching redesigned floodwater)
    if (telemetry.floodActive) {
      const fl = toRel(telemetry.x, 22);
      ctx.fillStyle = 'rgba(14, 42, 68, 0.56)';
      ctx.fillRect(-size * 2.2, fl.y, size * 4.4, size * 4.4);
    }

    // Road grid & building blocks
    const span = Math.ceil(((size / scale) * 0.95) / 60) * 60 + 60;
    const minXRoad = Math.floor((telemetry.x - span) / 60) * 60;
    const maxXRoad = Math.ceil((telemetry.x + span) / 60) * 60;
    const minZRoad = Math.floor((telemetry.z - span) / 60) * 60;
    const maxZRoad = Math.ceil((telemetry.z + span) / 60) * 60;

    ctx.fillStyle = '#1e1933';
    const bSize = 30 * scale;
    for (let bx = minXRoad + 30; bx <= maxXRoad; bx += 60) {
      for (let bz = minZRoad + 30; bz <= maxZRoad; bz += 60) {
        if (bz >= 205 && bx <= -55) continue;
        const p = toRel(bx, bz);
        if (Math.hypot(p.x, p.y) > radius + 12) continue;
        ctx.fillRect(p.x - bSize * 0.5, p.y - bSize * 0.5, bSize, bSize);
      }
    }

    // Clear, high-contrast road lines so turns are easy to read at a glance
    ctx.strokeStyle = '#687394';
    ctx.lineWidth = Math.max(2.0, 8.2 * scale);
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

    // GPS Route (respects roadGuidance toggle)
    if (roadGuidance && telemetry.gpsRoute && telemetry.gpsRoute.points.length >= 2) {
      ctx.save();
      const routeColor = telemetry.customWaypoint ? '#2ce8f5' : '#ffd23f';
      ctx.strokeStyle = '#09070f';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      telemetry.gpsRoute.points.forEach((pt, idx) => {
        const m = toRel(pt.x, pt.z);
        if (idx === 0) ctx.moveTo(m.x, m.y);
        else ctx.lineTo(m.x, m.y);
      });
      ctx.stroke();
      ctx.strokeStyle = routeColor;
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    }

    // Safehouse & key POIs
    if (showPois) {
      const sh = toRel(-18, -18);
      if (Math.hypot(sh.x, sh.y) <= radius - 5) {
        ctx.fillStyle = '#09070f';
        ctx.fillRect(sh.x - 2.5, sh.y - 2.5, 5, 5);
        ctx.fillStyle = '#39ff88';
        ctx.fillRect(sh.x - 1.5, sh.y - 1.5, 3, 3);
      }

      LANDMARK_LOCATIONS.forEach((lm) => {
        const p = toRel(lm.x, lm.z);
        if (Math.hypot(p.x, p.y) > radius - 5) return;
        ctx.fillStyle = lm.color;
        ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
      });

      [
        { pt: CAMPAIGN_COORDS.FLOOD_DAM, color: '#2ce8f5' },
        { pt: CAMPAIGN_COORDS.DR_KAVYA_CLINIC, color: '#39ff88' },
        { pt: CAMPAIGN_COORDS.SHADY_VAULT_04, color: '#ffd23f' },
      ].forEach(({ pt, color }) => {
        const p = toRel(pt.x, pt.z);
        if (Math.hypot(p.x, p.y) > radius - 5) return;
        ctx.fillStyle = '#09070f';
        ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
        ctx.fillStyle = color;
        ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
      });
    }

    // Police units (flashing crimson/cyan pixels)
    const flash = Math.floor(Date.now() / 220) % 2 === 0;
    telemetry.policePositions.forEach((cop) => {
      const p = toRel(cop.x, cop.z);
      if (Math.hypot(p.x, p.y) > radius - 4) return;
      const sz = telemetry.heat > 0 ? 3.5 : 2.5;
      ctx.fillStyle = '#09070f';
      ctx.fillRect(p.x - sz * 0.5 - 0.5, p.y - sz * 0.5 - 0.5, sz + 1, sz + 1);
      ctx.fillStyle = telemetry.heat > 0 ? (flash ? '#ff3b5c' : '#2ce8f5') : '#60a5fa';
      ctx.fillRect(p.x - sz * 0.5, p.y - sz * 0.5, sz, sz);
    });

    // Destination Beacon clamped to circular rim
    if (telemetry.beaconPos) {
      const raw = toRel(telemetry.beaconPos.x, telemetry.beaconPos.z);
      const rawDist = Math.hypot(raw.x, raw.y);
      const maxRim = radius - 7;
      const clampedScale = rawDist > maxRim && rawDist > 0.001 ? maxRim / rawDist : 1;
      const bx = raw.x * clampedScale;
      const by = raw.y * clampedScale;
      const pulse = 0.5 + 0.5 * Math.sin(nowSec * 5.2);
      const beaconColor = telemetry.customWaypoint ? '#2ce8f5' : '#ffd23f';

      ctx.strokeStyle = beaconColor;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(bx, by, 3.2 + pulse * 2.2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#09070f';
      ctx.fillRect(bx - 2.5, by - 2.5, 5, 5);
      ctx.fillStyle = beaconColor;
      ctx.fillRect(bx - 1.5, by - 1.5, 3, 3);
    }

    // North badge on circular perimeter
    const northY = -(radius - 6.5);
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(-4, northY - 4, 8, 8);
    ctx.strokeStyle = '#09070f';
    ctx.lineWidth = 1;
    ctx.strokeRect(-4, northY - 4, 8, 8);
    ctx.fillStyle = '#09070f';
    ctx.font = '800 6.5px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('N', 0, northY + 0.5);

    ctx.restore();

    // Player chevron centered (rotates in North-Up mode)
    ctx.save();
    ctx.translate(Math.round(radius), Math.round(radius));
    if (!rotateWithHeading) {
      ctx.rotate(-(telemetry.heading - Math.PI));
    }
    ctx.fillStyle = '#09070f';
    ctx.fillRect(-3, -4, 6, 7);
    ctx.fillStyle = '#ffd23f';
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(3, 3);
    ctx.lineTo(0, 1);
    ctx.lineTo(-3, 3);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }, [telemetry, zoomLevel, rotateWithHeading, showPois, roadGuidance]);

  const maneuver = telemetry.gpsRoute?.maneuver ?? null;
  const nextTurnDist = telemetry.gpsRoute?.nextTurnDistM ?? null;
  const distMeters = telemetry.gpsRoute?.totalDistM ?? telemetry.distanceToBeacon ?? null;

  const directionText = (() => {
    if (telemetry.interiorId !== 'EXTERIOR') return 'INSIDE · [E] EXIT';
    if (!maneuver && distMeters === null) return 'RONA FREE ROAM';
    const label =
      maneuver === 'left'
        ? 'LEFT'
        : maneuver === 'right'
          ? 'RIGHT'
          : maneuver === 'uturn'
            ? 'U-TURN'
            : maneuver === 'arrive'
              ? 'ARRIVED'
              : 'STRAIGHT';
    const showDist = maneuver === 'left' || maneuver === 'right' ? (nextTurnDist ?? distMeters) : distMeters;
    return showDist !== null && maneuver !== 'arrive'
      ? `${label} · ${formatDistanceMetric(showDist)}`
      : label;
  })();

  const renderDirectionIcon = () => {
    if (telemetry.interiorId !== 'EXTERIOR') return null;
    if (maneuver === 'left') return <CornerUpLeft className="w-3 h-3 text-[#09070f] shrink-0" />;
    if (maneuver === 'right') return <CornerUpRight className="w-3 h-3 text-[#09070f] shrink-0" />;
    if (maneuver === 'uturn') return <RotateCcw className="w-3 h-3 text-[#09070f] shrink-0" />;
    if (maneuver === 'arrive') return <Flag className="w-3 h-3 text-[#09070f] shrink-0" />;
    return <ArrowUp className="w-3 h-3 text-[#09070f] shrink-0" />;
  };

  return (
    <div
      className="flex flex-col items-center gap-1 select-none"
      style={{ opacity }}
    >
      {/* Compact Circular Retro Pixel Minimap */}
      <button
        type="button"
        onClick={onOpenFullMap}
        style={{ width: clampedSize, height: clampedSize }}
        className="relative rounded-full p-1 border-[2px] border-[#09070f] bg-[#0e1320]/90 shadow-[3px_3px_0_#09070f] overflow-hidden cursor-pointer hover:border-[#2ce8f5] transition-colors"
        title="Click for Full City Map (M)"
      >
        <canvas
          ref={canvasRef}
          style={{ imageRendering: 'pixelated' }}
          className="block w-full h-full rounded-full"
        />
        <span className="absolute bottom-1.5 right-2.5 border border-[#09070f] bg-[#ffd23f] px-1 text-[8px] font-bold text-[#09070f]">
          M
        </span>
      </button>

      {/* Restrained Next-Turn Road Guidance Chip (toggleable via Driving Settings) */}
      {roadGuidance && (
        <div
          style={{ width: clampedSize }}
          className="border-2 border-[#09070f] bg-[#ffd23f] px-2 py-0.5 shadow-[2px_2px_0_#09070f] flex items-center justify-center gap-1 text-[10px] font-bold text-[#09070f]"
        >
          {renderDirectionIcon()}
          <span className="truncate tabular-nums uppercase">{directionText}</span>
        </div>
      )}
    </div>
  );
};
