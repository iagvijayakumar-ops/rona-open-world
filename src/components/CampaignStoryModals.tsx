import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BatteryCharging,
  Building2,
  CheckCircle2,
  Crown,
  Droplets,
  HeartPulse,
  KeyRound,
  Lock,
  MapPin,
  Shield,
  ShieldAlert,
  Sparkles,
  Swords,
  Truck,
  Unlock,
  Users,
  Waves,
  X,
} from 'lucide-react';
import {
  CampaignBranchState,
  EndingVariant,
  canLockMoralBranch,
  canOpenFloodControlDam,
} from '../game/campaignState';
import { CAMPAIGN_COORDS } from '../game/skyAndEnvironment';
import type { LedgerEntry } from '../data/gameData';

/* ============================================================================
 * 1. ACT I — M01: DEAD BATTERIES & WET ASPHALT (Stalled Logistics Van)
 * ============================================================================ */
export const StalledVanModal: React.FC<{
  onChoose: (choice: 'needed_only' | 'stripped_van') => void;
  onClose: () => void;
}> = ({ onChoose, onClose }) => {
  const [selected, setSelected] = useState<'needed_only' | 'stripped_van' | null>(null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-md p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-cyan-400/30 bg-slate-950/90 text-slate-100 shadow-[0_24px_80px_rgba(0,0,0,0.75)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-cyan-950/70 via-slate-900/80 to-slate-950 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/15 text-cyan-300">
              <BatteryCharging className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-300">
                Act I · Mission 01 · Old Rona Flood Alley
              </div>
              <h2 className="text-lg font-extrabold tracking-tight text-white">
                Dead Batteries &amp; Wet Asphalt
              </h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400 hover:bg-white/10 hover:text-white"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {!selected ? (
            <>
              <div className="rounded-xl border border-white/10 bg-slate-900/75 p-4 text-sm leading-relaxed text-slate-200 space-y-2">
                <p>
                  Knee-deep rainwater swirls around a stalled municipal logistics van. Its hazard
                  lights blink weakly against the wet concrete of Old Rona. Inside the rear bay sit
                  sealed <span className="font-semibold text-cyan-300">medical generator batteries</span>{' '}
                  alongside high-value commercial courier crates.
                </p>
                <p className="text-slate-400 italic">
                  Mani whispers beside you: &ldquo;Driver went looking for a tow truck, Raka. Two
                  batteries will keep Amma&rsquo;s block and Dr. Kavya&rsquo;s clinic lit all night.
                  Or we strip the whole rig and clear forty grand before the patrol rolls by.&rdquo;
                </p>
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <button
                  onClick={() => setSelected('needed_only')}
                  className="group text-left rounded-xl border border-emerald-400/35 bg-emerald-950/25 p-4 transition hover:border-emerald-300 hover:bg-emerald-900/35"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                      Restraint · +Honor
                    </span>
                    <HeartPulse className="h-4 w-4 text-emerald-300" />
                  </div>
                  <div className="text-base font-bold text-white mb-1">
                    Take Only Medical Batteries
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Leave the driver&rsquo;s commercial cargo untouched. Pull only the backup cells
                    Old Rona&rsquo;s ward needs tonight.
                  </p>
                  <div className="mt-3 text-[11px] font-semibold text-emerald-300">
                    +12 Honor · +Amma &amp; Dr. Kavya Trust · +₹22,000
                  </div>
                </button>

                <button
                  onClick={() => setSelected('stripped_van')}
                  className="group text-left rounded-xl border border-amber-400/35 bg-amber-950/25 p-4 transition hover:border-amber-300 hover:bg-amber-900/35"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      Hustler · +Cash / -Honor
                    </span>
                    <AlertTriangle className="h-4 w-4 text-amber-300" />
                  </div>
                  <div className="text-base font-bold text-white mb-1">
                    Strip the Entire Van
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Clean out the inverter banks and courier electronics. Rona is a rigged casino —
                    might as well stack your heist fund early.
                  </p>
                  <div className="mt-3 text-[11px] font-semibold text-amber-300">
                    -10 Honor · +₹38,000 Cash · +Bhai Saab · +STF Heat
                  </div>
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-cyan-400/25 bg-slate-900/85 p-4 space-y-3">
                <div className="text-xs font-bold uppercase tracking-widest text-pink-300">
                  Incoming Call · Amma (Old Rona)
                </div>
                <p className="text-sm text-slate-100 leading-relaxed">
                  {selected === 'needed_only'
                    ? '“Beta, the hallway bulb just flickered back on! Dr. Kavya said someone dropped dry batteries at the clinic door without even leaving a name. Please come home dry tonight, Raka.”'
                    : '“Raka? The neighbors said someone stripped the delivery van in the flood alley—poor driver was crying in the rain. Promise me you are not running with Bhai Saab’s boys again…”'}
                </p>
                <div className="text-xs text-cyan-300 border-t border-white/10 pt-2">
                  Bhai Saab pinged your Cyber-Deck: a RonaMed dark-web leak just landed at your Silk
                  Grid Safehouse.
                </div>
              </div>
              <button
                onClick={() => onChoose(selected)}
                className="w-full rounded-xl bg-cyan-500 px-5 py-3 text-sm font-extrabold uppercase tracking-wider text-slate-950 hover:bg-cyan-400 transition"
              >
                Complete M01 &amp; Head to Silk Grid Safehouse →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. ACT III — M06: SHADY WARD VAULT #04 (#RN-4009 Keypad)
 * ============================================================================ */
export const ShadyVaultKeypadModal: React.FC<{
  vaultCodeRevealed: boolean;
  onUnlockAndSpawnAmbush: (firstTry: boolean) => void;
  onClose: () => void;
}> = ({ vaultCodeRevealed, onUnlockAndSpawnAmbush, onClose }) => {
  const [code, setCode] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [unlocked, setUnlocked] = useState(false);

  const normalize = (v: string) => v.trim().toUpperCase().replace(/\s+/g, '');

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned = normalize(code);
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (cleaned === '#RN-4009' || cleaned === 'RN-4009' || cleaned === 'RN4009' || cleaned === '4009') {
      setErrorMsg(null);
      setUnlocked(true);
      return;
    }

    if (cleaned === '#RN-400' || cleaned === 'RN-400' || cleaned === '400') {
      setErrorMsg(
        'REJECTED: #RN-400 is Mayor Shenoy’s Municipal Treasury Auth token (M05). Shady Ward Physical Vault #04 requires distinct Vault Code #RN-4009.'
      );
      return;
    }

    setErrorMsg('INVALID PASSCODE. Check the Floor 14 decrypted vault slip: #RN-4009.');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="w-full max-w-lg rounded-2xl border border-amber-400/35 bg-slate-950/92 text-slate-100 shadow-[0_24px_80px_rgba(0,0,0,0.8)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-amber-950/70 via-slate-900 to-slate-950 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-500/15 text-amber-300">
              {unlocked ? <Unlock className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-amber-300">
                Act III · Mission 06 · Shady Ward Warehouse #04
              </div>
              <h2 className="text-lg font-extrabold text-white">Physical Bearer-Bond Vault</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400 hover:text-white"
            aria-label="Close vault keypad"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {!unlocked ? (
            <>
              <div className="rounded-xl border border-white/10 bg-slate-900/80 p-3.5 text-xs text-slate-300 space-y-1.5">
                <div className="font-bold text-amber-300 flex items-center gap-1.5">
                  <KeyRound className="h-3.5 w-3.5" />
                  DECRYPTED FLOOR 14 VAULT SLIP
                </div>
                <p>
                  {vaultCodeRevealed
                    ? 'Shenoy’s encrypted floor ledger links Shady Ward Warehouse #04 to Physical Vault Code: '
                    : 'Your burner intercept decrypted Warehouse #04’s physical keypad override: '}
                  <span className="font-mono font-bold text-cyan-300">#RN-4009</span>{' '}
                  <span className="text-slate-400">(separate from Treasury Auth #RN-400).</span>
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Enter Vault Code (e.g. #RN-4009)"
                  className="w-full rounded-xl border border-amber-400/40 bg-slate-900 px-4 py-3 text-center font-mono text-lg font-bold tracking-[0.22em] text-amber-200 placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                  autoFocus
                />

                <div className="grid grid-cols-3 gap-2">
                  {['#RN-', '4', '0', '0', '9', 'CLEAR'].map((btn, i) => (
                    <button
                      key={`${btn}-${i}`}
                      type="button"
                      onClick={() => {
                        if (btn === 'CLEAR') {
                          setCode('');
                          setErrorMsg(null);
                        } else {
                          setCode((prev) => `${prev}${btn}`);
                        }
                      }}
                      className="rounded-lg border border-white/10 bg-white/5 py-2 font-mono text-xs font-bold text-slate-200 hover:bg-white/10"
                    >
                      {btn}
                    </button>
                  ))}
                </div>

                {errorMsg && (
                  <div className="rounded-lg border border-rose-500/40 bg-rose-950/50 px-3 py-2 text-xs text-rose-200">
                    {errorMsg}
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCode('#RN-4009')}
                    className="rounded-xl border border-cyan-400/35 bg-cyan-500/10 px-4 py-2.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/20"
                  >
                    Auto-Fill #RN-4009
                  </button>
                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-slate-950 hover:bg-amber-300 transition"
                  >
                    Unlock Vault #04
                  </button>
                </div>
              </form>
            </>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-emerald-400/35 bg-emerald-950/30 p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-extrabold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  VAULT #04 UNLOCKED — BEARER BONDS &amp; BIKE KEY SECURED
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  You sweep Shenoy&rsquo;s physical bearer-bonds and a matte-crimson getaway
                  motorcycle fob into your duffel. Suddenly, iron shutters slam outside! Four
                  armed Shady Ward rowdies pour into the courtyard blocking your exit!
                </p>
              </div>
              <div className="rounded-xl border border-rose-400/35 bg-rose-950/35 p-3 text-xs text-rose-200 flex items-center gap-2">
                <Swords className="h-4 w-4 shrink-0 text-rose-300" />
                <span>
                  <strong>AMBUSH ALERT:</strong> Use <strong>[Left-Click]</strong> or{' '}
                  <strong>[J]</strong> melee strikes (with hit-stop impact) to defeat all 4 Shady
                  Ward rowdies outside Warehouse #04!
                </span>
              </div>
              <button
                onClick={() => onUnlockAndSpawnAmbush(attempts <= 1)}
                className="w-full rounded-xl bg-rose-500 px-5 py-3 text-sm font-extrabold uppercase tracking-wider text-white hover:bg-rose-400 transition"
              >
                Grab Assets &amp; Fight Shady Ward Ambush →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. ACT III — M07: WHAT THE WATER LEFT BEHIND (Permanent Moral Crossroads)
 * ============================================================================ */
export const ClinicMoralCrossroadsModal: React.FC<{
  campaignState: CampaignBranchState;
  alignment: number;
  onLockBranch: (branch: 'robin_hood' | 'thief') => void;
  onClose: () => void;
}> = ({ campaignState, alignment, onLockBranch, onClose }) => {
  const [step, setStep] = useState<'scene' | 'choice'>('scene');
  const canLock = canLockMoralBranch(campaignState);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-4">
      <div className="w-full max-w-3xl rounded-2xl border border-cyan-400/30 bg-slate-950/94 text-slate-100 shadow-[0_24px_90px_rgba(0,0,0,0.85)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-slate-900 via-cyan-950/50 to-slate-950 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-300">
                Act III · Mission 07 · Dr. Kavya&rsquo;s Flooded Clinic · Defining Moral Choice
              </div>
              <h2 className="text-lg font-extrabold text-white">What the Water Left Behind</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400 hover:text-white"
            aria-label="Close clinic scene"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {step === 'scene' ? (
            <>
              <div className="rounded-xl border border-white/10 bg-slate-900/80 p-5 space-y-3 text-sm leading-relaxed text-slate-200">
                <p>
                  Rain hammers the tin roof of Old Rona&rsquo;s clinic. Floodwater laps against the
                  medicine cabinets. <strong className="text-emerald-300">Dr. Kavya Nair</strong>{' '}
                  checks an elderly neighbor&rsquo;s pulse by flashlight as the last backup inverter
                  dies with a metallic whine.
                </p>
                <p className="text-emerald-200/95">
                  <strong>Dr. Kavya:</strong> &ldquo;Four hundred crores were sanctioned for our
                  stormwater drains and floodgates, Raka. Mayor Shenoy buried it in glass towers,
                  and Bhai Saab is already bidding to launder what you pulled from Vault #04.&rdquo;
                </p>
                <p className="text-amber-200/90">
                  <strong>Mani:</strong> &ldquo;Look around, bro. Your burner is ringing with Bhai
                  Saab&rsquo;s Koramangala-9 penthouse offer. One path puts you on top of the glass
                  towers. The other drains the water out of our home.&rdquo;
                </p>
                <div className="text-xs text-slate-400 border-t border-white/10 pt-2">
                  Current Honor Index: <span className="font-bold text-white">{alignment}</span> ·
                  Dr. Kavya Trust: <span className="font-bold text-emerald-300">{campaignState.relationships.drKavya}</span> ·
                  Bhai Saab Loyalty: <span className="font-bold text-amber-300">{campaignState.relationships.bhaiSaab}</span>
                </div>
              </div>

              <button
                onClick={() => setStep('choice')}
                className="w-full rounded-xl bg-cyan-500 px-5 py-3 text-sm font-extrabold uppercase tracking-wider text-slate-950 hover:bg-cyan-400 transition"
              >
                Make Your Permanent Act IV &amp; V Choice →
              </button>
            </>
          ) : (
            <>
              {!canLock && (
                <div className="rounded-xl border border-amber-400/40 bg-amber-950/35 px-4 py-2.5 text-xs text-amber-200">
                  Your Act IV &amp; V branch is already permanently locked to{' '}
                  <strong>
                    {campaignState.moralBranch === 'robin_hood'
                      ? 'The Flood Phantom (Robin Hood)'
                      : 'The Apex Kingpin (Thief)'}
                  </strong>
                  .
                </div>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                <button
                  disabled={!canLock}
                  onClick={() => onLockBranch('robin_hood')}
                  className="text-left rounded-2xl border border-emerald-400/45 bg-gradient-to-b from-emerald-950/55 to-slate-950 p-5 transition hover:border-emerald-300 disabled:opacity-50"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="rounded-md border border-emerald-400/40 bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                      Branch A · Robin Hood
                    </span>
                    <Waves className="h-5 w-5 text-emerald-300" />
                  </div>
                  <h3 className="text-lg font-extrabold text-white mb-2">The Flood Phantom</h3>
                  <p className="text-xs text-slate-300 leading-relaxed mb-3">
                    Redirect Shenoy&rsquo;s stolen wealth to Old Rona. Buy wholesale medicine,
                    restore all 3 flooded clinics, rebuild shelters, ride south into the Karnataka
                    countryside, and manually open the Flood Control Dam.
                  </p>
                  <ul className="space-y-1 text-[11px] text-emerald-200">
                    <li>• Visible world restoration: lit clinics, shelters &amp; drained floodwaters</li>
                    <li>• Unlocks Karnataka Countryside Ride &amp; Flood Control Dam sequence</li>
                    <li>• +25 Honor · +Amma, Dr. Kavya &amp; Mani · Breaks with Bhai Saab</li>
                  </ul>
                </button>

                <button
                  disabled={!canLock}
                  onClick={() => onLockBranch('thief')}
                  className="text-left rounded-2xl border border-rose-400/45 bg-gradient-to-b from-rose-950/55 to-slate-950 p-5 transition hover:border-rose-300 disabled:opacity-50"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="rounded-md border border-rose-400/40 bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-300">
                      Branch B · Thief
                    </span>
                    <Crown className="h-5 w-5 text-rose-300" />
                  </div>
                  <h3 className="text-lg font-extrabold text-white mb-2">The Apex Kingpin</h3>
                  <p className="text-xs text-slate-300 leading-relaxed mb-3">
                    Keep the bearer-bonds and climb above the storm. Claim a Koramangala-9
                    penthouse, unlock an armored fleet, crush the rival syndicate — while Old Rona
                    stays underwater and ACP Raghav closes in.
                  </p>
                  <ul className="space-y-1 text-[11px] text-rose-200">
                    <li>• Immediate +₹1,50,000 syndicate windfall &amp; Iron Throne operations</li>
                    <li>• Triggers ACP Raghav&rsquo;s Cyber Cell mule-account freeze</li>
                    <li>• -25 Honor · +Bhai Saab · Fractures ties with Amma &amp; Dr. Kavya</li>
                  </ul>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. ACT IV — M08A: THE PEOPLE'S SAVIOR (Robin Hood Relief + Flood Dam)
 * ============================================================================ */
export const RobinHoodReliefModal: React.FC<{
  campaignState: CampaignBranchState;
  cash: number;
  playerPos: { x: number; z: number };
  onBuyPharma: () => void;
  onDeliverClinic: (clinicIndex: 1 | 2 | 3) => void;
  onRestoreShelters: () => void;
  onOpenDam: () => void;
  onSetGpsTarget: (x: number, z: number, label: string) => void;
  onClose: () => void;
}> = ({
  campaignState,
  cash,
  playerPos,
  onBuyPharma,
  onDeliverClinic,
  onRestoreShelters,
  onOpenDam,
  onSetGpsTarget,
  onClose,
}) => {
  const [damGates, setDamGates] = useState<[boolean, boolean, boolean]>([false, false, false]);
  const distTo = (pt: { x: number; z: number }) =>
    Math.round(Math.hypot(playerPos.x - pt.x, playerPos.z - pt.z));

  const distDam = distTo(CAMPAIGN_COORDS.FLOOD_DAM);
  const damGuard = canOpenFloodControlDam(campaignState, 'M08');
  const allGatesOpen = damGates[0] && damGates[1] && damGates[2];

  useEffect(() => {
    if (allGatesOpen && damGuard.allowed) {
      const t = window.setTimeout(() => onOpenDam(), 450);
      return () => window.clearTimeout(t);
    }
  }, [allGatesOpen, damGuard.allowed, onOpenDam]);

  const clinics = [
    { idx: 1 as const, name: 'Dr. Kavya’s Central Clinic', pos: CAMPAIGN_COORDS.DR_KAVYA_CLINIC },
    { idx: 2 as const, name: 'Old Rona West Clinic', pos: CAMPAIGN_COORDS.CLINIC_2 },
    { idx: 3 as const, name: 'Canal Edge Relief Clinic', pos: CAMPAIGN_COORDS.CLINIC_3 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4">
      <div className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-emerald-400/35 bg-slate-950/94 text-slate-100 shadow-[0_24px_90px_rgba(0,0,0,0.85)]">
        <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-emerald-950/75 via-slate-900 to-slate-950 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/15 text-emerald-300">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-300">
                Act IV · Mission 08A · The Flood Phantom Operations
              </div>
              <h2 className="text-lg font-extrabold text-white">The People&rsquo;s Savior</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400 hover:text-white"
            aria-label="Close relief hub"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {/* Task 1: Pharma Depot */}
          <div className="rounded-xl border border-white/10 bg-slate-900/75 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                Step 1 · Wholesale Pharma Depot ({distTo(CAMPAIGN_COORDS.PHARMA_DEPOT)}m away)
              </div>
              <div className="text-sm font-bold text-white">
                Purchase Insulin, Antibiotics &amp; Flood-Relief Medical Crates
              </div>
              <div className="text-xs text-slate-400">
                Cost: ₹35,000 (Current balance: ₹{cash.toLocaleString('en-IN')})
              </div>
            </div>
            {campaignState.pharmaSuppliesPurchased ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" /> Crates Loaded
              </span>
            ) : (
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    onSetGpsTarget(
                      CAMPAIGN_COORDS.PHARMA_DEPOT.x,
                      CAMPAIGN_COORDS.PHARMA_DEPOT.z,
                      'Wholesale Pharma Depot'
                    );
                    onClose();
                  }}
                  className="rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-bold text-slate-200 hover:bg-white/10"
                >
                  <MapPin className="inline h-3.5 w-3.5 mr-1" />
                  GPS
                </button>
                <button
                  disabled={cash < 35000}
                  onClick={onBuyPharma}
                  className="rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-cyan-400 disabled:opacity-40"
                >
                  Buy Crates (₹35,000)
                </button>
              </div>
            )}
          </div>

          {/* Task 2: 3 Clinics */}
          <div className="rounded-xl border border-white/10 bg-slate-900/75 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                Step 2 · Restore 3 Old Rona Clinics ({campaignState.clinicsRestored}/3 Lit &amp; Powered)
              </div>
              <span className="text-[11px] text-slate-400">
                Each delivery turns on real 3D clinic floodlights &amp; beacons
              </span>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {clinics.map((c) => {
                const done = campaignState.clinicsRestored >= c.idx;
                const unlockedStep =
                  campaignState.pharmaSuppliesPurchased && campaignState.clinicsRestored === c.idx - 1;
                const d = distTo(c.pos);
                return (
                  <div
                    key={c.idx}
                    className={`rounded-xl border p-3 space-y-2 ${
                      done
                        ? 'border-emerald-400/40 bg-emerald-950/35'
                        : 'border-white/10 bg-slate-950/70'
                    }`}
                  >
                    <div className="text-xs font-bold text-white">{c.name}</div>
                    <div className="text-[11px] text-slate-400">{d}m away</div>
                    {done ? (
                      <div className="text-[11px] font-bold text-emerald-300 flex items-center gap-1">
                        <CheckCircle2 className="h-3.5 w-3.5" /> Clinic Restored
                      </div>
                    ) : (
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => {
                            onSetGpsTarget(c.pos.x, c.pos.z, c.name);
                            onClose();
                          }}
                          className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-[11px] font-bold text-slate-200 hover:bg-white/10"
                        >
                          GPS
                        </button>
                        <button
                          disabled={!unlockedStep}
                          onClick={() => onDeliverClinic(c.idx)}
                          className="flex-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-[11px] font-extrabold text-slate-950 hover:bg-emerald-400 disabled:opacity-35"
                        >
                          Deliver
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Task 3: Homes & Shelters */}
          <div className="rounded-xl border border-white/10 bg-slate-900/75 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                Step 3 · Old Rona Homes, Generators &amp; Relief Shelters
              </div>
              <div className="text-sm font-bold text-white">
                Fund Waterproof Tarps, Dry Rations &amp; Solar Generators
              </div>
              <div className="text-xs text-slate-400">
                Cost: ₹25,000 · Illuminates restored shelter camps across Old Rona
              </div>
            </div>
            {campaignState.sheltersRestored ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-300">
                <CheckCircle2 className="h-4 w-4" /> Shelters Lit
              </span>
            ) : (
              <button
                disabled={campaignState.clinicsRestored < 3 || cash < 25000}
                onClick={onRestoreShelters}
                className="rounded-lg bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 disabled:opacity-40"
              >
                Fund Shelters (₹25,000)
              </button>
            )}
          </div>

          {/* Task 4: Scenic Karnataka Countryside Ride -> Flood Control Dam */}
          <div className="rounded-xl border border-cyan-400/35 bg-gradient-to-br from-cyan-950/45 to-slate-950 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                  Step 4 · Karnataka Countryside Ride → Flood Control Dam ({distDam}m away)
                </div>
                <div className="text-sm font-bold text-white">
                  Ride south past paddy fields &amp; coconut palms to open the 3 Spillway Valves
                </div>
              </div>
              <button
                onClick={() => {
                  onSetGpsTarget(
                    CAMPAIGN_COORDS.FLOOD_DAM.x,
                    CAMPAIGN_COORDS.FLOOD_DAM.z,
                    'Karnataka Flood Control Dam'
                  );
                  onClose();
                }}
                className="rounded-lg border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-bold text-cyan-200 hover:bg-cyan-500/25"
              >
                <MapPin className="inline h-3.5 w-3.5 mr-1" />
                Set Scenic Dam Route
              </button>
            </div>

            {!damGuard.allowed ? (
              <div className="rounded-lg border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-300">
                {damGuard.reason}
              </div>
            ) : distDam > 48 ? (
              <div className="rounded-lg border border-cyan-400/25 bg-cyan-950/30 px-3 py-2.5 text-xs text-cyan-200">
                Spillway override unlocked! Ride south through the green Karnataka paddy belt to the
                Flood Control Dam ({distDam}m remaining) and press <strong>[E]</strong> at the
                control deck to open the sluice gates.
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-emerald-300">
                  YOU ARE AT THE DAM CONTROL DECK — RELEASE ALL 3 HYDRAULIC SPILLWAY GATES:
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {[0, 1, 2].map((gateIdx) => {
                    const isOpen = damGates[gateIdx];
                    return (
                      <button
                        key={gateIdx}
                        onClick={() =>
                          setDamGates((prev) => {
                            const next: [boolean, boolean, boolean] = [...prev];
                            next[gateIdx] = true;
                            return next;
                          })
                        }
                        className={`rounded-xl border py-3 text-xs font-extrabold uppercase tracking-wider transition ${
                          isOpen
                            ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                            : 'border-cyan-400/40 bg-cyan-500/15 text-cyan-100 hover:bg-cyan-500/30'
                        }`}
                      >
                        {isOpen ? `Gate #${gateIdx + 1} OPEN` : `Open Gate #${gateIdx + 1}`}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. ACT IV — M08B: IRON THRONE (Thief Branch Operations + Account Freeze)
 * ============================================================================ */
export const IronThroneEmpireModal: React.FC<{
  campaignState: CampaignBranchState;
  cash: number;
  onBuyPenthouse: () => void;
  onUnlockArmoredFleet: () => void;
  onCrushRivalAndFreeze: () => void;
  onClose: () => void;
}> = ({
  campaignState,
  cash,
  onBuyPenthouse,
  onUnlockArmoredFleet,
  onCrushRivalAndFreeze,
  onClose,
}) => {
  const [showFreezeBeat, setShowFreezeBeat] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/82 backdrop-blur-md p-4">
      <div className="w-full max-w-2xl rounded-2xl border border-rose-500/40 bg-slate-950/94 text-slate-100 shadow-[0_24px_90px_rgba(0,0,0,0.85)] overflow-hidden">
        <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-rose-950/75 via-slate-900 to-slate-950 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-rose-400/40 bg-rose-500/15 text-rose-300">
              <Crown className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-rose-300">
                Act IV · Mission 08B · Apex Kingpin Syndicate Console
              </div>
              <h2 className="text-lg font-extrabold text-white">Iron Throne</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400 hover:text-white"
            aria-label="Close Iron Throne console"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          {!showFreezeBeat ? (
            <>
              <div className="rounded-xl border border-rose-400/20 bg-rose-950/20 p-3.5 text-xs text-slate-300">
                While Old Rona remains submerged beneath monsoon runoff, your Koramangala-9
                syndicate consolidates Shenoy&rsquo;s routes. Balance:{' '}
                <span className="font-bold text-amber-300">₹{cash.toLocaleString('en-IN')}</span>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl border border-white/10 bg-slate-900/75 p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Building2 className="h-5 w-5 text-amber-300" />
                    <div>
                      <div className="text-sm font-bold text-white">
                        1. Claim Koramangala-9 Sky Penthouse
                      </div>
                      <div className="text-xs text-slate-400">
                        Private glass command suite above the floodline · ₹60,000
                      </div>
                    </div>
                  </div>
                  {campaignState.penthousePurchased ? (
                    <span className="text-xs font-bold text-emerald-300">Owned</span>
                  ) : (
                    <button
                      disabled={cash < 60000}
                      onClick={onBuyPenthouse}
                      className="rounded-lg bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300 disabled:opacity-40"
                    >
                      Acquire
                    </button>
                  )}
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-900/75 p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Truck className="h-5 w-5 text-cyan-300" />
                    <div>
                      <div className="text-sm font-bold text-white">
                        2. Commission Armored Syndicate Fleet
                      </div>
                      <div className="text-xs text-slate-400">
                        Max armor upgrades &amp; curbside armored SUV deployment · ₹55,000
                      </div>
                    </div>
                  </div>
                  {campaignState.armoredFleetUnlocked ? (
                    <span className="text-xs font-bold text-emerald-300">Active</span>
                  ) : (
                    <button
                      disabled={!campaignState.penthousePurchased || cash < 55000}
                      onClick={onUnlockArmoredFleet}
                      className="rounded-lg bg-cyan-500 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-cyan-400 disabled:opacity-40"
                    >
                      Commission
                    </button>
                  )}
                </div>

                <div className="rounded-xl border border-white/10 bg-slate-900/75 p-4 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Swords className="h-5 w-5 text-rose-300" />
                    <div>
                      <div className="text-sm font-bold text-white">
                        3. Seize Rival Syndicate Black-Market Routes
                      </div>
                      <div className="text-xs text-slate-400">
                        Eliminate Dockside competitors — attracts ACP Raghav&rsquo;s Cyber Cell
                      </div>
                    </div>
                  </div>
                  <button
                    disabled={!campaignState.armoredFleetUnlocked}
                    onClick={() => setShowFreezeBeat(true)}
                    className="rounded-lg bg-rose-500 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-rose-400 disabled:opacity-40"
                  >
                    Launch Takeover
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-rose-500/50 bg-rose-950/45 p-4 space-y-2">
                <div className="flex items-center gap-2 text-sm font-extrabold text-rose-300">
                  <ShieldAlert className="h-5 w-5" />
                  CYBER STF FREEZE — MULE ACCOUNTS LOCKED
                </div>
                <p className="text-xs text-slate-200 leading-relaxed">
                  Your takeover succeeded, but ACP Raghav&rsquo;s Cyber Task Force traced the
                  syndicate transfers and froze ₹80,000 across your offshore mule accounts. Worse:
                  a rival crew retaliated by buying a RonaMed breach file on{' '}
                  <strong>your mother in flooded Old Rona</strong>.
                </p>
              </div>
              <button
                onClick={onCrushRivalAndFreeze}
                className="w-full rounded-xl bg-rose-500 px-5 py-3 text-sm font-extrabold uppercase tracking-wider text-white hover:bg-rose-400 transition"
              >
                Endure Freeze &amp; Race to Old Rona (M09: The Mirror) →
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 6. ACT V — M10: THE ROOF OF RONA (Bhai Saab Confrontation & Endings)
 * ============================================================================ */
export const ApexHelipadFinaleModal: React.FC<{
  campaignState: CampaignBranchState;
  alignment: number;
  mirrorScore: number;
  ledger: LedgerEntry[];
  onFinishEnding: (variant: Exclude<EndingVariant, null>, openPostTest: boolean) => void;
  onClose: () => void;
}> = ({ campaignState, alignment, mirrorScore, ledger, onFinishEnding, onClose }) => {
  const [beat, setBeat] = useState<'confrontation' | 'epilogue'>('confrontation');
  const [chosenEnding, setChosenEnding] = useState<Exclude<EndingVariant, null> | null>(null);

  const isRobinHood = campaignState.moralBranch === 'robin_hood';
  const hookedSympathetic = ledger.filter(
    (l) => l.outcome === 'HOOKED' && l.moralCategory === 'sympathetic'
  ).length;

  const chooseEnding = (variant: Exclude<EndingVariant, null>) => {
    setChosenEnding(variant);
    setBeat('epilogue');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-4">
      <div className="w-full max-w-3xl max-h-[92vh] overflow-y-auto rounded-2xl border border-cyan-400/35 bg-slate-950/95 text-slate-100 shadow-[0_24px_100px_rgba(0,0,0,0.9)]">
        <div className="flex items-center justify-between border-b border-white/10 bg-gradient-to-r from-slate-900 via-rose-950/40 to-slate-950 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/15 text-cyan-300">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.2em] text-cyan-300">
                Act V · Mission 10 · Apex Tower Helipad · Finale
              </div>
              <h2 className="text-lg font-extrabold text-white">The Roof of Rona</h2>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400 hover:text-white"
            aria-label="Close finale"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {beat === 'confrontation' ? (
            <>
              <div className="rounded-xl border border-white/10 bg-slate-900/85 p-5 space-y-3 text-sm leading-relaxed text-slate-200">
                <p className="text-xs uppercase tracking-widest text-cyan-300 font-bold">
                  Helipad · Rotor Wash &amp; Dawn Mist Over Rona
                </p>
                <p>
                  Rotor blades slice the monsoon mist on Apex Tower&rsquo;s roof.{' '}
                  <strong className="text-amber-300">Bhai Saab</strong> stands beside an idling
                  extraction chopper, clutching the shell-company deeds that tie his syndicate
                  directly to Mayor Shenoy&rsquo;s laundered flood contracts.
                </p>
                <p className="text-amber-200">
                  <strong>Bhai Saab:</strong>{' '}
                  {isRobinHood
                    ? `“I pulled you out of Old Rona’s alleys, Raka, and you spent Shenoy’s vault on clinic generators and opened the Flood Dam? You really think saving ${campaignState.clinicsRestored} clinics makes you clean?”`
                    : `“Look down at the fog, Raka. You took the penthouse, froze out the rivals, and left Old Rona to drown—just like I taught you. Step on the chopper and we own every tower in this city.”`}
                </p>
                <p className="text-cyan-200">
                  <strong>Raka:</strong>{' '}
                  {isRobinHood
                    ? `“When that scammer put Amma on a fake Digital Arrest call, I finally heard what my own voice sounded like on The Line. You never fought the towers, Bhai Saab—you just wanted Shenoy’s chair.”`
                    : `“You taught me Rona is a rigged casino, Bhai Saab. I learned that lesson better than you did. And I don’t share a throne.”`}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/10 text-[11px]">
                  <div className="rounded-lg bg-white/5 px-2.5 py-1.5">
                    Honor: <strong className="text-white">{alignment}</strong>
                  </div>
                  <div className="rounded-lg bg-white/5 px-2.5 py-1.5">
                    Amma Trust: <strong className="text-pink-300">{campaignState.relationships.amma}</strong>
                  </div>
                  <div className="rounded-lg bg-white/5 px-2.5 py-1.5">
                    Dam Open:{' '}
                    <strong className={campaignState.damOpened ? 'text-emerald-300' : 'text-rose-300'}>
                      {campaignState.damOpened ? 'YES' : 'NO'}
                    </strong>
                  </div>
                  <div className="rounded-lg bg-white/5 px-2.5 py-1.5">
                    Mirror Defense: <strong className="text-cyan-300">{mirrorScore}%</strong>
                  </div>
                </div>
              </div>

              {isRobinHood ? (
                <div className="grid gap-3 md:grid-cols-2">
                  <button
                    onClick={() => chooseEnding('morning_redemption')}
                    className="text-left rounded-xl border border-emerald-400/45 bg-emerald-950/35 p-4 hover:border-emerald-300 transition"
                  >
                    <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-300 mb-1">
                      Ending A1 · Redemption
                    </div>
                    <div className="text-base font-bold text-white mb-1">
                      The Morning After Rain — Broadcast &amp; Stay
                    </div>
                    <p className="text-xs text-slate-300">
                      Expose Bhai Saab and Shenoy&rsquo;s joint ledger on every Rona billboard,
                      answer for your own calls honestly, and walk back down to Old Rona beside
                      Amma, Dr. Kavya, and Mani.
                    </p>
                  </button>

                  <button
                    onClick={() => chooseEnding('morning_escape')}
                    className="text-left rounded-xl border border-cyan-400/45 bg-cyan-950/35 p-4 hover:border-cyan-300 transition"
                  >
                    <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-300 mb-1">
                      Ending A2 · Ghost of Old Rona
                    </div>
                    <div className="text-base font-bold text-white mb-1">
                      The Morning After Rain — Vanish at Dawn
                    </div>
                    <p className="text-xs text-slate-300">
                      Leak the full syndicate ledger to ACP Raghav, leave the remaining relief funds
                      with Dr. Kavya&rsquo;s clinics, and ride out onto the Karnataka highway before
                      the sirens arrive.
                    </p>
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => chooseEnding('empty_towers')}
                  className="w-full text-left rounded-xl border border-rose-400/45 bg-rose-950/40 p-5 hover:border-rose-300 transition"
                >
                  <div className="text-xs font-extrabold uppercase tracking-wider text-rose-300 mb-1">
                    Ending B · Thief Path Finale
                  </div>
                  <div className="text-base font-bold text-white mb-1">
                    King of Empty Towers
                  </div>
                  <p className="text-xs text-slate-300">
                    Force Bhai Saab off the helipad and claim Apex Tower&rsquo;s syndicate crown.
                    Wealthy, feared, and untouchable — watching a still-flooded Old Rona from an
                    empty glass penthouse where Amma no longer answers your calls.
                  </p>
                </button>
              )}
            </>
          ) : (
            <div className="space-y-5">
              <div
                className={`rounded-2xl border p-5 space-y-3 ${
                  chosenEnding === 'empty_towers'
                    ? 'border-rose-400/40 bg-rose-950/30'
                    : 'border-emerald-400/40 bg-emerald-950/30'
                }`}
              >
                <div className="text-xs font-extrabold uppercase tracking-[0.2em] text-cyan-300">
                  {chosenEnding === 'morning_redemption' && 'ENDING A1 · THE MORNING AFTER RAIN (REDEMPTION)'}
                  {chosenEnding === 'morning_escape' && 'ENDING A2 · THE MORNING AFTER RAIN (THE FLOOD PHANTOM)'}
                  {chosenEnding === 'empty_towers' && 'ENDING B · KING OF EMPTY TOWERS'}
                </div>
                <p className="text-sm text-slate-100 leading-relaxed">
                  {chosenEnding === 'morning_redemption' &&
                    'Golden sunlight breaks across the drained streets of Old Rona. All three clinics glow with steady power, the Karnataka dam spillway roars clean, and every billboard in Koramangala-9 displays the Shenoy–Bhai Saab ledger alongside Helpline 1930. Amma waits on the veranda with two glasses of hot chai.'}
                  {chosenEnding === 'morning_escape' &&
                    'ACP Raghav’s teams arrest Bhai Saab and Mayor Shenoy as sunlight dries Old Rona’s alleys. Dr. Kavya’s restored clinics carry an anonymous endowment that will last a decade. Far south along the green coconut-lined Karnataka highway, a lone street motorcycle disappears into the morning mist.'}
                  {chosenEnding === 'empty_towers' &&
                    'Rain streaks the floor-to-ceiling windows of your Koramangala-9 penthouse. You hold the keys to Rona’s underworld—and every burner on your desk is silent. Far below in Old Rona, the floodwaters still reflect neon sirens, and the people who raised you speak your name only in a whisper.'}
                </p>
                <div className="text-xs text-slate-300 border-t border-white/10 pt-2">
                  Campaign Record: {ledger.length} Burner Calls Logged · {hookedSympathetic}{' '}
                  Ordinary Citizens Harmed · {campaignState.clinicsRestored}/3 Clinics Restored ·
                  1930 Mirror Defense Score {mirrorScore}%.
                </div>
              </div>

              <div className="rounded-xl border border-white/10 bg-slate-900/75 p-4">
                <div className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-cyan-300" />
                  Final Character Relationships
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-xs">
                  {[
                    { name: 'Amma', val: campaignState.relationships.amma, color: 'text-pink-300' },
                    { name: 'Dr. Kavya', val: campaignState.relationships.drKavya, color: 'text-emerald-300' },
                    { name: 'Mani', val: campaignState.relationships.mani, color: 'text-amber-300' },
                    { name: 'Bhai Saab', val: campaignState.relationships.bhaiSaab, color: 'text-cyan-300' },
                    { name: 'ACP Raghav Heat', val: campaignState.relationships.acpRaghavSuspicion, color: 'text-rose-300' },
                  ].map((r) => (
                    <div key={r.name} className="rounded-lg border border-white/10 bg-slate-950/70 p-2.5 text-center">
                      <div className="text-[10px] uppercase tracking-wider text-slate-400">{r.name}</div>
                      <div className={`text-base font-extrabold ${r.color}`}>{r.val}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => chosenEnding && onFinishEnding(chosenEnding, true)}
                  className="flex-1 rounded-xl bg-cyan-500 px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-slate-950 hover:bg-cyan-400 transition flex items-center justify-center gap-2"
                >
                  <Shield className="h-4 w-4" />
                  Complete Campaign &amp; Open 1930 Inoculation Post-Test
                </button>
                <button
                  onClick={() => chosenEnding && onFinishEnding(chosenEnding, false)}
                  className="rounded-xl border border-white/15 bg-white/5 px-5 py-3 text-xs font-bold uppercase tracking-wider text-slate-200 hover:bg-white/10 transition"
                >
                  Return to Open-World Epilogue
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
