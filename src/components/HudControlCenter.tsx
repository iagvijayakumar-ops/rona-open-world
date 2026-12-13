import React, { useState } from 'react';
import {
  Sliders,
  X,
  Eye,
  EyeOff,
  Smartphone,
  Map as MapIcon,
  Briefcase,
  Radio,
  Car,
  Shirt,
  FileSearch,
  BookOpen,
  CloudRain,
  Waves,
  Volume2,
  VolumeX,
  Activity,
  Settings,
  RotateCcw,
  Sun,
  Moon,
  Shield,
  Wrench,
  Sparkles,
} from 'lucide-react';
import {
  createHudPreset,
  DEFAULT_MINIMAL_HUD,
  HudDisplayMode,
  HudSettings,
} from '../data/hudSettings';
import { RADIO_STATIONS, RadioState } from '../audio/soundEngine';

export interface HudControlCenterProps {
  open: boolean;
  onClose: () => void;
  hud: HudSettings;
  onChangeHud: (next: HudSettings) => void;
  timeMode: 'day' | 'night';
  onSetTimeMode: (mode: 'day' | 'night') => void;
  floodStage: number;
  floodStageLabel: string;
  onSetFloodStage: (stage: number) => void;
  rainOn: boolean;
  onToggleRain: () => void;
  muted: boolean;
  onToggleMute: () => void;
  radioState: RadioState;
  onRadioTogglePlay: () => void;
  onRadioNext: () => void;
  // Quick-access launchers for every game feature
  onOpenBurner: () => void;
  onOpenMap: () => void;
  onOpenJobBoard: () => void;
  onOpenGarage: () => void;
  onOpenWardrobe: () => void;
  onOpenEvidence: () => void;
  onOpenLedger: () => void;
  onOpenMissionHistory: () => void;
  onOpenDiagnostics: () => void;
  onOpenSettings: () => void;
  onClearHeat?: () => void;
  heat: number;
}

type ControlTab = 'display' | 'elements' | 'quick';

const FLOOD_STAGES = [
  { stage: 0, label: 'Clear' },
  { stage: 1, label: 'Heavy Rain' },
  { stage: 2, label: 'Rising' },
  { stage: 3, label: 'Severe' },
  { stage: 4, label: 'Crisis' },
  { stage: 5, label: 'Recovery' },
];

