# KNOWN LIMITATIONS — SIGNAL ZERO: UNDERWORLD (RONA)

This document honestly records every current technical, testing, and asset limitation of the repository.

## 1. Environment & Verification Limits
- **No Physical GPU Profiling in CI Container**: This build container runs headless Linux (2 vCPU, no GPU, no Chromium/Playwright binary). Real WebGL FPS, GPU draw-call timings, and visual browser E2E flows must be verified on a desktop/laptop browser with WebGL2 enabled.
- **No GitHub Remote Credentials**: The local Git repository is initialized and committed on `main`, but pushing to GitHub requires configuring a remote repository URL and user authentication credentials (or using the workspace's GitHub export UI).

## 2. Gameplay & Simulation Limits
- **Single-Bundle Frontend Size (`3.0 MB` JS)**: All React modals and Three.js modules are currently bundled into a single production JS chunk (`dist/assets/index-*.js`). Adding `React.lazy` route splitting and Vite `manualChunks` would improve initial load times on slower connections.
- **Procedural Audio vs. Studio Stems**: Vehicle engines, 6-speed gear shifts, tire spray, footsteps, thunder, and radio audio are synthesized procedurally via the Web Audio API. Recorded multi-RPM `.ogg`/`.wav` stems are not bundled.
- **Procedural Skeleton Blending vs. Custom Mocap Clips**: Motorcycle riding posture and multi-phase Spacebar jumping blend procedural bone transforms on top of the rigged humanoid skeleton (`Soldier.glb` / `Xbot.glb` / `Michelle.glb`) rather than playing dedicated Mixamo mount/dismount or parkour vault clips.
- **Pedestrian Flood Evacuation Scope**: During Stage 3–5 floods, pedestrians hurry toward higher walkways and clear low-lying road corridors, rather than entering interior buildings or boarding rescue boats.
- **Optical Glass Refraction Cross-Browser Parity**: Backdrop SVG displacement (`backdrop-filter: url(#liquid-glass-lens)`) renders full optical refraction in Chromium browsers and gracefully falls back to high-blur translucent Liquid Glass with specular bevels in browsers that restrict SVG backdrop filters.
- **In-Memory Rate Limiter**: The Express sliding-window rate limiter in `server.ts` is process-local. Multi-instance horizontal scaling would require a shared Redis store.
- **Client-Side Local Persistence**: Campaign saves (`SaveDataV3`) and HUD settings persist in browser `localStorage` rather than a multi-device cloud database.
