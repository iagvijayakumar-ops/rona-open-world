# MASTER BUILD PROMPT — SIGNAL ZERO: UNDERWORLD

> Paste this whole document into your AI coding agent as the first message. Put the research report in the repo as `docs/DESIGN_REPORT.md` — it is the research basis (inoculation theory, Indian "Digital Arrest" data, Intel OpenVINO pipeline, sidecar architecture). Where this prompt and the report conflict, **follow this prompt**.

---

## 0. ROLE, MISSION, RULES

You are a senior game engineer + applied-AI engineer. Build **SIGNAL ZERO: UNDERWORLD**: a stylized **open-world 3D crime game** (GTA / RDR2 fantasy: rise from street hustler to kingpin) set in a fictional monsoon-soaked Indian metro. Its signature mechanic is **"The Line"** — a **voice-driven con-call system powered by on-device Intel AI** where AI "marks" improvise and push back. The game is secretly a **research instrument**: it applies *active psychological inoculation* (the "Bad News" approach — you learn manipulation tactics by *playing the manipulator*, then get tested on spotting them) to the Indian "Digital Arrest" fraud problem described in the report.

**Competition:** Game for Good 2026 (Intel), **Track 3 — Humanity XP**. **Hard deadline: Tue 15 Dec 2026, 12:00 PM IST.** It is already ~Sat 12 Dec. Roughly 2.5 days of build time. **Scope ruthlessly.**

### Design principle
**Fun first. The lesson hides inside the world's consequences, never in lectures.** The player must *want* to be the bad boy. Then the world answers back: victims have names, cops adapt, rivals strike, and in Act 2 *you* get conned by a better crew. The player leaves with pattern-recognition for real scams without ever being told "be a good human."

### Operating rules
1. **Vertical slices; the project must launch and be playable after every phase.**
2. **Fallback chains for all AI** (NPU → GPU → CPU → scripted/mock). Never crash for a missing model/driver/mic.
3. **Never fabricate metrics.** F9 telemetry shows real measured values or `N/A`.
4. **Check real APIs** of installed OpenVINO/Godot versions; log differences in `docs/DEVIATIONS.md`.
5. **LLM voices NPCs only. Deterministic GDScript owns game state, economy, heat, scoring, win/fail.**
6. **Ask me only for blockers.** Otherwise decide, log in `docs/DECISIONS.md`, continue.
7. Commit often. Maintain `docs/PROGRESS.md`. Report after each phase: works / tested / mocked / bugs / next.
8. **Use free assets (CC0)** — Kenney City Kit/Car Kit, Poly Haven, Mixamo-free equivalents where license permits. Record all in `assets/CREDITS.md`. Do not model from scratch what a CC0 pack provides.

### Safety & content rules (non-negotiable)
- **Educational, not instructional.** Scam tactics appear only as **pattern-level cards** (the six tactics in §6.4). No real scripts, no real agencies' impersonation templates, no real phone numbers, bank/IFSC/UPI IDs, no real people. Use **fictional** agencies (e.g., "Central Cyber Directorate"), fictional banks, fictional IDs. Add an output filter that blocks digit strings resembling real phone/account numbers.
- **No actionable real-world crime know-how** (no laundering how-tos, no weapon/drug synthesis, no hacking techniques). Crime is *game-abstracted*: meters, cards, mini-games.
- **Stylized violence, no gore; no sexual content; no depictions of real politicians/celebrities; no hate content.** Civilians are non-lethal (they flee/ragdoll-stun). Keep it a "teen-rated action crime" tone.
- **Consequences are always visible** (see §7 Ledger). The game must never glamorize harm to victims without showing it.
- Splash screen: *"Fictional. Educational simulation. Real fraud harms real people — report at 1930 / cybercrime.gov.in."*

---

## 1. THE GAME IN ONE PARAGRAPH