export const HudControlCenter: React.FC<HudControlCenterProps> = ({
  open,
  onClose,
  hud,
  onChangeHud,
  timeMode,
  onSetTimeMode,
  floodStage,
  floodStageLabel,
  onSetFloodStage,
  rainOn,
  onToggleRain,
  muted,
  onToggleMute,
  radioState,
  onRadioTogglePlay,
  onRadioNext,
  onOpenBurner,
  onOpenMap,
  onOpenJobBoard,
  onOpenGarage,
  onOpenWardrobe,
  onOpenEvidence,
  onOpenLedger,
  onOpenMissionHistory,
  onOpenDiagnostics,
  onOpenSettings,
  heat,
}) => {
  const [tab, setTab] = useState<ControlTab>('display');

  if (!open) return null;

  const currentStation = RADIO_STATIONS[radioState.stationIdx] ?? RADIO_STATIONS[0];

  const applyMode = (mode: Exclude<HudDisplayMode, 'custom'>) => {
    onChangeHud(createHudPreset(mode, hud));
  };

  const toggleGroupFlag = <
    G extends 'playerInfo' | 'missionInfo' | 'navigation' | 'vehicleHud' | 'notifications' | 'quickAccess',
    K extends keyof HudSettings[G]
  >(
    group: G,
    key: K
  ) => {
    onChangeHud({
      ...hud,
      mode: 'custom',
      [group]: {
        ...hud[group],
        [key]: !hud[group][key],
      },
    });
  };

  const renderToggleChip = (
    label: string,
    active: boolean,
    onClick: () => void
  ) => (
    <button
      key={label}
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 rounded-[12px] text-[12px] font-medium flex items-center justify-between gap-2 border transition-all ${
        active
          ? 'bg-white/22 border-white/42 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]'
          : 'bg-white/6 border-white/14 text-white/60 hover:bg-white/12 hover:text-white/85'
      }`}
    >
      <span className="truncate">{label}</span>
      <span
        className={`w-2 h-2 rounded-full shrink-0 transition-colors ${
          active ? 'bg-white shadow-[0_0_8px_rgba(255,255,255,0.8)]' : 'bg-white/25'
        }`}
      />
    </button>
  );

  return (
    <div
      className="fixed top-20 right-5 z-40 w-[390px] max-w-[calc(100vw-2.5rem)] max-h-[calc(100vh-7rem)] flex flex-col liquid-glass-sheet rounded-[26px] text-white overflow-hidden animate-glass-enter"
      role="dialog"
      aria-label="HUD Control Center"
    >
      {/* Header */}
      <div className="px-4 py-3.5 border-b border-white/15 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-white/14 border border-white/25 flex items-center justify-center">
            <Sliders className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="text-[14px] font-semibold tracking-tight leading-tight">
              HUD Control Center
            </div>
            <div className="text-[11px] text-white/65 leading-tight mt-0.5">
              Live overlay · Shortcut [{hud.controlCenterKey}]
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChangeHud({ ...hud, hudHidden: !hud.hudHidden })}
            className={`px-2.5 py-1.5 rounded-full text-[11.5px] font-medium flex items-center gap-1.5 border transition-colors ${
              hud.hudHidden
                ? 'bg-white/24 border-white/40 text-white'
                : 'bg-white/10 border-white/20 text-white/85 hover:bg-white/18'
            }`}
            title={hud.hudHidden ? 'Show HUD' : 'Hide HUD'}
          >
            {hud.hudHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            <span>{hud.hudHidden ? 'Show' : 'Hide'}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white/85 transition-colors"
            aria-label="Close HUD Control Center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="px-4 pt-3 pb-2 shrink-0">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-white/8 border border-white/16">
          {(
            [
              { id: 'display', label: 'Display' },
              { id: 'elements', label: 'HUD Modules' },
              { id: 'quick', label: 'Quick Access' },
            ] as { id: ControlTab; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`py-1.5 rounded-full text-[12px] font-medium transition-all ${
                tab === t.id
                  ? 'bg-white/24 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Body */}
      <div className="px-4 pb-4 pt-1 overflow-y-auto space-y-4 flex-1">
        {tab === 'display' && (
          <>
            {/* Mode Presets */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-medium uppercase tracking-wider text-white/60">
                  Display Mode
                </span>
                <span className="text-[11px] text-white/70 capitalize">{hud.mode}</span>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {(['minimal', 'expanded', 'cinematic', 'full'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => applyMode(m)}
                    className={`py-2 rounded-[14px] text-[12px] font-medium capitalize border transition-all ${
                      hud.mode === m
                        ? 'bg-white/24 border-white/45 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]'
                        : 'bg-white/8 border-white/15 text-white/75 hover:bg-white/14'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Optical & Layout Sliders */}
            <div className="p-3.5 rounded-[18px] liquid-glass-card space-y-3">
              <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-white/65">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Optical Glass &amp; Scale
                </span>
                <button
                  type="button"
                  onClick={() => onChangeHud({ ...DEFAULT_MINIMAL_HUD })}
                  className="flex items-center gap-1 text-white/70 hover:text-white normal-case tracking-normal"
                >
                  <RotateCcw className="w-3 h-3" /> Reset
                </button>
              </div>

              {(
                [
                  {
                    label: 'HUD Scale',
                    value: hud.scale,
                    min: 0.8,
                    max: 1.2,
                    step: 0.02,
                    display: `${Math.round(hud.scale * 100)}%`,
                    onChange: (v: number) => onChangeHud({ ...hud, scale: v }),
                  },
                  {
                    label: 'HUD Opacity',
                    value: hud.opacity,
                    min: 0.45,
                    max: 1.0,
                    step: 0.02,
                    display: `${Math.round(hud.opacity * 100)}%`,
                    onChange: (v: number) => onChangeHud({ ...hud, opacity: v }),
                  },
                  {
                    label: 'Text Size',
                    value: hud.textSize,
                    min: 0.86,
                    max: 1.18,
                    step: 0.02,
                    display: `${Math.round(hud.textSize * 100)}%`,
                    onChange: (v: number) => onChangeHud({ ...hud, textSize: v }),
                  },
                  {
                    label: 'Glass Blur Intensity',
                    value: hud.glassIntensity,
                    min: 0.5,
                    max: 1.5,
                    step: 0.05,
                    display: `${Math.round(hud.glassIntensity * 100)}%`,
                    onChange: (v: number) => onChangeHud({ ...hud, glassIntensity: v }),
                  },
                  {
                    label: 'Lens Magnification',
                    value: hud.magnificationIntensity,
                    min: 0.0,
                    max: 1.8,
                    step: 0.05,
                    display:
                      hud.magnificationIntensity <= 0.05
                        ? 'Off'
                        : `${Math.round(hud.magnificationIntensity * 100)}%`,
                    onChange: (v: number) =>
                      onChangeHud({ ...hud, magnificationIntensity: v }),
                  },
                  {
                    label: 'Story Strip Opacity',
                    value: hud.storyStripOpacity ?? 0.72,
                    min: 0.35,
                    max: 0.95,
                    step: 0.05,
                    display: `${Math.round((hud.storyStripOpacity ?? 0.72) * 100)}%`,
                    onChange: (v: number) =>
                      onChangeHud({ ...hud, storyStripOpacity: v }),
                  },
                ] as const
              ).map((s) => (
                <div key={s.label} className="space-y-1">
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-white/80">{s.label}</span>
                    <span className="tabular-nums text-white/95 font-medium">
                      {s.display}
                    </span>
                  </div>
                  <input
                    type="range"
                    className="w-full lg-slider"
                    min={s.min}
                    max={s.max}
                    step={s.step}
                    value={s.value}
                    onChange={(e) => s.onChange(Number(e.target.value))}
                  />
                </div>
              ))}
            </div>

            {/* Keybinds */}
            <div className="p-3.5 rounded-[18px] liquid-glass-card space-y-2.5">
              <div className="text-[11px] font-medium uppercase tracking-wider text-white/65">
                Shortcuts
              </div>
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-white/80">Control Center Key</span>
                <div className="flex gap-1">
                  {(['F9', 'F8', 'Backquote'] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => onChangeHud({ ...hud, controlCenterKey: k })}
                      className={`px-2.5 py-1 rounded-[10px] text-[11px] border ${
                        hud.controlCenterKey === k
                          ? 'bg-white/24 border-white/45 text-white'
                          : 'bg-white/8 border-white/15 text-white/65'
                      }`}
                    >
                      {k === 'Backquote' ? '`' : k}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-white/80">Jump Keybind</span>
                <div className="flex gap-1">
                  {(['Space', 'KeyV'] as const).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => onChangeHud({ ...hud, jumpKey: k })}
                      className={`px-2.5 py-1 rounded-[10px] text-[11px] border ${
                        hud.jumpKey === k
                          ? 'bg-white/24 border-white/45 text-white'
                          : 'bg-white/8 border-white/15 text-white/65'
                      }`}
                    >
                      {k === 'Space' ? 'Space' : 'V'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}

        {tab === 'elements' && (
          <div className="space-y-3.5">
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-white/60 mb-2">
                Player Info
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {renderToggleChip('District', hud.playerInfo.district, () =>
                  toggleGroupFlag('playerInfo', 'district')
                )}
                {renderToggleChip('Cash', hud.playerInfo.cash, () =>
                  toggleGroupFlag('playerInfo', 'cash')
                )}
                {renderToggleChip('Wanted Stars', hud.playerInfo.wanted, () =>
                  toggleGroupFlag('playerInfo', 'wanted')
                )}
                {renderToggleChip('Heat Status', hud.playerInfo.heat, () =>
                  toggleGroupFlag('playerInfo', 'heat')
                )}
                {renderToggleChip('Trace Bar', hud.playerInfo.trace, () =>
                  toggleGroupFlag('playerInfo', 'trace')
                )}
                {renderToggleChip('Reputation', hud.playerInfo.reputation, () =>
                  toggleGroupFlag('playerInfo', 'reputation')
                )}
                {renderToggleChip('Health Bar', hud.playerInfo.health, () =>
                  toggleGroupFlag('playerInfo', 'health')
                )}
                {renderToggleChip('Stamina Bar', hud.playerInfo.stamina, () =>
                  toggleGroupFlag('playerInfo', 'stamina')
                )}
                {renderToggleChip('Vehicle Status', hud.playerInfo.vehicleStatus, () =>
                  toggleGroupFlag('playerInfo', 'vehicleStatus')
                )}
                {renderToggleChip('Grey Alignment', hud.playerInfo.alignment, () =>
                  toggleGroupFlag('playerInfo', 'alignment')
                )}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-white/60 mb-2">
                Mission &amp; Contracts
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {renderToggleChip('Active Objective', hud.missionInfo.objective, () =>
                  toggleGroupFlag('missionInfo', 'objective')
                )}
                {renderToggleChip('Story Strip', hud.missionInfo.storyStrip, () =>
                  toggleGroupFlag('missionInfo', 'storyStrip')
                )}
                {renderToggleChip('Progress Details', hud.missionInfo.progress, () =>
                  toggleGroupFlag('missionInfo', 'progress')
                )}
                {renderToggleChip('Target Distance', hud.missionInfo.distance, () =>
                  toggleGroupFlag('missionInfo', 'distance')
                )}
                {renderToggleChip('Job Timer', hud.missionInfo.timer, () =>
                  toggleGroupFlag('missionInfo', 'timer')
                )}
                {renderToggleChip('Reward Preview', hud.missionInfo.rewards, () =>
                  toggleGroupFlag('missionInfo', 'rewards')
                )}
                {renderToggleChip('Job Alerts', hud.missionInfo.jobNotifications, () =>
                  toggleGroupFlag('missionInfo', 'jobNotifications')
                )}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-white/60 mb-2">
                Navigation
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {renderToggleChip('Circular Radar', hud.navigation.circularRadar, () =>
                  toggleGroupFlag('navigation', 'circularRadar')
                )}
                {renderToggleChip('Expanded Minimap', hud.navigation.expandedMinimap, () =>
                  toggleGroupFlag('navigation', 'expandedMinimap')
                )}
                {renderToggleChip('GPS Route', hud.navigation.gpsRoute, () =>
                  toggleGroupFlag('navigation', 'gpsRoute')
                )}
                {renderToggleChip('Turn Guidance', hud.navigation.turnByTurn, () =>
                  toggleGroupFlag('navigation', 'turnByTurn')
                )}
                {renderToggleChip('District POIs', hud.navigation.pois, () =>
                  toggleGroupFlag('navigation', 'pois')
                )}
                {renderToggleChip('Waypoints', hud.navigation.waypoints, () =>
                  toggleGroupFlag('navigation', 'waypoints')
                )}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-white/60 mb-2">
                Vehicle HUD
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {renderToggleChip('Speedometer', hud.vehicleHud.speed, () =>
                  toggleGroupFlag('vehicleHud', 'speed')
                )}
                {renderToggleChip('Vehicle Name', hud.vehicleHud.vehicleName, () =>
                  toggleGroupFlag('vehicleHud', 'vehicleName')
                )}
                {renderToggleChip('Damage / Integrity', hud.vehicleHud.damage, () =>
                  toggleGroupFlag('vehicleHud', 'damage')
                )}
                {renderToggleChip('Gear Indicator', hud.vehicleHud.gear, () =>
                  toggleGroupFlag('vehicleHud', 'gear')
                )}
                {renderToggleChip('Handbrake State', hud.vehicleHud.handbrake, () =>
                  toggleGroupFlag('vehicleHud', 'handbrake')
                )}
                {renderToggleChip('Engine Condition', hud.vehicleHud.engineCondition, () =>
                  toggleGroupFlag('vehicleHud', 'engineCondition')
                )}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-white/60 mb-2">
                Notifications &amp; Scanners
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {renderToggleChip('Messages', hud.notifications.messages, () =>
                  toggleGroupFlag('notifications', 'messages')
                )}
                {renderToggleChip('Incoming Calls', hud.notifications.calls, () =>
                  toggleGroupFlag('notifications', 'calls')
                )}
                {renderToggleChip('Bank Alerts', hud.notifications.bankAlerts, () =>
                  toggleGroupFlag('notifications', 'bankAlerts')
                )}
                {renderToggleChip('Police Scanner', hud.notifications.policeScanner, () =>
                  toggleGroupFlag('notifications', 'policeScanner')
                )}
                {renderToggleChip('Job Invites', hud.notifications.jobInvites, () =>
                  toggleGroupFlag('notifications', 'jobInvites')
                )}
                {renderToggleChip('Flood Warnings', hud.notifications.emergencyWarnings, () =>
                  toggleGroupFlag('notifications', 'emergencyWarnings')
                )}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-white/60 mb-2">
                Bottom Quick Dock
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {renderToggleChip('Burner', hud.quickAccess.burner, () =>
                  toggleGroupFlag('quickAccess', 'burner')
                )}
                {renderToggleChip('City Map', hud.quickAccess.map, () =>
                  toggleGroupFlag('quickAccess', 'map')
                )}
                {renderToggleChip('Job Board', hud.quickAccess.jobBoard, () =>
                  toggleGroupFlag('quickAccess', 'jobBoard')
                )}
                {renderToggleChip('Radio', hud.quickAccess.radio, () =>
                  toggleGroupFlag('quickAccess', 'radio')
                )}
                {renderToggleChip('Garage', hud.quickAccess.garage, () =>
                  toggleGroupFlag('quickAccess', 'garage')
                )}
                {renderToggleChip('Wardrobe', hud.quickAccess.wardrobe, () =>
                  toggleGroupFlag('quickAccess', 'wardrobe')
                )}
                {renderToggleChip('Evidence', hud.quickAccess.evidence, () =>
                  toggleGroupFlag('quickAccess', 'evidence')
                )}
                {renderToggleChip('Story Archive', hud.quickAccess.missionHistory, () =>
                  toggleGroupFlag('quickAccess', 'missionHistory')
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'quick' && (
          <div className="space-y-3.5">
            {/* Every HUD feature accessible here */}
            <div>
              <div className="text-[11px] font-medium uppercase tracking-wider text-white/60 mb-2">
                City &amp; Detective Systems
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { label: 'Burner Phone', icon: Smartphone, onClick: onOpenBurner },
                  { label: 'City Map', icon: MapIcon, onClick: onOpenMap },
                  { label: 'Job Board', icon: Briefcase, onClick: onOpenJobBoard },
                  { label: 'Mod Garage', icon: Wrench, onClick: onOpenGarage },
                  { label: 'Evidence Board', icon: FileSearch, onClick: onOpenEvidence },
                  { label: 'Wardrobe', icon: Shirt, onClick: onOpenWardrobe },
                  { label: 'Ledger', icon: BookOpen, onClick: onOpenLedger },
                  { label: 'Story Missions', icon: Shield, onClick: onOpenMissionHistory },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => {
                        onClose();
                        item.onClick();
                      }}
                      className="p-2.5 rounded-[14px] liquid-glass-card flex items-center gap-2.5 text-left"
                    >
                      <div className="w-7 h-7 rounded-full bg-white/12 flex items-center justify-center shrink-0">
                        <Icon className="w-3.5 h-3.5 text-white" />
                      </div>
                      <span className="text-[12.5px] font-medium text-white truncate">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic 5-Stage Flood Crisis Control */}
            <div className="p-3 rounded-[18px] liquid-glass-card space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-wider text-white/65 flex items-center gap-1.5">
                  <Waves className="w-3.5 h-3.5" /> Monsoon Flood Crisis
                </span>
                <span className="text-[11.5px] font-semibold text-white">
                  Stage {floodStage} · {floodStageLabel}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {FLOOD_STAGES.map((f) => (
                  <button
                    key={f.stage}
                    type="button"
                    onClick={() => onSetFloodStage(f.stage)}
                    className={`py-1.5 px-2 rounded-[11px] text-[11px] font-medium border transition-colors ${
                      floodStage === f.stage
                        ? 'bg-white/24 border-white/45 text-white'
                        : 'bg-white/6 border-white/14 text-white/70 hover:bg-white/14'
                    }`}
                  >
                    {f.stage}. {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Atmosphere & Radio */}
            <div className="p-3 rounded-[18px] liquid-glass-card space-y-2.5">
              <div className="text-[11px] font-medium uppercase tracking-wider text-white/65">
                Atmosphere &amp; Audio
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <button
                  type="button"
                  onClick={() => onSetTimeMode(timeMode === 'day' ? 'night' : 'day')}
                  className="py-2 px-2 rounded-[12px] bg-white/10 hover:bg-white/18 border border-white/18 text-[11.5px] flex items-center justify-center gap-1.5"
                >
                  {timeMode === 'day' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                  <span>{timeMode === 'day' ? 'Day' : 'Night'}</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleRain}
                  className={`py-2 px-2 rounded-[12px] border text-[11.5px] flex items-center justify-center gap-1.5 ${
                    rainOn
                      ? 'bg-white/22 border-white/40 text-white'
                      : 'bg-white/8 border-white/16 text-white/70'
                  }`}
                >
                  <CloudRain className="w-3.5 h-3.5" />
                  <span>Rain</span>
                </button>
                <button
                  type="button"
                  onClick={onToggleMute}
                  className={`py-2 px-2 rounded-[12px] border text-[11.5px] flex items-center justify-center gap-1.5 ${
                    muted
                      ? 'bg-white/22 border-white/40 text-white'
                      : 'bg-white/8 border-white/16 text-white/70'
                  }`}
                >
                  {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{muted ? 'Muted' : 'Sound'}</span>
                </button>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/12">
                <div className="min-w-0">
                  <div className="text-[10.5px] text-white/55 flex items-center gap-1">
                    <Radio className="w-3 h-3" /> RONA FM
                  </div>
                  <div className="text-[12px] font-medium truncate">
                    {radioState.enabled && !radioState.paused
                      ? `${currentStation.freq} · ${currentStation.name}`
                      : 'Radio Off'}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={onRadioTogglePlay}
                    className="px-2.5 py-1 rounded-full bg-white/14 hover:bg-white/24 text-[11px] font-medium"
                  >
                    {radioState.enabled && !radioState.paused ? 'Pause' : 'Play'}
                  </button>
                  <button
                    type="button"
                    onClick={onRadioNext}
                    className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-[11px] font-medium"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>

            {/* Utilities: Diagnostics & Settings */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDiagnostics();
                }}
                className="p-2.5 rounded-[14px] liquid-glass-card flex items-center justify-center gap-2 text-[12px] font-medium"
              >
                <Activity className="w-3.5 h-3.5" /> Diagnostics
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSettings();
                }}
                className="p-2.5 rounded-[14px] liquid-glass-card flex items-center justify-center gap-2 text-[12px] font-medium"
              >
                <Settings className="w-3.5 h-3.5" /> Save &amp; Settings
              </button>
            </div>

            {heat > 0 && (
              <div className="text-[11px] text-white/65 text-center flex items-center justify-center gap-1.5">
                <Car className="w-3.5 h-3.5" /> Police pursuit active · Heat {heat}/5
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
