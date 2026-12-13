import * as THREE from 'three';
import { RetroPixelConfig } from './retroConfig';

export interface SharedRetroCelUniforms {
  uRetroCelEnabled: { value: number };
  uCelLitThreshold: { value: number };
  uCelShadowThreshold: { value: number };
  uCelMidToneFactor: { value: number };
  uCelShadowFactor: { value: number };
  uShadowTintColor: { value: THREE.Color };
  uShadowTintStrength: { value: number };
  uPointLightSteps: { value: number };
  // Dynamic Building Fade & Visibility System
  uPlayerWorldPos: { value: THREE.Vector3 };
  uCameraWorldPos: { value: THREE.Vector3 };
  uBuildingFadeEnabled: { value: number };
  uBuildingFadeRadius: { value: number };
  uInInterior: { value: number };
  // Nighttime Player Visibility Glow Radius & Silhouette Rim
  uNightFactor: { value: number };
  uNightGlowRadius: { value: number };
  uNightGlowIntensity: { value: number };
  uPlayerRimEnabled: { value: number };
}

export function createSharedCelUniforms(cfg: RetroPixelConfig): SharedRetroCelUniforms {
  return {
    uRetroCelEnabled: { value: cfg.celShadingEnabled ? 1.0 : 0.0 },
    uCelLitThreshold: { value: cfg.celLitThreshold },
    uCelShadowThreshold: { value: cfg.celShadowThreshold },
    uCelMidToneFactor: { value: cfg.celMidToneFactor },
    uCelShadowFactor: { value: cfg.celShadowFactor },
    uShadowTintColor: { value: new THREE.Color(cfg.shadowTintColor) },
    uShadowTintStrength: { value: cfg.shadowTintStrength },
    uPointLightSteps: { value: cfg.pointLightSteps },
    uPlayerWorldPos: { value: new THREE.Vector3(0, 1.5, 0) },
    uCameraWorldPos: { value: new THREE.Vector3(0, 30, 30) },
    uBuildingFadeEnabled: { value: cfg.buildingFadeEnabled ? 1.0 : 0.0 },
    uBuildingFadeRadius: { value: cfg.buildingFadeRadius },
    uInInterior: { value: 0.0 },
    uNightFactor: { value: 1.0 },
    uNightGlowRadius: { value: cfg.nightGlowRadius },
    uNightGlowIntensity: { value: cfg.nightGlowIntensity },
    uPlayerRimEnabled: { value: cfg.playerVisibilityHighlight ? 1.0 : 0.0 },
  };
}

export function syncSharedCelUniforms(uniforms: SharedRetroCelUniforms, cfg: RetroPixelConfig): void {
  uniforms.uRetroCelEnabled.value = cfg.celShadingEnabled ? 1.0 : 0.0;
  uniforms.uCelLitThreshold.value = cfg.celLitThreshold;
  uniforms.uCelShadowThreshold.value = cfg.celShadowThreshold;
  uniforms.uCelMidToneFactor.value = cfg.celMidToneFactor;
  uniforms.uCelShadowFactor.value = cfg.celShadowFactor;
  uniforms.uShadowTintColor.value.set(cfg.shadowTintColor);
  uniforms.uShadowTintStrength.value = cfg.shadowTintStrength;
  uniforms.uPointLightSteps.value = cfg.pointLightSteps;
  uniforms.uBuildingFadeEnabled.value = cfg.buildingFadeEnabled ? 1.0 : 0.0;
  uniforms.uBuildingFadeRadius.value = cfg.buildingFadeRadius;
  uniforms.uNightGlowRadius.value = cfg.nightGlowRadius;
  uniforms.uNightGlowIntensity.value = cfg.nightGlowIntensity;
  uniforms.uPlayerRimEnabled.value = cfg.playerVisibilityHighlight ? 1.0 : 0.0;
}

