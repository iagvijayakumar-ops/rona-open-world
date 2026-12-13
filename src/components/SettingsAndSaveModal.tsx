import React from 'react';
import { Settings, Save, RotateCcw, X, CheckCircle2 } from 'lucide-react';
import { GameSettings } from '../data/gameData';

interface SettingsAndSaveModalProps {
  open: boolean;
  settings: GameSettings;
  lastSavedAt: string | null;
  onUpdateSettings: (next: GameSettings) => void;
  onManualSave: () => void;
  onResetCampaign: () => void;
  onReplayPrologue?: () => void;
  onClose: () => void;
}

export const SettingsAndSaveModal: React.FC<SettingsAndSaveModalProps> = ({
  open,
  settings,
  lastSavedAt,
  onUpdateSettings,
  onManualSave,
  onResetCampaign,
  onReplayPrologue,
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
      <div className="w-full max-w-xl rounded-xl bg-[#0a101d] border border-slate-700 shadow-2xl overflow-hidden max-h-[88vh] flex flex-col text-white">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-800 bg-[#0e1628]">
          <div className="flex items-center gap-2.5">
            <Settings className="w-4 h-4 text-cyan-400" />
            <span className="font-display text-sm font-bold tracking-wide text-white uppercase">
              Settings, Controls &amp; Save Data
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
            aria-label="Close settings"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Save Controls */}
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-semibold text-white flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                Local Campaign Save
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 tabular-nums">
                {lastSavedAt
                  ? `Last saved at ${new Date(lastSavedAt).toLocaleTimeString()}`
                  : 'Auto-saves on mission and wardrobe changes'}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onManualSave}
                className="px-3.5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                <Save className="w-3.5 h-3.5" /> Save Now
              </button>
              {onReplayPrologue && (
                <button
                  onClick={() => {
                    onClose();
                    onReplayPrologue();
                  }}
                  className="px-3 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-semibold transition-colors"
                >
                  Replay Prologue
                </button>
              )}
              <button
                onClick={onResetCampaign}
                className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-rose-950 border border-slate-700 hover:border-rose-600 text-slate-200 text-xs font-medium flex items-center gap-1 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> New Game
              </button>
            </div>
          </div>

          {/* Sliders */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Camera Mouse Sensitivity</span>
                <span className="font-mono tabular-nums text-cyan-400">{settings.mouseSensitivity.toFixed(1)}×</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={2.0}
                step={0.1}
                value={settings.mouseSensitivity}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, mouseSensitivity: parseFloat(e.target.value) })
                }
                className="w-full accent-cyan-400"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Master Audio Volume</span>
                <span className="font-mono tabular-nums text-cyan-400">{Math.round(settings.masterVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={settings.masterVolume}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, masterVolume: parseFloat(e.target.value) })
                }
                className="w-full accent-cyan-400"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs text-slate-200 block">Graphics Quality Profile</span>
                <span className="text-[10.5px] text-slate-400">
                  Low (iGPU) · Medium (Balanced) · High (2048px Shadows + Bloom)
                </span>
              </div>
              <div className="flex gap-1.5">
                {(['low', 'medium', 'high'] as const).map((q) => (
                  <button
                    key={q}
                    onClick={() => onUpdateSettings({ ...settings, graphicsQuality: q })}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold capitalize transition-colors ${
                      settings.graphicsQuality === q
                        ? 'bg-cyan-500/20 border-cyan-400 text-white'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Story Strip Frosted Glass Opacity */}
            <div>
              <div className="flex justify-between text-xs text-slate-200 mb-1">
                <span>Story &amp; Dialogue Strip Opacity</span>
                <span className="font-mono tabular-nums text-cyan-400">
                  {Math.round((settings.storyStripOpacity ?? 0.72) * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.35}
                max={0.95}
                step={0.05}
                value={settings.storyStripOpacity ?? 0.72}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, storyStripOpacity: parseFloat(e.target.value) })
                }
                className="w-full accent-cyan-400"
              />
            </div>

            {/* Mission Route Hints Toggle */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs text-slate-200 block">Mission Tactical Route Hints</span>
                <span className="text-[10.5px] text-slate-400">
                  Controls stealth route &amp; approach prompts inside Pump House &amp; Floor 14
                </span>
              </div>
              <div className="flex gap-1.5">
                {(['full', 'minimal', 'off'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    onClick={() => onUpdateSettings({ ...settings, missionHints: lvl })}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-semibold capitalize transition-colors ${
                      (settings.missionHints ?? 'full') === lvl
                        ? 'bg-amber-500/20 border-amber-400 text-white'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Complete Controls Reference */}
          <div className="rounded-lg bg-slate-900/90 border border-slate-800 p-4">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mb-2.5">
              Controls Reference
            </div>
            <div className="grid grid-cols-2 gap-y-1.5 gap-x-4 text-[11.5px] text-slate-300">
              <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px] text-cyan-300 mr-1.5">WASD</kbd> Move / Drive</div>
              <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px] text-cyan-300 mr-1.5">Shift</kbd> Sprint</div>
              <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px] text-cyan-300 mr-1.5">Space</kbd> Jump / Drift</div>
              <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px] text-cyan-300 mr-1.5">C</kbd> Crouch &amp; Stealth</div>
              <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px] text-cyan-300 mr-1.5">E</kbd> Enter / Talk / Stealth KO</div>
              <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px] text-cyan-300 mr-1.5">F</kbd> Enter / Exit / Steal Vehicle</div>
              <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px] text-cyan-300 mr-1.5">G</kbd> Rob Citizen</div>
              <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px] text-cyan-300 mr-1.5">LMB / J</kbd> 3-Hit Melee Combo</div>
              <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px] text-cyan-300 mr-1.5">RMB / Q</kbd> Block / Dodge</div>
              <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px] text-cyan-300 mr-1.5">Tab</kbd> Cyber-Deck</div>
              <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px] text-cyan-300 mr-1.5">P</kbd> Smartphone</div>
              <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px] text-cyan-300 mr-1.5">M</kbd> Full City Map</div>
              <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px] text-cyan-300 mr-1.5">N</kbd> Missions &amp; 11 Interiors</div>
              <div><kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono text-[10px] text-cyan-300 mr-1.5">R / H</kbd> Radio / Vehicle Horn</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
