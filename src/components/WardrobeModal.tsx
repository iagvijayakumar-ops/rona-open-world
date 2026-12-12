import React from 'react';
import { Shirt, X, Check } from 'lucide-react';
import { RAKA_WARDROBE_PRESETS, WardrobeConfig } from '../game/characterFactory';

interface WardrobeModalProps {
  open: boolean;
  wardrobe: WardrobeConfig;
  onChangeWardrobe: (cfg: WardrobeConfig) => void;
  onClose: () => void;
}

const COAT_SWATCHES = [
  { label: 'Matte Obsidian', hex: '#181A20' },
  { label: 'Charcoal Navy', hex: '#1A1D26' },
  { label: 'Noir Onyx', hex: '#18181B' },
  { label: 'Monsoon Olive', hex: '#1E2A22' },
  { label: 'Crimson Detective', hex: '#3B1822' },
  { label: 'Indigo Steel', hex: '#1B2845' },
];

export const WardrobeModal: React.FC<WardrobeModalProps> = ({
  open,
  wardrobe,
  onChangeWardrobe,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-xl bg-[#0a101d] border border-slate-700 shadow-2xl overflow-hidden text-white">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-[#0e1628]">
          <div className="flex items-center gap-2.5">
            <Shirt className="w-4 h-4 text-cyan-400" />
            <span className="font-display text-sm font-bold tracking-wide text-white uppercase">
              Safehouse Wardrobe
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            aria-label="Close wardrobe"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
              Detective Outfits
            </div>
            <div className="grid grid-cols-1 gap-2">
              {RAKA_WARDROBE_PRESETS.map((preset) => {
                const active = wardrobe.outfitId === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() =>
                      onChangeWardrobe({
                        ...wardrobe,
                        outfitId: preset.id,
                        coatHex: preset.coatHex,
                      })
                    }
                    className={`text-left rounded-lg p-3 border flex items-center justify-between transition-colors ${
                      active
                        ? 'bg-cyan-500/15 border-cyan-400/70 text-white'
                        : 'bg-slate-900/90 border-slate-800 text-slate-300 hover:bg-slate-800/80'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold">{preset.name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{preset.description}</div>
                    </div>
                    {active && <Check className="w-4 h-4 text-cyan-400 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
              Trench Coat &amp; Cape Fabric
            </div>
            <div className="grid grid-cols-3 gap-2">
              {COAT_SWATCHES.map((s) => (
                <button
                  key={s.hex}
                  onClick={() =>
                    onChangeWardrobe({
                      ...wardrobe,
                      coatHex: s.hex,
                    })
                  }
                  className={`flex items-center gap-2 rounded-lg p-2 border text-xs transition-colors ${
                    wardrobe.coatHex.toLowerCase() === s.hex.toLowerCase()
                      ? 'border-cyan-400 bg-cyan-500/15 text-white'
                      : 'border-slate-800 bg-slate-900/90 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-slate-500 shrink-0"
                    style={{ backgroundColor: s.hex }}
                  />
                  <span className="truncate text-[11px]">{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
              Shoulder Cape Physics
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'full', label: 'Full Cape' },
                  { id: 'half', label: 'Half Shoulder' },
                  { id: 'none', label: 'Trench Only' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => onChangeWardrobe({ ...wardrobe, capeStyle: opt.id })}
                  className={`py-2 px-3 rounded-lg border text-xs font-medium transition-colors ${
                    wardrobe.capeStyle === opt.id
                      ? 'bg-cyan-500/20 border-cyan-400 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2">
              Eyewear
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'glasses', label: 'Tinted Shades' },
                  { id: 'visor', label: 'Dark Visor' },
                  { id: 'none', label: 'None' },
                ] as const
              ).map((acc) => (
                <button
                  key={acc.id}
                  onClick={() => onChangeWardrobe({ ...wardrobe, accessory: acc.id })}
                  className={`py-2 px-3 rounded-lg border text-xs font-medium transition-colors ${
                    wardrobe.accessory === acc.id
                      ? 'bg-cyan-500/20 border-cyan-400 text-white'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-slate-800">
            <button
              onClick={onClose}
              className="px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold transition-colors"
            >
              Apply Outfit
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
