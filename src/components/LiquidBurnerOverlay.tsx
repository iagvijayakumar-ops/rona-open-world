import React, { useState } from 'react';
import {
  Zap,
  Phone,
  Crosshair,
  Home,
  BookOpen,
  Shield,
  X,
  ChevronLeft,
  Shirt,
  Car,
  Radio,
  Play,
  Pause,
  CloudRain,
  Waves,
  Volume2,
  VolumeX,
  Settings,
  Activity,
  MessageSquare,
  Send,
  PhoneCall,
  Briefcase,
  Wrench,
  FileSearch,
  Sliders,
} from 'lucide-react';
import {
  GameNotification,
  InteriorId,
  SMARTPHONE_CONTACTS,
  SmartphoneMessage,
} from '../data/gameData';
import { RADIO_STATIONS, RadioState } from '../audio/soundEngine';

interface LiquidBurnerOverlayProps {
  open: boolean;
  onClose: () => void;
  zone: string;
  cash: number;
  trace: number;
  rep: number;
  replayMode: boolean;
  unlockedMarksCount: number;
  totalMarksCount: number;
  fundedNodesCount: number;
  ledgerCount: number;
  interiorId: InteriorId;
  floodRigUnlocked: boolean;
  rainOn: boolean;
  floodOn: boolean;
  muted: boolean;
  radioState: RadioState;
  messages: SmartphoneMessage[];
  notifications: GameNotification[];
  onOpenBreach: () => void;
  onOpenLine: () => void;
  onOpenPlan: () => void;
  onOpenLedger: () => void;
  onOpenMirror: () => void;
  onEnterSafehouse: () => void;
  onExitInterior: () => void;
  onOpenWardrobe: () => void;
  onOpenSettings: () => void;
  onToggleTelemetry: () => void;
  onToggleRain: () => void;
  onToggleFlood: () => void;
  onToggleMute: () => void;
  onSummonVehicle: (kind: 'sport' | 'bike' | 'taxi' | 'suv' | 'flood_rig') => void;
  onRadioSelectStation: (idx: number) => void;
  onRadioTogglePlay: () => void;
  onRadioVolume: (v: number) => void;
  onCallContact: (contactId: string) => void;
  onSendQuickReply: (contactId: string, text: string) => void;
  onOpenJobBoard?: () => void;
  onOpenGarage?: () => void;
  onOpenEvidence?: () => void;
  onOpenControlCenter?: () => void;
  alignment?: number;
  heat?: number;
  canBribeStf?: boolean;
  onBribeStf?: () => void;
  onOpenHouseholdTriage?: () => void;
  ammaHealth?: number;
}

type BurnerView = 'home' | 'safehouse' | 'messages';