const RETRO_TOON_PARS_INJECTION = /* glsl */ `
uniform float uRetroCelEnabled;
uniform float uCelLitThreshold;
uniform float uCelShadowThreshold;
uniform float uCelMidToneFactor;
uniform float uCelShadowFactor;
uniform vec3 uShadowTintColor;
uniform float uShadowTintStrength;
uniform float uPointLightSteps;

uniform vec3 uPlayerWorldPos;
uniform vec3 uCameraWorldPos;
uniform float uBuildingFadeEnabled;
uniform float uBuildingFadeRadius;
uniform float uInInterior;
uniform float uNightFactor;
uniform float uNightGlowRadius;
uniform float uNightGlowIntensity;
uniform float uPlayerRimEnabled;
uniform float uIsFadeableStructure;
uniform float uIsPlayerCharacter;

varying vec3 vRetroWorldPos;
varying vec3 vViewPosition;
struct ToonMaterial {
  vec3 diffuseColor;
};

float retroBayer4x4(vec2 coord) {
  int x = int(mod(floor(coord.x), 4.0));
  int y = int(mod(floor(coord.y), 4.0));
  int idx = y * 4 + x;
  if (idx == 0) return 0.0 / 16.0;
  if (idx == 1) return 8.0 / 16.0;
  if (idx == 2) return 2.0 / 16.0;
  if (idx == 3) return 10.0 / 16.0;
  if (idx == 4) return 12.0 / 16.0;
  if (idx == 5) return 4.0 / 16.0;
  if (idx == 6) return 14.0 / 16.0;
  if (idx == 7) return 6.0 / 16.0;
  if (idx == 8) return 3.0 / 16.0;
  if (idx == 9) return 11.0 / 16.0;
  if (idx == 10) return 1.0 / 16.0;
  if (idx == 11) return 9.0 / 16.0;
  if (idx == 12) return 15.0 / 16.0;
  if (idx == 13) return 7.0 / 16.0;
  if (idx == 14) return 13.0 / 16.0;
  return 5.0 / 16.0;
}

float retroAccumLightBand = 0.0;
vec3 retroAccumDirectTint = vec3(0.0);

void RE_Direct_Toon(
  const in IncidentLight directLight,
  const in vec3 geometryPosition,
  const in vec3 geometryNormal,
  const in vec3 geometryViewDir,
  const in vec3 geometryClearcoatNormal,
  const in ToonMaterial material,
  inout ReflectedLight reflectedLight
) {
  float ndl = dot(geometryNormal, directLight.direction);
  float lightMag = max(directLight.color.r, max(directLight.color.g, directLight.color.b));

  if (uRetroCelEnabled < 0.5) {
    float smoothDiff = max(ndl, 0.0);
    reflectedLight.directDiffuse += directLight.color * smoothDiff * material.diffuseColor;
    retroAccumLightBand = max(retroAccumLightBand, smoothDiff * min(1.0, lightMag));
    return;
  }

  // Hard 3-tone quantization (Lit / Mid-tone / Shadow)
  float inShadowMask = step(0.04, lightMag);
  float clampedEnergy = clamp(lightMag, 0.0, 1.8);
  float steps = max(2.0, uPointLightSteps);
  float steppedEnergy = floor(min(1.0, clampedEnergy) * steps + 0.35) / steps;

  float band = 0.0;
  if (inShadowMask > 0.5 && steppedEnergy > 0.08) {
    float effNdl = ndl * clamp(steppedEnergy * 1.35, 0.25, 1.0);
    if (effNdl >= uCelLitThreshold) {
      band = 1.0;
    } else if (effNdl >= uCelShadowThreshold) {
      band = uCelMidToneFactor;
    } else {
      band = 0.0;
    }
  }

  vec3 normalizedLightHue = lightMag > 0.001
    ? mix(vec3(1.0), directLight.color / lightMag, 0.65)
    : vec3(1.0);

  if (band > retroAccumLightBand) {
    retroAccumLightBand = band;
    retroAccumDirectTint = normalizedLightHue;
  } else if (band > 0.0) {
    retroAccumDirectTint = mix(retroAccumDirectTint, normalizedLightHue, 0.35);
    retroAccumLightBand = max(retroAccumLightBand, band);
  }

  reflectedLight.directDiffuse += material.diffuseColor * normalizedLightHue * band * min(1.15, max(0.75, steppedEnergy * 1.15));
}

void RE_IndirectDiffuse_Toon(
  const in vec3 irradiance,
  const in vec3 geometryPosition,
  const in vec3 geometryNormal,
  const in vec3 geometryViewDir,
  const in vec3 geometryClearcoatNormal,
  const in ToonMaterial material,
  inout ReflectedLight reflectedLight
) {
  reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert(material.diffuseColor);
}

#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon
`;

