import React from 'react';
import { Heart, Shield, Wrench, X, AlertTriangle, Home, Droplets } from 'lucide-react';
import {
  getAmmaLiveDialogue,
  HouseholdState,
} from '../game/alignmentSystem';

interface HouseholdTriageModalProps {
  open: boolean;
  onClose: () => void;
  cash: number;
  alignment: number;
  household: HouseholdState;
  cycleReason?: string | null;
  onAllocate: (choice: 'meds' | 'tarps' | 'gear' | 'skip') => void;
  onOpenMirror?: () => void;
  canStartMirror?: boolean;
}

export const HouseholdTriageModal: React.FC<HouseholdTriageModalProps> = ({
  open,
  onClose,
  cash,
  alignment,
  household,
  cycleReason,
  onAllocate,
  onOpenMirror,
  canStartMirror,
}) => {
  if (!open) return null;

  const amma = getAmmaLiveDialogue(household, alignment);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-[#0a101d] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-[#0e1628]">
          <div className="flex items-center gap-3">
            <Home className="w-5 h-5 text-amber-300" />
            <div>
              <h2 className="font-display text-base font-bold text-white uppercase tracking-wide">
                Old Rona Household Triage · Amma’s Home
              </h2>
              <p className="text-xs text-slate-400">
                {cycleReason || 'Allocate scarce credits between family care, Old Rona flood relief, and personal heist gear.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
            aria-label="Close household triage"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {/* Live Mother Dialogue Box */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-amber-300">AMMA (MOTHER) · {amma.mood}</span>
              <span className="font-mono text-emerald-300 tabular-nums">
                Available: ₹{cash.toLocaleString('en-IN')}
              </span>
            </div>
            <p className="text-sm text-white leading-relaxed">“{amma.greeting}”</p>
            <p className="text-xs text-slate-300 leading-relaxed">{amma.plea}</p>
            {household.ammaHealth < 50 && (
              <div className="flex items-center gap-2 text-xs text-rose-300 pt-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>Neglected household triage is worsening Amma’s asthma in the damp flood air.</span>
              </div>
            )}
          </div>

          {/* 3 Household Vitals */}
          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-slate-900/75 border border-slate-800">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">Amma Health</span>
                <span className="font-mono font-semibold text-emerald-300 tabular-nums">
                  {household.ammaHealth}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className={`h-full transition-all ${household.ammaHealth < 45 ? 'bg-rose-500' : 'bg-emerald-400'}`}
                  style={{ width: `${household.ammaHealth}%` }}
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/75 border border-slate-800">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">Amma Trust</span>
                <span className="font-mono font-semibold text-amber-300 tabular-nums">
                  {household.ammaTrust}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-amber-400 transition-all"
                  style={{ width: `${household.ammaTrust}%` }}
                />
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-900/75 border border-slate-800">
              <div className="flex justify-between text-xs mb-1.5">
                <span className="text-slate-400">Old Rona Relief</span>
                <span className="font-mono font-semibold text-cyan-300 tabular-nums">
                  {household.oldRonaRelief}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-cyan-400 transition-all"
                  style={{ width: `${household.oldRonaRelief}%` }}
                />
              </div>
            </div>
          </div>

          {/* 3 Triage Allocation Choices */}
          <div className="space-y-3">
            <button
              type="button"
              disabled={cash < 8000}
              onClick={() => onAllocate('meds')}
              className="w-full text-left p-4 rounded-xl bg-emerald-950/35 hover:bg-emerald-950/55 disabled:opacity-45 border border-emerald-500/40 transition-colors flex items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <Heart className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-sm text-white">
                    Amma’s Asthma Inhalers &amp; Clinic Meds
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    +25% Amma Health · +15% Amma Trust · +10 Robin Hood
                  </div>
                </div>
              </div>
              <span className="font-mono text-sm font-bold text-emerald-300 whitespace-nowrap shrink-0 tabular-nums">
                ₹8,000
              </span>
            </button>

            <button
              type="button"
              disabled={cash < 12000}
              onClick={() => onAllocate('tarps')}
              className="w-full text-left p-4 rounded-xl bg-cyan-950/35 hover:bg-cyan-950/55 disabled:opacity-45 border border-cyan-500/40 transition-colors flex items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <Droplets className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-sm text-white">
                    Waterproof Tarps &amp; Flood Pump Fuel for Old Rona
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    +25% Old Rona Relief · +12% District Trust · +14 Robin Hood
                  </div>
                </div>
              </div>
              <span className="font-mono text-sm font-bold text-cyan-300 whitespace-nowrap shrink-0 tabular-nums">
                ₹12,000
              </span>
            </button>

            <button
              type="button"
              disabled={cash < 15000 || household.heistGearTier >= 3}
              onClick={() => onAllocate('gear')}
              className="w-full text-left p-4 rounded-xl bg-rose-950/35 hover:bg-rose-950/55 disabled:opacity-45 border border-rose-500/40 transition-colors flex items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <Wrench className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-sm text-white">
                    Personal Heist Gear &amp; Overclocked Shock-Baton (Tier {household.heistGearTier}/3)
                  </div>
                  <div className="text-xs text-slate-300 mt-0.5">
                    Boosts Flash-Canister &amp; Shock-Baton range · -8 Selfish Thief · Neglects Amma this cycle
                  </div>
                </div>
              </div>
              <span className="font-mono text-sm font-bold text-rose-300 whitespace-nowrap shrink-0 tabular-nums">
                {household.heistGearTier >= 3 ? 'MAX' : '₹15,000'}
              </span>
            </button>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3.5 border-t border-slate-800 bg-[#0d1424] flex flex-wrap items-center justify-between gap-3">
          {canStartMirror && onOpenMirror ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenMirror();
              }}
              className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-xs flex items-center gap-1.5"
            >
              <Shield className="w-3.5 h-3.5" />
              Inspect Forged Warrant (Start The Mirror)
            </button>
          ) : (
            <span className="text-xs text-slate-400">
              Visit Mother’s House in Old Rona anytime to check on Amma.
            </span>
          )}

          <button
            type="button"
            onClick={() => onAllocate('skip')}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium"
          >
            Hold Cash for Now
          </button>
        </div>
      </div>
    </div>
  );
};
