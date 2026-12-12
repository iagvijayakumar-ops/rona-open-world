<div align="center">

# SIGNAL ZERO: UNDERWORLD — RONA

### *Neo-Tokyo × Bengaluru Cyberpunk 3D Open-World Crime Thriller & Psychological Inoculation Experience*

[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_3D-000000?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4-38BDF8?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![Express](https://img.shields.io/badge/Express-Backend-404D59?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Web Audio API](https://img.shields.io/badge/Web_Audio-Procedural_Synth-FF6B6B?style=for-the-badge)](#procedural-vehicle--environmental-audio)

**Explore an infinite rain-slicked cyber-megacity, ride high-speed motorcycles, survive a 5-stage monsoon flood crisis, and dismantle a municipal cyber-conspiracy — all framed through a minimalist Apple-inspired Optical Liquid Glass HUD.**

<br />

<img src="docs/screenshots/hero-rona-city.jpg" alt="SIGNAL ZERO: UNDERWORLD — RONA Cyberpunk Megacity" width="100%" />

</div>

---

## Table of Contents

- [About the Game](#about-the-game)
- [Visual Showcase](#visual-showcase)
- [Core Gameplay & Features](#core-gameplay--features)
  - [1. Infinite Open-World Megacity (RONA)](#1-infinite-open-world-megacity-rona)
  - [2. Optical Liquid Magnification Glass HUD & Live Control Center](#2-optical-liquid-magnification-glass-hud--live-control-center)
  - [3. Story Campaign (M01–M08) & Psychological Inoculation](#3-story-campaign-m01m08--psychological-inoculation)
  - [4. Repeatable Contracts, World Events, Mod Garage & Safehouse](#4-repeatable-contracts-world-events-mod-garage--safehouse)
  - [5. 5-Stage Dynamic Monsoon Flood Crisis](#5-5-stage-dynamic-monsoon-flood-crisis)
  - [6. Rigged 3D Characters, Motorcycle Riding & Jump Physics](#6-rigged-3d-characters-motorcycle-riding--jump-physics)
  - [7. Procedural Vehicle & Environmental Audio](#7-procedural-vehicle--environmental-audio)
- [Controls & Shortcuts](#controls--shortcuts)
- [Architecture & Project Structure](#architecture--project-structure)
- [Server API Reference](#server-api-reference)
- [Getting Started](#getting-started)
- [Safety & Fictional Disclaimer](#safety--fictional-disclaimer)

---

## About the Game

**SIGNAL ZERO: UNDERWORLD** drops you into **RONA**, a sprawling fictional cyberpunk metropolis fusing **Bengaluru's tech corridors, silk bazaars, and monsoon canals** with **Neo-Tokyo's towering neon skyline and hyper-metro viaducts**.

You play as **Raka**, a street-level detective and reluctant underworld operator caught between a catastrophic monsoon drainage scandal, rogue dark-web data brokers, and the relentless Cyber Special Task Force (STF).

Beyond open-world driving, exploration, and police pursuits, *SIGNAL ZERO* weaves an **educational anti-fraud / psychological inoculation thriller** directly into its mechanics:
- **Act 1 (*The Line*):** Analyze breached dark-web dossiers and experience how social engineering tactics (*Authority Spoof*, *False Urgency*, *Isolation Trap*, *Phantom Law*, *Mule Account Bait*) manipulate victims in live AI-driven voice/text calls.
- **Act 2 (*The Mirror*):** Flip the script to defend Raka's own family against a live impersonation scam — training real-world scam-spotting instincts under pressure.

> *Every politician, government agency, bank, breach, and resident in RONA is 100% fictional.*

---

## Visual Showcase

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/motorcycle-pursuit.jpg" alt="High-Speed Motorcycle Pursuit in RONA" width="100%" />
      <p align="center"><b>Motorcycle Physics & STF Pursuits</b><br/>Visible rigged rider with steering lean, speed tuck, billowing trench coat, and multi-star Cyber STF chases.</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/monsoon-flood-crisis.jpg" alt="5-Stage Monsoon Flood Crisis" width="100%" />
      <p align="center"><b>5-Stage Dynamic Flood Crisis</b><br/>Rising neon-lit floodwaters, vehicle wading & engine stall physics, tire water spray, floating debris, and grid blackouts.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/liquid-glass-hud-control.jpg" alt="Optical Liquid Glass HUD Control Center" width="100%" />
      <p align="center"><b>Live Optical Liquid Glass HUD Control Center</b><br/>Press <code>F9</code> anytime to tune HUD scale, opacity, blur, optical lens magnification, presets, and toggles without pausing gameplay.</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/safehouse-investigation.jpg" alt="Safehouse Blueprint Board & Burner Smartphone" width="100%" />
      <p align="center"><b>Safehouse, Evidence Board & Burner Phone</b><br/>11 enterable interiors, dark-web dossiers, live AI calls, contract payouts, and evidence reconstruction.</p>
    </td>
  </tr>
</table>

---

## Core Gameplay & Features

### 1. Infinite Open-World Megacity (RONA)
- **Seamless 5×5 Chunk Streaming:** Continuously explore procedural districts expanding infinitely beyond the handcrafted core sectors:
  - **Silk Grid** — Neon cyber-bazaars, Raka's Safehouse, Sharma Chai Tapri, Cyber Cafe, and Old Silk Pawn & Fence.
  - **Koramangala-9 (Tech Sector)** — Towering glass skyscrapers, Apex Tower Floor 14, and hovering courier drones.
  - **Old Rona** — Flood-prone alleys, Mother's House, and underground networks.
  - **Dockside** — Storm-surge canals, Municipal Pump House, and heavy industrial roads.
  - **Civic Plaza** — Mayor Shenoy's Office, Municipal Treasury, and Rona Police & Cyber STF HQ.
- **11 Enterable 3D Interiors:** Walk directly inside the Safehouse, Mother's House, Municipal Pump House, Apex Tower Floor 14, Cyber Cafe, Chai Tapri, Pawn Shop, Mayor's Office, Municipal Treasury, Police HQ, and Underground Mod Garage.
- **Dynamic Day / Night Cycle & Real-Time A* GPS Router:** Toggle seamlessly between crisp golden-hour daylight and high-contrast midnight cyberpunk rain, with road-graph turn-by-turn street navigation.

### 2. Optical Liquid Magnification Glass HUD & Live Control Center
- **True Backdrop-Only Optical Lens Refraction:** Uses an SVG radial barrel-lens + bevel displacement map (`#liquid-glass-lens`) applied strictly to the backdrop layer so the 3D city gently magnifies and refracts behind the glass while foreground text and icons stay razor-sharp.
- **Minimal 6-Element Default HUD:** Top-left status strip, top-right vehicle telemetry pill (visible only while driving), bottom-left circular radar + turn hint, bottom-right clean objective bar, bottom-center quick dock, and a discreet top-center **HUD Control Center** trigger.
- **Non-Pausing Live HUD Control Center (`F9`):** Adjust everything live while watching the 3D world react:
  - **Display Presets:** `Minimal`, `Expanded`, `Cinematic`, `Full`, `Custom`, and `Hide HUD` (`H`).
  - **Live Optical Sliders:** HUD Scale, Glass Opacity, Text Size, Glass Blur Intensity, and Optical Magnification Strength.
  - **Granular Module Toggles:** Toggle individual Player Vitals, Navigation, Vehicle Telemetry (Gear, Damage, Handbrake), Quick Access Dock buttons, Notifications, and Emergency Warnings.
  - **Persistent Settings:** All HUD customizations and custom keybinds persist automatically via `localStorage`.

### 3. Story Campaign (M01–M08) & Psychological Inoculation
- **8-Mission Narrative Arc:** Progress from funding Operation Monsoon Ransom via dark-web dossier analysis (`M01`–`M02`), executing the Dockside Pump House snatch during a cloudburst (`M03`), extracting the Municipal Treasury (`M04`), surviving *Act 2: The Mirror* (`M05`), escaping STF lockdowns (`M06`), intercepting rogue courier drones (`M07`), and deciding RONA's fate in the Civic Plaza Finale (`M08`).
- **Pre/Post Inoculation Mini-Tests & Research Telemetry:** Optional pre- and post-session scam-pattern recognition checks with exportable anonymized JSON research summaries.
- **Real-Time 3D Cutscenes & Persistent Ledger:** In-engine camera choreography paired with a complete Ledger logging every call outcome, tactic used, and contract payout.

### 4. Repeatable Contracts, World Events, Mod Garage & Safehouse
- **Procedural Job Board (6 Categories):** Take on timed repeatable contracts across **Detective**, **Driving**, **Street**, **Cyber Audit** (interactive breach puzzles), **Flood Emergency**, and **Informant** tracks with 3D city beacons, bonus payouts, and District Trust progression.
- **Random City World Events & Incoming Calls:** Dynamic street incidents (grid transformer failures, stranded motorists, informant drops) triggered via translucent Liquid Glass incoming-call banners.
- **Underground Mod Garage:** Curbside vehicle summoning (Sport Coupe, Cyber Motorcycle, Auto-Rickshaw/Taxi, SUV, Flood-Spec Rig), instant chassis repair, custom paint swatches, and functional upgrades for **Engine**, **Suspension Lift** (directly raises flood wading clearance), and **Armor**.
- **Safehouse Upgrades & Evidence Reconstruction Board:** Unlock permanent bonuses (Signal Booster, Encrypted Ledger Desk, Medkit Bay, Flood Intel Terminal) and connect discovered evidence nodes to uncover the full RONA conspiracy.

### 5. 5-Stage Dynamic Monsoon Flood Crisis
Control or experience all **6 weather/flood states (Stages 0–5)** directly in the 3D world:

| Stage | Condition | Gameplay Impact |
| :---: | :--- | :--- |
| **0** | **Clear** | Dry streets, crisp visibility, full traction |
| **1** | **Heavy Rain** | Wet reflective asphalt, rain particles, reduced braking grip |
| **2** | **Rising Water** | Shallow pooling, wheel water-spray particles, flood emergency jobs unlock |
| **3** | **Severe Flooding** | Low-clearance cars/bikes slow and risk engine stalls; pedestrians evacuate toward walkways |
| **4** | **Monsoon Crisis** | Deep rippling floodwater, floating cargo debris, district streetlamp power flickers & blackouts |
| **5** | **Recovery** | Receding waters, transformer restoration contracts, elevated district trust payouts |

### 6. Rigged 3D Characters, Motorcycle Riding & Jump Physics
- **Rigged Humanoid Skeleton (`Skeleton3D` / `THREE.AnimationMixer`):** Raka, pedestrians, and STF officers use rigged 3D characters with procedural upper/lower-body blending, cloth-simulated trench coat cape physics, and custom wardrobe styling.
- **Full Motorcycle Rider Rigging:** Raka stays visibly mounted to the motorcycle's chassis seat, leaning dynamically with turns, gripping live-steering handlebars, straddling foot pegs, tucking forward at high speed, and cleanly detaching on dismount or arrest.
- **Multi-Phase Jump System (`Space`):** Features distinct `takeoff` → `rising` → `apex` → `falling` → `landing` physics and skeletal animations with interior ceiling clamping so jumping works naturally both outdoors and inside buildings.

### 7. Procedural Vehicle & Environmental Audio
Built 100% with the **Web Audio API** (zero external audio dependencies):
- **4-Layer Wave-Shaped Engine Synth:** Sub-bass rumble, main combustion oscillator, high-RPM harmonic layer, and turbo/chain whine with automatic 6-speed gear shifting, starter crank ignition, exhaust backfire pops, wind/tire rush, flood stall sputter, and multi-layer crash + glass shatter acoustics.
- **Surface-Aware Character Foley:** Distinct footsteps for `asphalt`, `concrete`, `metal`, `water`, `wood`, and `rooftop`, plus jump takeoff, landing thuds, trench-coat cloth rustle, door interactions, and subtle Liquid Glass UI clicks.
- **In-Car Cyber Radio:** Switch stations live (`R`) while driving.

---

## Controls & Shortcuts

| Key / Input | Action |
| :--- | :--- |
| `W` `A` `S` `D` / Arrow Keys | Move on foot / Drive & steer vehicle |
| `Mouse Drag` / Pointer | Orbit 3D third-person camera |
| `Shift` | Sprint on foot / Boost-drift |
| `Space` *(configurable)* | Jump on foot / Handbrake while driving / Skip cutscene |
| `F` | Enter, hijack, or exit nearby vehicle / motorcycle |
| `E` | Interact with doors, NPCs, evidence, drones, & job beacons |
| `F9` *(configurable)* | Toggle **Live HUD Control Center** (non-pausing) |
| `Tab` or `P` | Open **Burner Smartphone** (Calls, Dossiers, Garage, Apps) |
| `M` | Open Full Interactive City Map & Custom GPS Waypoints |
| `J` or `N` | Open **Jobs Board, Story Missions & Fast Interiors** |
| `L` | Open Persistent **Underworld Ledger** |
| `H` | Toggle Clean Photo Mode (Hide / Show HUD) |
| `Z` | Cycle Circular Radar Zoom Level |
| `R` | Cycle Vehicle Radio Station (while driving) |
| `Esc` | Close active overlay or drawer |

---

## Architecture & Project Structure

```text
.
├── server.ts                          # Express backend + Gemini AI routes + Vite middleware
├── index.html                         # App entry point & metadata
├── vite.config.ts                     # Vite + React + Tailwind v4 config
├── docs/
│   └── screenshots/                   # Showcase visuals embedded in this README
└── src/
    ├── App.tsx                        # Main game shell, state orchestration & adaptive Liquid Glass HUD
    ├── index.css                      # Optical Liquid Glass tokens, CSS vars & backdrop filter rules
    ├── audio/
    │   └── soundEngine.ts             # Procedural Web Audio engine (vehicles, footsteps, storm, radio, TTS)
    ├── data/
    │   ├── gameData.ts                # Missions M01–M08, dossiers, tactics, contacts, interiors, cutscenes
    │   └── hudSettings.ts             # HUD presets, optical sliders, keybinds & localStorage persistence
    ├── game/
    │   ├── NagaraWorld.ts             # Core Three.js open-world engine, physics, AI traffic/STF, flood & jump
    │   ├── worldChunkManager.ts       # Infinite 5×5 streaming city chunk generator
    │   ├── architectureFactory.ts     # Cyberpunk towers, viaducts, billboards, neon landmarks & interiors
    │   ├── characterFactory.ts        # Rigged humanoid character loader & animation controller
    │   ├── rakaHeroRig.ts             # Hero trench-coat rig, motorcycle riding posture & jump poses
    │   ├── capePhysics.ts             # Wind & velocity-reactive cloth cape simulation
    │   ├── proceduralAssets.ts        # Sculpted cars, SUVs, auto-rickshaws, flood rigs & wheel rigs
    │   ├── cc0AssetLoader.ts          # CORS-safe rigged .glb loader & sculpted cyberpunk motorcycle rig
    │   ├── gpsRouter.ts               # Real-time A* road-graph GPS pathfinding & turn instructions
    │   ├── jobSystem.ts               # Repeatable contract generator, world events, garage & evidence data
    │   └── saveManager.ts             # Backward-compatible localStorage campaign & progression saves
    └── components/
        ├── LiquidGlassFilter.tsx      # SVG radial optical lens & bevel displacement filter
        ├── HudControlCenter.tsx       # Live non-pausing HUD presets, optical sliders & world controls
        ├── LiquidBurnerOverlay.tsx    # Translucent Burner Smartphone interface
        ├── BurnerPhoneModal.tsx       # Live AI con-call simulator & dark-web breach dossiers
        ├── MirrorMissionModal.tsx     # Act 2: The Mirror real-time scam defense simulation
        ├── JobsBoardModal.tsx         # Repeatable contracts, live world events, story & interiors
        ├── GarageAndSafehouseModal.tsx# Mod Garage tuning, Safehouse upgrades & Evidence Board
        ├── MinimapCanvas.tsx          # Circular glass radar with GPS route & STF pursuit markers
        ├── FullMapModal.tsx           # Interactive district map & custom waypoint placement
        ├── LedgerModal.tsx            # Payout, mission, and psychological tactic history
        ├── WardrobeModal.tsx          # Raka outfit, visor & trench-coat customization
        ├── CyberFreezeModal.tsx       # High-trace emergency countermeasure event
        ├── MiniTestAndFinaleModal.tsx # Pre/Post inoculation tests & branching ending sequence
        ├── SettingsAndSaveModal.tsx   # Graphics, sensitivity, save/load & campaign reset
        ├── TelemetryScopeModal.tsx    # Optional developer diagnostics scope
        └── NotificationBanner.tsx     # Translucent Liquid Glass system notifications
```

---

## Server API Reference

The Express server (`server.ts`) runs on port `3000` and proxies all AI interactions securely on the server side (never exposing API keys to the browser):

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns server health, active city (`RONA`), and whether `GEMINI_API_KEY` is configured |
| `POST` | `/api/line/turn` | Executes one live Act 1 (*The Line*) call turn with safety-sanitized fictional responses and trust/suspicion deltas |
| `POST` | `/api/mirror/turn` | Executes one live Act 2 (*The Mirror*) anti-scam defense turn where the player spots and counters manipulation |
| `POST` | `/api/cyber/briefing` | Generates concise fictional cyber-awareness briefings and red-flag takeaways |

> **Offline Replay Mode:** If `GEMINI_API_KEY` is not set locally, the 3D open-world city, driving, flood crisis, repeatable contracts, garage, and offline call replay remain fully playable.

---

## Getting Started

### Prerequisites
- **Node.js** `20+` (or **Bun**)
- Optional: a **Gemini API Key** for live dynamic AI voice/text calls in *The Line* and *The Mirror*

### Installation & Local Development

```bash
# 1. Clone the repository
git clone <your-github-repo-url>
cd signal-zero-underworld

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Edit .env and add your GEMINI_API_KEY (optional for offline open-world play)

# 4. Start the full-stack dev server (Express + Vite on http://localhost:3000)
npm run dev
```

### Useful Scripts

```bash
npm run dev      # Run Express + Vite dev server on port 3000
npm run build    # Build production frontend bundle to dist/
npm run lint     # Run strict TypeScript typecheck (tsc --noEmit)
npm run start    # Start production server (node server.ts)
```

---

## Safety & Fictional Disclaimer

*SIGNAL ZERO: UNDERWORLD* is a **strictly fictional** open-world game and educational cyber-awareness experience. All characters, political figures, organizations, banks, accounts, and data breaches are entirely invented. The backend actively sanitizes generated text to prevent real-world phone numbers, payment handles, or actionable fraud instructions from ever appearing.

If you or someone you know in India experiences a real cybercrime or "Digital Arrest" scam attempt:
- **Hang up immediately** — no real law enforcement agency conducts arrests or demands transfers over phone or video calls.
- Call the **National Cyber Crime Helpline: `1930`** or report online at **`cybercrime.gov.in`**.

---

<div align="center">
  <sub>Built with React 19 · TypeScript · Three.js · Tailwind CSS v4 · Express · Web Audio API</sub>
</div>