const RETRO_BUILDING_FADE_INJECTION = /* glsl */ `
  // Dynamic Building & Roof Obstruction Cutaway (ordered Bayer 4x4 pixel fade)
  // Preserves doors, sidewalks, and ground (< playerY + 1.35m) while smoothly revealing Raka behind skyscrapers & roofs.
  if (uBuildingFadeEnabled > 0.5 && uIsFadeableStructure > 0.5) {
    float aboveFloor = vRetroWorldPos.y - (uPlayerWorldPos.y + 1.35);
    if (aboveFloor > 0.0) {
      vec3 camToPlayer = uPlayerWorldPos - uCameraWorldPos;
      float camDist = max(0.001, length(camToPlayer));
      vec3 rayDir = camToPlayer / camDist;
      vec3 camToFrag = vRetroWorldPos - uCameraWorldPos;
      float proj = dot(camToFrag, rayDir);

      // Only fade geometry lying strictly BETWEEN camera and player (plus immediate roof overhang)
      if (proj > 0.5 && proj < camDist + 1.8) {
        vec3 closestPt = uCameraWorldPos + rayDir * clamp(proj, 0.0, camDist);
        float perpDist = length(vRetroWorldPos - closestPt);
        float radius = max(3.0, uBuildingFadeRadius);
        float radialMask = 1.0 - smoothstep(radius * 0.35, radius, perpDist);
        float heightMask = smoothstep(0.0, 2.0, aboveFloor);
        float depthFade = 1.0 - smoothstep(camDist - 1.2, camDist + 1.8, proj);
        float fadeAmt = radialMask * heightMask * depthFade * (uInInterior > 0.5 ? 0.96 : 0.86);
        if (fadeAmt > 0.08) {
          float threshold = retroBayer4x4(gl_FragCoord.xy);
          if (fadeAmt > threshold + 0.03) {
            discard;
          }
        }
      }
    }
  }
`;

const RETRO_FINAL_CEL_COMBINER = /* glsl */ `
  vec3 outgoingLight;
  if (uRetroCelEnabled > 0.5) {
    vec3 albedo = diffuseColor.rgb;
    float hemiStrength = clamp(dot(reflectedLight.indirectDiffuse, vec3(0.333)) / max(0.05, dot(albedo, vec3(0.333))), 0.15, 1.25);

    // Band 0: Cool purple / blue-violet tinted shadow (outdoor sky fill, never dull muddy grey)
    vec3 rawShadow = albedo * uCelShadowFactor * mix(0.82, 1.12, clamp(hemiStrength, 0.0, 1.0));
    vec3 violetTint = albedo * (uShadowTintColor * 1.55) + uShadowTintColor * 0.14;
    vec3 shadowColor = mix(rawShadow, violetTint, uShadowTintStrength);

    // Band 1: Stepped Mid-tone transition
    vec3 midColor = mix(shadowColor, albedo * max(vec3(0.88), retroAccumDirectTint), 0.62);

    // Band 2: Full Lit highlight band
    vec3 litColor = albedo * mix(vec3(1.0), retroAccumDirectTint, 0.55) * 1.08;

    vec3 celColor = shadowColor;
    if (retroAccumLightBand >= 0.95) {
      celColor = litColor;
    } else if (retroAccumLightBand > 0.05) {
      celColor = midColor;
    }

    // Nighttime Protagonist Soft Warm Environmental Glow Radius (3 stepped pixel bands + smooth falloff)
    if (uNightFactor > 0.05 && uNightGlowIntensity > 0.02) {
      vec3 deltaP = vRetroWorldPos - uPlayerWorldPos;
      float horizDist = length(vec2(deltaP.x, deltaP.z));
      float vertDist = abs(deltaP.y) * 1.15;
      float effDist = sqrt(horizDist * horizDist + vertDist * vertDist);
      float glowNorm = clamp(1.0 - effDist / max(4.0, uNightGlowRadius), 0.0, 1.0);
      // 3-tier stepped atmospheric glow with soft edge
      float tierGlow = glowNorm > 0.66 ? 1.0 : glowNorm > 0.34 ? 0.58 : glowNorm * 0.95;
      vec3 warmGlowTint = mix(vec3(1.0, 0.86, 0.64), vec3(1.0, 0.95, 0.82), clamp(glowNorm * 1.2, 0.0, 1.0));
      float nightGlowBoost = tierGlow * uNightFactor * uNightGlowIntensity * 0.62;
      celColor += albedo * warmGlowTint * nightGlowBoost;
    }

    // Subtle Player Silhouette Rim Highlight (keeps Raka readable in dark nights & behind cover)
    if (uPlayerRimEnabled > 0.5 && uIsPlayerCharacter > 0.5) {
      vec3 viewDir = normalize(vViewPosition);
      float fresnel = pow(1.0 - clamp(abs(dot(normal, viewDir)), 0.0, 1.0), 2.2);
      vec3 rimHue = mix(vec3(0.45, 0.92, 1.0), vec3(1.0, 0.86, 0.45), uNightFactor);
      celColor += rimHue * (0.16 + fresnel * 0.52);
    }

    outgoingLight = celColor + totalEmissiveRadiance;
  } else {
    outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
  }
`;