export const LiquidBurnerOverlay: React.FC<LiquidBurnerOverlayProps> = ({
  open,
  onClose,
  zone,
  cash,
  trace,
  rep,
  replayMode,
  unlockedMarksCount,
  totalMarksCount,
  fundedNodesCount,
  ledgerCount,
  interiorId,
  floodRigUnlocked,
  rainOn,
  floodOn,
  muted,
  radioState,
  messages,
  notifications,
  onOpenBreach,
  onOpenLine,
  onOpenPlan,
  onOpenLedger,
  onOpenMirror,
  onEnterSafehouse,
  onExitInterior,
  onOpenWardrobe,
  onOpenSettings,
  onToggleTelemetry,
  onToggleRain,
  onToggleFlood,
  onToggleMute,
  onSummonVehicle,
  onRadioSelectStation,
  onRadioTogglePlay,
  onRadioVolume,
  onCallContact,
  onSendQuickReply,
  onOpenJobBoard,
  onOpenGarage,
  onOpenEvidence,
  onOpenControlCenter,
  alignment = -15,
  heat = 0,
  canBribeStf = false,
  onBribeStf,
  onOpenHouseholdTriage,
  ammaHealth = 78,
}) => {
  const [view, setView] = useState<BurnerView>('home');
  const [replyTarget, setReplyTarget] = useState<string>('bhai_saab');
  const [replyText, setReplyText] = useState('');

  if (!open) return null;

  const shortZone = zone.split('·')[0].trim();
  const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  const currentStation = RADIO_STATIONS[radioState.stationIdx % RADIO_STATIONS.length];

  const handleSend = () => {
    const trimmed = replyText.trim();
    if (!trimmed) return;
    onSendQuickReply(replyTarget, trimmed);
    setReplyText('');
  };

  return (
    <div
      className="fixed inset-0 z-40 pointer-events-auto"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Floating Apple-style Translucent Liquid Glass Smartphone */}
      <aside
        className="fixed right-5 top-1/2 -translate-y-1/2 w-[396px] max-w-[calc(100vw-2rem)] max-h-[84vh] rounded-[30px] liquid-glass-sheet flex flex-col overflow-hidden text-white"
        aria-label="Raka Burner Smartphone"
      >
        {/* Subtle top phone speaker notch bar */}
        <div className="flex justify-center pt-2.5 pb-1">
          <div className="w-16 h-1 rounded-full bg-white/25" />
        </div>

        {/* Status Header */}
        <div className="flex items-center justify-between px-5 pt-1.5 pb-3 border-b border-white/15">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-[11px] font-medium text-white/70 tabular-nums">
              <span>{nowStr}</span>
              <span className="text-white/35">·</span>
              <span className="truncate">{shortZone}</span>
            </div>
            <div className="flex items-center gap-2.5 mt-0.5 text-xs font-semibold tabular-nums">
              <span>₹{cash.toLocaleString('en-IN')}</span>
              <span className="text-white/30">·</span>
              <span className="text-white/80">Trace {trace}%</span>
              <span className="text-white/30">·</span>
              <span className="text-white/75">{rep} Rep</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {view !== 'home' && (
              <button
                onClick={() => setView('home')}
                className="px-2.5 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-medium text-white/90 flex items-center gap-1 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                Apps
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white/85 transition-colors"
              aria-label="Close Burner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {view === 'home' && (
            <>
              {/* 6 Primary Functional Destinations */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  onClick={onOpenBreach}
                  className="liquid-glass-card text-left p-3.5 rounded-[20px] flex flex-col gap-2"
                >
                  <div className="w-9 h-9 rounded-full bg-white/14 border border-white/20 flex items-center justify-center">
                    <Zap className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-white">Dark-Web Breach</div>
                    <div className="text-[11px] text-white/65 tabular-nums">
                      {unlockedMarksCount}/{totalMarksCount} leaks decrypted
                    </div>
                  </div>
                </button>

                <button
                  onClick={onOpenLine}
                  className="liquid-glass-card text-left p-3.5 rounded-[20px] flex flex-col gap-2"
                >
                  <div className="w-9 h-9 rounded-full bg-white/14 border border-white/20 flex items-center justify-center">
                    <Phone className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-white">The Line</div>
                    <div className="text-[11px] text-white/65">
                      {replayMode ? 'Scripted Voice Call' : 'Live AI Voice Call'}
                    </div>
                  </div>
                </button>

                <button
                  onClick={onOpenPlan}
                  className="liquid-glass-card text-left p-3.5 rounded-[20px] flex flex-col gap-2"
                >
                  <div className="w-9 h-9 rounded-full bg-white/14 border border-white/20 flex items-center justify-center">
                    <Crosshair className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-white">Ransom Plan</div>
                    <div className="text-[11px] text-white/65 tabular-nums">
                      {fundedNodesCount}/4 nodes funded
                    </div>
                  </div>
                </button>

                <button
                  onClick={() => setView('safehouse')}
                  className="liquid-glass-card text-left p-3.5 rounded-[20px] flex flex-col gap-2"
                >
                  <div className="w-9 h-9 rounded-full bg-white/14 border border-white/20 flex items-center justify-center">
                    <Home className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-white">Safehouse</div>
                    <div className="text-[11px] text-white/65">
                      Gear, Garage &amp; Radio
                    </div>
                  </div>
                </button>

                <button
                  onClick={onOpenLedger}
                  className="liquid-glass-card text-left p-3.5 rounded-[20px] flex flex-col gap-2"
                >
                  <div className="w-9 h-9 rounded-full bg-white/14 border border-white/20 flex items-center justify-center">
                    <BookOpen className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-white">Ledger</div>
                    <div className="text-[11px] text-white/65 tabular-nums">
                      {ledgerCount} calls logged
                    </div>
                  </div>
                </button>

                <button
                  onClick={onOpenMirror}
                  className="liquid-glass-card text-left p-3.5 rounded-[20px] flex flex-col gap-2"
                >
                  <div className="w-9 h-9 rounded-full bg-white/14 border border-white/20 flex items-center justify-center">
                    <Shield className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <div className="text-[13px] font-semibold text-white">The Mirror</div>
                    <div className="text-[11px] text-white/65">
                      Helpline 1930 Defense
                    </div>
                  </div>
                </button>

                {onOpenJobBoard && (
                  <button
                    onClick={onOpenJobBoard}
                    className="liquid-glass-card text-left p-3.5 rounded-[20px] flex flex-col gap-2"
                  >
                    <div className="w-9 h-9 rounded-full bg-white/14 border border-white/20 flex items-center justify-center">
                      <Briefcase className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <div className="text-[13px] font-semibold text-white">Job Board</div>
                      <div className="text-[11px] text-white/65">
                        Repeatable Contracts
                      </div>
                    </div>
                  </button>
                )}

                {onOpenGarage && (
                  <button
                    onClick={onOpenGarage}
                    className="liquid-glass-card text-left p-3.5 rounded-[20px] flex flex-col gap-2"
                  >
                    <div className="w-9 h-9 rounded-full bg-white/14 border border-white/20 flex items-center justify-center">
                      <Wrench className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <div className="text-[13px] font-semibold text-white">Mod Garage</div>
                      <div className="text-[11px] text-white/65">
                        Tune, Paint &amp; Upgrades
                      </div>
                    </div>
                  </button>
                )}
              </div>

              {(onOpenEvidence || onOpenControlCenter || onOpenHouseholdTriage) && (
                <div className="grid grid-cols-2 gap-2">
                  {onOpenHouseholdTriage && (
                    <button
                      onClick={onOpenHouseholdTriage}
                      className="col-span-2 liquid-glass-card px-3.5 py-2.5 rounded-[16px] flex items-center justify-between text-[12px] font-semibold text-amber-200 border border-amber-400/35"
                    >
                      <span className="flex items-center gap-2">
                        <Home className="w-4 h-4 text-amber-300" /> Old Rona Household Triage (Amma)
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-amber-300">
                        Health {ammaHealth}%
                      </span>
                    </button>
                  )}
                  {canBribeStf && heat > 0 && onBribeStf && (
                    <button
                      onClick={onBribeStf}
                      disabled={cash < 10000}
                      className="col-span-2 px-3.5 py-2.5 rounded-[16px] bg-rose-950/70 hover:bg-rose-900/75 disabled:opacity-45 border border-rose-400/50 flex items-center justify-between text-[12px] font-semibold text-rose-100"
                    >
                      <span className="flex items-center gap-2">
                        <Shield className="w-4 h-4 text-rose-300" /> Bribe STF Dispatcher (Clear Heat)
                      </span>
                      <span className="font-mono text-[11px] tabular-nums text-rose-200">
                        ₹10,000
                      </span>
                    </button>
                  )}
                  {onOpenEvidence && (
                    <button
                      onClick={onOpenEvidence}
                      className="liquid-glass-card px-3 py-2 rounded-[14px] flex items-center gap-2 text-[12px] font-medium text-white"
                    >
                      <FileSearch className="w-3.5 h-3.5" /> Evidence Board
                    </button>
                  )}
                  {onOpenControlCenter && (
                    <button
                      onClick={onOpenControlCenter}
                      className="liquid-glass-card px-3 py-2 rounded-[14px] flex items-center gap-2 text-[12px] font-medium text-white"
                    >
                      <Sliders className="w-3.5 h-3.5" /> HUD Controls
                    </button>
                  )}
                </div>
              )}

              <div className="px-3 py-2 rounded-[14px] bg-white/6 border border-white/12 flex items-center justify-between text-[11px] font-mono">
                <span className="text-white/65">Grey Alignment</span>
                <span className={alignment > 25 ? 'text-amber-300 font-semibold' : alignment < -25 ? 'text-rose-300 font-semibold' : 'text-cyan-300 font-semibold'}>
                  {alignment > 25 ? `Robin Hood (+${alignment})` : alignment < -25 ? `Selfish Thief (${alignment})` : `Conflicted Survivor (${alignment >= 0 ? `+${alignment}` : alignment})`}
                </span>
              </div>

              {/* Recent Encrypted Messages Preview */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-medium text-white/65 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Recent Messages
                  </span>
                  <button
                    onClick={() => setView('messages')}
                    className="text-[11px] font-medium text-white/85 hover:text-white transition-colors"
                  >
                    Open Inbox ({messages.length})
                  </button>
                </div>

                <div className="space-y-1.5">
                  {messages.slice(0, 3).map((m) => (
                    <button
                      key={m.id}
                      onClick={() => {
                        setReplyTarget(m.contactId);
                        setView('messages');
                      }}
                      className="w-full text-left liquid-glass-card rounded-[16px] px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-white truncate">{m.from}</span>
                        <span className="text-[10px] text-white/55 tabular-nums shrink-0">{m.time}</span>
                      </div>
                      <p className="text-[11.5px] text-white/75 line-clamp-2 mt-0.5 leading-snug">
                        {m.text}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* SAFEHOUSE, GARAGE, RADIO & SYSTEM SUB-VIEW */}
          {view === 'safehouse' && (
            <div className="space-y-4">
              {/* Quick Safehouse & Wardrobe Actions */}
              <div className="grid grid-cols-2 gap-2">
                {interiorId !== 'EXTERIOR' ? (
                  <button
                    onClick={() => {
                      onExitInterior();
                      onClose();
                    }}
                    className="liquid-glass-card rounded-[16px] px-3.5 py-2.5 text-left flex items-center gap-2 text-xs font-medium"
                  >
                    <Home className="w-4 h-4 text-white/90" />
                    Step Outside
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      onEnterSafehouse();
                      onClose();
                    }}
                    className="liquid-glass-card rounded-[16px] px-3.5 py-2.5 text-left flex items-center gap-2 text-xs font-medium"
                  >
                    <Home className="w-4 h-4 text-white/90" />
                    Enter Safehouse
                  </button>
                )}

                <button
                  onClick={onOpenWardrobe}
                  className="liquid-glass-card rounded-[16px] px-3.5 py-2.5 text-left flex items-center gap-2 text-xs font-medium"
                >
                  <Shirt className="w-4 h-4 text-white/90" />
                  Wardrobe &amp; Cape
                </button>
              </div>

              {/* Garage Curbside Summon */}
              <div className="space-y-2">
                <div className="text-[11px] font-medium text-white/65 flex items-center gap-1.5">
                  <Car className="w-3.5 h-3.5" />
                  Mod Garage · Curbside Delivery
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'sport', label: 'K-9 Street Coupe' },
                      { id: 'bike', label: 'Silk Grid Superbike' },
                      { id: 'taxi', label: 'Cyber Auto-Cab' },
                      { id: 'suv', label: 'Armored SUV' },
                      ...(floodRigUnlocked ? [{ id: 'flood_rig' as const, label: 'Flood-Spec Heavy Rig' }] : []),
                    ] as Array<{ id: 'sport' | 'bike' | 'taxi' | 'suv' | 'flood_rig'; label: string }>
                  ).map((v) => (
                    <button
                      key={v.id}
                      onClick={() => onSummonVehicle(v.id)}
                      className="liquid-glass-card rounded-[14px] px-3 py-2 text-left text-xs text-white/90"
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Radio Tuner */}
              <div className="liquid-glass-card rounded-[18px] p-3.5 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <Radio className="w-4 h-4 text-white/85 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">
                        {radioState.enabled ? `${currentStation.name} ${currentStation.freq}` : 'City Radio Off'}
                      </div>
                      <div className="text-[11px] text-white/60 truncate">{currentStation.genre}</div>
                    </div>
                  </div>
                  <button
                    onClick={onRadioTogglePlay}
                    className="p-2 rounded-full bg-white/14 hover:bg-white/24 transition-colors"
                    aria-label="Toggle radio playback"
                  >
                    {radioState.enabled && !radioState.paused ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {RADIO_STATIONS.map((st, idx) => (
                    <button
                      key={st.freq}
                      onClick={() => onRadioSelectStation(idx)}
                      className={`px-2 py-1 rounded-full text-[10.5px] transition-colors ${
                        radioState.enabled && radioState.stationIdx === idx
                          ? 'bg-white/28 text-white font-semibold'
                          : 'bg-white/8 text-white/70 hover:bg-white/15'
                      }`}
                    >
                      {st.name}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <Volume2 className="w-3.5 h-3.5 text-white/65 shrink-0" />
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={Math.round(radioState.volume * 100)}
                    onChange={(e) => onRadioVolume(Number(e.target.value) / 100)}
                    className="w-full accent-white h-1 cursor-pointer"
                    aria-label="Radio volume"
                  />
                </div>
              </div>

              {/* Environment & Utility Controls */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={onToggleRain}
                  className={`rounded-[14px] px-3 py-2 text-xs font-medium flex items-center gap-2 border transition-colors ${
                    rainOn
                      ? 'bg-white/22 border-white/35 text-white'
                      : 'bg-white/8 border-white/15 text-white/75 hover:bg-white/14'
                  }`}
                >
                  <CloudRain className="w-3.5 h-3.5" />
                  {rainOn ? 'Rain Active' : 'Rain Off'}
                </button>
                <button
                  onClick={onToggleFlood}
                  className={`rounded-[14px] px-3 py-2 text-xs font-medium flex items-center gap-2 border transition-colors ${
                    floodOn
                      ? 'bg-white/22 border-white/35 text-white'
                      : 'bg-white/8 border-white/15 text-white/75 hover:bg-white/14'
                  }`}
                >
                  <Waves className="w-3.5 h-3.5" />
                  {floodOn ? 'Flood Active' : 'Flood Off'}
                </button>
                <button
                  onClick={onToggleMute}
                  className="liquid-glass-card rounded-[14px] px-3 py-2 text-xs font-medium flex items-center gap-2"
                >
                  {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  {muted ? 'Audio Muted' : 'Audio On'}
                </button>
                <button
                  onClick={onOpenSettings}
                  className="liquid-glass-card rounded-[14px] px-3 py-2 text-xs font-medium flex items-center gap-2"
                >
                  <Settings className="w-3.5 h-3.5" />
                  Settings &amp; Save
                </button>
                <button
                  onClick={onToggleTelemetry}
                  className="col-span-2 liquid-glass-card rounded-[14px] px-3 py-2 text-xs font-medium flex items-center justify-center gap-2 text-white/80"
                >
                  <Activity className="w-3.5 h-3.5" />
                  Diagnostics &amp; Research Scope (F9)
                </button>
              </div>
            </div>
          )}

          {/* MESSAGES & CONTACTS SUB-VIEW */}
          {view === 'messages' && (
            <div className="space-y-3">
              {/* Quick Call Contacts */}
              <div className="flex flex-wrap gap-1.5">
                {SMARTPHONE_CONTACTS.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setReplyTarget(c.id);
                      onCallContact(c.id);
                    }}
                    className={`px-2.5 py-1.5 rounded-full text-[11px] flex items-center gap-1.5 border transition-colors ${
                      replyTarget === c.id
                        ? 'bg-white/24 border-white/35 text-white font-medium'
                        : 'bg-white/8 border-white/15 text-white/75 hover:bg-white/15'
                    }`}
                  >
                    <PhoneCall className="w-3 h-3" />
                    {c.name.split('·')[0].trim()}
                  </button>
                ))}
              </div>

              {/* Message Feed */}
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {messages.map((m) => (
                  <div key={m.id} className="liquid-glass-card rounded-[16px] px-3.5 py-2.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-white">{m.from}</span>
                      <span className="text-white/50 tabular-nums">{m.time}</span>
                    </div>
                    <p className="text-xs text-white/82 mt-1 leading-relaxed">{m.text}</p>
                  </div>
                ))}
                {notifications.slice(0, 3).map((n) => (
                  <div key={n.id} className="rounded-[14px] px-3 py-2 bg-white/6 border border-white/12">
                    <div className="flex items-center justify-between text-[10.5px] text-white/65">
                      <span>{n.sender}</span>
                      <span className="tabular-nums">{n.timestamp}</span>
                    </div>
                    <div className="text-xs font-medium text-white mt-0.5">{n.title}</div>
                    <div className="text-[11px] text-white/75">{n.body}</div>
                  </div>
                ))}
              </div>

              {/* Quick Reply Bar */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSend();
                  }}
                  placeholder="Send encrypted reply..."
                  className="flex-1 rounded-full px-3.5 py-2 text-xs bg-white/10 border border-white/20 text-white placeholder:text-white/45 focus:outline-none focus:border-white/40"
                />
                <button
                  onClick={handleSend}
                  className="p-2 rounded-full bg-white/22 hover:bg-white/32 text-white transition-colors"
                  aria-label="Send message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Hint */}
        <div className="px-5 py-2.5 border-t border-white/12 flex items-center justify-between text-[11px] text-white/55">
          <span>Encrypted Burner · Rona</span>
          <span className="tabular-nums">Tab or Esc to close</span>
        </div>
      </aside>
    </div>
  );
};
