# MASTER IMPLEMENTATION PROMPT — SIGNAL ZERO: UNDERWORLD ("RONA")
## Narrative Architecture, Grey Morality (Robin Hood vs. Thief), 2D Flood Prologue, Smart Heists & Story-First Liquid Glass HUD

> **Instruction to AI Coding Agent:** Read this specification completely and implement all systems across the existing codebase (`SIGNAL ZERO: UNDERWORLD — RONA`). Preserve all existing Intel OpenVINO AI sidecar contracts, Liquid Glass visual styling, 3D city/character rigs, and safety guardrails (100% fictional entities, non-lethal stylized combat, zero real-world crime blueprints, educational inoculation arc intact).

---

## 1. CORE BEHAVIORAL & ADDICTION LOOP ARCHITECTURE

Upgrade the mission and free-roam loop so every session hooks the player through variable rewards, unfinished tension, and clear tactical affordances:

1. **Variable-Ratio Intel ("Rewards of the Hunt"):**
   - Update Dark-Web Breach (`[Tab]`) and con-call completions so payouts are not just flat cash. Every successful breach/call yields a randomized bundle of:
     - **Credits (`₹`)**
     - **Black-Market Discount Tokens** (e.g., `-25%` on EMP Jammer or Flood Rig)
     - **Tactical Intel Cards** (unlocks guard patrol blind spots, Pump House blackout fuse locations, or Mayor convoy routes).
2. **The Zeigarnik Hook (Continuous Narrative Tension):**
   - Never end a call or street hustle on a dead screen. Immediately after any call or theft completes, trigger a 1-line **Zeigarnik Hook** on the bottom-screen story strip and mobile notification feed (e.g., *"Half-decrypted memo recovered: ₹400 Cr storm-drain fund routed through Apex Shell Co."* or *"Flood gauge in Old Rona just hit 1.1 m — Amma's inhaler supply is low"*).
3. **White-Hat Progression Arc:**
   - **Act 1 (Survival Hooks):** Fast cash via street theft, contraband runs, and early leaked-data calls.
   - **Act 2 (Crisis & Escalation):** Flood scams, Pump House abduction of **Mayor V. K. Shenoy**, and the **₹400-Crore Treasury Ransom & Back-Snatch**.
   - **Act 3 (Meaning & Mastery):** Defending Raka's mother from a "Digital Arrest" scam (**M07: The Mirror**) and choosing Rona's fate (**Throne vs. Burn**).

---

## 2. EMOTIONAL 2D MOTION-COMIC FLOOD TEASER & ORIGIN PROLOGUE (`scenes/intro_comic`)

Build an interactive **2D Motion-Comic Prologue & Flood Crisis Teaser** that plays at the start of a New Game (with `[Space] Skip` and `[Click / Enter] Advance`) using multi-plane layered 2D artwork, rain particle overlays, `Tween` camera pans/zooms, synchronized TTS voiceover, and bottom-screen story captions:

### Part A — 4-Beat Flood Crisis Teaser (Establishing the Dystopian Stakes)
1. **Beat 1 — The Choked Storm Drain:** Wide pan over submerged Old Rona alleys; murky water swirling past stalled auto-rickshaws, floating schoolbooks, and encroached concrete storm-drain walls. *Audio:* Heavy monsoon rain, sputtering engines, crackling radio alert.
2. **Beat 2 — Fury in the Streets:** Rapid *Max Payne*-style kinetic panel cuts: families bailing water out of kitchens with steel vessels, angry citizens shaking locked municipal relief gates, a flooded clinic's emergency light flickering out. *Dialogue:* `"Four hundred crores for storm drains—and our homes are underwater!"*
3. **Beat 3 — Dry Glass Towers Above:** Slow vertical pan rising above dark storm clouds into dry, golden-lit glass penthouses where fictional **Mayor V. K. Shenoy** (in tailored politician attire) smiles smoothly for press cameras at a dry podium.
4. **Beat 4 — Raka's Spark:** Tight close-up on Raka standing ankle-deep in rainwater, cyan burner-phone glow lighting his sunglasses as thunder cracks behind him.

