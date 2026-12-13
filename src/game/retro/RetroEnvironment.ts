import * as THREE from 'three';
import { RetroAtmospherePalette } from './RetroPalette';

export interface RetroFloodWaterSyncParams {
  palette: RetroAtmospherePalette;
  elapsedSec: number;
  floodY: number;
  floodStage: number;
  nightFactor: number;
  waterQuality: 'low' | 'medium' | 'high';
  vehiclePos?: { x: number; z: number } | null;
  vehicleSpeedMs?: number;
}

/**
 * Redesigned Atmospheric Retro Pixel-Art Floodwater Shader.
 *
 * Key design goals:
 * - Dark, moody monsoon palette (deep navy / slate-blue base, restrained low-contrast edge glints).
 * - Zero bright repeating white stripes, zero high-contrast noisy sparkle spam.
 * - Zone- and road-crown-aware alpha masking matching `computeFloodDepthAt()` so elevated
 *   main avenues and intersections stay clearly readable while low-lying basins (Old Rona,
 *   Dockside, canals) collect deep floodwater.
 * - Subtle localized vehicle wake/ripple rings proportional to driving speed in water.
 */
export function createRetroFloodWaterMaterial(): THREE.ShaderMaterial {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uDeepColor: { value: new THREE.Color('#081221') },
      uMidColor: { value: new THREE.Color('#102138') },
      uHighlightColor: { value: new THREE.Color('#294c69') },
      uReflectionTint: { value: new THREE.Color('#1c334a') },
      uFloodY: { value: -1.2 },
      uFloodStage: { value: 0.0 },
      uNightFactor: { value: 0.8 },
      uQuality: { value: 2.0 }, // 0=low, 1=medium, 2=high
      uPixelScale: { value: 0.55 },
      uVehiclePos: { value: new THREE.Vector2(9999, 9999) },
      uVehicleSpeed: { value: 0.0 },
    },
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    vertexShader: /* glsl */ `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;

      uniform float uTime;
      uniform vec3 uDeepColor;
      uniform vec3 uMidColor;
      uniform vec3 uHighlightColor;
      uniform vec3 uReflectionTint;
      uniform float uFloodY;
      uniform float uFloodStage;
      uniform float uNightFactor;
      uniform float uQuality;
      uniform float uPixelScale;
      uniform vec2 uVehiclePos;
      uniform float uVehicleSpeed;

      varying vec3 vWorldPos;

      float hash21(vec2 p) {
        p = fract(p * vec2(127.1, 311.7));
        p += dot(p, p + 34.23);
        return fract(p.x * p.y);
      }

      float valueNoise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
      }

      // Mirrors computeRoadCrownMask(x, z) in drivingAndFloodMath.ts
      float roadCrownMask(vec2 wp) {
        float rx = abs(mod(wp.x + 30.0, 60.0) - 30.0);
        float rz = abs(mod(wp.y + 30.0, 60.0) - 30.0);
        float distToRoad = min(rx, rz);
        return 1.0 - smoothstep(4.2, 7.6, distToRoad);
      }

      // Mirrors computeFloodDepthAt(x, z) in drivingAndFloodMath.ts
      float localFloodDepth(vec2 wp) {
        if (uFloodY <= 0.04 || uFloodStage < 0.5) return 0.0;
        float southBasin = smoothstep(14.0, 92.0, wp.y);
        float eastCanal = smoothstep(115.0, 190.0, wp.x) * smoothstep(-35.0, 35.0, wp.y);
        float pocketWave = 0.5 + 0.5 * sin(wp.x * 0.028 + 0.7) * cos(wp.y * 0.026 - 0.4);
        float midPocket = smoothstep(0.64, 0.92, pocketWave) * smoothstep(-85.0, 25.0, wp.y);

        float basin = max(southBasin, max(eastCanal * 0.88, midPocket * 0.52));
        if (uFloodStage >= 3.5) {
          basin = max(basin, 0.32 * smoothstep(-135.0, 30.0, wp.y));
        }

        float crown = roadCrownMask(wp);
        float terrainY = crown > 0.35 ? 0.035 : 0.05;
        float crownRelief = crown * (uFloodStage >= 3.5 ? 0.24 : 0.34);
        return max(0.0, uFloodY * basin - (terrainY + crownRelief));
      }

      void main() {
        vec2 wp = vWorldPos.xz;
        float depth = localFloodDepth(wp);
        float crown = roadCrownMask(wp);

        // Discard dry elevated areas completely so roads, sidewalks & plazas stay crisp and readable
        if (depth <= 0.015) {
          discard;
        }

        // Pixel-art quantized world sampling with slow, calm monsoon drift (never frantic)
        vec2 qPos = floor(wp / uPixelScale) * uPixelScale;
        float slowT = floor(uTime * 3.0) * 0.333;

        float n1 = valueNoise(qPos * 0.085 + vec2(slowT * 0.16, slowT * 0.11));
        float n2 = valueNoise(qPos * 0.19 - vec2(slowT * 0.12, -slowT * 0.09));
        float drift = n1 * 0.65 + n2 * 0.35;

        // Restrained 2-step pixel depth shading: deeper basins darker, shallower curbs slightly lighter
        float depthNorm = clamp(depth / 0.85, 0.0, 1.0);
        vec3 baseCol = mix(uMidColor, uDeepColor, smoothstep(0.12, 0.78, depthNorm));
        float bandStep = step(0.56, drift);
        vec3 col = mix(baseCol, uMidColor * 1.12, bandStep * 0.42);

        // Subtle, irregular, low-contrast reflection glints (no repeating stripes or bright white blocks)
        if (uQuality >= 0.5) {
          float glintNoise = valueNoise(qPos * 0.34 + vec2(slowT * 0.22, -slowT * 0.14));
          float glintMask = smoothstep(0.76, 0.88, glintNoise) * smoothstep(0.52, 0.72, drift);
          // Streetlight-axis soft warm-cool shimmer near road edges at night
          float edgeBand = smoothstep(0.1, 0.45, crown) * (1.0 - smoothstep(0.55, 0.9, crown));
          vec3 subtleRefl = mix(uHighlightColor, uReflectionTint, 0.55);
          col = mix(col, subtleRefl, glintMask * (0.24 + uNightFactor * 0.12));
          col += vec3(0.14, 0.11, 0.07) * edgeBand * glintMask * uNightFactor * 0.35;
        }

        // Soft shoreline contour where water meets curbs/dry road edges (subtle muted slate-blue)
        float shoreEdge = smoothstep(0.02, 0.09, depth) * (1.0 - smoothstep(0.09, 0.22, depth));
        col = mix(col, uHighlightColor, shoreEdge * 0.26);

        // Localized vehicle wake / ripple rings when driving through floodwater
        if (uVehicleSpeed > 1.2 && uQuality >= 0.5) {
          float vDist = length(wp - uVehiclePos);
          if (vDist < 7.5) {
            float speedScale = clamp(uVehicleSpeed / 16.0, 0.0, 1.0);
            float ringWave = sin(vDist * 2.8 - uTime * 7.5);
            float ringMask = smoothstep(0.55, 0.92, ringWave) * (1.0 - smoothstep(1.2, 6.8, vDist));
            col = mix(col, uHighlightColor * 1.15, ringMask * speedScale * 0.42);
          }
        }

        // Keep roads visually readable underneath shallow/moderate water by capping opacity over road crowns
        float depthAlpha = smoothstep(0.015, 0.24, depth);
        float maxRoadAlpha = mix(0.62, 0.78, depthNorm);
        float maxBasinAlpha = mix(0.70, 0.86, depthNorm);
        float alpha = depthAlpha * mix(maxBasinAlpha, maxRoadAlpha, crown);

        gl_FragColor = vec4(col, alpha);
        #include <colorspace_fragment>
      }
    `,
  });
  mat.userData.retroSkipMaterial = true;
  return mat;
}

