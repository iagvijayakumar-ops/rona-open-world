import React from 'react';
import { Crosshair, Shield, ShoppingBag, Swords, X, Zap } from 'lucide-react';
import {
  WEAPON_CATALOG,
  WeaponDef,
  WeaponId,
  WeaponInventoryState,
} from '../game/weaponSystem';

interface WeaponWheelModalProps {
  open: boolean;
  onClose: () => void;
  inventory: WeaponInventoryState;
  cash: number;
  onSelectWeapon: (id: WeaponId) => void;
  onBuyWeapon: (weapon: WeaponDef) => void;
  onBuyAmmo: (weapon: WeaponDef) => void;
  onBuyArmor: () => void;
}

export const WeaponWheelModal: React.FC<WeaponWheelModalProps> = ({
  open,
  onClose,
  inventory,
  cash,
  onSelectWeapon,
  onBuyWeapon,
  onBuyAmmo,
  onBuyArmor,
}) => {
  if (!open) return null;

  const activeDef =
    WEAPON_CATALOG.find((w) => w.id === inventory.activeId) ?? WEAPON_CATALOG[0];

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-[#09070f]/60 p-4 select-none"
      onClick={onClose}
    >
      <div
        className="w-[460px] max-w-full border-[3px] border-[#09070f] bg-[#161129] text-[#f7f4ff] shadow-[8px_8px_0_#09070f]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2 border-b-[3px] border-[#09070f] bg-[#ffd23f] text-[#09070f]">
          <div className="flex items-center gap-2">
            <Crosshair className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-wider">
              WEAPON WHEEL & BLACK-MARKET ARMS
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="border-2 border-[#09070f] bg-[#161129] text-[#39ff88] px-2 py-0.5 text-[10.5px] font-bold tabular-nums">
              ₹{cash.toLocaleString('en-IN')}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1 border-2 border-[#09070f] bg-[#ff3b5c] text-white"
              aria-label="Close Weapon Wheel"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 6-Slot Tactical Radial Grid */}
        <div className="p-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
          {WEAPON_CATALOG.map((w) => {
            const owned = inventory.unlocked.includes(w.id);
            const selected = inventory.activeId === w.id;
            const slotAmmo = inventory.ammo[w.id];
            const canAfford = cash >= w.priceCash;

            return (
              <div
                key={w.id}
                className={`border-2 border-[#09070f] p-2 flex flex-col justify-between gap-1.5 ${
                  selected
                    ? 'bg-[#ffd23f] text-[#09070f] shadow-[3px_3px_0_#09070f]'
                    : owned
                      ? 'bg-[#211a3d] text-[#f7f4ff] hover:bg-[#2c2352]'
                      : 'bg-[#120e24] text-[#9e94ba]'
                }`}
              >
                <button
                  type="button"
                  disabled={!owned}
                  onClick={() => {
                    onSelectWeapon(w.id);
                    onClose();
                  }}
                  className="text-left space-y-1 disabled:cursor-default"
                >
                  <div className="flex items-center justify-between text-[9.5px] font-bold uppercase">
                    <span className="opacity-80">[{w.slot}]</span>
                    {w.category === 'melee' ? (
                      <Swords className="w-3.5 h-3.5" />
                    ) : (
                      <Crosshair className="w-3.5 h-3.5" />
                    )}
                  </div>
                  <div className="text-[11px] font-bold leading-tight uppercase">
                    {w.shortName}
                  </div>
                  <div className="text-[9.5px] opacity-85 tabular-nums">
                    {w.category === 'melee'
                      ? 'MELEE · INF'
                      : owned
                        ? `${slotAmmo.mag} / ${slotAmmo.reserve}`
                        : `LOCKED · ₹${w.priceCash.toLocaleString('en-IN')}`}
                  </div>
                </button>

                {!owned ? (
                  <button
                    type="button"
                    disabled={!canAfford}
                    onClick={() => onBuyWeapon(w)}
                    className={`w-full py-1 border-2 border-[#09070f] text-[9.5px] font-bold uppercase flex items-center justify-center gap-1 ${
                      canAfford
                        ? 'bg-[#39ff88] text-[#09070f] hover:bg-[#6bffa7]'
                        : 'bg-[#241c42] text-[#7c7399] cursor-not-allowed'
                    }`}
                  >
                    <ShoppingBag className="w-3 h-3" /> BUY
                  </button>
                ) : w.category !== 'melee' ? (
                  <button
                    type="button"
                    disabled={cash < w.ammoPackPrice || slotAmmo.reserve >= w.maxReserve}
                    onClick={() => onBuyAmmo(w)}
                    className={`w-full py-0.5 border border-[#09070f] text-[9px] font-bold uppercase ${
                      cash >= w.ammoPackPrice && slotAmmo.reserve < w.maxReserve
                        ? selected
                          ? 'bg-[#161129] text-[#2ce8f5]'
                          : 'bg-[#2ce8f5] text-[#09070f]'
                        : 'bg-[#1a1430] text-[#7c7399] cursor-not-allowed'
                    }`}
                  >
                    +{w.ammoPackCount} AMMO · ₹{w.ammoPackPrice.toLocaleString('en-IN')}
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Active Weapon Stats + Kevlar Armor Purchase Footer */}
        <div className="px-3 pb-3 pt-1 border-t-2 border-[#09070f] flex flex-wrap items-center justify-between gap-2 text-[10px]">
          <div className="space-y-0.5">
            <div className="font-bold text-[#ffd23f] uppercase">{activeDef.name}</div>
            <div className="text-[#d8d1ec] tabular-nums">
              DMG {activeDef.damage * activeDef.pellets} · RNG {activeDef.range}m · [LMB/J] FIRE · [R] RELOAD · [1-6] SWITCH
            </div>
          </div>

          <button
            type="button"
            disabled={cash < 12000 || inventory.armor >= inventory.maxArmor}
            onClick={onBuyArmor}
            className={`px-2.5 py-1.5 border-2 border-[#09070f] text-[10px] font-bold uppercase flex items-center gap-1 ${
              cash >= 12000 && inventory.armor < inventory.maxArmor
                ? 'bg-[#2ce8f5] text-[#09070f] hover:bg-[#7bf3fb]'
                : 'bg-[#241c42] text-[#7c7399] cursor-not-allowed'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>
              ARMOR ({inventory.armor}/{inventory.maxArmor}) · ₹12,000
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
