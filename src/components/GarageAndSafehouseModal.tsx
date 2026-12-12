import React, { useState } from 'react';
import {
  Wrench,
  Home,
  FileSearch,
  X,
  Car,
  Shield,
  Gauge,
  Waves,
  CheckCircle2,
  Heart,
} from 'lucide-react';
import {
  EVIDENCE_CLUES,
  SAFEHOUSE_UPGRADES,
  VEHICLE_PAINT_SWATCHES,
  VehicleModConfig,
} from '../game/jobSystem';

interface GarageAndSafehouseModalProps {
  open: boolean;
  initialTab?: 'garage' | 'safehouse' | 'evidence';
  onClose: () => void;
  cash: number;
  vehicleHealth: number;
  inVehicle: boolean;
  vehicleLabel: string;
  floodRigUnlocked: boolean;
  vehicleMods: VehicleModConfig;
  safehouseUpgrades: string[];
  unlockedEvidenceIds: string[];
  onApplyVehicleMods: (next: VehicleModConfig, cost: number, label: string) => void;
  onRepairVehicle: (cost: number) => void;
  onSummonVehicle: (kind: 'sport' | 'bike' | 'taxi' | 'suv' | 'flood_rig') => void;
  onBuySafehouseUpgrade: (id: string, cost: number, name: string) => void;
  onUnlockEvidence: (id: string, cost: number, title: string) => void;
  onRestAndHeal: () => void;
}