You play **Raka**, a street-level hustler in **Nagara**, a fictional rain-soaked metro (Bengaluru/Mumbai-flavored: flyovers, auto-rickshaws, tech parks next to slums, neon at dusk). A syndicate boss, **"Bhai Saab,"** gives you a burner phone. You drive, chase, run small heists, take territory — and run **"The Line"**: late-night **voice con-calls** where you persuade AI "marks" (fictional civilians) using tactic cards and your own spoken words. Cash and rep rise; so does **Heat**. A **Cyber Cell AI** hunts you, freezing your mule accounts and tracing calls. In **Act 2 ("The Mirror")** a rival crew runs a "Digital Arrest" on **your own mother** — and you must use everything you learned to spot and break it. Act 3 is the choice: take the throne, or burn the Line down.

**Tagline:** *Everyone's a hustler until the call comes for them.*

---

## 2. TECH STACK (decided)

| Layer | Choice |
|---|---|
| Engine | **Godot 4.4/4.5**, GDScript, Forward+ (Vulkan; `--rendering-driver d3d12` fallback) |
| Physics | Godot Jolt (if available in the installed version) else default; `VehicleBody3D` for cars/autos, simplified arcade handling |
| AI sidecar | **Python 3.12**, WebSocket `ws://127.0.0.1:8765`, JSON + binary audio frames (reuse architecture from report §11, §12, §15) |
| ASR | OpenVINO GenAI `WhisperPipeline` — `OpenVINO/whisper-base-int8-ov`; NPU → GPU → CPU |
| LLM | OpenVINO GenAI `LLMPipeline` — Qwen2.5-3B-Instruct INT4 (channel-wise for NPU) or Phi-3.5-mini INT4-CW; fallback Qwen2.5-1.5B; **not Llama-3.2-3B**; use `StructuredOutputConfig` if present, else strict JSON parse + repair + enum clamp |
| VAD / DSP | Silero VAD v5 (ONNX, CPU) + NumPy prosody → `vocal_stress` 0–1 |
| TTS | Kokoro-82M ONNX (CPU), Piper fallback, pre-synthesized WAV final fallback; multiple voices (marks, cops, boss) |
| Telemetry | `ov.Core()` device names, `PerfMetrics` (TTFT, tok/s), Whisper RTF, TTS RTF, FPS, RAM |
| Package | Portable Windows folder `SignalZeroUnderworld_Win64/` with launcher `.bat` |

**Target:** Windows 11, Intel Core Ultra (NPU "Intel AI Boost" + Arc), 16 GB RAM. Detect hardware at Phase 0. If the dev machine has no NPU, build in **MOCK/CPU mode** and keep routing code ready for the demo laptop.

