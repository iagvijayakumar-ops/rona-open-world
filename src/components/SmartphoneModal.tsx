import React, { useEffect, useState } from 'react';
import {
  X,
  Phone,
  MessageSquare,
  Bell,
  MapPin,
  Target,
  Car,
  Radio,
  History,
  Send,
  Volume2,
  Play,
  Pause,
  CheckCircle2,
  Navigation,
  ShieldCheck,
} from 'lucide-react';
import {
  GARAGE_FLEET,
  GameNotification,
  LANDMARK_LOCATIONS,
  LedgerEntry,
  MISSIONS,
  MissionId,
  SMARTPHONE_CONTACTS,
  SmartphoneMessage,
} from '../data/gameData';
import { RADIO_STATIONS, RadioState } from '../audio/soundEngine';

export type PhoneTab =
  | 'contacts'
  | 'messages'
  | 'alerts'
  | 'gps'
  | 'missions'
  | 'garage'
  | 'radio'
  | 'history';

interface SmartphoneModalProps {
  open: boolean;
  initialTab?: PhoneTab;
  onClose: () => void;
  cash: number;
  rep: number;
  currentMissionIdx: number;
  completedMissions: MissionId[];
  floodRigUnlocked: boolean;
  messages: SmartphoneMessage[];
  notifications: GameNotification[];
  ledger: LedgerEntry[];
  radioState: RadioState;
  playerX: number;
  playerZ: number;
  onCallContact: (contactId: string) => void;
  onSendQuickReply: (contactId: string, text: string) => void;
  onSetWaypoint: (wp: { x: number; z: number; label: string } | null) => void;
  onSummonVehicle: (kind: 'sport' | 'bike' | 'taxi' | 'suv' | 'flood_rig') => void;
  onRadioSelectStation: (idx: number) => void;
  onRadioTogglePlay: () => void;
  onRadioVolume: (v: number) => void;
  onTrackActiveMission: () => void;
}