export const GarageAndSafehouseModal: React.FC<GarageAndSafehouseModalProps> = ({
  open,
  initialTab = 'garage',
  onClose,
  cash,
  vehicleHealth,
  inVehicle,
  vehicleLabel,
  floodRigUnlocked,
  vehicleMods,
  safehouseUpgrades,
  unlockedEvidenceIds,
  onApplyVehicleMods,
  onRepairVehicle,
  onSummonVehicle,
  onBuySafehouseUpgrade,
  onUnlockEvidence,
  onRestAndHeal,
}) => {
  const [tab, setTab] = useState<'garage' | 'safehouse' | 'evidence'>(initialTab);

  if (!open) return null;

  const hasModBay = safehouseUpgrades.includes('garage_bay');
  const repairCost = hasModBay ? 800 : 1800;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[86vh] flex flex-col liquid-glass-modal rounded-[28px] overflow-hidden text-white animate-glass-enter"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-white/15 flex items-center justify-between gap-3 shrink-0">
          <div>
            <h2 className="text-[18px] font-semibold tracking-tight">
              Mod Garage, Safehouse &amp; Evidence
            </h2>
            <p className="text-[12px] text-white/65 mt-0.5 tabular-nums">
              Available Balance: ₹{cash.toLocaleString('en-IN')} · Active Ride: {inVehicle ? vehicleLabel : 'Fleet Curbside'} ({vehicleHealth}% integrity)
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center"
            aria-label="Close garage and safehouse"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="px-6 pt-3 pb-2 shrink-0">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-full bg-white/8 border border-white/16">
            {[
              { id: 'garage' as const, label: 'Mod Garage', icon: Wrench },
              { id: 'safehouse' as const, label: 'Safehouse Upgrades', icon: Home },
              { id: 'evidence' as const, label: 'Evidence Board', icon: FileSearch },
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`py-2 rounded-full text-[12.5px] font-medium flex items-center justify-center gap-1.5 transition-all ${
                    tab === t.id
                      ? 'bg-white/24 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]'
                      : 'text-white/65 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" /> {t.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="px-6 pb-6 pt-2 overflow-y-auto space-y-4 flex-1">
          {tab === 'garage' && (
            <>
              {/* Curbside Fleet Delivery & Repair */}
              <div className="p-4 rounded-[20px] liquid-glass-card space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-[12px] font-semibold uppercase tracking-wider text-white/70 flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5" /> Curbside Fleet Delivery &amp; Repair
                  </div>
                  <button
                    type="button"
                    disabled={cash < repairCost || vehicleHealth >= 100}
                    onClick={() => onRepairVehicle(repairCost)}
                    className="px-3.5 py-1.5 rounded-full bg-white/20 hover:bg-white/30 disabled:opacity-45 border border-white/30 text-[12px] font-medium"
                  >
                    {vehicleHealth >= 100
                      ? 'Integrity 100%'
                      : `Repair Ride · ₹${repairCost.toLocaleString('en-IN')}`}
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { id: 'bike' as const, label: 'Street Moto' },
                    { id: 'sport' as const, label: 'Apex Coupe' },
                    { id: 'suv' as const, label: 'City SUV' },
                    { id: 'taxi' as const, label: 'Rona Cab' },
                    ...(floodRigUnlocked
                      ? [{ id: 'flood_rig' as const, label: 'Flood-Rig' }]
                      : []),
                  ].map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        onSummonVehicle(v.id);
                        onClose();
                      }}
                      className="py-2 px-2.5 rounded-[14px] bg-white/10 hover:bg-white/20 border border-white/18 text-[12px] font-medium transition-colors"
                    >
                      {v.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Paint Finishes */}
              <div className="p-4 rounded-[20px] liquid-glass-card space-y-2.5">
                <div className="text-[12px] font-semibold uppercase tracking-wider text-white/70">
                  Paint &amp; Body Finish
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {VEHICLE_PAINT_SWATCHES.map((sw) => {
                    const active = vehicleMods.paintHex.toLowerCase() === sw.hex.toLowerCase();
                    const cost = active ? 0 : sw.cost;
                    return (
                      <button
                        key={sw.hex}
                        type="button"
                        disabled={!active && cash < cost}
                        onClick={() =>
                          onApplyVehicleMods(
                            { ...vehicleMods, paintHex: sw.hex },
                            cost,
                            `Paint finish: ${sw.name}`
                          )
                        }
                        className={`p-2.5 rounded-[14px] border text-left flex items-center gap-2.5 transition-all disabled:opacity-40 ${
                          active
                            ? 'bg-white/22 border-white/45'
                            : 'bg-white/7 border-white/15 hover:bg-white/15'
                        }`}
                      >
                        <span
                          className="w-5 h-5 rounded-full border border-white/40 shrink-0"
                          style={{ backgroundColor: sw.hex }}
                        />
                        <div className="min-w-0">
                          <div className="text-[12px] font-medium truncate">{sw.name}</div>
                          <div className="text-[10.5px] text-white/60">
                            {active ? 'Equipped' : `₹${cost.toLocaleString('en-IN')}`}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Performance & Flood-Wading Tuning */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  {
                    key: 'engineLevel' as const,
                    title: 'Twin-Turbo Engine',
                    desc: '+11% acceleration & top speed per stage',
                    icon: Gauge,
                    level: vehicleMods.engineLevel,
                    costs: [5500, 11000, 18500],
                  },
                  {
                    key: 'suspensionLevel' as const,
                    title: 'Monsoon Lift Kit',
                    desc: '+16cm flood wading clearance & ride lift',
                    icon: Waves,
                    level: vehicleMods.suspensionLevel,
                    costs: [4800, 9600, 16000],
                  },
                  {
                    key: 'armorLevel' as const,
                    title: 'Reinforced Chassis',
                    desc: '-18% collision & ramming damage per stage',
                    icon: Shield,
                    level: vehicleMods.armorLevel,
                    costs: [5000, 10500, 17500],
                  },
                ].map((mod) => {
                  const Icon = mod.icon;
                  const maxed = mod.level >= 3;
                  const nextCost = maxed ? 0 : mod.costs[mod.level];
                  return (
                    <div
                      key={mod.key}
                      className="p-4 rounded-[20px] liquid-glass-card flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[12px] text-white/75 mb-1">
                          <span className="flex items-center gap-1.5 font-semibold text-white">
                            <Icon className="w-3.5 h-3.5" /> {mod.title}
                          </span>
                          <span className="tabular-nums">Lv {mod.level}/3</span>
                        </div>
                        <p className="text-[11.5px] text-white/65">{mod.desc}</p>
                        <div className="flex gap-1 mt-2.5">
                          {[1, 2, 3].map((step) => (
                            <div
                              key={step}
                              className={`h-1.5 flex-1 rounded-full ${
                                step <= mod.level ? 'bg-white' : 'bg-white/18'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={maxed || cash < nextCost}
                        onClick={() =>
                          onApplyVehicleMods(
                            { ...vehicleMods, [mod.key]: mod.level + 1 },
                            nextCost,
                            `${mod.title} Lv ${mod.level + 1}`
                          )
                        }
                        className="w-full py-2 rounded-full bg-white/18 hover:bg-white/28 disabled:opacity-40 border border-white/30 text-[12px] font-semibold"
                      >
                        {maxed
                          ? 'Maxed Out'
                          : `Upgrade · ₹${nextCost.toLocaleString('en-IN')}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {tab === 'safehouse' && (
            <div className="space-y-3">
              <div className="p-4 rounded-[20px] liquid-glass-card flex items-center justify-between gap-3">
                <div>
                  <div className="text-[14px] font-semibold flex items-center gap-1.5">
                    <Heart className="w-4 h-4" /> Safehouse Medkit &amp; Rest
                  </div>
                  <p className="text-[12px] text-white/65 mt-0.5">
                    Restore health &amp; stamina to 100% and cool street heat indoors.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onRestAndHeal}
                  className="px-4 py-2 rounded-full bg-white/22 hover:bg-white/32 border border-white/35 text-[12px] font-semibold shrink-0"
                >
                  Rest &amp; Heal
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {SAFEHOUSE_UPGRADES.map((u) => {
                  const owned = safehouseUpgrades.includes(u.id);
                  return (
                    <div
                      key={u.id}
                      className="p-4 rounded-[20px] liquid-glass-card flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[14.5px] font-semibold text-white">
                            {u.name}
                          </span>
                          {owned && <CheckCircle2 className="w-4 h-4 text-white shrink-0" />}
                        </div>
                        <div className="text-[12px] text-white/90 font-medium mt-1">
                          {u.benefit}
                        </div>
                        <p className="text-[11.5px] text-white/65 mt-1 leading-relaxed">
                          {u.description}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={owned || cash < u.cost}
                        onClick={() => onBuySafehouseUpgrade(u.id, u.cost, u.name)}
                        className="w-full py-2 rounded-full bg-white/18 hover:bg-white/28 disabled:opacity-45 border border-white/30 text-[12px] font-semibold"
                      >
                        {owned
                          ? 'Installed in Safehouse'
                          : `Install · ₹${u.cost.toLocaleString('en-IN')}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'evidence' && (
            <div className="space-y-3">
              <div className="text-[12.5px] text-white/75">
                Cross-reference recovered digital leads to reconstruct Mayor Shenoy’s flood-escrow conspiracy.
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {EVIDENCE_CLUES.map((clue) => {
                  const unlocked = clue.unlockCost === 0 || unlockedEvidenceIds.includes(clue.id);
                  return (
                    <div
                      key={clue.id}
                      className={`p-4 rounded-[20px] border transition-all ${
                        unlocked
                          ? 'bg-white/14 border-white/34'
                          : 'bg-white/6 border-white/15'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] text-white/65 mb-1">
                        <span className="font-semibold text-white/85">
                          {clue.code} · {clue.district}
                        </span>
                        <span>{unlocked ? 'Verified' : 'Encrypted'}</span>
                      </div>
                      <div className="text-[14px] font-semibold text-white">
                        {clue.title}
                      </div>
                      {unlocked ? (
                        <>
                          <p className="text-[12px] text-white/75 mt-1.5 leading-relaxed">
                            {clue.summary}
                          </p>
                          <div className="mt-2.5 pt-2 border-t border-white/12 text-[11px] text-white/70">
                            Linked Node: <span className="text-white font-medium">{clue.connectedTo}</span>
                          </div>
                        </>
                      ) : (
                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="text-[11.5px] text-white/60">
                            Forensic decryption fee
                          </span>
                          <button
                            type="button"
                            disabled={cash < clue.unlockCost}
                            onClick={() =>
                              onUnlockEvidence(clue.id, clue.unlockCost, clue.title)
                            }
                            className="px-3.5 py-1.5 rounded-full bg-white/20 hover:bg-white/30 disabled:opacity-40 border border-white/32 text-[12px] font-semibold"
                          >
                            Decrypt · ₹{clue.unlockCost.toLocaleString('en-IN')}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
