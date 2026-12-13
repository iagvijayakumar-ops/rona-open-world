import React from 'react';
import {
  Camera,
  Cpu,
  Grid,
  Palette,
  RotateCcw,
  Sparkles,
  Square,
  Trees,
  X,
} from 'lucide-react';
import {
  RETRO_HEIGHT_OPTIONS,
  RETRO_PRESETS,
  RETRO_QUALITY_PATCHES,
  RetroAtmosphereOverride,
  RetroPixelConfig,
  RetroQualityPreset,
  RetroTargetHeight,
} from '../game/retro/retroConfig';
import { RetroPipelineStatus } from '../game/retro/RetroPixelPipeline';

export type RetroDiagnosticsStatus = RetroPipelineStatus & {
  fps: number;
  frameTimeMs: number;
  gpuRenderer: string;
};

interface RetroPixelPanelProps {
  open: boolean;
  config: RetroPixelConfig;
  status: RetroDiagnosticsStatus | null;
  onClose: () => void;
  onUpdate: (patch: Partial<RetroPixelConfig>) => void;
  onReset: () => void;
}

const SHADOW_SWATCHES = [
  { label: 'Violet', hex: '#3b2d5c' },
  { label: 'Indigo', hex: '#2c3566' },
  { label: 'Plum', hex: '#4b2a58' },
  { label: 'Slate', hex: '#26354d' },
];

const YAW_PRESETS = [
  { label: '0°', deg: 0 },
  { label: '45°', deg: 45 },
  { label: '135°', deg: 135 },
  { label: '225°', deg: 225 },
  { label: '315°', deg: 315 },
];

const QUALITY_OPTIONS: { id: RetroQualityPreset; label: string; sub: string }[] = [
  { id: 'low', label: 'LOW', sub: '180p' },
  { id: 'medium', label: 'MED', sub: '270p' },
  { id: 'high', label: 'HIGH', sub: '360p' },
];

const ATMOSPHERE_OPTIONS: { id: RetroAtmosphereOverride; label: string }[] = [
  { id: 'auto', label: 'AUTO' },
  { id: 'day', label: 'DAY' },
  { id: 'sunset', label: 'SUNSET' },
  { id: 'night', label: 'NIGHT' },
];