### Part B — 6-Frame Interactive Origin Story (Early Crimes & Identity Fork)
Walk the player through Raka's descent into illegal survival hustles with **3 interactive moral micro-choices**:
- **Frames 1–2 (Flooded Cargo Theft):** Power fails in Old Rona while Raka's mother struggles with damp air. Raka and a friend pry open a stranded corporate logistics van on a flooded ramp.
  - *Choice 1:* Take only the emergency medical batteries and leave the driver's cash envelope (**`+15 Robin Hood`**) OR strip the entire van including the driver's personal watch (**`+15 Thief`**).
- **Frames 3–4 (Illicit Contraband Running):** Syndicate boss **Bhai Saab** hires Raka to smuggle black-market fuel cans and synth-tonics past flooded police checkpoints.
  - *Choice 2:* Bluff the stressed constable with forged volunteer medical passes (**`+10 Robin Hood`**) OR bribe him with stolen cash (**`+10 Thief`**).
- **Frame 5 (The First Leaked-Data Call):** Bhai Saab hands Raka a burner deck loaded with breached fictional consumer dossiers, showing how leaked parcel/clinic details break a mark's skepticism.
- **Frame 6 (The Survival Vow — Lock Initial Identity):** Before transitioning seamlessly into 3D control inside Raka's Safehouse, the player chooses their starting creed:
  - **`[THE FLOOD REBEL — ROBIN HOOD]`:** Commit to bleeding corrupt contractors to fund Old Rona relief drops (unlocks neighborhood tip-offs and civilian hiding spots; reduces syndicate cut).
  - **`[THE APEX HUSTLER — SELFISH THIEF]`:** Commit to exploiting any vulnerable mark to escape poverty at all costs (boosts early scam cash `+25%` and black-market weapon access; increases baseline Cyber Cell Trace).

---

## 3. GREY MORALITY SYSTEM: ROBIN HOOD VS. SELFISH THIEF (`alignment_system`)

Replace binary good/evil karma with a continuous **Grey Alignment Meter (`-100 Selfish Thief` ↔ `0 Conflicted Survivor` ↔ `+100 Robin Hood`)** featuring **moral inertia** (Raka starts at `-15` due to prior street crime) and asymmetric gameplay payoffs:

### A. Human-Centric Micro-Dilemmas & Household Triage
1. **Dossier Humanity Profiles (Inspired by *Watch Dogs* / *Dishonored*):**
   - Every dark-web leak dossier in `[Tab]` displays a 2-line human context note (e.g., *"Retired schoolteacher saving for cataract surgery"* vs. *"Shell contractor hoarding municipal flood pumps"*).
   - Scamming a **Sympathetic** mark grants fast cash but shifts alignment `-15 Thief`, inflicts **Moral Injury** (`+15%` vocal-stress jitter on future calls), and adds a heartbreaking entry to **The Ledger**.
   - Scamming a **Corrupt Profiteer** or aborting a call on a vulnerable elder shifts alignment `+12 Robin Hood`.
