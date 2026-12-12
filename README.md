<div align="center">

# SIGNAL ZERO: UNDERWORLD — RONA

### *A Cinematic Indian Cyberpunk Open-World Investigative Thriller & Psychological Inoculation Game*

[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL2-000000?style=for-the-badge&logo=three.js&logoColor=white)](https://threejs.org/)
[![Express](https://img.shields.io/badge/Express-Hardened_API-404D59?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![Tests](https://img.shields.io/badge/Tests-18%2F18_Passing-22C55E?style=for-the-badge)](docs/TEST_REPORT.md)
[![Security Audit](https://img.shields.io/badge/Audit-0_Vulnerabilities-10B981?style=for-the-badge)](docs/SECURITY.md)

**Explore an infinite rain-slicked futuristic Bengaluru-inspired metropolis, ride high-speed motorcycles through a 6-state monsoon flood crisis, evade Line-of-Sight Cyber STF pursuits, and dismantle a municipal cyber-conspiracy — framed through an adaptive Optical Liquid Glass HUD.**

<br />

<img src="docs/screenshots/hero-rona-city.jpg" alt="SIGNAL ZERO: UNDERWORLD — RONA Cyberpunk Megacity" width="100%" />

</div>

---

## 1. Game Concept & Story Premise

**SIGNAL ZERO: UNDERWORLD** (codename **RONA**) is a 3D open-world crime thriller set in a fictional futuristic Indian megacity inspired by **Bengaluru's tech corridors, silk bazaars, residential wards, and storm-surge canals**.

You play as **Raka**, a street-smart investigator and reluctant underworld operator caught between **Mayor V. K. Shenoy's** vanished ₹400 Cr monsoon drainage relief fund, dark-web data brokers exploiting citizen leaks, and **ACP Raghav's Cyber Special Task Force (STF)**.

At the heart of RONA are two intertwined psychological inoculation chapters:
- **Act 1 — *The Line*:** Study fictional dark-web breach dossiers and see firsthand how social engineering scripts (*Authority Spoof*, *False Urgency*, *Isolation Trap*, *Phantom Law*, *Mule Account Bait*) weaponize leaked personal data during live AI calls.
- **Act 2 — *The Mirror*:** Race home through flooded Old Rona when a rival syndicate targets Raka's mother with a "Digital Arrest" call — spot forged warrant anomalies, stamp manipulation tactics, execute the **1930 Golden-Hour Protocol**, and receive a 4-pillar narrative mastery debrief.

> *All characters, officials, agencies, banks, and data breaches in RONA are 100% fictional.*

---

## 2. Gameplay Pillars

```text
INVESTIGATE  ──►  PREPARE  ──►  EXECUTE  ──►  DECIDE  ──►  CONSEQUENCE
```

1. **Open-World Exploration & Infinite City Streaming:** Handcrafted 5-district core (`Silk Grid`, `Koramangala-9`, `Civic Plaza`, `Old Rona`, `Dockside`) + deterministic `5×5` (`3×3` on Low) infinite chunk streaming with automatic GPU geometry/material disposal and 11 enterable 3D interiors.
2. **Motorcycle & Vehicle Physics + Line-of-Sight Police AI:** Visible rigged rider mounted to leaning motorcycle handlebars, rain/flood traction modifiers, multi-phase Spacebar jumping, and non-omniscient STF police units using 2D building Line-of-Sight raymarching, Last-Known Position (LKP) memory, and radial search sweeps.
3. **6-State Dynamic Monsoon Crisis (Stages 0–5):** Progresses from `Clear` → `Heavy Rain` → `Rising Water` → `Severe Flooding` → `Monsoon Crisis` → `Recovery`, dynamically changing visibility, road grip, vehicle wading/stall thresholds, water spray, floating debris, streetlamp power outages, and pedestrian evacuation.
4. **Repeatable Contracts, World Events, Mod Garage & Safehouse:** 6 contract categories (Detective, Driving, Street, Cyber Audit, Flood Emergency, Informant), dynamic city alerts, functional vehicle tuning (Engine, Suspension Lift for deeper flood wading, Armor, Paint), Safehouse upgrades, and an Evidence Reconstruction Board.
5. **Optical Liquid Magnification Glass HUD:** Minimalist 6-element default HUD with backdrop-only SVG optical refraction, keyboard `focus-visible` & `prefers-reduced-motion` accessibility, and a live non-pausing `F9` **HUD Control Center**.

---

## 3. Visual Showcase

> *Note: The visuals below are illustrative concept/showcase renders representing RONA's districts, gameplay loops, and Optical Liquid Glass UI aesthetic (the headless build environment does not have a browser/GPU to capture live WebGL framebuffers).*

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/motorcycle-pursuit.jpg" alt="High-Speed Motorcycle Pursuit in RONA" width="100%" />
      <p align="center"><b>Motorcycle Physics &amp; STF Line-of-Sight Pursuits</b><br/>Visible rigged rider with steering lean, speed tuck, cloth cape physics, and STF LKP search chases.</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/monsoon-flood-crisis.jpg" alt="6-State Monsoon Flood Crisis" width="100%" />
      <p align="center"><b>6-State Dynamic Monsoon Flood Crisis</b><br/>Rising floodwater, wading &amp; stall thresholds, wheel spray, floating debris, and grid outages.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/liquid-glass-hud-control.jpg" alt="Optical Liquid Glass HUD Control Center" width="100%" />
      <p align="center"><b>Live Optical Liquid Glass HUD Control Center (F9)</b><br/>Tune HUD presets, scale, opacity, blur, optical lens magnification, and toggles without pausing.</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/safehouse-investigation.jpg" alt="Safehouse Blueprint Board & Burner Smartphone" width="100%" />
      <p align="center"><b>The Line, The Mirror &amp; Evidence Board</b><br/>Dark-web dossiers, live AI calls, forged warrant magnifier, and 4-pillar narrative debrief.</p>
    </td>
  </tr>
</table>

---

## 4. Controls & Shortcuts

| Input | Action |
| :--- | :--- |
| `W` `A` `S` `D` / Arrows | Move on foot / Drive & steer vehicle |
| `Mouse Drag` | Orbit 3D third-person camera |
| `Shift` | Sprint on foot / Boost-drift |
| `Space` *(configurable)* | Multi-phase Jump / Handbrake / Skip cutscene |
| `F` | Enter, hijack, or exit vehicle / motorcycle |
| `E` | Interact with doors, NPCs, evidence, drones & job beacons |
| `F9` *(configurable)* | Toggle live non-pausing **HUD Control Center** |
| `Tab` / `P` | Open **Burner Smartphone** (Calls, Dossiers, Garage, Apps) |
| `M` | Full City Map & Custom A* GPS Waypoints |
| `J` / `N` | Repeatable Jobs Board, Story Campaign & 11 Interiors |
| `L` | Persistent Underworld Ledger |
| `H` | Hide / Show HUD (Clean Photo Mode) |
| `Z` / `R` | Cycle Radar Zoom / Cycle In-Vehicle Radio Station |
| `Esc` | Close active overlay |

---

## 5. Technology & AI Architecture

- **Frontend:** React 19, TypeScript (strict), Three.js (WebGL2 + `EffectComposer` + `UnrealBloomPass` + `RoomEnvironment`), Tailwind CSS v4, Web Audio API procedural sound engine.
- **Backend:** Hardened Express 4 (`server.ts`) with security headers, 64KB JSON cap, sliding-window IP rate limiter (`30 req / 60s`), strict request validation, `<PLAYER_UTTERANCE>` prompt-injection delimiters, 15s timeout + transient retry, and fictional-only output sanitization.
- **Gemini AI Integration:** Uses `@google/genai` server-side with `gemini-4-hydrogen`, `ThinkingLevel.LOW`, and strict JSON `responseSchema`. When `GEMINI_API_KEY` is absent or unavailable, routes return an explicit `503` with `offlineFallbackAvailable: true` so the player can seamlessly switch to deterministic **Offline Replay Mode** (never faking generative AI).
- **Persistence:** Versioned `SaveDataV3` in `localStorage` with automatic `v1`/`v2` → `v3` migration, legacy `balanced` → `medium` quality migration, strict field clamping, and corrupted JSON backup/recovery.

Full architecture details: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) · [`docs/SECURITY.md`](docs/SECURITY.md)

---

## 6. Installation & Environment Setup

### Prerequisites
- **Node.js `20+`** (tested on `v22.23.5`)

### Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables
cp .env.example .env
# Optional: set GEMINI_API_KEY in .env for live AI calls in The Line & The Mirror

# 3. Start Express + Vite dev server on http://localhost:3000
npm run dev
```

### Environment Variables (`.env.example`)

| Variable | Required | Location | Purpose |
| :--- | :---: | :--- | :--- |
| `GEMINI_API_KEY` | Optional* | Server-only (`process.env`) | Enables live Gemini AI turns on `/api/line/turn`, `/api/mirror/turn`, `/api/cyber/briefing` |
| `APP_URL` | Optional | Server-only | Public deployment origin URL when hosted |
| `PORT` | Optional | Server-only | HTTP listen port (defaults to `3000`) |

*\*Without `GEMINI_API_KEY`, the entire 3D open world, driving, flood crisis, repeatable jobs, garage, and scripted Offline Replay Mode remain fully playable.*

---

## 7. Performance Profiles & Diagnostics

Switch between three graphics quality tiers in **Settings** (`Low` / `Medium` / `High`), with automatic dynamic fallback if sustained GPU framerate drops below 22 FPS:

| Profile | Pixel Ratio | Shadows | Bloom | Draw Distance | Chunk Grid |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Low** (iGPU / Software GL) | `1.0` | Off | Off | `260m` | `3×3` |
| **Medium** (Balanced) | `≤ 1.35` | `1024px` | Subtle | `420m` | `5×5` |
| **High** (Dedicated GPU) | `≤ 2.0` | `2048px` | Full | `620m` | `5×5` |

Open `F9` → **Diagnostics** in-game to inspect live FPS, frame time (`ms`), draw calls, triangle counts, GPU geometry/texture memory counters, active/disposed chunk counts, and Police LOS state.

Full report: [`docs/PERFORMANCE_REPORT.md`](docs/PERFORMANCE_REPORT.md)

---

## 8. Testing & Verification

```bash
npm run lint   # Strict TypeScript typecheck (tsc --noEmit)
npm test       # Run all 18 unit & Express API integration tests
npm run build  # Production Vite bundle check
bun audit      # Dependency security audit (0 vulnerabilities)
```

Actual measured results: [`docs/TEST_REPORT.md`](docs/TEST_REPORT.md) · [`docs/TECHNICAL_AUDIT.md`](docs/TECHNICAL_AUDIT.md)

---

## 9. Engineering Documentation Suite

| Document | Contents |
| :--- | :--- |
| [`docs/TECHNICAL_AUDIT.md`](docs/TECHNICAL_AUDIT.md) | Full-stack technical audit matrix, evidence & resolved fixes |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | System diagram, 3D simulation core, AI pipeline & persistence |
| [`docs/TEST_REPORT.md`](docs/TEST_REPORT.md) | Executed test suites, actual pass counts & commands |
| [`docs/PERFORMANCE_REPORT.md`](docs/PERFORMANCE_REPORT.md) | Measured bundle/asset sizes, quality tiers & GPU profiling status |
| [`docs/SECURITY.md`](docs/SECURITY.md) | Threat model, Express hardening, sanitization & audit findings |
| [`docs/KNOWN_LIMITATIONS.md`](docs/KNOWN_LIMITATIONS.md) | Honest limitations, browser/hardware caveats & scaling notes |

---

## 10. Known Limitations

- Real GPU frame-time profiling and headless Chromium E2E tests have not been executed inside this GPU-less container environment.
- Production JS bundle (`dist/assets/index-*.js`) is currently a single `3.0 MB` chunk; lazy-splitting modal views and vendor Three.js chunks is prioritized on the roadmap.
- All audio is procedurally synthesized via Web Audio API rather than recorded studio stems.
- See [`docs/KNOWN_LIMITATIONS.md`](docs/KNOWN_LIMITATIONS.md) for the complete list.

---

## 11. Credits, Asset Licenses & Safety

- **3D Models (`public/assets/models/`):** Built from CC0 (Public Domain) open-source packs (Kenney Car Kit, City Kit, Furniture/Interior Props, Nature Kit) and Three.js example rigged humanoids (`Soldier.glb`, `Xbot.glb`, `Michelle.glb` — MIT License) combined with custom procedural Three.js rigs.
- **Safety & Anti-Fraud Awareness:** If you or someone you know in India faces a real cyber-scam or "Digital Arrest" threat, hang up immediately and report to the **National Cyber Crime Helpline `1930`** or **`cybercrime.gov.in`**.

---

## 12. Roadmap

- [ ] Code-split Three.js and heavy React modals via `manualChunks` + `React.lazy` to cut initial bundle size.
- [ ] Run Playwright WebGL E2E and physical GPU frame-time benchmarks across Low / Medium / High profiles.
- [ ] Add instanced static street prop batching inside outer streamed chunks.
- [ ] Integrate optional studio engine RPM & monsoon rain audio stems with procedural fallback.
- [ ] Add dedicated Mixamo mount/dismount and parkour vault animation clips.
