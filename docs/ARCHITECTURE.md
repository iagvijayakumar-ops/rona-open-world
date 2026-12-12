# ARCHITECTURE — SIGNAL ZERO: UNDERWORLD (RONA)

## System Overview

SIGNAL ZERO: UNDERWORLD is a full-stack TypeScript web application pairing a **Three.js WebGL2 3D open-world engine** inside a **React 19 + Tailwind CSS v4** shell with a hardened **Express + `@google/genai`** backend.

```text
┌────────────────────────────────────────────────────────────────────────────┐
│                           Browser Client (Vite SPA)                        │
│                                                                            │
│  ┌────────────────────────────────────┐  ┌──────────────────────────────┐  │
│  │  React 19 UI & Optical Liquid HUD  │  │   NagaraWorld (Three.js)     │  │
│  │  • App.tsx (orchestration)         │◄─┤   • 5×5 WorldChunkManager    │  │
│  │  • HudControlCenter (live F9)      │──►   • CC0 GLB + Procedural 3D  │  │
│  │  • BurnerPhone / Mirror Modals     │  │   • Police LOS/LKP AI        │  │
│  │  • Jobs / Mod Garage / Evidence    │  │   • 6-State Monsoon Crisis   │  │
│  │  • MissionEngine & SaveManager v3  │  │   • 3-Tier Quality Profiles  │  │
│  └─────────────────┬──────────────────┘  └──────────────┬───────────────┘  │
│                    │ fetch('/api/*')                    │ Web Audio API    │
│                    ▼                                    ▼                  │
│          (No API keys in browser)             soundEngine.ts (Procedural)  │
└────────────────────┬───────────────────────────────────────────────────────┘
                     │ HTTPS / HTTP (JSON <= 64KB)
                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                     Express Server (server.ts :3000)                       │
│  • Security headers (nosniff, Referrer-Policy, Permissions-Policy)         │
│  • Sliding-window rate limiter (30 req / 60s per IP on /api/*)             │
│  • Input validation + <PLAYER_UTTERANCE> prompt-injection delimiters       │
│  • 15s timeout + single transient retry + structured error logging         │
│  • Output sanitizer (strips real phone/UPI/bank numbers & real agencies)   │
│  • Binary .glb model static hosting (/assets/models) + Vite / dist SPA     │
└────────────────────┬───────────────────────────────────────────────────────┘
                     │ Server-side GEMINI_API_KEY
                     ▼
┌────────────────────────────────────────────────────────────────────────────┐
│                 Google GenAI API (gemini-4-hydrogen)                       │
│  • Structured JSON schemas (Type.OBJECT) + ThinkingLevel.LOW               │
│  • Explicit 503 offline fallback signal when key is unavailable            │
└────────────────────────────────────────────────────────────────────────────┘
```

---

## Key Subsystems

### 1. 3D Simulation Core (`src/game/`)
- **`NagaraWorld.ts`**: Owns the Three.js `WebGLRenderer`, `EffectComposer` + `UnrealBloomPass`, `PerspectiveCamera`, `RoomEnvironment` PMREM lighting, player kinematics (walk/sprint/crouch/multi-phase jump), vehicle physics (including visible motorcycle rider mounting via `riderSeat`), pedestrian behaviors, Police LOS/LKP state machine, 6-state flood simulation, and 11 enterable interiors.
- **`worldChunkManager.ts`**: Deterministic 120m × 120m chunk streamer surrounding the handcrafted `[-180..180]` central city. Tracks shared template geometries/materials so out-of-range chunks dispose chunk-local GPU memory safely on unload.
- **`policeAndWeatherMath.ts`**: Pure deterministic 2D building Line-of-Sight raymarch, weather-attenuated detection radius, and 6-state monsoon traction/visibility modifiers shared between `NagaraWorld.ts` and automated unit tests.
- **`gpsRouter.ts`**: Real-time A* road-graph router operating on the 60m RONA avenue grid with turn-by-turn street guidance.
- **`rakaHeroRig.ts` & `capePhysics.ts`**: Rigged humanoid animation blending for on-foot traversal, motorcycle handlebar steering/speed tuck, multi-phase jump poses, and velocity-reactive trench-coat cloth motion.
- **`cc0AssetLoader.ts` & `proceduralAssets.ts`**: Loads local CC0 `.glb` packs from `public/assets/models/` with sculpted procedural fallbacks and custom cyber motorcycle rigs.

### 2. Narrative, Mission & Progression Core
- **`missionEngine.ts`**: UI-independent mission state machine (`M01`–`M08`) supporting catalog validation, checkpoints, failure/restart recovery, optional objectives, idempotent rewards, and the 4-pillar **Educational Inoculation Rubric** (`evaluateScenarioMastery`).
- **`jobSystem.ts`**: Procedural repeatable contract generator across 6 categories (`detective`, `driving`, `street`, `cyber`, `flood`, `informant`), random city world events, Mod Garage paint/tuning configs, Safehouse upgrades, and Evidence Reconstruction clues.
- **`saveManager.ts`**: Versioned persistence (`SaveDataV3`) with automatic `v1`/`v2` → `v3` migration, legacy `balanced` → `medium` quality migration, strict value clamping, and corrupted JSON backup/recovery.

### 3. Optical Liquid Glass HUD & Audio
- **`LiquidGlassFilter.tsx` & `src/index.css`**: Generates a backdrop-only SVG radial barrel-lens + curved-bevel displacement filter (`#liquid-glass-lens`) with adaptive Day/Night tokens, graceful non-Chromium fallback, keyboard `focus-visible` outlines, and `@media (prefers-reduced-motion: reduce)` support.
- **`HudControlCenter.tsx` & `hudSettings.ts`**: Live non-pausing `F9` control drawer controlling HUD presets, scale, opacity, text size, glass blur, optical magnification, module visibility, and configurable shortcuts.
- **`soundEngine.ts`**: 100% procedural Web Audio API synthesizer for multi-oscillator vehicle engines, 6-speed shifting, ignition crank, exhaust pops, flood stall sputters, crashes, spatialized police sirens, surface-aware footsteps, storm rain/thunder, radio stations, and Web Speech synthesis.