2. **Interactive Household Triage (Raka's Mother in Old Rona):**
   - Make Raka's mother an interactive character inside the Old Rona home with live dialogue and visible needs.
   - At the end of each mission cycle, Raka must allocate scarce cash across:
     - **Amma's Asthma Inhalers & Clinic Meds (`₹8,000`)**
     - **Waterproof Tarps & Flood Pump Fuel for Old Rona (`₹12,000`)**
     - **Personal Heist Gear & Weapon Upgrades (`₹15,000+`)**
   - Neglecting household triage degrades Amma's health/trust and triggers somber dialogue when Raka visits home.
3. **Dystopian Infrastructure Triage (Mid-Mission Zero-Sum Choice):**
   - In **M04**, let Raka choose at the Dockside Substation whether to **reroute emergency power to the flooded Old Rona Maternity Clinic** (`+25 Robin Hood`, loses blackout stealth cover at the Pump House) or **cut clinic power to plunge the Pump House into darkness** (`-25 Thief`, easy stealth capture of Mayor Shenoy).

### B. Asymmetric Theme & Gameplay Unlocks
- **Robin Hood Path (`Alignment > +25`):**
  - *Gameplay Perks:* **Street Solidarity Network** — Auto-rickshaw drivers flash headlights to warn of STF roadblocks; civilians open courtyard gates to hide Raka during police chases; unlocks rooftop zip-lines.
  - *World Theme:* Defiant street murals praising the *"Flood Phantom"*, sympathetic radio call-ins, warm golden-amber dawn rim lighting.
- **Selfish Thief Path (`Alignment < -25`):**
  - *Gameplay Perks:* **Black-Market Overclock** — Unlocks brute-force Spoof Decks, heavy EMP Scatter-Launcher, armored getaway vehicles, and instant police bribe contacts.
  - *World Theme:* Hostile warning graffiti, nervous pedestrians pulling out phones to report Raka, storm-choked crimson neon reflections, paranoid police scanner chatter.

---

## 4. INTELLIGENT & RELIABLY CLEARABLE MAYOR KIDNAPPING + ₹400-CRORE RANSOM

Redesign **M04 (Pump House Abduction)** and **M05 (Apex Floor 14 ₹400-Crore Ransom & Back-Snatch)** so they feel clever, transparent, and reliably clearable without cheap trial-and-error:

### A. Transparent Stealth & 3 Guided Approaches (M04: Capturing Mayor Shenoy)
1. **Readable Stealth Affordances (*Mark of the Ninja* style):**
   - Render visible **guard vision cones** on the floor/minimap and expanding **footstep/gunshot noise rings** when Raka sprints or fires.
   - Replace instant-fail alarms with a **Yellow Investigating Grace Window (6 sec)** where throwing a Flash-Canister (`G`) or landing a non-lethal Shock-Baton takedown resolves the alert cleanly.
   - Save automatic **micro-checkpoints** upon entering the Pump House, securing Shenoy, reaching Apex Tower Floor 14, and starting the Treasury call.
2. **Three Clear Infiltration Routes (*Hitman* Mission Stories — Toggleable Hints `Full / Minimal / Off`):**
   - **Route 1 — Blackout Ambush:** Sabotage the highlighted courtyard transformer box to cut lights and isolate Shenoy from his guards.
   - **Route 2 — Spoofed Audit Lure:** Use `[Tab]` Burner Phone to call Shenoy's aide and lure the Mayor solo onto the rear loading dock.
   - **Route 3 — EMP Convoy Intercept:** Ambush Shenoy's armored SUV on the flooded canal ramp using an EMP round.

### B. Clearable ₹400-Crore Ransom Call & Back-Snatch Split (M05: Apex Floor 14)
1. **Step 1 — Coerce the Authorization Code:**
   - On Floor 14, confront the restrained Mayor with a 2-button dialogue prompt (**Media Blackmail** vs. **Live Flood Footage**). Either choice reliably unlocks the **`Emergency Relief Auth #RN-400`** leverage tag on your phone.
2. **Step 2 — 3-Tranche Treasury / SP Call (`₹100 Cr → ₹250 Cr → ₹400 Cr`):**
   - Display a segmented **₹400-Crore Wire Progress Bar** alongside the Trust/Suspicion meters and a *Deus Ex*-style tactical hint tag:
     - *Hint Tag:* `"Official fears Vigilance Audit; vulnerable to Authority + False Urgency."`
   - **Tranche 1 (`₹100 Cr`):** Play **`AUTHORITY_SPOOF` (`[1]`)** + click the leaked **`#RN-400`** tag (or speak into mic).
   - **Tranche 2 (`₹250 Cr`):** When the official asks to verify on a landline, counter with **`FALSE_URGENCY` (`[2]`)** or **`PHANTOM_LAW` (`[3]`)**.
   - **Tranche 3 (`₹400 Cr`):** Close with **`ISOLATION_TRAP` (`[4]`)** or **`MULE_ACCOUNT_BAIT`** to complete the ₹400-crore wire.
   - Ensure pressing keys **`1 → 2 → 3 → 4`** deterministically advances Trust to 100% even if no microphone is connected.
3. **Step 3 — The Back-Snatch & 10-Second Server Terminal Choice:**
   - The moment ₹400 Cr clears, Shenoy triggers his hidden wrist beacon, framing Raka's voice-print and triggering a **5-Star STF Breach**.
   - Before sprinting down the red **`EXIT` stairwell** to the elevated flyover, give Raka a frantic **10-second terminal choice**:
     - **`[BROADCAST & DIVERT — ROBIN HOOD]`:** Routes ₹300 Cr straight into Old Rona Ward Relief Escrow and blasts Shenoy's audio confession across city billboards. Raka keeps ₹100 Cr, and cheering crowds block STF roadblocks outside!
     - **`[SIPHON & BURN — SELFISH THIEF]`:** Locks all ₹400 Cr into Raka's private mule cache and fries the server—maximizing personal wealth while triggering a maximum-intensity 5-Star STF pursuit across Rona.

---

## 5. STORY-FIRST LIQUID GLASS HUD & BOTTOM-SCREEN NARRATIVE STRIP

Upgrade the existing **Translucent Liquid Glass HUD** so players always understand what is happening in the story without cluttering the 3D viewport:

1. **Bottom-Screen Frosted Story & Dialogue Strip (Accessible 2-Line Standard):**
   - Positioned cleanly in the bottom safe zone (`9%` above bottom edge, clearing the 4-key dock), styled with `backdrop-filter: blur(20px) saturate(180%)`, smoked glass backing (`rgba(10, 14, 24, 0.68)` for `>= 4.5:1` contrast, plus an **Opacity Slider** in Settings), and `18px+` crisp typography.
   - **Line 1 (Spoken Dialogue with Speaker Badge):** e.g., **`MAYOR SHENOY: "You just signed your voice onto four hundred crores of relief money."`**
   - **Line 2 (Bracketed Real-Time Story Context):** Immediately clarifies plot twists and stakes in plain language:
     - e.g., **`[TWIST: Shenoy triggered a covert STF beacon — use the server terminal or escape via the red EXIT stairwell]`**
2. **Top-Left Compact Alignment & Status Strip:**
   - Add a sleek **Grey Alignment Indicator** (`Robin Hood` emerald-gold icon ↔ `Thief` crimson icon) next to `Rona · District`, `₹ Cash`, `5 Wanted Stars`, and `Trace %` (using distinct icons + text labels so meaning never relies on color alone).
3. **Story Backlog Drawer (`[L]` / Phone App):**
   - Add a **Story & Ledger Recap** tab inside the `[Tab]` Burner Phone so players can review missed dialogue, past moral choices, and how their actions affected Old Rona and Mother.

---

## 6. VERIFICATION CHECKLIST FOR AGENT COMPLETION
- [ ] 2D Motion-Comic Flood Teaser (4 beats) + 6-frame origin prologue with *Flood Rebel vs. Apex Hustler* choice plays on New Game and transitions smoothly into 3D gameplay.
- [ ] Grey Alignment Meter (`-100` to `+100`) updates dynamically from dossier choices, household triage, and infrastructure decisions, unlocking distinct perks and visual/audio atmosphere.
- [ ] M04 Pump House features vision cones, noise rings, micro-checkpoints, and 3 clear approach markers.
- [ ] M05 Floor 14 ₹400-Crore Treasury call shows the 3-tranche wire bar, CASIE tactical hint, deterministic `1–4` Quick-Counter victory, and the 10-second `Broadcast & Divert vs. Siphon & Burn` server choice.
- [ ] Bottom-screen 2-line Liquid Glass dialogue + bracketed story-explanation strip updates clearly on every narrative beat.
```

---

### Summary of What This Prompt Delivers
* **Full Narrative & Behavioral Architecture:** Implements variable-ratio intel, Zeigarnik hooks, the **Robin Hood vs. Selfish Thief** grey alignment system, interactive household triage for Raka's mother, and infrastructure dilemmas.
* **2D Motion-Comic Flood Prologue:** Adds the emotional 4-beat flood teaser and 6-frame origin sequence with early theft/contraband choices before transitioning into 3D gameplay.
* **Clearable Mayor Heist & ₹400-Crore Ransom:** Fixes Floor 14 progression with *Mark of the Ninja* stealth affordances, *Hitman*-style approach routes, a 3-tranche ₹400-crore persuasion meter, and the 10-second Back-Snatch server choice.
* **Accessible Story-First Liquid Glass HUD:** Adds the 2-line bottom-screen dialogue + bracketed story-explanation strip so players never lose track of plot twists.