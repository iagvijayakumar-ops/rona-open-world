import React, { useState } from 'react';
import {
  Camera,
  Car,
  Cpu,
  Eye,
  Gauge,
  Map as MapIcon,
  Maximize2,
  Moon,
  RotateCcw,
  Save,
  Sliders,
  Sparkles,
  Sun,
  Trees,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  RETRO_HEIGHT_OPTIONS,
  RETRO_QUALITY_PATCHES,
  RetroAtmosphereOverride,
  RetroPixelConfig,
  RetroQualityPreset,
  RetroTargetHeight,
} from '../game/retro/retroConfig';
import { HudSettings } from '../data/hudSettings';
import { RetroDiagnosticsStatus } from './RetroPixelPanel';
import { TimeOfDay } from '../game/NagaraWorld';
import {
  CameraShakeLevel,
  CameraSmoothingLevel,
  DrivingAssistSettings,
  SteeringAssistLevel,
} from '../game/drivingAndFloodMath';

type SettingsTab = 'display' | 'driving' | 'visual' | 'map' | 'hud' | 'performance';

interface UnifiedSettingsPanelProps {
  open: boolean;
  onClose: () => void;
  retroConfig: RetroPixelConfig;
  retroStatus: RetroDiagnosticsStatus | null;
  onUpdateRetro: (patch: Partial<RetroPixelConfig>) => void;
  onResetRetro: () => void;
  hudSettings: HudSettings;
  onUpdateHud: (next: HudSettings) => void;
  drivingSettings: DrivingAssistSettings;
  onUpdateDriving: (patch: Partial<DrivingAssistSettings>) => void;
  onResetDriving: () => void;
  mapZoom: number;
  onChangeMapZoom: (zoom: number) => void;
  timeMode: TimeOfDay;
  onToggleDayNight: (target: 'day' | 'night') => void;
  masterVolume: number;
  muted: boolean;
  onChangeVolume: (vol: number) => void;
  onToggleMute: () => void;
  onSaveCampaign: () => void;
  onOpenLevels: () => void;
  onSkipLevel: () => void;
}

const SHADOW_SWATCHES = [
  { label: 'Violet', hex: '#3b2d5c' },
  { label: 'Indigo', hex: '#2c3566' },
  { label: 'Plum', hex: '#4b2a58' },
  { label: 'Slate', hex: '#26354d' },
];

const YAW_PRESETS = [0, 45, 135, 225, 315];

const TABS: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
  { id: 'display', label: 'DISP', icon: <Camera className="w-3.5 h-3.5" /> },
  { id: 'driving', label: 'DRIVE', icon: <Car className="w-3.5 h-3.5" /> },
  { id: 'visual', label: 'VIS', icon: <Eye className="w-3.5 h-3.5" /> },
  { id: 'map', label: 'MAP', icon: <MapIcon className="w-3.5 h-3.5" /> },
  { id: 'hud', label: 'HUD', icon: <Sliders className="w-3.5 h-3.5" /> },
  { id: 'performance', label: 'PERF', icon: <Gauge className="w-3.5 h-3.5" /> },
];