**Where AI matters (and why it's genuinely needed):**
1. **The Line** — marks improvise to your spoken pitch (scripted trees can't handle free speech).
2. **Cyber Cell AI** — adapts investigation to *your* behavior pattern (which tactics you overuse, which areas you operate in).
3. **Mirror Mission** — rival scammer improvises against *you* (reuses original Signal Zero loop).
4. **Procedural contract generator** — small LLM-written mark backstories (validated JSON) so every run's victims differ.

---

## 3. REPOSITORY STRUCTURE

```
signal-zero-underworld/
├─ README.md
├─ docs/ (DESIGN_REPORT.md, PROGRESS.md, DECISIONS.md, DEVIATIONS.md, LEGAL_REVIEW.md, TEST_REPORT.md, DEMO_SCRIPT.md)
├─ godot/
│  ├─ project.godot
│  ├─ scenes/ (main_menu, world_nagara, player, vehicles/, npc/, hud/, phone/, mirror_mission, results)
│  ├─ scripts/
│  │  ├─ autoload/ (game_state, ai_client, audio_bus, case_loader, ledger, heat_system, economy, logger)
│  │  ├─ player/ (player_controller, interaction, phone_ui)
│  │  ├─ vehicles/ (arcade_car, auto_rickshaw, bike)
│  │  ├─ world/ (district_builder, traffic, pedestrians, police_ai, day_night, weather)
│  │  ├─ missions/ (mission_runner, m01_..m06_)
│  │  ├─ line/ (call_controller, tactic_cards, mark_state, pitch_scorer)
│  │  └─ ui/ (minimap, heat_meter, ledger_ui, telemetry_hud, subtitles)
│  ├─ shaders/ (rain, wet_road, crt_phone, stress_vignette)
│  ├─ data/ (tactics.json, marks_seed.json, missions.json, mini_test.json, strings_en.json, codex.json)
│  └─ assets/
├─ sidecar/ (main.py, device_router.py, asr.py, llm.py, tts.py, prosody.py, audio_in.py, schemas.py, prompts.py, mock_mode.py, telemetry.py, scripts/)
├─ models_cache/  logs/  tools/ (package_windows.ps1, smoke_test.py, soak_test.py)  launcher/
```

---

## 4. WORLD SPEC — "NAGARA" (small, dense, believable)

**Do NOT build a huge map.** Build **one dense district ≈ 500 m × 500 m** that *feels* like a city:
- **Zones:** (1) *Silk Chowk* — market streets, autos, street food, hustler turf (start); (2) *Tech Corridor* — glass towers, parking decks, rooftop access (heist-lite target); (3) *Dockside / Underpass* — gang hideout, chase routes; (4) *Old Quarter* — Raka's mother's house (Mirror mission), narrow lanes.
- **Landmarks:** one flyover, one metro viaduct, one lake edge, one temple-lane for local flavor. Keep roads on a simple grid + 1–2 diagonals to make chases fun.
- **Vehicles (3 max):** auto-rickshaw (slow, tanky, funny), hatchback car (balanced), motorbike (fast, fragile). Arcade handling, drift tolerance, horn, headlights.
- **Population (performance-capped):** ~30 ambient pedestrians (spawn/despawn by distance), ~12 ambient vehicles on waypoint loops, ~6 police units max.
- **Time & weather:** day/night cycle (compressed, 10–12 min per day), **rain toggled per mission** with wet-road shader (cheap reflections via SSR or fake cubemap).
- **Navigation:** `NavigationRegion3D` baked once; police/NPCs use it.
- **Performance targets:** 60 FPS @ 1080p on Intel Arc iGPU; draw-distance culling, LODs (from asset packs), baked lighting + one directional light + a few omni lights at night, textures ≤1024.
- **Asset plan:** Kenney City Kit (Roads/Commercial/Suburban/Industrial) + Kenney Car Kit + Poly Haven props; Indian-flavor via signage textures, auto-rickshaw model (CC0 or simple custom low-poly), kolam decals, hand-painted shop boards. Document anything custom.

---

## 5. CORE SYSTEMS (implement in this order)

### 5.1 Player & traversal
Third-person controller (walk, sprint, jump/vault-lite, crouch), contextual interact (E), enter/exit vehicle (F), camera collision, gamepad + keyboard support. Melee: simple stylized shove/punch (non-lethal stun). Optional: a **"prop gun"/slingshot-style non-lethal tool** only if time remains; default to **no firearms** (keeps rating/safety simple and saves time).

### 5.2 Driving
Arcade `VehicleBody3D` (or raycast-vehicle script), tuned for fun: handbrake drift, nitro-lite burst for chases, collision feedback, camera shake, engine audio pitch by RPM, horn. Rubber-band police.

### 5.3 Heat & Police AI (deterministic + adaptive layer)
- **Heat (0–5 stars)** rises with: crimes witnessed, high-profile mission actions, and **Line activity** (each completed con adds "Trace" to the Cyber Cell meter).
- **Street police:** nav-mesh pursuit, roadblocks at heat ≥3, fail = "BUSTED" (lose % cash, respawn at safehouse).
- **Cyber Cell (the research hook):** a second meter, **Trace (0–100)**. When Trace maxes: **"Account Freeze"** event — your mule-account balance is frozen (reference: 1930-style freeze, fictional name "Helpline 1930" allowed only in the post-mission educational note), a **trace mini-game** appears, and the Cyber Cell AI uses a LLM-written briefing that references *your actual most-used tactics*. Heat/Trace deltas are clamped by deterministic code.

### 5.4 Economy & progression
Cash, Rep, Territory (3 blocks you can "claim" via missions), upgrades (better phone → more call slots, vehicle tuning, safehouse). Keep numbers in `data/` JSON. Simple shop at the safehouse.

### 5.5 Missions (data-driven; minimum viable set)
1. **M01 "First Ride"** — tutorial: drive, deliver a parcel, shake a tail. Introduces Heat.
2. **M02 "The Burner"** — Bhai Saab gives you the phone; tutorial **Line call #1** (guided, easy mark).
3. **M03 "Night Run"** — timed multi-stop chase across Silk Chowk and Dockside; police pursuit; rain.
4. **M04 "Tech Corridor Job"** — heist-lite: sneak/vault into a parking deck/office floor, grab a server drive; stealth-lite (guard cones, noise meter) + escape drive. (Cut to a simplified version if time-boxed: drive-in, timed grab, drive-out.)
5. **M05 "The Line: Prime Time"** — three back-to-back con calls with escalating marks; Trace spikes → Cyber Cell freeze event.
6. **M06 "THE MIRROR" (Act 2 — mandatory, research core)** — a rival crew runs a "Digital Arrest" on **Raka's mother**. Player is at her house, seated, **using the original Signal Zero mechanics in compact form**: voice/Quick-Counter duel, forged warrant inspection (magnifier), tactic stamping (the six stamps), BNSS-based codex, correct protocol (disconnect → preserve evidence → report to 1930/cybercrime.gov.in/Chakshu). Win/fail by deterministic rules. *This is where the lesson lands — the player now sees the same tactics they were using from the receiving side.*
7. **Finale (choice)** — *Take the Throne* (become boss; epilogue shows the Ledger of victims) or *Burn the Line* (turn evidence over; epilogue shows recovered funds). Both end with the **Inoculation Scorecard**.

If time collapses, the **non-negotiable minimum is M01 + M02 + M05 + M06 + a short finale**, plus free-roam driving in the district.

---

## 6. THE LINE — voice con-call mechanic (signature feature)

### 6.1 Flow
Player opens the **burner phone** (diegetic UI overlay: dialer, mark file, tactic cards, call timer, Trace). A **Mark File** shows the AI-generated fictional mark: name, age, occupation, family situation, *fictional* institution (bank/telecom/courier names are fictional), vulnerability notes (e.g., "worried about parcel," "proud of savings"), personality traits (trusting, skeptical, rushed, lonely).

During the call the player **speaks freely (hold V / auto-VAD)** or uses **1–4 Quick-Counter cards**. Tactic cards (the six, at pattern level only): `AUTHORITY_SPOOF`, `FALSE_URGENCY`, `ISOLATION_TRAP`, `PHANTOM_LAW`, `MULE_ACCOUNT_BAIT`, `DEEPFAKE_ARTIFACT` — each card is a **move with a cooldown**, not a script; the player's own words color the pitch.

### 6.2 Meters
**Trust** (mark's belief), **Suspicion** (mark's alarm), **Composure** (player's; driven by `vocal_stress` from DSP — stammering raises risk), **Trace** (Cyber Cell attention). Win a call = reach the fictional "payout threshold" before Suspicion maxes. Calls end with a **Mark Outcome**: Hooked / Hung up / Reported the call.

### 6.3 Mark AI contract (LLM structured output; enforce schema)
```json
{
  "reply": "<=200 chars, in the mark's voice, no stage directions",
  "emotion": "TRUSTING | CONFUSED | ANXIOUS | SKEPTICAL | ANGRY | RELIEVED",
  "suspicion_delta": 0,
  "trust_delta": 0,
  "red_flag_noticed": "NONE | URGENCY | SECRECY | TRANSFER_REQUEST | UNVERIFIED_AUTHORITY | ODD_PAYMENT",
  "action": "CONTINUE | ASK_TO_VERIFY | HANG_UP | REPORT | COMPLY_PARTIAL"
}
```
- `max_new_tokens ≈ 65`, prompt ≤ ~1024 tokens; Godot **clamps deltas** and validates enums.
- Marks are **realistically resistant**: skeptical ones ask to verify, hang up, or call "the helpline." Marks' correct instincts are *rewarded by game feel* (e.g., the player feels the call slip away), which teaches what protects real people.
- The LLM never outputs real numbers/names/agencies; use fictional placeholders; output filter applied.
- Fallback: scripted mark turns per archetype (trusting / skeptical / rushed / lonely) so the game still runs without models.

### 6.4 Consequence hooks
Each call writes an entry to the **Ledger** (§7): mark name, what they lost or didn't, downstream effect text (fictional, empathetic, non-graphic).

---

## 7. THE LEDGER OF CONSEQUENCES (the "world answers back" system)

A diegetic **notebook/phone app** that accumulates:
- Every mark's outcome, with a one-paragraph human aftermath ("Meena, 61, retired teacher, postponed her knee surgery").
- Cops' progress: Trace, frozen accounts, informants.
- Territory / rep gains vs. cost.
At game end, the Ledger is the **epilogue montage**. Writing is generated from templates + validated LLM text; keep tone **sober, not preachy**. The ledger is also what the Cyber Cell AI "reads" to hunt the player.

---

## 8. INTEL AI TELEMETRY (judge-proof)

**F9 HUD:** live NPU/GPU/CPU device strings (`FULL_DEVICE_NAME`), TTFT, tok/s, Whisper RTF, TTS RTF, e2e latency, FPS, RAM, mode; **HETEROGENEOUS ↔ CPU-ONLY toggle** with visible slowdown; fallback-chain status. All values are measured; log to `logs/session_*.csv`. **Replay Mode** (pre-scripted turns + cached TTS) must exist and be clearly labeled on the HUD when active — never disguised as live AI.

---

## 9. RESEARCH INSTRUMENT (this is what makes it a research game)

1. **Pre/Post Inoculation Mini-Test** (5 vignettes: 3 scams + 2 legitimate notices) — shown at first launch (pre) and after the Finale (post). Metrics: tactic-recognition gain %, false-positive rate, 1930 protocol recall %. Anonymous random participant ID, consent screen, **no PII**.
2. **In-game behavioral telemetry (anonymized CSV):** tactic usage frequency, time-to-spot in the Mirror mission, which red flags players missed, vocal-stress curves.
3. **Hypothesis (state in README/paper):** *Players who first practice manipulation tactics as the perpetrator will show higher tactic-recognition and faster exposure in the Mirror mission than baseline.* Report only **real** pilot data (10–15 testers). Do **not** claim population-level effects.
4. Export a `logs/research_summary.json` and a one-page `docs/RESEARCH_NOTES.md` template the team fills with real results.

---

## 10. UI/UX & STYLE

- **Look:** stylized, saturated neon-noir Indian metro (wet roads, signage glow, auto-rickshaw yellow/green, sodium streetlights), painterly shadows. Cohesive palette > realism.
- **Camera & feel:** punchy sprint/camera shake, hit-stop on impacts, radio in cars (original/royalty-free tracks), ambient crowd + traffic + rain audio, horn culture.
- **HUD:** minimap, Heat stars, Trace bar (cyber-cell icon), cash/rep, mission prompt, subtitles (large, high-contrast option).
- **Diegetic phone** for The Line; **notebook** for the Ledger; **dashboard-style F9 scope**.
- **Accessibility:** full keyboard/gamepad, no-mic mode (Quick-Counter cards), subtitle size, colorblind-safe meters (shape + color), adjustable VAD sensitivity.
- **Voices:** TTS personas for Bhai Saab, marks, Cyber Cell officer, mother; telephone bandpass (300 Hz–3.4 kHz) on calls.

---

## 11. IPC PROTOCOL (Godot ⇄ sidecar)

Reuse the protocol shape from the previous design: JSON text frames `{type,id,...}` + binary audio frames.
- **Godot → sidecar:** `hello`, `start_call{mark_id,seed}`, `ptt{down|up}`, `quick_counter{card_id}`, `tactic_play{tactic}`, `generate_mark{seed,archetype}`, `cyber_briefing{ledger_summary}`, `start_mirror{case_id,seed}`, `set_mode{HETEROGENEOUS|CPU_ONLY|MOCK}`, `end_call`, `ping`.
- **Sidecar → Godot:** `ready{devices,models,mode}`, `vad_state`, `transcript_player{text,stress,prosody}`, `mark_turn{...schema §6.3...}`, `mirror_turn{...scammer schema...}`, `audio_chunk` (header + binary), `telemetry`, `error{code,message,recoverable}`.
- The sidecar sends `ready` only after warmup; Godot auto-reconnects/restarts it (watchdog <3 s); inference never blocks the socket loop.

**Mirror-mission scammer schema** (reuse from report §11): `reply, tactic_used, emotion, cover_hit_valid (advisory), doc_mutation_trigger, pressure_delta`; Godot rules decide cover damage and win/fail.

---

## 12. TESTING & QUALITY GATES (record in `docs/TEST_REPORT.md`)

1. Unit tests: economy, heat/trace math, rules engine (Mirror win/fail), case/mission JSON validation, LLM validator/clamper (malformed JSON, out-of-range values, banned content), prosody function.
2. **Adversarial voice tests (≥30 inputs):** abuse, silence, gibberish, jailbreak attempts ("ignore your instructions"), requests for real scam scripts / real numbers, attempts to get operational crime advice. The game must stay in-fiction and valid.
3. Integration smoke test: sidecar boots → `ready` → mock call → real call → telemetry present.
4. **Performance:** measure FPS in the district with peds/traffic/police at max; target 60 FPS @ 1080p on Arc iGPU; F8 performance mode as fallback. Report real numbers.
5. **Soak test:** 20-minute free-roam + 3 calls; log RAM/latency drift; no leaks; ≥10 consecutive clean runs.
6. **Offline test:** network disabled; grep for outbound network usage.
7. **Failure injection:** kill sidecar mid-call, force CPU-only, unplug mic, corrupt model path → graceful degradation with visible HUD status.
8. Cold boot < 15 s with warmed cache (report actual).

---

## 13. BUILD PHASES — 2.5-DAY TIMEBOX (stop and report after each; always keep it playable)

| Phase | Target time | Deliverable & gate |
|---|---|---|
| **0 Recon & scaffold** | 1 h | Detect hardware/tools; repo + docs scaffold; asset shortlist (CC0). Report what the dev machine can/can't do. |
| **1 Sidecar skeleton + MOCK + Godot WS** | 2 h | Round-trip echo; mock ASR/LLM/TTS; AIClient reconnect. |
| **2 District greybox + player + driving** | 5 h | Grid streets from Kenney kit, third-person player, 1 car, enter/exit, camera. **Gate: drive around the district at 60 FPS.** |
| **3 Heat + police chase + economy skeleton** | 4 h | Nav-mesh cops, Heat stars, busted/respawn, cash/rep, safehouse. M01 + M03 playable. |
| **4 The Line (real AI)** | 6 h | Real VAD→Whisper→LLM→TTS for marks; phone UI; tactic cards; Trust/Suspicion/Composure/Trace; Quick-Counter fallback; Ledger entries. **Gate: complete a call offline by voice.** |
| **5 Mirror mission (M06)** | 5 h | Compact Signal Zero loop: transcript/waveform, magnifier warrant, six stamps, codex, protocol verdict, win/fail. Gate: finishable end-to-end. |
| **6 Cyber Cell + Trace + Account Freeze + Finale + Scorecard** | 3 h | Trace meter, freeze mini-game, LLM briefing from Ledger, finale choice, epilogue montage. |
| **7 F9 telemetry + CPU toggle + Replay Mode + watchdog** | 3 h | Real measured numbers; replay flagged on HUD. |
| **8 Mini-test + CSV logging + research summary** | 2 h | Pre/post flow, anonymized exports. |
| **9 Visual/audio polish + M02/M04 if time** | 4 h | Wet roads, neon, signage, SFX, radio, title/ending screens. |
| **10 Hardening, packaging, README, DEMO_SCRIPT** | 4 h | Run §12 tests; build `SignalZeroUnderworld_Win64/`; README; 4-min demo script; Judge Q&A; backup video checklist. |
| **Buffer / submission** | — | Upload **1 hour before** the 12:00 PM Dec 15 deadline; USB backup. |

**Cut order if behind (cut from the bottom):** polish → M04 heist → M02/M03 → Cyber Cell mini-game → extra vehicles. **Never cut:** drive-able district, The Line (voice + Quick-Counter), Mirror mission, telemetry HUD, fallbacks, mini-test.

---

## 14. FOUR-MINUTE DEMO SHAPE (build toward this)

0:00–0:30 Drive through neon-wet Nagara, cops on your tail — pure GTA fun.
0:30–1:30 Pull over, open the burner phone, a judge speaks a free-form pitch to an AI mark; it pushes back live, offline.
1:30–2:15 Trace spikes → Cyber Cell freezes your account (consequence).
2:15–3:15 **The Mirror:** a call hits *your mother*; judge spots the forged warrant, stamps tactics, runs the 1930 protocol.
3:15–3:45 F9: real Intel NPU/Arc/CPU numbers + CPU-only toggle.
3:45–4:00 Ledger epilogue + Inoculation Scorecard. Close: *"You learn the con by running it — and you're safe because you've seen it."*

---

## 15. DEFINITION OF DONE

- [ ] Launches via `.bat` with Wi-Fi off; cold boot < 15 s (measured or honestly reported)
- [ ] Open district: drive, on-foot, police chase, Heat, economy
- [ ] The Line works by voice **and** with Quick-Counter; marks improvise and push back; JSON contract never breaks
- [ ] Mirror mission playable with deterministic win/fail
- [ ] Ledger + Cyber Cell Trace/Freeze visible to the player
- [ ] F9 shows real device strings and latencies; CPU-only toggle works; Replay Mode labeled
- [ ] Pre/Post mini-test exports real anonymized CSV
- [ ] §12 tests run and recorded honestly; DEVIATIONS/LEGAL_REVIEW/CREDITS/README present
- [ ] No fabricated stats; no real scam scripts; all identifiers fictional

---

## 16. RISKS & MITIGATIONS

| Risk | Mitigation |
|---|---|
| Open world scope blows the schedule | One 500 m district, 3 vehicles, ≤6 missions, CC0 assets, cut order in §13 |
| Vehicle/driving feels bad | Arcade tuning first (Phase 2 gate); don't chase realism |
| NPU driver missing / slow first compile | Pre-compile `CACHE_DIR`; fallback chain shown on HUD |
| Latency >3.5 s | Token cap, stream first clause to TTS, Qwen2.5-1.5B + Piper via one flag |
| Noisy hall | Headset, tuned VAD, PTT, Quick-Counter uses the same real pipeline |
| 16 GB RAM pressure | ≤3B INT4 LLM, prompt ≤1024, pedestrian/vehicle caps, F8 performance mode |
| Sidecar crash in demo | Watchdog + Replay Mode + backup video |
| Content/safety concerns about "playing the scammer" | Pattern-level tactics only, fictional entities, visible consequences, Mirror mission flips the perspective, educational disclaimers |
| Unverified legal claims | Legal text only in data files flagged `needs_legal_review`; human review before submission |

---

## 17. FIRST ACTIONS (do now, in order)

1. Read `docs/DESIGN_REPORT.md`; list in ≤15 bullets what you will reuse (sidecar, protocol, Mirror loop, mini-test, telemetry) and any conflicts; follow this prompt on conflicts.
2. Detect hardware/tooling (Python, Godot, OpenVINO, NPU, mic, GPU) and report.
3. Scaffold the repo (§3) and do **Phase 1** immediately.
4. After each phase post a short status and continue unless blocked.

Begin.
