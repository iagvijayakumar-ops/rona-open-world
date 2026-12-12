# PERFORMANCE REPORT — SIGNAL ZERO: UNDERWORLD (RONA)

**Measurement Date:** 2026-12-12  
**Container Environment:** Linux `4.19.0-gvisor` x86_64 · 2 vCPU · 4.0 GiB RAM · **No hardware GPU / No headless Chromium binary available**

> **Honesty Statement:** All build-artifact and dependency measurements below were directly measured in this environment. Runtime WebGL FPS, GPU frame times, draw calls, and VRAM usage on physical GPUs are **UNVERIFIED** inside this headless container; however, full in-game live profiling instrumentation is built directly into the renderer (`F9` Control Center → **Diagnostics**).

---

## 1. Directly Measured Build & Asset Footprint

| Artifact / Asset | Measured Size | Notes |
| :--- | ---: | :--- |
| `dist/index.html` | `1.4 KB` | Entry HTML |
| `dist/assets/index-*.css` | `91 KB` | Tailwind CSS v4 + Optical Liquid Glass tokens |
| `dist/assets/index-*.js` | `3.0 MB` | Uncompressed ES module bundle (React 19 + Three.js + addons + game modules) |
| `public/assets/models/` | `14 MB` | Local CC0 `.glb` packs (characters, vehicles, buildings, foliage, interior props, roads) |
| `docs/screenshots/` | `4.9 MB` | Documentation visuals (not loaded by runtime bundle) |

---

## 2. Implemented Runtime Optimization Architecture

### Three-Tier Graphics Quality Profiles (`Settings` → Graphics Quality)

| Profile | Target Hardware | Pixel Ratio | Shadow Map | Bloom (`EffectComposer`) | Draw Distance (`camera.far`) | Chunk Grid |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **LOW** | Integrated / low-power GPU & Software WebGL | `1.0` | Disabled | Disabled (direct `renderer.render`) | `260m` | `3×3` (radius 1) |
| **MEDIUM** | Mid-range laptop / Intel Arc / Apple Silicon | `min(dpr, 1.35)` | `1024×1024` PCFSoft | Subtle (`strength: 0.24`) | `420m` | `5×5` (radius 2) |
| **HIGH** | Dedicated desktop GPU | `min(dpr, 2.0)` | `2048×2048` PCFSoft | Full (`strength: 0.34`) | `620m` | `5×5` (radius 2) |

### Key Performance Safeguards Implemented
1. **Dynamic Quality Fallback Guard (`NagaraWorld.ts`)**: On hardware GPUs, if sustained non-paused FPS drops below `22 FPS` for `6+` continuous seconds on `high` or `medium`, the engine automatically steps down one quality tier and notifies the player.
2. **Software WebGL `fenceSync` Pacing**: When `WEBGL_debug_renderer_info` detects `SwiftShader` / `llvmpipe` / software rendering, the engine disables shadows and bloom and uses `gl.fenceSync` GPU-command completion polling before scheduling the next tick so UI controls stay responsive.
3. **Chunk Resource Disposal (`WorldChunkManager.ts`)**: Out-of-range chunks now traverse and dispose all chunk-unique `BufferGeometry` and `Material` instances while protecting shared template geometries/materials (`sharedGeos`/`sharedMats` including GLB template scenes), preventing GPU memory leaks during long cross-city drives.
4. **Live In-Game Profiling (`TelemetryScopeModal.tsx`)**: Exposes live `measuredFps`, smoothed `frameTimeMs`, `renderer.info.render.calls`, `renderer.info.render.triangles`, `renderer.info.memory.geometries`, `renderer.info.memory.textures`, `qualityProfile`, and chunk lifecycle (`active / built / disposed`).

---

## 3. Recommended Next Performance Improvements (Measured Priorities)
1. **Route/Chunk Code Splitting**: Split heavy modal UIs (`BurnerPhoneModal`, `MirrorMissionModal`, `JobsBoardModal`, `GarageAndSafehouseModal`) via `React.lazy` and separate Three.js into a `manualChunks` vendor bundle in `vite.config.ts` to reduce initial JS parse time from the current `3.0 MB` single chunk.
2. **Real-Hardware GPU Profiling Pass**: Capture live draw-call, triangle, and 99th-percentile frame-time metrics in Chrome DevTools on a reference integrated GPU (e.g., Intel Arc / Apple M-series) across Stage 0 (Clear) and Stage 4 (Monsoon Crisis).
3. **Instanced Static Props**: Batch repeating outer-chunk street cones, barriers, and kiosks into per-chunk `InstancedMesh` buffers to further reduce draw calls at `5×5` chunk radius.
