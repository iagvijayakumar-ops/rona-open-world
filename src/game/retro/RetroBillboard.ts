import * as THREE from 'three';

export interface PixelBillboardOptions {
  /** World-space width in meters */
  width?: number;
  /** World-space height in meters */
  height?: number;
  /** Alpha cutout threshold (hard cutout, zero soft transparency halo) */
  alphaTest?: number;
  /** Optional cel tint multiplier */
  tintColor?: string;
  /** Cool purple shadow tint color for ambient harmony with the 3D retro scene */
  shadowTintColor?: string;
  /** If true, locks full rotation to camera plane (true ortho billboard); false = Y-axis cylindrical billboard */
  lockFullPlane?: boolean;
  /** Bottom-center pivot (default true so foliage/characters sit flush on ground) */
  pivotBottom?: boolean;
}

/**
 * Generates a crisp nearest-neighbor pixel-art THREE.DataTexture from an ASCII pixel grid
 * and hex color palette. Zero external files required.
 *
 * Example:
 *   const tex = createPixelSpriteTexture(['..GG..', '.GGGG.', '..BB..'], { G: '#34a853', B: '#6b4226' });
 */
export function createPixelSpriteTexture(
  rows: string[],
  palette: Record<string, string>
): THREE.DataTexture {
  const height = Math.max(1, rows.length);
  const width = Math.max(1, rows[0]?.length ?? 1);
  const data = new Uint8Array(width * height * 4);
  const tmpColor = new THREE.Color();

  for (let y = 0; y < height; y++) {
    // Flip Y so row 0 is the top of the sprite
    const srcRow = rows[height - 1 - y] ?? '';
    for (let x = 0; x < width; x++) {
      const ch = srcRow[x] ?? '.';
      const hex = palette[ch];
      const idx = (y * width + x) * 4;
      if (!hex || ch === '.' || ch === ' ') {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 0;
      } else {
        tmpColor.set(hex);
        data[idx] = Math.round(tmpColor.r * 255);
        data[idx + 1] = Math.round(tmpColor.g * 255);
        data[idx + 2] = Math.round(tmpColor.b * 255);
        data[idx + 3] = 255;
      }
    }
  }

  const tex = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Creates a reusable Camera-Facing 2D Pixel Billboard material:
 * - Strict Nearest-Neighbor texture sampling (no bilinear blur)
 * - Hard alpha cutout (no soft transparency sorting artifacts)
 * - Optional directional cel shade + cool violet shadow tint so 2D sprites sit seamlessly in 3D RONA
 */
export function createPixelBillboardMaterial(
  texture: THREE.Texture,
  options: PixelBillboardOptions = {}
): THREE.ShaderMaterial {
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: texture },
      uAlphaTest: { value: options.alphaTest ?? 0.5 },
      uTint: { value: new THREE.Color(options.tintColor ?? '#ffffff') },
      uShadowTint: { value: new THREE.Color(options.shadowTintColor ?? '#3b2d5c') },
      uLightLevel: { value: 1.0 },
    },
    side: THREE.DoubleSide,
    transparent: false,
    depthWrite: true,
    depthTest: true,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform sampler2D uMap;
      uniform float uAlphaTest;
      uniform vec3 uTint;
      uniform vec3 uShadowTint;
      uniform float uLightLevel;
      varying vec2 vUv;

      void main() {
        vec4 tex = texture2D(uMap, vUv);
        if (tex.a < uAlphaTest) discard;
        vec3 base = tex.rgb * uTint;
        // Quantized 3-step light blending with cool violet shadow floor
        float band = uLightLevel >= 0.65 ? 1.0 : (uLightLevel >= 0.3 ? 0.68 : 0.0);
        vec3 shadowCol = mix(base * 0.4, base * (uShadowTint * 1.65) + uShadowTint * 0.1, 0.58);
        vec3 finalCol = band >= 0.95 ? base : (band > 0.1 ? mix(shadowCol, base, 0.62) : shadowCol);
        gl_FragColor = vec4(finalCol, 1.0);
      }
    `,
  });

  mat.userData.retroSkipMaterial = true;
  mat.userData.isRetroBillboard = true;
  return mat;
}

export interface RetroPixelBillboardHandle {
  mesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  lockFullPlane: boolean;
  alignToCamera: (camera: THREE.Camera) => void;
  setLightLevel: (level: number) => void;
  dispose: () => void;
}

const _camPosScratch = new THREE.Vector3();
const _objPosScratch = new THREE.Vector3();

/**
 * Creates a grounded, camera-facing 2D pixel-art billboard mesh ready for hybrid 2D foliage,
 * street props, or pixel-sprite characters inside the 3D world.
 */
export function createRetroPixelBillboard(
  texture: THREE.Texture,
  options: PixelBillboardOptions = {}
): RetroPixelBillboardHandle {
  const width = options.width ?? 2.0;
  const height = options.height ?? 2.6;
  const pivotBottom = options.pivotBottom ?? true;
  const lockFullPlane = options.lockFullPlane ?? true;

  const geo = new THREE.PlaneGeometry(width, height);
  if (pivotBottom) {
    geo.translate(0, height * 0.5, 0);
  }

  const material = createPixelBillboardMaterial(texture, options);
  const mesh = new THREE.Mesh(geo, material);
  mesh.userData.isRetroBillboard = true;
  mesh.userData.retroSkipMaterial = true;
  mesh.castShadow = false;
  mesh.receiveShadow = false;

  const alignToCamera = (camera: THREE.Camera) => {
    if (lockFullPlane) {
      // Lock completely parallel to the orthographic camera plane (zero foreshortening distortion)
      mesh.quaternion.copy(camera.quaternion);
    } else {
      // Cylindrical Y-axis billboard (always upright, facing camera azimuth)
      camera.getWorldPosition(_camPosScratch);
      mesh.getWorldPosition(_objPosScratch);
      mesh.rotation.set(0, Math.atan2(_camPosScratch.x - _objPosScratch.x, _camPosScratch.z - _objPosScratch.z), 0);
    }
  };

  return {
    mesh,
    material,
    lockFullPlane,
    alignToCamera,
    setLightLevel: (level: number) => {
      material.uniforms.uLightLevel.value = THREE.MathUtils.clamp(level, 0, 1);
    },
    dispose: () => {
      geo.dispose();
      material.dispose();
    },
  };
}

/**
 * Built-in starter 16×16 pixel-art palm/street-shrub sprite generator for instant hybrid-2D testing.
 */
export function createSamplePixelFoliageTexture(): THREE.DataTexture {
  const rows = [
    '......gggg......',
    '....ggGGGGgg....',
    '...gGGllllGGg...',
    '..gGGllllllGGg..',
    '.gGGgGGllGGgGGg.',
    '.gGddGGGGGGddGg.',
    '..gdGGddddGGdg..',
    '...gddddddddg...',
    '.....dddddd.....',
    '......bBBb......',
    '......bBBb......',
    '......bBbb......',
    '......bBBb......',
    '.....bbBBbb.....',
    '....dddddddd....',
    '................',
  ];
  return createPixelSpriteTexture(rows, {
    l: '#7be082',
    G: '#38a169',
    g: '#226b49',
    d: '#283655',
    B: '#8d5b4c',
    b: '#5c3a31',
  });
}