export const SmartphoneModal: React.FC<SmartphoneModalProps> = ({
  open,
  initialTab = 'messages',
  onClose,
  cash,
  rep,
  currentMissionIdx,
  completedMissions,
  floodRigUnlocked,
  messages,
  notifications,
  ledger,
  radioState,
  playerX,
  playerZ,
  onCallContact,
  onSendQuickReply,
  onSetWaypoint,
  onSummonVehicle,
  onRadioSelectStation,
  onRadioTogglePlay,
  onRadioVolume,
  onTrackActiveMission,
}) => {
  const [tab, setTab] = useState<PhoneTab>(initialTab);
  const [replyText, setReplyText] = useState('');
  const [selectedContactId, setSelectedContactId] = useState('bhai_saab');

  useEffect(() => {
    if (open) {
      setTab(initialTab);
    }
  }, [open, initialTab]);

  if (!open) return null;

  const tabs: { id: PhoneTab; label: string; icon: React.ReactNode }[] = [
    { id: 'contacts', label: 'Contacts', icon: <Phone className="w-3.5 h-3.5" /> },
    { id: 'messages', label: 'Messages', icon: <MessageSquare className="w-3.5 h-3.5" /> },
    { id: 'alerts', label: 'Alerts', icon: <Bell className="w-3.5 h-3.5" /> },
    { id: 'gps', label: 'GPS', icon: <MapPin className="w-3.5 h-3.5" /> },
    { id: 'missions', label: 'Missions', icon: <Target className="w-3.5 h-3.5" /> },
    { id: 'garage', label: 'Garage', icon: <Car className="w-3.5 h-3.5" /> },
    { id: 'radio', label: 'Radio', icon: <Radio className="w-3.5 h-3.5" /> },
    { id: 'history', label: 'History', icon: <History className="w-3.5 h-3.5" /> },
  ];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = replyText.trim();
    if (!trimmed) return;
    onSendQuickReply(selectedContactId, trimmed);
    setReplyText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-[#090e1a] border border-slate-700 shadow-2xl overflow-hidden flex flex-col max-h-[86vh]">
        {/* Smartphone Status Bar */}
        <div className="flex items-center justify-between px-5 py-3 bg-[#0e1526] border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <div className="text-xs font-bold tracking-wide text-zinc-100">
                RAKA’S SMARTPHONE · RONA-OS 4.2
              </div>
              <div className="text-[11px] font-mono text-zinc-400">
                ₹{cash.toLocaleString('en-IN')} · REP {rep} · 5G ENCRYPTED
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-zinc-300 text-xs font-mono flex items-center gap-1"
          >
            <X className="w-3.5 h-3.5" /> [P / ESC]
          </button>
        </div>

        {/* 8-App Navigation Strip */}
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-1 p-2 bg-[#0c1220] border-b border-slate-800">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-lg text-[10px] font-medium transition-colors ${
                tab === t.id
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/40'
                  : 'text-zinc-400 hover:bg-slate-800/80 hover:text-zinc-200 border border-transparent'
              }`}
            >
              {t.icon}
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* App Viewport */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {tab === 'contacts' && (
            <div className="space-y-2.5">
              {SMARTPHONE_CONTACTS.map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl bg-[#0f172a] border border-slate-800 p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: c.accent }}
                      />
                      <span className="text-sm font-semibold text-zinc-100">{c.name}</span>
                      <span className="text-[10px] font-mono text-zinc-400">· {c.role}</span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">{c.bio}</p>
                    <div className="text-[10px] font-mono text-emerald-400 mt-1">{c.status}</div>
                  </div>
                  <button
                    onClick={() => onCallContact(c.id)}
                    className="shrink-0 px-3 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <Phone className="w-3.5 h-3.5" /> Call
                  </button>
                </div>
              ))}
            </div>
          )}

          {tab === 'messages' && (
            <div className="space-y-3">
              <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                {messages.length === 0 ? (
                  <div className="text-xs text-zinc-400 text-center py-8">No encrypted messages yet.</div>
                ) : (
                  messages.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-xl bg-[#0f172a] border border-slate-800 px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between text-[11px] font-mono">
                        <span className="font-bold text-cyan-300">{m.from}</span>
                        <span className="text-slate-500">{m.time}</span>
                      </div>
                      <p className="text-xs text-zinc-200 mt-1 leading-relaxed">{m.text}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleSend} className="flex gap-2 pt-2 border-t border-slate-800">
                <select
                  value={selectedContactId}
                  onChange={(e) => setSelectedContactId(e.target.value)}
                  className="rounded-lg bg-[#0f172a] border border-slate-700 text-xs text-zinc-200 px-2.5 py-2"
                >
                  {SMARTPHONE_CONTACTS.map((c) => (
                    <option key={c.id} value={c.id}>
                      To: {c.name}
                    </option>
                  ))}
                </select>
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Send encrypted ping..."
                  className="flex-1 rounded-lg bg-[#0f172a] border border-slate-700 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-cyan-400"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" /> Send
                </button>
              </form>
            </div>
          )}

          {tab === 'alerts' && (
            <div className="space-y-2">
              {notifications.length === 0 ? (
                <div className="text-xs text-zinc-400 text-center py-8">No recent RONA alerts.</div>
              ) : (
                notifications.map((n) => (
                  <div
                    key={n.id}
                    className="rounded-xl bg-[#0f172a] border border-slate-800 p-3"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-amber-300">
                      <span>{n.sender}</span>
                      <span className="text-slate-500">{n.timestamp}</span>
                    </div>
                    <div className="text-xs font-semibold text-zinc-100 mt-0.5">{n.title}</div>
                    <div className="text-xs text-zinc-300 mt-0.5">{n.body}</div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'gps' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-zinc-400">
                  Set live turn-by-turn GPS route to any of the 11 enterable RONA locations:
                </span>
                <button
                  onClick={() => {
                    onSetWaypoint(null);
                    onClose();
                  }}
                  className="text-[11px] font-mono text-amber-300 hover:text-amber-200"
                >
                  Reset to Mission
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {LANDMARK_LOCATIONS.map((lm) => {
                  const dist = Math.round(Math.hypot(lm.x - playerX, lm.z - playerZ));
                  return (
                    <button
                      key={lm.id}
                      onClick={() => {
                        onSetWaypoint({ x: lm.x, z: lm.z, label: lm.name });
                        onClose();
                      }}
                      className="text-left rounded-xl bg-[#0f172a] hover:bg-slate-800/90 border border-slate-800 hover:border-cyan-500/60 p-3 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-zinc-100 flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: lm.color }} />
                          {lm.name}
                        </span>
                        <span className="text-[10px] font-mono text-cyan-300">{dist}m</span>
                      </div>
                      <div className="text-[10px] text-zinc-400 mt-1">{lm.description}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'missions' && (
            <div className="space-y-2.5">
              {MISSIONS.map((m, idx) => {
                const done = completedMissions.includes(m.id);
                const active = idx === currentMissionIdx && !done;
                return (
                  <div
                    key={m.id}
                    className={`rounded-xl border p-3.5 ${
                      active
                        ? 'bg-cyan-950/35 border-cyan-500/60'
                        : done
                          ? 'bg-[#0c1420] border-emerald-800/50 opacity-80'
                          : 'bg-[#0f172a] border-slate-800 opacity-60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Target className={`w-4 h-4 ${active ? 'text-cyan-400' : 'text-slate-500'}`} />
                        )}
                        <span className="text-xs font-bold text-zinc-100">
                          {m.id}: {m.title}
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-amber-300">
                        +₹{m.rewardCash.toLocaleString('en-IN')} · +{m.rewardRep} REP
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-300 mt-1">{m.objective}</p>
                    {active && (
                      <button
                        onClick={() => {
                          onTrackActiveMission();
                          onClose();
                        }}
                        className="mt-2 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-[11px] font-bold inline-flex items-center gap-1"
                      >
                        <Navigation className="w-3 h-3" /> Track Mission on GPS
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'garage' && (
            <div className="space-y-2.5">
              <div className="text-xs text-zinc-400">
                Request curbside vehicle delivery from Kiran’s Underground Mod Garage anywhere in RONA:
              </div>
              {GARAGE_FLEET.map((v) => {
                const locked = Boolean(v.requiresFloodRigUnlock && !floodRigUnlocked);
                return (
                  <div
                    key={v.id}
                    className="rounded-xl bg-[#0f172a] border border-slate-800 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-semibold text-zinc-100">{v.name}</div>
                      <div className="text-xs text-zinc-400 mt-0.5">{v.subtitle}</div>
                      <div className="text-[10px] font-mono text-cyan-300 mt-1">
                        TOP {v.topSpeedKmh} KM/H · {v.handling}
                      </div>
                    </div>
                    <button
                      disabled={locked}
                      onClick={() => {
                        onSummonVehicle(v.id);
                        onClose();
                      }}
                      className="shrink-0 px-3.5 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:bg-slate-800 disabled:text-slate-500 text-white text-xs font-semibold"
                    >
                      {locked ? 'Fund in M02' : 'Deliver Here'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'radio' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-xl bg-[#0f172a] border border-slate-800 p-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={onRadioTogglePlay}
                    className="w-9 h-9 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white flex items-center justify-center"
                  >
                    {radioState.enabled && !radioState.paused ? (
                      <Pause className="w-4 h-4" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                  </button>
                  <div>
                    <div className="text-xs font-bold text-zinc-100">
                      {RADIO_STATIONS[radioState.stationIdx]?.name || 'RONA FM'}
                    </div>
                    <div className="text-[11px] font-mono text-zinc-400">
                      {RADIO_STATIONS[radioState.stationIdx]?.freq} MHz ·{' '}
                      {RADIO_STATIONS[radioState.stationIdx]?.genre}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Volume2 className="w-4 h-4 text-zinc-400" />
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={radioState.volume}
                    onChange={(e) => onRadioVolume(parseFloat(e.target.value))}
                    className="w-24 accent-cyan-400"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {RADIO_STATIONS.map((st, idx) => (
                  <button
                    key={st.id}
                    onClick={() => onRadioSelectStation(idx)}
                    className={`text-left rounded-xl p-3 border transition-colors ${
                      radioState.stationIdx === idx
                        ? 'bg-cyan-950/40 border-cyan-500 text-cyan-200'
                        : 'bg-[#0f172a] border-slate-800 text-zinc-300 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold">{st.name}</span>
                      <span className="text-[10px] font-mono text-slate-400">{st.freq}</span>
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">{st.genre}</div>
                  </button>
                ))}
              </div>
              <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Radio automatically plays whenever you are driving any vehicle in RONA.
              </div>
            </div>
          )}

          {tab === 'history' && (
            <div className="space-y-2">
              {ledger.length === 0 ? (
                <div className="text-xs text-zinc-400 text-center py-8">
                  No completed calls or case entries logged yet.
                </div>
              ) : (
                ledger.map((row) => (
                  <div
                    key={row.id}
                    className="rounded-xl bg-[#0f172a] border border-slate-800 p-3"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-zinc-100">
                        {row.markName} ({row.occupation})
                      </span>
                      <span
                        className={`font-mono text-[11px] font-bold ${
                          row.outcome === 'HOOKED'
                            ? 'text-amber-300'
                            : row.outcome === 'REPORTED'
                              ? 'text-emerald-400'
                              : 'text-rose-400'
                        }`}
                      >
                        {row.outcome} {row.cashDelta > 0 ? `+₹${row.cashDelta.toLocaleString('en-IN')}` : ''}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-1">{row.aftermath}</p>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