export function syncRetroFloodWaterPalette(
  mat: THREE.ShaderMaterial,
  params: RetroFloodWaterSyncParams
): void {
  const { palette, elapsedSec, floodY, floodStage, nightFactor, waterQuality, vehiclePos, vehicleSpeedMs } = params;
  mat.uniforms.uTime.value = elapsedSec;
  mat.uniforms.uDeepColor.value.set(palette.waterDeepHex);
  mat.uniforms.uMidColor.value.set(palette.waterMidHex);
  mat.uniforms.uHighlightColor.value.set(palette.waterHighlightHex);
  mat.uniforms.uReflectionTint.value.set(palette.hemiSkyHex).multiplyScalar(0.32);
  mat.uniforms.uFloodY.value = floodY;
  mat.uniforms.uFloodStage.value = floodStage;
  mat.uniforms.uNightFactor.value = nightFactor;
  mat.uniforms.uQuality.value = waterQuality === 'low' ? 0 : waterQuality === 'medium' ? 1 : 2;
  if (vehiclePos && (vehicleSpeedMs ?? 0) > 1.0) {
    mat.uniforms.uVehiclePos.value.set(vehiclePos.x, vehiclePos.z);
    mat.uniforms.uVehicleSpeed.value = vehicleSpeedMs ?? 0;
  } else {
    mat.uniforms.uVehicleSpeed.value = 0;
  }
}
