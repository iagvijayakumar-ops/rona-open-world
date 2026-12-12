# SECURITY ARCHITECTURE — SIGNAL ZERO: UNDERWORLD (RONA)

**Review Date:** 2026-12-12  
**Dependency Audit:** `bun audit` — **0 vulnerabilities across 269 packages**

---

## 1. Secret & API Key Boundaries
- `GEMINI_API_KEY` is read exclusively on the Express backend (`server.ts`) via `process.env.GEMINI_API_KEY`.
- No `VITE_` secret environment variables exist, `@google/genai` is never imported in browser code, and no API key input form exists in the UI.
- `.gitignore` excludes `.env*` (preserving only `.env.example` placeholder templates) and `.aistudio/`.

## 2. Backend Route Hardening (`server.ts`)
- **HTTP Security Headers**: Sets `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), geolocation=(), payment=()`, `Cross-Origin-Resource-Policy: same-origin`, and disables `X-Powered-By`. (`X-Frame-Options` is intentionally omitted so embedded preview iframes continue to render.)
- **Payload Caps & Malformed JSON Guards**: `express.json({ limit: '64kb' })` with explicit `400 INVALID_JSON` and `413 PAYLOAD_TOO_LARGE` handlers.
- **Sliding-Window Rate Limiting**: Protects `/api/line/turn`, `/api/mirror/turn`, and `/api/cyber/briefing` (`30 requests / 60s per IP`), emits `Retry-After` headers on `429 RATE_LIMITED`, and prunes stale IP buckets to prevent memory growth.
- **Strict Input Validation & Bounds**: Validates object payloads, non-empty utterance strings (capped at 320–340 chars), bounded history (max 6 entries × 160 chars), allowlisted tactic IDs, and clamped numeric meters.
- **Prompt-Injection Isolation**: Strips control characters and delimiter tags via `sanitizeUntrustedText()`, then wraps player dialogue inside `<PLAYER_UTTERANCE>...</PLAYER_UTTERANCE>` tags paired with explicit system instructions directing the model to treat enclosed text strictly as in-character dialogue.
- **Fictional-Only Output Sanitization**: `sanitizeFictionalOutput()` replaces Indian `+91` phone numbers, 9–16 digit account/card-like IDs, UPI handles, and real agency names (CBI, ED, RBI, TRAI, etc.) with fictional RONA equivalents.
- **Upstream Resilience & Safe Error Surfaces**: Enforces a 15s request timeout with 1 transient retry (`504 AI_TIMEOUT`), classifies quota/auth/upstream errors into safe client messages, and logs structured error metadata (`route`, `code`, `status`, `latencyMs`) without logging private user text.

## 3. Client & Persistence Safety
- **Safe Rendering**: React JSX text bindings are used throughout; zero `dangerouslySetInnerHTML`, `innerHTML`, or `eval()` sinks in `src/`.
- **Validated Save Hydration (`src/game/saveManager.ts`)**: Clamps numeric fields, validates hex color strings via strict regex, filters unknown mission/node IDs, and recovers cleanly from corrupted `localStorage` JSON.