export const UnifiedSettingsPanel: React.FC<UnifiedSettingsPanelProps> = ({
  open,
  onClose,
  retroConfig,
  retroStatus,
  onUpdateRetro,
  onResetRetro,
  hudSettings,
  onUpdateHud,
  drivingSettings,
  onUpdateDriving,
  onResetDriving,
  mapZoom,
  onChangeMapZoom,
  timeMode,
  onToggleDayNight,
  masterVolume,
  muted,
  onChangeVolume,
  onToggleMute,
  onSaveCampaign,
  onOpenLevels,
  onSkipLevel,
}) => {
  const [tab, setTab] = useState<SettingsTab>('display');

  if (!open) return null;

  const toggleFullscreen = () => {
    try {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
    } catch {
      // Ignore iframe fullscreen restrictions gracefully
    }
  };

  return (
    <aside
      className="fixed top-14 right-4 z-40 w-[372px] max-w-[calc(100vw-2rem)] max-h-[calc(100vh-5rem)] flex flex-col border-[3px] border-[#09070f] bg-[#161129] text-[#f7f4ff] shadow-[6px_6px_0_#09070f] select-none"
      aria-label="Consolidated Game Settings"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b-[3px] border-[#09070f] bg-[#ffd23f] text-[#09070f]">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4" />
          <span className="text-[11px] font-bold uppercase tracking-wider">
            RONA SETTINGS · 2.5D RETRO
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 border-2 border-[#09070f] bg-[#ff3b5c] text-white hover:bg-[#ff5f7a]"
          aria-label="Close Settings"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Tab Navigation Bar */}
      <div className="grid grid-cols-6 border-b-[3px] border-[#09070f] bg-[#120e24]">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`py-2 px-1 flex flex-col items-center justify-center gap-0.5 text-[9.5px] font-bold uppercase border-r border-[#09070f] last:border-r-0 ${
              tab === t.id
                ? 'bg-[#2ce8f5] text-[#09070f]'
                : 'text-[#d8d1ec] hover:bg-[#241c42]'
            }`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Scrollable Tab Body */}
      <div className="overflow-y-auto p-3 space-y-3 text-xs">
        {/* ==================== DISPLAY TAB ==================== */}
        {tab === 'display' && (
          <>
            {/* 2.5D Retro vs Original 3D */}
            <div className="border-2 border-[#09070f] bg-[#120e24] p-2.5 space-y-2">
              <div className="text-[10px] font-bold uppercase text-[#ffd23f]">RENDER MODE</div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onUpdateRetro({ enabled: true })}
                  className={`py-1.5 border-2 border-[#09070f] text-[10.5px] font-bold uppercase ${
                    retroConfig.enabled
                      ? 'bg-[#ffd23f] text-[#09070f] shadow-[2px_2px_0_#09070f]'
                      : 'bg-[#241c42] text-[#d8d1ec]'
                  }`}
                >
                  RETRO 2.5D
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateRetro({ enabled: false })}
                  className={`py-1.5 border-2 border-[#09070f] text-[10.5px] font-bold uppercase ${
                    !retroConfig.enabled
                      ? 'bg-[#2ce8f5] text-[#09070f] shadow-[2px_2px_0_#09070f]'
                      : 'bg-[#241c42] text-[#d8d1ec]'
                  }`}
                >
                  ORIGINAL 3D
                </button>
              </div>

              {/* Camera Mode */}
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => onUpdateRetro({ cameraMode: 'retro_ortho' })}
                  className={`py-1.5 border-2 border-[#09070f] text-[10px] font-bold uppercase ${
                    retroConfig.cameraMode === 'retro_ortho'
                      ? 'bg-[#2ce8f5] text-[#09070f]'
                      : 'bg-[#241c42] text-[#d8d1ec]'
                  }`}
                >
                  ORTHO CAM
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateRetro({ cameraMode: 'original_3d' })}
                  className={`py-1.5 border-2 border-[#09070f] text-[10px] font-bold uppercase ${
                    retroConfig.cameraMode === 'original_3d'
                      ? 'bg-[#ff4fd8] text-[#09070f]'
                      : 'bg-[#241c42] text-[#d8d1ec]'
                  }`}
                >
                  3D CHASE CAM
                </button>
              </div>
            </div>

            {/* Pixel Resolution */}
            <div className="border-2 border-[#09070f] bg-[#120e24] p-2.5 space-y-2">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase">
                <span className="text-[#2ce8f5]">PIXEL RESOLUTION</span>
                <span className="text-[#ffd23f] tabular-nums">
                  {retroStatus ? `${retroStatus.lowResWidth}×${retroStatus.lowResHeight}` : `${retroConfig.targetHeight}p`}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1">
                {RETRO_HEIGHT_OPTIONS.map((h: RetroTargetHeight) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => onUpdateRetro({ targetHeight: h })}
                    className={`py-1.5 border-2 border-[#09070f] text-[10px] font-bold ${
                      retroConfig.targetHeight === h
                        ? 'bg-[#ffd23f] text-[#09070f]'
                        : 'bg-[#241c42] text-[#d8d1ec]'
                    }`}
                  >
                    {h}p
                  </button>
                ))}
              </div>
            </div>

            {/* Camera Angle, Distance, Smoothing */}
            <div className="border-2 border-[#09070f] bg-[#120e24] p-2.5 space-y-2">
              <div className="text-[10px] font-bold uppercase text-[#2ce8f5]">CAMERA FRAMING</div>
              <SliderRow
                label="Elevation Angle"
                value={`${Math.round(retroConfig.cameraPitchDeg)}°`}
                min={25}
                max={58}
                step={1}
                numValue={retroConfig.cameraPitchDeg}
                onChange={(v) => onUpdateRetro({ cameraPitchDeg: v })}
              />
              <SliderRow
                label="Camera Distance"
                value={`${retroConfig.orthoHalfHeight.toFixed(1)}m`}
                min={7}
                max={24}
                step={0.5}
                numValue={retroConfig.orthoHalfHeight}
                onChange={(v) => onUpdateRetro({ orthoHalfHeight: v })}
              />
              <SliderRow
                label="Follow Smoothing"
                value={`${retroConfig.cameraFollowSmoothing.toFixed(1)}`}
                min={2}
                max={18}
                step={0.5}
                numValue={retroConfig.cameraFollowSmoothing}
                onChange={(v) => onUpdateRetro({ cameraFollowSmoothing: v })}
              />
              <div className="flex items-center justify-between gap-1 pt-0.5">
                <span className="text-[10px] font-bold uppercase text-[#d8d1ec]">Yaw</span>
                <div className="flex gap-1">
                  {YAW_PRESETS.map((deg) => (
                    <button
                      key={deg}
                      type="button"
                      onClick={() => onUpdateRetro({ cameraYawDeg: deg })}
                      className={`px-1.5 py-0.5 border border-[#09070f] text-[9.5px] font-bold ${
                        Math.round(retroConfig.cameraYawDeg) === deg
                          ? 'bg-[#ffd23f] text-[#09070f]'
                          : 'bg-[#241c42] text-[#d8d1ec]'
                      }`}
                    >
                      {deg}°
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5 pt-1">
                <ToggleChip
                  label="Pixel Grid Snap"
                  checked={retroConfig.texelSnapping}
                  onChange={(v) => onUpdateRetro({ texelSnapping: v })}
                />
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  className="py-1.5 px-2 border-2 border-[#09070f] bg-[#241c42] hover:bg-[#2ce8f5] hover:text-[#09070f] text-[10px] font-bold uppercase flex items-center justify-center gap-1"
                >
                  <Maximize2 className="w-3 h-3" />
                  FULLSCREEN
                </button>
              </div>
            </div>
          </>
        )}

        {/* ==================== DRIVING ASSISTANCE TAB ==================== */}
        {tab === 'driving' && (
          <>
            <div className="border-2 border-[#09070f] bg-[#120e24] p-2.5 space-y-2.5">
              <div className="text-[10px] font-bold uppercase text-[#ffd23f]">
                HANDLING & STEERING ASSIST
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase text-[#d8d1ec]">
                  Steering Assist (Subtle Road Stabilization)
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {(['off', 'low', 'high'] as SteeringAssistLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onUpdateDriving({ steeringAssist: lvl })}
                      className={`py-1.5 border border-[#09070f] text-[10px] font-bold uppercase ${
                        drivingSettings.steeringAssist === lvl
                          ? 'bg-[#ffd23f] text-[#09070f]'
                          : 'bg-[#241c42] text-[#d8d1ec]'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <SliderRow
                label="Driving Sensitivity"
                value={`${Math.round(drivingSettings.drivingSensitivity * 100)}%`}
                min={0.6}
                max={1.5}
                step={0.05}
                numValue={drivingSettings.drivingSensitivity}
                onChange={(v) => onUpdateDriving({ drivingSensitivity: v })}
              />
            </div>

            <div className="border-2 border-[#09070f] bg-[#120e24] p-2.5 space-y-2.5">
              <div className="text-[10px] font-bold uppercase text-[#2ce8f5]">
                DRIVING CAMERA & STABILITY
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase text-[#d8d1ec]">
                  Camera Smoothing
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {(['off', 'normal', 'high'] as CameraSmoothingLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onUpdateDriving({ cameraSmoothing: lvl })}
                      className={`py-1.5 border border-[#09070f] text-[10px] font-bold uppercase ${
                        drivingSettings.cameraSmoothing === lvl
                          ? 'bg-[#2ce8f5] text-[#09070f]'
                          : 'bg-[#241c42] text-[#d8d1ec]'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <SliderRow
                label="Camera Distance"
                value={`${Math.round(drivingSettings.cameraDistance * 100)}%`}
                min={0.8}
                max={1.4}
                step={0.05}
                numValue={drivingSettings.cameraDistance}
                onChange={(v) => onUpdateDriving({ cameraDistance: v })}
              />

              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase text-[#d8d1ec]">
                  Camera Shake
                </span>
                <div className="grid grid-cols-3 gap-1">
                  {(['off', 'low', 'normal'] as CameraShakeLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => onUpdateDriving({ cameraShake: lvl })}
                      className={`py-1.5 border border-[#09070f] text-[10px] font-bold uppercase ${
                        drivingSettings.cameraShake === lvl
                          ? 'bg-[#ffd23f] text-[#09070f]'
                          : 'bg-[#241c42] text-[#d8d1ec]'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-2 border-[#09070f] bg-[#120e24] p-2.5 space-y-2">
              <div className="text-[10px] font-bold uppercase text-[#39ff88]">
                NAVIGATION & TELEMETRY
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <ToggleChip
                  label="Road Guidance"
                  checked={drivingSettings.roadGuidance}
                  onChange={(v) => onUpdateDriving({ roadGuidance: v })}
                />
                <ToggleChip
                  label="Speed Display"
                  checked={drivingSettings.vehicleSpeedDisplay}
                  onChange={(v) => onUpdateDriving({ vehicleSpeedDisplay: v })}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={onResetDriving}
              className="w-full py-2 border-2 border-[#09070f] bg-[#241c42] hover:bg-[#ff3b5c] text-[10.5px] font-bold uppercase flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              RESET DRIVING DEFAULTS
            </button>
          </>
        )}

        {/* ==================== VISUAL TAB ==================== */}
        {tab === 'visual' && (
          <>
            {/* Building Fade & Player Visibility */}
            <div className="border-2 border-[#09070f] bg-[#120e24] p-2.5 space-y-2">
              <div className="text-[10px] font-bold uppercase text-[#ffd23f]">
                BUILDING FADE & VISIBILITY
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <ToggleChip
                  label="Building Fade"
                  checked={retroConfig.buildingFadeEnabled}
                  onChange={(v) => onUpdateRetro({ buildingFadeEnabled: v })}
                />
                <ToggleChip
                  label="Player Rim"
                  checked={retroConfig.playerVisibilityHighlight}
                  onChange={(v) => onUpdateRetro({ playerVisibilityHighlight: v })}
                />
              </div>
              <SliderRow
                label="Fade Cutout Radius"
                value={`${retroConfig.buildingFadeRadius.toFixed(1)}m`}
                min={4}
                max={16}
                step={0.5}
                numValue={retroConfig.buildingFadeRadius}
                onChange={(v) => onUpdateRetro({ buildingFadeRadius: v })}
              />
            </div>

            {/* Nighttime Player Light Radius & Time of Day */}
            <div className="border-2 border-[#09070f] bg-[#120e24] p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-[#2ce8f5]">
                  NIGHT VISIBILITY & LIGHTING
                </span>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => onToggleDayNight('day')}
                    className={`px-2 py-0.5 border border-[#09070f] text-[9.5px] font-bold flex items-center gap-1 ${
                      timeMode === 'day' ? 'bg-[#ffd23f] text-[#09070f]' : 'bg-[#241c42] text-[#d8d1ec]'
                    }`}
                  >
                    <Sun className="w-3 h-3" /> DAY
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleDayNight('night')}
                    className={`px-2 py-0.5 border border-[#09070f] text-[9.5px] font-bold flex items-center gap-1 ${
                      timeMode !== 'day' ? 'bg-[#2ce8f5] text-[#09070f]' : 'bg-[#241c42] text-[#d8d1ec]'
                    }`}
                  >
                    <Moon className="w-3 h-3" /> NIGHT
                  </button>
                </div>
              </div>
              <SliderRow
                label="Night Glow Radius"
                value={`${Math.round(retroConfig.nightGlowRadius)}m`}
                min={8}
                max={38}
                step={1}
                numValue={retroConfig.nightGlowRadius}
                onChange={(v) => onUpdateRetro({ nightGlowRadius: v })}
              />
              <SliderRow
                label="Night Glow Power"
                value={`${Math.round(retroConfig.nightGlowIntensity * 100)}%`}
                min={0.2}
                max={2.0}
                step={0.05}
                numValue={retroConfig.nightGlowIntensity}
                onChange={(v) => onUpdateRetro({ nightGlowIntensity: v })}
              />
              <div className="grid grid-cols-4 gap-1 pt-0.5">
                {(['auto', 'day', 'sunset', 'night'] as RetroAtmosphereOverride[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => onUpdateRetro({ atmosphereOverride: mode })}
                    className={`py-1 border border-[#09070f] text-[9.5px] font-bold uppercase ${
                      retroConfig.atmosphereOverride === mode
                        ? 'bg-[#ffd23f] text-[#09070f]'
                        : 'bg-[#241c42] text-[#d8d1ec]'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            {/* Outlines, Cel Shading, Vegetation & Water */}
            <div className="border-2 border-[#09070f] bg-[#120e24] p-2.5 space-y-2">
              <div className="text-[10px] font-bold uppercase text-[#ff7be5]">
                OUTLINES, CEL & FLORA
              </div>
              <div className="grid grid-cols-3 gap-1">
                <ToggleChip
                  label="1px Ink"
                  checked={retroConfig.outlinesEnabled}
                  onChange={(v) => onUpdateRetro({ outlinesEnabled: v })}
                />
                <ToggleChip
                  label="3-Tone Cel"
                  checked={retroConfig.celShadingEnabled}
                  onChange={(v) => onUpdateRetro({ celShadingEnabled: v })}
                />
                <ToggleChip
                  label="2D Trees"
                  checked={retroConfig.vegetationSpriteMode}
                  onChange={(v) => onUpdateRetro({ vegetationSpriteMode: v })}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase text-[#d8d1ec]">Shadow Tint</span>
                <div className="flex gap-1">
                  {SHADOW_SWATCHES.map((s) => (
                    <button
                      key={s.hex}
                      type="button"
                      onClick={() => onUpdateRetro({ shadowTintColor: s.hex })}
                      className={`w-6 h-5 border-2 ${
                        retroConfig.shadowTintColor.toLowerCase() === s.hex
                          ? 'border-[#ffd23f]'
                          : 'border-[#09070f]'
                      }`}
                      style={{ backgroundColor: s.hex }}
                      title={s.label}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase text-[#d8d1ec] flex items-center gap-1">
                  <Trees className="w-3 h-3 text-[#39ff88]" /> Vegetation
                </span>
                <div className="grid grid-cols-3 gap-1 w-40">
                  {(['low', 'medium', 'high'] as const).map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => onUpdateRetro({ vegetationDensity: d })}
                      className={`py-0.5 border border-[#09070f] text-[9.5px] font-bold uppercase ${
                        retroConfig.vegetationDensity === d
                          ? 'bg-[#39ff88] text-[#09070f]'
                          : 'bg-[#241c42] text-[#d8d1ec]'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase text-[#d8d1ec]">Water Quality</span>
                <div className="grid grid-cols-3 gap-1 w-40">
                  {(['low', 'medium', 'high'] as const).map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => onUpdateRetro({ waterQuality: w })}
                      className={`py-0.5 border border-[#09070f] text-[9.5px] font-bold uppercase ${
                        retroConfig.waterQuality === w
                          ? 'bg-[#2ce8f5] text-[#09070f]'
                          : 'bg-[#241c42] text-[#d8d1ec]'
                      }`}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {/* ==================== MAP TAB ==================== */}
        {tab === 'map' && (
          <div className="border-2 border-[#09070f] bg-[#120e24] p-2.5 space-y-2.5">
            <div className="text-[10px] font-bold uppercase text-[#ffd23f]">
              COMPACT CIRCULAR MINIMAP
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              <ToggleChip
                label="Show Minimap"
                checked={hudSettings.navigation.circularRadar}
                onChange={(v) =>
                  onUpdateHud({
                    ...hudSettings,
                    navigation: { ...hudSettings.navigation, circularRadar: v },
                  })
                }
              />
              <ToggleChip
                label="Rotate Map"
                checked={hudSettings.minimapRotate}
                onChange={(v) => onUpdateHud({ ...hudSettings, minimapRotate: v })}
              />
              <ToggleChip
                label="Show POIs"
                checked={hudSettings.navigation.pois}
                onChange={(v) =>
                  onUpdateHud({
                    ...hudSettings,
                    navigation: { ...hudSettings.navigation, pois: v },
                  })
                }
              />
              <ToggleChip
                label="GPS Route"
                checked={hudSettings.navigation.gpsRoute}
                onChange={(v) =>
                  onUpdateHud({
                    ...hudSettings,
                    navigation: { ...hudSettings.navigation, gpsRoute: v },
                  })
                }
              />
            </div>

            <SliderRow
              label="Minimap Size"
              value={`${hudSettings.minimapSizePx}px`}
              min={140}
              max={184}
              step={4}
              numValue={hudSettings.minimapSizePx}
              onChange={(v) => onUpdateHud({ ...hudSettings, minimapSizePx: v })}
            />
            <SliderRow
              label="Minimap Opacity"
              value={`${Math.round(hudSettings.minimapOpacity * 100)}%`}
              min={0.45}
              max={1.0}
              step={0.05}
              numValue={hudSettings.minimapOpacity}
              onChange={(v) => onUpdateHud({ ...hudSettings, minimapOpacity: v })}
            />

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#d8d1ec]">Position</span>
              <div className="grid grid-cols-3 gap-1">
                {(['bottom-left', 'bottom-right', 'top-right'] as const).map((pos) => (
                  <button
                    key={pos}
                    type="button"
                    onClick={() => onUpdateHud({ ...hudSettings, minimapPosition: pos })}
                    className={`py-1 border border-[#09070f] text-[9.5px] font-bold uppercase ${
                      hudSettings.minimapPosition === pos
                        ? 'bg-[#ffd23f] text-[#09070f]'
                        : 'bg-[#241c42] text-[#d8d1ec]'
                    }`}
                  >
                    {pos.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase text-[#d8d1ec]">Zoom Level</span>
              <div className="grid grid-cols-3 gap-1">
                {[0, 1, 2].map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => onChangeMapZoom(z)}
                    className={`py-1 border border-[#09070f] text-[10px] font-bold ${
                      mapZoom === z
                        ? 'bg-[#2ce8f5] text-[#09070f]'
                        : 'bg-[#241c42] text-[#d8d1ec]'
                    }`}
                  >
                    {z + 1}× ZOOM
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ==================== HUD & AUDIO TAB ==================== */}
        {tab === 'hud' && (
          <>
            <div className="border-2 border-[#09070f] bg-[#120e24] p-2.5 space-y-2">
              <div className="text-[10px] font-bold uppercase text-[#ffd23f]">
                MINIMAL HUD ELEMENTS
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <ToggleChip
                  label="Show HUD"
                  checked={!hudSettings.hudHidden}
                  onChange={(v) => onUpdateHud({ ...hudSettings, hudHidden: !v })}
                />
                <ToggleChip
                  label="Wanted Stars"
                  checked={hudSettings.playerInfo.wanted}
                  onChange={(v) =>
                    onUpdateHud({
                      ...hudSettings,
                      playerInfo: { ...hudSettings.playerInfo, wanted: v },
                    })
                  }
                />
                <ToggleChip
                  label="Objective Strip"
                  checked={hudSettings.missionInfo.objective}
                  onChange={(v) =>
                    onUpdateHud({
                      ...hudSettings,
                      missionInfo: { ...hudSettings.missionInfo, objective: v },
                    })
                  }
                />
                <ToggleChip
                  label="Story Dialogue"
                  checked={hudSettings.missionInfo.storyStrip}
                  onChange={(v) =>
                    onUpdateHud({
                      ...hudSettings,
                      missionInfo: { ...hudSettings.missionInfo, storyStrip: v },
                    })
                  }
                />
              </div>

              <SliderRow
                label="HUD Scale"
                value={`${Math.round(hudSettings.scale * 100)}%`}
                min={0.8}
                max={1.15}
                step={0.05}
                numValue={hudSettings.scale}
                onChange={(v) => onUpdateHud({ ...hudSettings, scale: v })}
              />
              <SliderRow
                label="Alert Duration"
                value={`${hudSettings.notificationDurationSec.toFixed(1)}s`}
                min={2.5}
                max={7.0}
                step={0.5}
                numValue={hudSettings.notificationDurationSec}
                onChange={(v) => onUpdateHud({ ...hudSettings, notificationDurationSec: v })}
              />
            </div>

            {/* Audio & Campaign Quick Actions */}
            <div className="border-2 border-[#09070f] bg-[#120e24] p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-[#2ce8f5]">AUDIO & SAVE</span>
                <button
                  type="button"
                  onClick={onToggleMute}
                  className={`px-2 py-0.5 border border-[#09070f] text-[9.5px] font-bold flex items-center gap-1 ${
                    muted ? 'bg-[#ff3b5c] text-white' : 'bg-[#39ff88] text-[#09070f]'
                  }`}
                >
                  {muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                  {muted ? 'MUTED' : 'LIVE'}
                </button>
              </div>
              <SliderRow
                label="Master Volume"
                value={`${Math.round(masterVolume * 100)}%`}
                min={0}
                max={1}
                step={0.05}
                numValue={masterVolume}
                onChange={onChangeVolume}
              />
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={onSaveCampaign}
                  className="py-1.5 border-2 border-[#09070f] bg-[#39ff88] text-[#09070f] text-[10px] font-bold uppercase flex items-center justify-center gap-1"
                >
                  <Save className="w-3 h-3" /> SAVE
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenLevels();
                  }}
                  className="py-1.5 border-2 border-[#09070f] bg-[#2ce8f5] text-[#09070f] text-[10px] font-bold uppercase"
                >
                  ALL LEVELS
                </button>
                <button
                  type="button"
                  onClick={onSkipLevel}
                  className="py-1.5 border-2 border-[#09070f] bg-[#ffd23f] text-[#09070f] text-[10px] font-bold uppercase"
                >
                  SKIP LVL
                </button>
              </div>
            </div>
          </>
        )}

        {/* ==================== PERFORMANCE TAB ==================== */}
        {tab === 'performance' && (
          <>
            <div className="border-2 border-[#09070f] bg-[#120e24] p-2.5 space-y-2">
              <div className="text-[10px] font-bold uppercase text-[#ffd23f] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> QUALITY PRESET
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(['low', 'medium', 'high'] as RetroQualityPreset[]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => onUpdateRetro(RETRO_QUALITY_PATCHES[q])}
                    className={`py-2 border-2 border-[#09070f] text-[10.5px] font-bold uppercase ${
                      retroConfig.qualityPreset === q
                        ? 'bg-[#ffd23f] text-[#09070f] shadow-[2px_2px_0_#09070f]'
                        : 'bg-[#241c42] text-[#d8d1ec]'
                    }`}
                  >
                    <div>{q}</div>
                    <div className="text-[9px] opacity-80">
                      {q === 'low' ? '180p' : q === 'medium' ? '270p' : '360p'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-2 border-[#09070f] bg-[#120e24] p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase text-[#2ce8f5] flex items-center gap-1">
                  <Cpu className="w-3.5 h-3.5" /> DEVELOPER FPS & STATS
                </span>
                <ToggleChip
                  label="Show FPS"
                  checked={retroConfig.showDevDiagnostics}
                  onChange={(v) => onUpdateRetro({ showDevDiagnostics: v })}
                />
              </div>
              {retroStatus && (
                <div className="grid grid-cols-2 gap-1.5 text-[10px] font-bold text-[#d8d1ec] pt-1">
                  <div className="border border-[#09070f] bg-[#1b1433] px-2 py-1">
                    FPS: <span className="text-[#39ff88]">{retroStatus.fps}</span> ({retroStatus.frameTimeMs}ms)
                  </div>
                  <div className="border border-[#09070f] bg-[#1b1433] px-2 py-1">
                    RES: <span className="text-[#2ce8f5]">{retroStatus.lowResWidth}×{retroStatus.lowResHeight}</span>
                  </div>
                  <div className="border border-[#09070f] bg-[#1b1433] px-2 py-1">
                    DRAW CALLS: <span className="text-[#ffd23f]">{retroStatus.drawCalls}</span>
                  </div>
                  <div className="border border-[#09070f] bg-[#1b1433] px-2 py-1">
                    TRIANGLES: <span className="text-[#ff7be5]">{(retroStatus.triangles / 1000).toFixed(1)}K</span>
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onResetRetro}
              className="w-full py-2 border-2 border-[#09070f] bg-[#241c42] hover:bg-[#ff3b5c] text-[10.5px] font-bold uppercase flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              RESET DISPLAY PREFERENCES
            </button>
          </>
        )}
      </div>
    </aside>
  );
};

interface SliderRowProps {
  label: string;
  value: string;
  min: number;
  max: number;
  step: number;
  numValue: number;
  onChange: (val: number) => void;
}

const SliderRow: React.FC<SliderRowProps> = ({
  label,
  value,
  min,
  max,
  step,
  numValue,
  onChange,
}) => (
  <label className="block space-y-1">
    <div className="flex items-center justify-between text-[10px] font-bold uppercase">
      <span className="text-[#d8d1ec]">{label}</span>
      <span className="text-[#ffd23f] tabular-nums">{value}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={numValue}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full"
    />
  </label>
);

const ToggleChip: React.FC<{
  label: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}> = ({ label, checked, onChange }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className={`py-1.5 px-2 border-2 border-[#09070f] text-[10px] font-bold uppercase transition-none ${
      checked
        ? 'bg-[#39ff88] text-[#09070f]'
        : 'bg-[#241c42] text-[#d8d1ec]'
    }`}
  >
    {checked ? '✓ ' : ''}
    {label}
  </button>
);