export const RetroPixelPanel: React.FC<RetroPixelPanelProps> = ({
  open,
  config,
  status,
  onClose,
  onUpdate,
  onReset,
}) => {
  if (!open) return null;

  const cycleResolution = () => {
    const idx = RETRO_HEIGHT_OPTIONS.indexOf(config.targetHeight);
    const next: RetroTargetHeight = RETRO_HEIGHT_OPTIONS[(idx + 1) % RETRO_HEIGHT_OPTIONS.length];
    onUpdate({ targetHeight: next });
  };

  return (
    <div
      className="fixed bottom-5 right-5 z-40 w-[372px] max-w-[94vw] max-h-[84vh] flex flex-col border-[3px] border-[#09070f] bg-[#161129] text-[#fff6df] shadow-[6px_6px_0_#09070f] overflow-hidden"
      role="dialog"
      aria-label="Retro 2.5D Pixel World Settings"
    >
      {/* Brutalist Comic Header */}
      <div className="flex items-center justify-between gap-2 border-b-[3px] border-[#09070f] bg-[#ffd23f] comic-halftone px-3.5 py-2.5 text-[#09070f]">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center border-2 border-[#09070f] bg-[#161129] text-[#ffd23f] shadow-[2px_2px_0_#09070f]">
            <Grid className="h-4 w-4" />
          </div>
          <div>
            <div className="font-pixel-display text-[11px] font-bold uppercase tracking-wider text-[#09070f]">
              RETRO 2.5D PIXEL STUDIO · F8
            </div>
            <div className="text-[11px] font-bold text-[#161129] tabular-nums">
              {status && config.enabled
                ? `${status.lowResWidth}×${status.lowResHeight}px · ${config.cameraMode === 'retro_ortho' ? 'ORTHO' : '3D CAM'}`
                : 'ORIGINAL 3D ENGINE ACTIVE'}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onReset}
            className="border-2 border-[#09070f] bg-[#fff5d6] p-1.5 text-[#09070f] shadow-[2px_2px_0_#09070f] hover:bg-[#2ce8f5]"
            title="Reset retro pixel settings"
            aria-label="Reset defaults"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="border-2 border-[#09070f] bg-[#ff3b6b] p-1.5 text-[#fff6df] shadow-[2px_2px_0_#09070f] hover:bg-[#ff6289]"
            aria-label="Close Retro Pixel Panel"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Scrollable Tuning Body */}
      <div className="overflow-y-auto px-3.5 py-3 space-y-3.5 text-xs">
        {/* Master 2.5D / 3D Switch */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onUpdate({ enabled: true })}
            className={`py-2 border-2 border-[#09070f] font-pixel-display font-bold shadow-[3px_3px_0_#09070f] transition ${
              config.enabled
                ? 'bg-[#ffd23f] text-[#09070f]'
                : 'bg-[#211a3b] text-[#fff6df]/70 hover:text-white'
            }`}
          >
            2.5D PIXEL
          </button>
          <button
            type="button"
            onClick={() => onUpdate({ enabled: false })}
            className={`py-2 border-2 border-[#09070f] font-pixel-display font-bold shadow-[3px_3px_0_#09070f] transition ${
              !config.enabled
                ? 'bg-[#2ce8f5] text-[#09070f]'
                : 'bg-[#211a3b] text-[#fff6df]/70 hover:text-white'
            }`}
          >
            ORIGINAL 3D
          </button>
        </div>

        {/* Independent Camera Switcher */}
        <div className="border-2 border-[#09070f] bg-[#1e1736] p-2.5 shadow-[3px_3px_0_#09070f] space-y-2">
          <div className="font-pixel-display text-[10px] font-bold uppercase text-[#2ce8f5] flex items-center gap-1.5">
            <Camera className="h-3.5 w-3.5" />
            CAMERA MODE (SAFE LIVE SWITCH)
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => onUpdate({ cameraMode: 'retro_ortho' })}
              className={`py-1.5 border-2 border-[#09070f] font-bold shadow-[2px_2px_0_#09070f] ${
                config.cameraMode === 'retro_ortho'
                  ? 'bg-[#2ce8f5] text-[#09070f]'
                  : 'bg-[#120e24] text-[#fff6df]/75 hover:text-white'
              }`}
            >
              RETRO ORTHO
            </button>
            <button
              type="button"
              onClick={() => onUpdate({ cameraMode: 'original_3d' })}
              className={`py-1.5 border-2 border-[#09070f] font-bold shadow-[2px_2px_0_#09070f] ${
                config.cameraMode === 'original_3d'
                  ? 'bg-[#ffd23f] text-[#09070f]'
                  : 'bg-[#120e24] text-[#fff6df]/75 hover:text-white'
              }`}
            >
              ORIGINAL 3D CAM
            </button>
          </div>
        </div>

        {/* Quality Presets (LOW / MEDIUM / HIGH) & Resolutions */}
        <div className="border-2 border-[#09070f] bg-[#1e1736] p-2.5 shadow-[3px_3px_0_#09070f] space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-pixel-display text-[10px] font-bold uppercase text-[#ffd23f] flex items-center gap-1.5">
              <Square className="h-3.5 w-3.5" />
              QUALITY &amp; RESOLUTION
            </span>
            <button
              type="button"
              onClick={cycleResolution}
              className="border-2 border-[#09070f] bg-[#ff3b6b] px-2 py-0.5 text-[10px] font-bold text-[#fff6df] shadow-[2px_2px_0_#09070f]"
            >
              CYCLE →
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {QUALITY_OPTIONS.map((q) => (
              <button
                key={q.id}
                type="button"
                onClick={() => onUpdate({ enabled: true, ...RETRO_QUALITY_PATCHES[q.id] })}
                className={`py-1.5 border-2 border-[#09070f] font-bold shadow-[2px_2px_0_#09070f] ${
                  config.qualityPreset === q.id
                    ? 'bg-[#5cf278] text-[#09070f]'
                    : 'bg-[#120e24] text-[#fff6df]/80 hover:text-white'
                }`}
              >
                {q.label} <span className="opacity-75">{q.sub}</span>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {RETRO_HEIGHT_OPTIONS.map((h) => (
              <button
                key={h}
                type="button"
                onClick={() => onUpdate({ targetHeight: h })}
                className={`py-1 border-2 border-[#09070f] font-bold tabular-nums shadow-[2px_2px_0_#09070f] ${
                  config.targetHeight === h
                    ? 'bg-[#ffd23f] text-[#09070f]'
                    : 'bg-[#120e24] text-[#fff6df]/75 hover:text-white'
                }`}
              >
                {h}p
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-1.5 pt-0.5">
            {RETRO_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => onUpdate({ enabled: true, ...preset.patch })}
                className="border-2 border-[#09070f] bg-[#120e24] px-2 py-1 text-left text-[11px] font-bold text-[#fff6df] hover:bg-[#2c2250] shadow-[2px_2px_0_#09070f]"
                title={preset.description}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Camera Angle, Zoom & Pixel Grid Lock */}
        <div className="border-2 border-[#09070f] bg-[#1e1736] p-2.5 shadow-[3px_3px_0_#09070f] space-y-2">
          <div className="flex justify-between text-[11px]">
            <span>ELEVATION (PITCH)</span>
            <span className="font-bold text-[#2ce8f5] tabular-nums">{Math.round(config.cameraPitchDeg)}°</span>
          </div>
          <input
            type="range"
            min={28}
            max={55}
            step={1}
            value={config.cameraPitchDeg}
            onChange={(e) => onUpdate({ cameraPitchDeg: Number(e.target.value) })}
            className="w-full"
          />

          <div className="flex justify-between text-[11px]">
            <span>ROTATION (YAW)</span>
            <span className="font-bold text-[#2ce8f5] tabular-nums">{Math.round(config.cameraYawDeg)}°</span>
          </div>
          <div className="grid grid-cols-5 gap-1">
            {YAW_PRESETS.map((p) => (
              <button
                key={p.deg}
                type="button"
                onClick={() => onUpdate({ cameraYawDeg: p.deg })}
                className={`py-0.5 border-2 border-[#09070f] text-[10px] font-bold ${
                  Math.round(config.cameraYawDeg) === p.deg
                    ? 'bg-[#2ce8f5] text-[#09070f]'
                    : 'bg-[#120e24] text-[#fff6df]/75'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <div>
              <div className="flex justify-between text-[10px] mb-0.5">
                <span>ZOOM</span>
                <span className="text-[#ffd23f] tabular-nums">{config.orthoHalfHeight.toFixed(1)}m</span>
              </div>
              <input
                type="range"
                min={7}
                max={24}
                step={0.5}
                value={config.orthoHalfHeight}
                onChange={(e) => onUpdate({ orthoHalfHeight: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <div className="flex justify-between text-[10px] mb-0.5">
                <span>FOLLOW</span>
                <span className="text-[#ffd23f] tabular-nums">{config.cameraFollowSmoothing.toFixed(0)}</span>
              </div>
              <input
                type="range"
                min={3}
                max={16}
                step={1}
                value={config.cameraFollowSmoothing}
                onChange={(e) => onUpdate({ cameraFollowSmoothing: Number(e.target.value) })}
                className="w-full"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-[11px]">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={config.texelSnapping}
                onChange={(e) => onUpdate({ texelSnapping: e.target.checked })}
                className="accent-[#ffd23f]"
              />
              PIXEL SNAP
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={config.subpixelStabilization}
                onChange={(e) => onUpdate({ subpixelStabilization: e.target.checked })}
                disabled={!config.texelSnapping}
                className="accent-[#ffd23f]"
              />
              SUB-PX SMOOTH
            </label>
          </div>
        </div>

        {/* 3-Level Lighting, Purple Shadows & Atmosphere */}
        <div className="border-2 border-[#09070f] bg-[#1e1736] p-2.5 shadow-[3px_3px_0_#09070f] space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-pixel-display text-[10px] font-bold uppercase text-[#ff70a6] flex items-center gap-1.5">
              <Palette className="h-3.5 w-3.5" />
              3-TONE CEL &amp; PURPLE SHADOWS
            </span>
            <input
              type="checkbox"
              checked={config.celShadingEnabled}
              onChange={(e) => onUpdate({ celShadingEnabled: e.target.checked })}
              className="accent-[#ffd23f]"
            />
          </div>

          <div className="grid grid-cols-4 gap-1">
            {ATMOSPHERE_OPTIONS.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => onUpdate({ atmosphereOverride: a.id })}
                className={`py-1 border-2 border-[#09070f] text-[10px] font-bold ${
                  config.atmosphereOverride === a.id
                    ? 'bg-[#ff3b6b] text-[#fff6df]'
                    : 'bg-[#120e24] text-[#fff6df]/75'
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px]">SHADOW TINT</span>
            <div className="flex items-center gap-1.5">
              {SHADOW_SWATCHES.map((s) => (
                <button
                  key={s.hex}
                  type="button"
                  onClick={() => onUpdate({ shadowTintColor: s.hex, atmosphereOverride: 'auto' })}
                  className={`h-5 w-5 border-2 ${
                    config.shadowTintColor.toLowerCase() === s.hex ? 'border-[#ffd23f]' : 'border-[#09070f]'
                  }`}
                  style={{ backgroundColor: s.hex }}
                  title={s.label}
                />
              ))}
              <input
                type="color"
                value={config.shadowTintColor}
                onChange={(e) => onUpdate({ shadowTintColor: e.target.value, atmosphereOverride: 'auto' })}
                className="h-5 w-7 cursor-pointer border-2 border-[#09070f] bg-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="flex justify-between text-[10px] mb-0.5">
                <span>TINT PWR</span>
                <span className="tabular-nums">{Math.round(config.shadowTintStrength * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={config.shadowTintStrength}
                onChange={(e) => onUpdate({ shadowTintStrength: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <div className="flex justify-between text-[10px] mb-0.5">
                <span>LIT CUT</span>
                <span className="tabular-nums">{config.celLitThreshold.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.25}
                max={0.85}
                step={0.02}
                value={config.celLitThreshold}
                onChange={(e) => onUpdate({ celLitThreshold: Number(e.target.value) })}
                className="w-full"
              />
            </div>
          </div>
        </div>

        {/* 1px Black Outlines & Retro Vegetation Sprites */}
        <div className="border-2 border-[#09070f] bg-[#1e1736] p-2.5 shadow-[3px_3px_0_#09070f] space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-pixel-display text-[10px] font-bold uppercase text-[#ffd23f] flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" />
              1PX INK OUTLINES &amp; FLORA
            </span>
            <input
              type="checkbox"
              checked={config.outlinesEnabled}
              onChange={(e) => onUpdate({ outlinesEnabled: e.target.checked })}
              className="accent-[#ffd23f]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <div className="flex justify-between text-[10px] mb-0.5">
                <span>OUTLINE</span>
                <span className="tabular-nums">{Math.round(config.outlineStrength * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={config.outlineStrength}
                onChange={(e) => onUpdate({ outlineStrength: Number(e.target.value) })}
                className="w-full"
              />
            </div>
            <div>
              <div className="flex justify-between text-[10px] mb-0.5">
                <span>DEPTH</span>
                <span className="tabular-nums">{config.depthThreshold.toFixed(2)}m</span>
              </div>
              <input
                type="range"
                min={0.35}
                max={4.5}
                step={0.05}
                value={config.depthThreshold}
                onChange={(e) => onUpdate({ depthThreshold: Number(e.target.value) })}
                className="w-full"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 text-[11px]">
            <label className="flex items-center gap-1.5 cursor-pointer text-[#5cf278] font-bold">
              <input
                type="checkbox"
                checked={config.vegetationSpriteMode}
                onChange={(e) => onUpdate({ vegetationSpriteMode: e.target.checked })}
                className="accent-[#5cf278]"
              />
              <Trees className="h-3.5 w-3.5" />
              2D SPRITE TREES
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer text-[#2ce8f5] font-bold">
              <input
                type="checkbox"
                checked={config.showDevDiagnostics}
                onChange={(e) => onUpdate({ showDevDiagnostics: e.target.checked })}
                className="accent-[#2ce8f5]"
              />
              <Cpu className="h-3.5 w-3.5" />
              DEV STATS
            </label>
          </div>
        </div>

        {/* Developer-Only Diagnostics (Hidden by Default) */}
        {config.showDevDiagnostics && status && (
          <div className="border-2 border-[#09070f] bg-[#09070f] p-2.5 text-[10px] font-bold text-[#5cf278] space-y-1 tabular-nums">
            <div className="flex justify-between">
              <span>FPS / FRAME</span>
              <span>
                {status.fps} FPS · {status.frameTimeMs}ms
              </span>
            </div>
            <div className="flex justify-between">
              <span>INTERNAL RES</span>
              <span>
                {status.lowResWidth}×{status.lowResHeight} ({config.qualityPreset.toUpperCase()})
              </span>
            </div>
            <div className="flex justify-between">
              <span>RENDER / CAM</span>
              <span>
                {status.enabled ? 'RETRO 2.5D' : 'ORIG 3D'} / {status.cameraMode === 'retro_ortho' ? 'ORTHO' : 'PERSP'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>DRAW / TRIS</span>
              <span>
                {status.drawCalls} calls · {status.triangles.toLocaleString()} tris
              </span>
            </div>
            <div className="truncate text-[#2ce8f5]">GPU: {status.gpuRenderer}</div>
          </div>
        )}
      </div>
    </div>
  );
};
