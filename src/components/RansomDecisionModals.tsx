import React, { useEffect, useState } from 'react';
import {
  Zap,
  Heart,
  ShieldAlert,
  Lock,
  Radio,
  Film,
  Newspaper,
  Server,
  AlertTriangle,
  Flame,
  Scale,
  Clock,
  CheckCircle2,
  X,
} from 'lucide-react';

// ============================================================================
// 1. DOCKSIDE SUBSTATION INFRASTRUCTURE TRIAGE (PUMP HOUSE ROUTE 1)
// ============================================================================

interface SubstationTriageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onChooseClinic: () => void;
  onChooseBlackout: () => void;
  currentChoice: 'clinic_power' | 'pump_blackout' | null;
}

export const SubstationTriageModal: React.FC<SubstationTriageModalProps> = ({
  isOpen,
  onClose,
  onChooseClinic,
  onChooseBlackout,
  currentChoice,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="liquid-glass-strong max-w-2xl w-full rounded-2xl border border-cyan-500/30 shadow-2xl overflow-hidden text-zinc-100">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-amber-950/50 via-zinc-950/70 to-cyan-950/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-400/40 flex items-center justify-center">
              <Zap className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-amber-400">
                Dockside Substation · Infrastructure Triage
              </div>
              <h2 className="text-lg font-bold tracking-tight text-white">
                Old Rona Power Grid — Live Breaker Override
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition"
            aria-label="Close substation panel"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="p-4 rounded-xl bg-zinc-900/75 border border-white/10 text-sm text-zinc-200 leading-relaxed">
            <span className="font-mono text-xs uppercase tracking-wider text-cyan-400 block mb-1">
              GRID TELEMETRY — BREAKER BUS #04
            </span>
            This substation feeds both the <strong className="text-white">Flooded Old Rona Maternity Clinic</strong>{' '}
            (running on 11% backup battery) and the <strong className="text-white">Municipal Pump House Floodlights</strong>.
            You only have enough capacitor load to route one bus cleanly before the STF relay locks.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={onChooseClinic}
              className={`group text-left p-5 rounded-xl border transition-all flex flex-col justify-between gap-4 ${
                currentChoice === 'clinic_power'
                  ? 'border-amber-400 bg-amber-950/40 shadow-[0_0_25px_rgba(245,158,11,0.2)]'
                  : 'border-amber-500/35 bg-zinc-950/70 hover:bg-amber-950/30 hover:border-amber-400'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-amber-300">
                    <Heart className="w-3.5 h-3.5" />
                    Robin Hood · +25
                  </span>
                  {currentChoice === 'clinic_power' && (
                    <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Active
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-white">
                  Reroute Power to Old Rona Maternity Clinic
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Keep neonatal incubators and oxygen concentrators alive through the monsoon surge.
                  The Pump House stays brightly lit—rely on vision cones, Flash-Canister <kbd className="px-1 py-0.5 bg-white/10 rounded text-[10px]">G</kbd>, or the Spoofed Audit Lure instead.
                </p>
              </div>
              <div className="pt-2 border-t border-white/10 text-[11px] font-mono text-amber-300/90 flex items-center justify-between">
                <span>Effect: Clinic Saved · Ward Solidarity ↑</span>
                <span className="group-hover:translate-x-0.5 transition">Execute →</span>
              </div>
            </button>

            <button
              onClick={onChooseBlackout}
              className={`group text-left p-5 rounded-xl border transition-all flex flex-col justify-between gap-4 ${
                currentChoice === 'pump_blackout'
                  ? 'border-rose-400 bg-rose-950/40 shadow-[0_0_25px_rgba(244,63,94,0.2)]'
                  : 'border-rose-500/35 bg-zinc-950/70 hover:bg-rose-950/30 hover:border-rose-400'
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold uppercase tracking-wider text-rose-300">
                    <Flame className="w-3.5 h-3.5" />
                    Selfish Thief · -25
                  </span>
                  {currentChoice === 'pump_blackout' && (
                    <span className="text-[11px] font-mono text-rose-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Active
                    </span>
                  )}
                </div>
                <h3 className="text-base font-bold text-white">
                  Cut Clinic Power · Blackout the Pump House
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Trip Bus #04 to plunge the Pump House into total darkness. Guard vision cones shrink by{' '}
                  <strong className="text-white">50%</strong> for an easy abduction—while Old Rona clinic drops onto dying generators.
                </p>
              </div>
              <div className="pt-2 border-t border-white/10 text-[11px] font-mono text-rose-300/90 flex items-center justify-between">
                <span>Effect: Guard Cones -50% · Blackout Active</span>
                <span className="group-hover:translate-x-0.5 transition">Execute →</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 2. APEX FLOOR 14 STEP 1 — SHENOY COERCION PROMPT (UNLOCKS #RN-400)
// ============================================================================

interface ShenoyCoercionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUnlockAuth: (method: 'media_blackmail' | 'live_flood_footage') => void;
}

export const ShenoyCoercionModal: React.FC<ShenoyCoercionModalProps> = ({
  isOpen,
  onClose,
  onUnlockAuth,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="liquid-glass-strong max-w-2xl w-full rounded-2xl border border-cyan-500/35 shadow-2xl overflow-hidden text-zinc-100">
        <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between bg-gradient-to-r from-cyan-950/60 via-zinc-950/75 to-amber-950/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center">
              <Lock className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-cyan-400">
                Apex Tower Floor 14 · Step 1 of 3
              </div>
              <h2 className="text-lg font-bold tracking-tight text-white">
                Coerce Mayor Shenoy for Emergency Relief Auth #RN-400
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition"
            aria-label="Close coercion prompt"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="p-4 rounded-xl bg-zinc-900/80 border border-white/10 space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-amber-300 uppercase tracking-wider">
              <Radio className="w-3.5 h-3.5" />
              Mayor Pradeep Shenoy (Restrained at Floor 14 Server Console)
            </div>
            <p className="text-sm text-zinc-200 italic leading-relaxed">
              &ldquo;You&apos;re a street rat from Ward 4—Treasury won&apos;t move a single rupee without my live biometric override code. Try whatever you want.&rdquo;
            </p>
            <p className="text-xs text-cyan-300/90 font-mono">
              [Choose your psychological lever below. Either approach breaks Shenoy and unlocks #RN-400 for The Line.]
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => onUnlockAuth('live_flood_footage')}
              className="group text-left p-5 rounded-xl border border-amber-400/40 bg-zinc-950/75 hover:bg-amber-950/35 hover:border-amber-300 transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-amber-300">
                  <Film className="w-4 h-4" />
                  Live Flood Footage · +10 Robin Hood
                </div>
                <h3 className="text-base font-bold text-white">
                  Stream Old Rona Floodcams to His Tablet
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Force him to watch submerged homes and clinics while threatening to broadcast the signed drain-lock order live to every Ward 4 phone.
                </p>
              </div>
              <div className="pt-2 border-t border-white/10 text-[11px] font-mono text-amber-300 flex items-center justify-between">
                <span>Unlocks #RN-400 &amp; Opens Line</span>
                <span className="group-hover:translate-x-0.5 transition">Deploy →</span>
              </div>
            </button>

            <button
              onClick={() => onUnlockAuth('media_blackmail')}
              className="group text-left p-5 rounded-xl border border-rose-400/40 bg-zinc-950/75 hover:bg-rose-950/35 hover:border-rose-300 transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-rose-300">
                  <Newspaper className="w-4 h-4" />
                  Media Blackmail · -10 Selfish Thief
                </div>
                <h3 className="text-base font-bold text-white">
                  Threaten Offshore Shell-Company Leak
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Stage his Cayman kickback ledger for instant release to rival syndicates and federal prosecutors unless he types the override right now.
                </p>
              </div>
              <div className="pt-2 border-t border-white/10 text-[11px] font-mono text-rose-300 flex items-center justify-between">
                <span>Unlocks #RN-400 &amp; Opens Line</span>
                <span className="group-hover:translate-x-0.5 transition">Deploy →</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// 3. APEX FLOOR 14 STEP 3 — 10-SECOND SERVER TERMINAL BACK-SNATCH SPLIT
// ============================================================================

interface ServerTerminalModalProps {
  isOpen: boolean;
  onChooseBroadcastDivert: () => void;
  onChooseSiphonBurn: () => void;
}

export const ServerTerminalModal: React.FC<ServerTerminalModalProps> = ({
  isOpen,
  onChooseBroadcastDivert,
  onChooseSiphonBurn,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(10);
  const [lockedIn, setLockedIn] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setSecondsLeft(10);
      setLockedIn(false);
      return;
    }
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isOpen]);

  // If timer reaches 0 without input, default cleanly to Broadcast & Divert (safe fallback)
  useEffect(() => {
    if (isOpen && secondsLeft === 0 && !lockedIn) {
      setLockedIn(true);
      onChooseBroadcastDivert();
    }
  }, [isOpen, secondsLeft, lockedIn, onChooseBroadcastDivert]);

  if (!isOpen) return null;

  const pct = Math.max(0, Math.min(100, (secondsLeft / 10) * 100));

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 backdrop-blur-md p-4">
      <div className="liquid-glass-strong max-w-3xl w-full rounded-2xl border-2 border-rose-500/60 shadow-[0_0_60px_rgba(244,63,94,0.3)] overflow-hidden text-zinc-100">
        {/* Urgent Header + 10s Countdown Bar */}
        <div className="px-6 py-4 bg-gradient-to-r from-rose-950/85 via-zinc-950/90 to-amber-950/75 border-b border-rose-500/30">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-rose-500/20 border border-rose-400/50 flex items-center justify-center animate-pulse">
                <Server className="w-6 h-6 text-rose-400" />
              </div>
              <div>
                <div className="text-[11px] font-mono uppercase tracking-[0.22em] text-rose-300 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  ₹400 CRORE CLEARED · STF BREACHING LOBBY ELEVATORS
                </div>
                <h2 className="text-xl font-bold tracking-tight text-white">
                  SERVER TERMINAL OVERRIDE — CHOOSE THE FINAL ROUTE
                </h2>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-rose-500/20 border border-rose-400/50 font-mono tabular-nums">
              <Clock className="w-4 h-4 text-rose-300" />
              <span className="text-xl font-bold text-white">{secondsLeft}s</span>
            </div>
          </div>

          <div className="mt-3 h-2 w-full rounded-full bg-zinc-900 overflow-hidden border border-white/10">
            <div
              className="h-full bg-gradient-to-r from-rose-500 via-amber-400 to-cyan-400 transition-all duration-1000 ease-linear"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-zinc-200 leading-relaxed">
            Director Subramanian just authorized all three tranches—<strong className="text-emerald-300">₹400 Crore</strong> is sitting in your live Floor 14 relay buffer.
            STF tactical teams are seconds from blowing the stairwell door. Route the ledger before you run for the{' '}
            <strong className="text-rose-400">RED EXIT STAIRWELL</strong>:
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* OPTION A: BROADCAST & DIVERT (ROBIN HOOD) */}
            <button
              onClick={() => {
                if (lockedIn) return;
                setLockedIn(true);
                onChooseBroadcastDivert();
              }}
              className="group text-left p-5 rounded-2xl border-2 border-amber-400/60 bg-gradient-to-b from-amber-950/50 to-zinc-950/85 hover:border-amber-300 hover:shadow-[0_0_30px_rgba(245,158,11,0.28)] transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-amber-300">
                  <Scale className="w-4 h-4" />
                  BROADCAST &amp; DIVERT — ROBIN HOOD (+35)
                </div>
                <h3 className="text-lg font-bold text-white">
                  Fund Old Rona Relief &amp; Leak Shenoy&apos;s Confession
                </h3>
                <ul className="space-y-1.5 text-xs text-zinc-200">
                  <li>• Routes <strong className="text-amber-300">₹300 Cr</strong> directly to Old Rona Flood Relief Escrow.</li>
                  <li>• Blasts Shenoy&apos;s confession across every Neo-Rona billboard.</li>
                  <li>• Raka keeps <strong className="text-emerald-300">+₹1,00,000</strong> operational cut.</li>
                  <li>• Crowds block STF vans: <strong className="text-cyan-300">3-Star Pursuit</strong> instead of 5-Star.</li>
                </ul>
              </div>
              <div className="pt-3 border-t border-amber-400/25 font-mono text-xs font-bold text-amber-300 flex items-center justify-between">
                <span>[BROADCAST &amp; DIVERT]</span>
                <span className="group-hover:translate-x-1 transition">EXECUTE →</span>
              </div>
            </button>

            {/* OPTION B: SIPHON & BURN (SELFISH THIEF) */}
            <button
              onClick={() => {
                if (lockedIn) return;
                setLockedIn(true);
                onChooseSiphonBurn();
              }}
              className="group text-left p-5 rounded-2xl border-2 border-rose-500/60 bg-gradient-to-b from-rose-950/50 to-zinc-950/85 hover:border-rose-300 hover:shadow-[0_0_30px_rgba(244,63,94,0.28)] transition-all flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-rose-300">
                  <ShieldAlert className="w-4 h-4" />
                  SIPHON &amp; BURN — SELFISH THIEF (-35)
                </div>
                <h3 className="text-lg font-bold text-white">
                  Drain All ₹400 Cr to Mule Cache &amp; Fry Server
                </h3>
                <ul className="space-y-1.5 text-xs text-zinc-200">
                  <li>• Locks <strong className="text-emerald-300">+₹4,00,000</strong> into Raka&apos;s encrypted private mule cache.</li>
                  <li>• Wipes audit logs and destroys the confession tape.</li>
                  <li>• Old Rona relief stalls; street informants turn hostile.</li>
                  <li>• Maximum retaliation: <strong className="text-rose-400">5-Star STF City Lockdown</strong>.</li>
                </ul>
              </div>
              <div className="pt-3 border-t border-rose-500/25 font-mono text-xs font-bold text-rose-300 flex items-center justify-between">
                <span>[SIPHON &amp; BURN]</span>
                <span className="group-hover:translate-x-1 transition">EXECUTE →</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