export interface RetroCelMaterialFlags {
  fadeableStructure?: boolean;
  isPlayerCharacter?: boolean;
}

/**
 * Creates a non-destructive 3-tone cel-shaded retro clone of any standard/phong/lambert material.
 * Preserves textures, colors, emissive neon/headlights, vertex colors, alphaTest, skinning & instancing,
 * and adds dynamic building fade + nighttime player visibility glow radius.
 */
export function createRetroCelMaterial(
  source: THREE.Material,
  sharedUniforms: SharedRetroCelUniforms,
  flags: RetroCelMaterialFlags = {}
): THREE.Material | null {
  if (
    source instanceof THREE.ShaderMaterial ||
    source instanceof THREE.PointsMaterial ||
    source instanceof THREE.LineBasicMaterial ||
    source instanceof THREE.SpriteMaterial ||
    source.userData?.retroSkipMaterial
  ) {
    return null;
  }

  if (source instanceof THREE.MeshBasicMaterial) {
    return null;
  }

  const src = source as THREE.MeshStandardMaterial;
  const isFadeable = flags.fadeableStructure ? 1.0 : 0.0;
  const isPlayer = flags.isPlayerCharacter ? 1.0 : 0.0;

  const toon = new THREE.MeshToonMaterial({
    color: src.color ? src.color.clone() : new THREE.Color(0xffffff),
    map: src.map ?? null,
    emissive: src.emissive ? src.emissive.clone() : new THREE.Color(0x000000),
    emissiveMap: src.emissiveMap ?? null,
    emissiveIntensity: typeof src.emissiveIntensity === 'number' ? src.emissiveIntensity : 1.0,
    vertexColors: Boolean(src.vertexColors),
    transparent: Boolean(src.transparent),
    opacity: typeof src.opacity === 'number' ? src.opacity : 1.0,
    alphaTest: typeof src.alphaTest === 'number' ? src.alphaTest : 0,
    side: src.side ?? THREE.FrontSide,
    depthWrite: src.depthWrite,
    depthTest: src.depthTest,
    fog: src.fog,
  });

  toon.userData.isRetroCelClone = true;
  toon.userData.fadeableStructure = Boolean(flags.fadeableStructure);
  toon.userData.isPlayerCharacter = Boolean(flags.isPlayerCharacter);
  toon.customProgramCacheKey = () => 'signal-zero-retro-cel-3tone-v2-fade-glow';
  toon.onBeforeCompile = (shader) => {
    shader.uniforms.uRetroCelEnabled = sharedUniforms.uRetroCelEnabled;
    shader.uniforms.uCelLitThreshold = sharedUniforms.uCelLitThreshold;
    shader.uniforms.uCelShadowThreshold = sharedUniforms.uCelShadowThreshold;
    shader.uniforms.uCelMidToneFactor = sharedUniforms.uCelMidToneFactor;
    shader.uniforms.uCelShadowFactor = sharedUniforms.uCelShadowFactor;
    shader.uniforms.uShadowTintColor = sharedUniforms.uShadowTintColor;
    shader.uniforms.uShadowTintStrength = sharedUniforms.uShadowTintStrength;
    shader.uniforms.uPointLightSteps = sharedUniforms.uPointLightSteps;
    shader.uniforms.uPlayerWorldPos = sharedUniforms.uPlayerWorldPos;
    shader.uniforms.uCameraWorldPos = sharedUniforms.uCameraWorldPos;
    shader.uniforms.uBuildingFadeEnabled = sharedUniforms.uBuildingFadeEnabled;
    shader.uniforms.uBuildingFadeRadius = sharedUniforms.uBuildingFadeRadius;
    shader.uniforms.uInInterior = sharedUniforms.uInInterior;
    shader.uniforms.uNightFactor = sharedUniforms.uNightFactor;
    shader.uniforms.uNightGlowRadius = sharedUniforms.uNightGlowRadius;
    shader.uniforms.uNightGlowIntensity = sharedUniforms.uNightGlowIntensity;
    shader.uniforms.uPlayerRimEnabled = sharedUniforms.uPlayerRimEnabled;
    shader.uniforms.uIsFadeableStructure = { value: isFadeable };
    shader.uniforms.uIsPlayerCharacter = { value: isPlayer };

    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\nvarying vec3 vRetroWorldPos;`)
      .replace(
        '#include <worldpos_vertex>',
        `#include <worldpos_vertex>
        vec4 retroWp = vec4( transformed, 1.0 );
        #ifdef USE_INSTANCING
          retroWp = instanceMatrix * retroWp;
        #endif
        vRetroWorldPos = ( modelMatrix * retroWp ).xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace('#include <lights_toon_pars_fragment>', RETRO_TOON_PARS_INJECTION)
      .replace(
        '#include <clipping_planes_fragment>',
        `#include <clipping_planes_fragment>
        ${RETRO_BUILDING_FADE_INJECTION}`
      )
      .replace(
        '#include <lights_toon_fragment>',
        `#include <lights_toon_fragment>
        retroAccumLightBand = 0.0;
        retroAccumDirectTint = vec3(1.0);`
      )
      .replace(
        'vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;',
        RETRO_FINAL_CEL_COMBINER
      );
  };

  return toon;
}

