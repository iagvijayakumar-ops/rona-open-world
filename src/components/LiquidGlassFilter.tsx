import React, { useMemo } from 'react';

interface LiquidGlassFilterProps {
  magnificationIntensity: number; // 0.0 to 1.8
}

/**
 * Generates an SVG optical barrel-lens + curved-edge Fresnel displacement map
 * used exclusively on backdrop-filter layers so background 3D pixels gently
 * refract & magnify through the glass rim while foreground text stays 100% sharp.
 */
function buildOpticalLensMapDataUrl(): string {
  if (typeof document === 'undefined') return '';
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(size, size);
  const data = img.data;
  const half = size * 0.5;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Normalized coordinates [-1, 1]
      const nx = (x + 0.5 - half) / half;
      const ny = (y + 0.5 - half) / half;
      const r2 = nx * nx + ny * ny;
      const r = Math.sqrt(r2);

      // Smooth rounded-rectangle edge factor (curved optical bevel at perimeter)
      const edgeX = Math.max(0, Math.abs(nx) - 0.62) / 0.38;
      const edgeY = Math.max(0, Math.abs(ny) - 0.62) / 0.38;
      const bevel = Math.min(1, Math.sqrt(edgeX * edgeX + edgeY * edgeY));
      const bevelCurve = bevel * bevel * (3 - 2 * bevel);

      // Gentle convex magnification in center + curved refraction along edge
      const centerMag = 0.24 * Math.min(1, r);
      const edgeRefract = 0.72 * bevelCurve;
      const strength = centerMag + edgeRefract;

      const dx = -nx * strength;
      const dy = -ny * strength;

      const rChan = Math.max(0, Math.min(255, Math.round(128 + dx * 127)));
      const gChan = Math.max(0, Math.min(255, Math.round(128 + dy * 127)));

      const idx = (y * size + x) * 4;
      data[idx] = rChan;
      data[idx + 1] = gChan;
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

export const LiquidGlassFilter: React.FC<LiquidGlassFilterProps> = ({
  magnificationIntensity,
}) => {
  const mapUrl = useMemo(() => buildOpticalLensMapDataUrl(), []);
  const displacementScale = Math.max(0, Math.min(24, magnificationIntensity * 11));

  if (!mapUrl) return null;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      width="0"
      height="0"
      style={{ position: 'fixed', width: 0, height: 0, pointerEvents: 'none' }}
    >
      <defs>
        <filter
          id="liquid-glass-lens"
          x="0%"
          y="0%"
          width="100%"
          height="100%"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={mapUrl}
            x="0"
            y="0"
            width="100%"
            height="100%"
            preserveAspectRatio="none"
            result="lensMap"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="lensMap"
            scale={displacementScale}
            xChannelSelector="R"
            yChannelSelector="G"
            result="refracted"
          />
        </filter>
      </defs>
    </svg>
  );
};
