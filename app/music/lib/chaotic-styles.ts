// Seeded random for consistent chaos across renders
export function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return Math.round((x - Math.floor(x)) * 100) / 100;
}

export interface ChaoticStyle {
  rotation: number;
  offsetX: number;
  offsetY: number;
}

export function generateChaoticStyle(index: number): ChaoticStyle {
  const seed = index * 7919;

  const rotation = (seededRandom(seed + 1) * 8 - 4) * 0.6;
  const offsetX = (seededRandom(seed + 2) * 30 - 15) * 0.4;
  const offsetY = (seededRandom(seed + 3) * 20 - 10) * 0.4;

  return { rotation, offsetX, offsetY };
}

// Convert hex to RGB
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : { r: 255, g: 107, b: 61 }; // fallback to accent-orange
}

// Adjust color brightness
export function adjustBrightness(hex: string, percent: number): string {
  const rgb = hexToRgb(hex);
  const adjust = (c: number) =>
    Math.min(255, Math.max(0, Math.round(c + (255 * percent) / 100)));
  return `#${adjust(rgb.r).toString(16).padStart(2, "0")}${adjust(rgb.g).toString(16).padStart(2, "0")}${adjust(rgb.b).toString(16).padStart(2, "0")}`;
}