/**
 * Low-resolution 1-pixel Depth + Normal Edge-Detection Outline Shader.
 * Runs INSIDE the low-res render pass (before nearest-neighbor upscaling) so every outline
 * is a razor-sharp 1×1 pixel-art square.
 */
export function createOutlineCompositeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      tColor: { value: null },
      tDepth: { value: null },
      tNormal: { value: null },
      uTexelSize: { value: new THREE.Vector2(1 / 480, 1 / 270) },
      uCameraNear: { value: 1.0 },
      uCameraFar: { value: 700.0 },
      uIsOrtho: { value: 1.0 },
      uSimplifiedOutline: { value: 0.0 },
      uOutlinesEnabled: { value: 1.0 },
      uDepthThreshold: { value: 1.45 },
      uNormalThreshold: { value: 0.42 },
      uOutlineColor: { value: new THREE.Color('#111018') },
      uOutlineStrength: { value: 0.92 },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;

      uniform sampler2D tColor;
      uniform sampler2D tDepth;
      uniform sampler2D tNormal;
      uniform vec2 uTexelSize;
      uniform float uCameraNear;
      uniform float uCameraFar;
      uniform float uIsOrtho;
      uniform float uSimplifiedOutline;
      uniform float uOutlinesEnabled;
      uniform float uDepthThreshold;
      uniform float uNormalThreshold;
      uniform vec3 uOutlineColor;
      uniform float uOutlineStrength;

      varying vec2 vUv;

      float linearViewDepth(vec2 uv) {
        float d = texture2D(tDepth, uv).r;
        if (uIsOrtho > 0.5) {
          return mix(uCameraNear, uCameraFar, d);
        }
        float zNdc = d * 2.0 - 1.0;
        return (2.0 * uCameraNear * uCameraFar) / max(0.0001, (uCameraFar + uCameraNear - zNdc * (uCameraFar - uCameraNear)));
      }

      vec3 decodeNormal(vec2 uv) {
        vec3 enc = texture2D(tNormal, uv).rgb;
        if (dot(enc, enc) < 0.001) return vec3(0.0, 0.0, 1.0);
        return normalize(enc * 2.0 - 1.0);
      }

      void main() {
        vec4 baseColor = texture2D(tColor, vUv);

        if (uOutlinesEnabled < 0.5) {
          gl_FragColor = baseColor;
          return;
        }

        float rawDepthC = texture2D(tDepth, vUv).r;
        if (rawDepthC >= 0.9992) {
          gl_FragColor = baseColor;
          return;
        }

        vec2 dx = vec2(uTexelSize.x, 0.0);
        vec2 dy = vec2(0.0, uTexelSize.y);

        float dC = linearViewDepth(vUv);
        float dR = linearViewDepth(vUv + dx);
        float dU = linearViewDepth(vUv + dy);

        // Adaptive threshold for perspective camera distance
        float effDepthThresh = uIsOrtho > 0.5 ? uDepthThreshold : max(uDepthThreshold, dC * 0.065);

        if (uSimplifiedOutline > 0.5) {
          float jump = max(dR - dC, dU - dC);
          float depthEdge = step(effDepthThresh, jump);
          vec3 nC = decodeNormal(vUv);
          float nDiff = max(1.0 - dot(nC, decodeNormal(vUv + dx)), 1.0 - dot(nC, decodeNormal(vUv + dy)));
          float edge = clamp(max(depthEdge, step(uNormalThreshold, nDiff)), 0.0, 1.0);
          gl_FragColor = vec4(mix(baseColor.rgb, uOutlineColor, edge * uOutlineStrength), 1.0);
          return;
        }

        float dL = linearViewDepth(vUv - dx);
        float dD = linearViewDepth(vUv - dy);

        float slopeX = abs((dR + dL) * 0.5 - dC);
        float slopeY = abs((dU + dD) * 0.5 - dC);
        float maxForegroundJump = max(
          max(dL - dC, dR - dC),
          max(dU - dC, dD - dC)
        );
        float depthEdge = step(effDepthThresh, maxForegroundJump) * step(effDepthThresh * 0.45, max(slopeX, slopeY));

        vec3 nC = decodeNormal(vUv);
        vec3 nL = decodeNormal(vUv - dx);
        vec3 nR = decodeNormal(vUv + dx);
        vec3 nU = decodeNormal(vUv + dy);
        vec3 nD = decodeNormal(vUv - dy);

        float nDiffL = (1.0 - dot(nC, nL)) * step(-0.25, dL - dC);
        float nDiffR = (1.0 - dot(nC, nR)) * step(-0.25, dR - dC);
        float nDiffU = (1.0 - dot(nC, nU)) * step(-0.25, dU - dC);
        float nDiffD = (1.0 - dot(nC, nD)) * step(-0.25, dD - dC);

        float maxNormalDiff = max(max(nDiffL, nDiffR), max(nDiffU, nDiffD));
        float normalEdge = step(uNormalThreshold, maxNormalDiff);

        float edge = clamp(max(depthEdge, normalEdge), 0.0, 1.0);
        vec3 finalRgb = mix(baseColor.rgb, uOutlineColor, edge * uOutlineStrength);
        gl_FragColor = vec4(finalRgb, 1.0);
      }
    `,
  });
}

/**
 * Nearest-neighbor fullscreen upscaler with optional sub-pixel camera remainder offset.
 * Renders the low-res pixel buffer directly to the display viewport with razor-sharp square pixels.
 */
export function createUpscaleBlitMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: {
      tLowRes: { value: null },
      uLowResSize: { value: new THREE.Vector2(480, 270) },
      uSubpixelOffset: { value: new THREE.Vector2(0, 0) },
    },
    depthTest: false,
    depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;

      uniform sampler2D tLowRes;
      uniform vec2 uLowResSize;
      uniform vec2 uSubpixelOffset;

      varying vec2 vUv;

      void main() {
        vec2 shiftedUv = vUv + (uSubpixelOffset / uLowResSize);
        vec2 halfTexel = 0.5 / uLowResSize;
        shiftedUv = clamp(shiftedUv, halfTexel, 1.0 - halfTexel);

        vec2 pixelCoord = (floor(shiftedUv * uLowResSize) + 0.5) / uLowResSize;
        vec4 col = texture2D(tLowRes, pixelCoord);
        gl_FragColor = vec4(col.rgb, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
}
