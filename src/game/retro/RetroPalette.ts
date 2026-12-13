import * as THREE from 'three';
import { RetroAtmosphereOverride } from './retroConfig';

export interface RetroAtmospherePalette {
  id: 'day' | 'sunset' | 'night';
  skyHex: string;
  fogHex: string;
  sunHex: string;
  sunIntensity: number;
  hemiSkyHex: string;
  hemiGroundHex: string;
  hemiIntensity: number;
  shadowTintHex: string;
  waterDeepHex: string;
  waterMidHex: string;
  waterHighlightHex: string;
  rainTintHex: string;
}

export const RETRO_PALETTES: Record<'day' | 'sunset' | 'night', RetroAtmospherePalette> = {
  day: {
    id: 'day',
    skyHex: '#5ca9e6',
    fogHex: '#7cbce8',
    sunHex: '#fff0c2',
    sunIntensity: 1.65,
    hemiSkyHex: '#89c4f4',
    hemiGroundHex: '#463869',
    hemiIntensity: 0.78,
    shadowTintHex: '#3b2d5c',
    waterDeepHex: '#0d2233',
    waterMidHex: '#153247',
    waterHighlightHex: '#355c72',
    rainTintHex: '#bfe6ff',
  },
  sunset: {
    id: 'sunset',
    skyHex: '#e87a5d',
    fogHex: '#d96b6b',
    sunHex: '#ffb563',
    sunIntensity: 1.48,
    hemiSkyHex: '#f59e7a',
    hemiGroundHex: '#3c234d',
    hemiIntensity: 0.7,
    shadowTintHex: '#462657',
    waterDeepHex: '#14192e',
    waterMidHex: '#232c47',
    waterHighlightHex: '#63536b',
    rainTintHex: '#ffd1a9',
  },
  night: {
    id: 'night',
    skyHex: '#10142b',
    fogHex: '#171a36',
    sunHex: '#92a8e8',
    sunIntensity: 0.96,
    hemiSkyHex: '#3f4b87',
    hemiGroundHex: '#1a1430',
    hemiIntensity: 0.68,
    shadowTintHex: '#281e47',
    waterDeepHex: '#081221',
    waterMidHex: '#102138',
    waterHighlightHex: '#294c69',
    rainTintHex: '#7dd3fc',
  },
};

const _cA = new THREE.Color();
const _cB = new THREE.Color();

function lerpHex(hexA: string, hexB: string, t: number): string {
  _cA.set(hexA);
  _cB.set(hexB);
  _cA.lerp(_cB, THREE.MathUtils.clamp(t, 0, 1));
  return `#${_cA.getHexString()}`;
}

/**
 * Resolves the active retro pixel-art lighting, shadow-tint, and water palette
 * from the game's continuous dayBlend (0=night, 0.45=sunset, 1=day), rain state,
 * flood stage, and optional debug override.
 */
export function resolveRetroAtmospherePalette(
  dayBlend: number,
  rainEnabled: boolean,
  floodStage: number,
  override: RetroAtmosphereOverride = 'auto'
): RetroAtmospherePalette {
  let base: RetroAtmospherePalette;

  if (override === 'day') {
    base = { ...RETRO_PALETTES.day };
  } else if (override === 'sunset') {
    base = { ...RETRO_PALETTES.sunset };
  } else if (override === 'night') {
    base = { ...RETRO_PALETTES.night };
  } else {
    const t = THREE.MathUtils.clamp(dayBlend, 0, 1);
    if (t < 0.45) {
      const k = t / 0.45;
      base = blendPalettes(RETRO_PALETTES.night, RETRO_PALETTES.sunset, k, t < 0.22 ? 'night' : 'sunset');
    } else {
      const k = (t - 0.45) / 0.55;
      base = blendPalettes(RETRO_PALETTES.sunset, RETRO_PALETTES.day, k, t > 0.72 ? 'day' : 'sunset');
    }
  }

  // Monsoon rain & flood darkening while keeping crisp tropical pixel contrast
  if (rainEnabled || floodStage >= 2) {
    const storm = Math.min(1, (rainEnabled ? 0.35 : 0) + floodStage * 0.12);
    base.skyHex = lerpHex(base.skyHex, '#232c4a', storm * 0.42);
    base.fogHex = lerpHex(base.fogHex, '#283254', storm * 0.42);
    base.sunIntensity = Math.max(0.75, base.sunIntensity * (1 - storm * 0.16));
    base.shadowTintHex = lerpHex(base.shadowTintHex, '#2d224f', storm * 0.45);
  }

  return base;
}

function blendPalettes(
  a: RetroAtmospherePalette,
  b: RetroAtmospherePalette,
  t: number,
  id: 'day' | 'sunset' | 'night'
): RetroAtmospherePalette {
  return {
    id,
    skyHex: lerpHex(a.skyHex, b.skyHex, t),
    fogHex: lerpHex(a.fogHex, b.fogHex, t),
    sunHex: lerpHex(a.sunHex, b.sunHex, t),
    sunIntensity: THREE.MathUtils.lerp(a.sunIntensity, b.sunIntensity, t),
    hemiSkyHex: lerpHex(a.hemiSkyHex, b.hemiSkyHex, t),
    hemiGroundHex: lerpHex(a.hemiGroundHex, b.hemiGroundHex, t),
    hemiIntensity: THREE.MathUtils.lerp(a.hemiIntensity, b.hemiIntensity, t),
    shadowTintHex: lerpHex(a.shadowTintHex, b.shadowTintHex, t),
    waterDeepHex: lerpHex(a.waterDeepHex, b.waterDeepHex, t),
    waterMidHex: lerpHex(a.waterMidHex, b.waterMidHex, t),
    waterHighlightHex: lerpHex(a.waterHighlightHex, b.waterHighlightHex, t),
    rainTintHex: lerpHex(a.rainTintHex, b.rainTintHex, t),
  };
}
