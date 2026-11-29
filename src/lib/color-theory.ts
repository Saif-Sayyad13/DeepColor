import type { SkinDepth, SkinToneInfo, AnalysisResult, Undertone } from '@/types';
import { SKIN_DEPTHS, UNDERTONES } from '@/types';

export function generatePalette(skinTone: SkinDepth): AnalysisResult['palette'] {
  const toneInfo = SKIN_DEPTHS[skinTone];
  const all = [
    ...toneInfo.palette.primary,
    ...toneInfo.palette.secondary,
    ...toneInfo.palette.neutrals,
  ];

  return {
    primary: toneInfo.palette.primary,
    secondary: toneInfo.palette.secondary,
    neutrals: toneInfo.palette.neutrals,
    glow: toneInfo.palette.glow,
    avoid: toneInfo.palette.avoid,
    all,
  };
}

export function generatePaletteWithOverride(
  skinDepth: SkinDepth,
  undertone: Undertone
): AnalysisResult['palette'] {
  const skinInfo = SKIN_DEPTHS[skinDepth];
  const undertoneInfo = UNDERTONES[undertone];

  // Combine skin depth and undertone palettes for glow/avoid
  const combinedGlow = [...skinInfo.palette.glow, ...undertoneInfo.glowColors];
  const combinedAvoid = [...skinInfo.palette.avoid, ...undertoneInfo.avoidColors];

  // Deduplicate while preserving order
  const dedupe = (arr: string[]) => [...new Set(arr.map(c => c.toLowerCase()))].map(c => c.charAt(0).toUpperCase() + c.slice(1));

  // For primary/secondary/neutrals, use skin depth as base
  const all = [
    ...skinInfo.palette.primary,
    ...skinInfo.palette.secondary,
    ...skinInfo.palette.neutrals,
    ...combinedGlow,
    ...combinedAvoid,
  ];

  return {
    primary: skinInfo.palette.primary,
    secondary: skinInfo.palette.secondary,
    neutrals: skinInfo.palette.neutrals,
    glow: dedupe(combinedGlow).slice(0, 10),
    avoid: dedupe(combinedAvoid).slice(0, 8),
    all: [...new Set(all.map(c => c.toLowerCase()))].map(c => c.charAt(0).toUpperCase() + c.slice(1)),
  };
}

export function getComplementaryColor(hex: string): string {
  const rgb = hexToRgb(hex);
  if (!rgb) return '#000000';
  const { r, g, b } = rgb;
  return rgbToHex(255 - r, 255 - g, 255 - b);
}

export function getAnalogousColors(hex: string, count = 3): string[] {
  const hsl = hexToHsl(hex);
  if (!hsl) return [];

  const colors: string[] = [];
  const step = 30; // 30 degrees
  for (let i = 1; i <= count; i++) {
    colors.push(hslToHex({ h: (hsl.h + i * step) % 360, s: hsl.s, l: hsl.l }));
    colors.push(hslToHex({ h: (hsl.h - i * step + 360) % 360, s: hsl.s, l: hsl.l }));
  }
  return colors.slice(0, count * 2);
}

export function getTriadicColors(hex: string): string[] {
  const hsl = hexToHsl(hex);
  if (!hsl) return [];

  return [
    hslToHex({ h: (hsl.h + 120) % 360, s: hsl.s, l: hsl.l }),
    hslToHex({ h: (hsl.h + 240) % 360, s: hsl.s, l: hsl.l }),
  ];
}

export function getMonochromaticColors(hex: string, count = 5): string[] {
  const hsl = hexToHsl(hex);
  if (!hsl) return [];

  const colors: string[] = [];
  const step = 15;
  const start = Math.max(0, hsl.l - (count - 1) / 2 * step);

  for (let i = 0; i < count; i++) {
    colors.push(hslToHex({ h: hsl.h, s: hsl.s, l: Math.min(100, start + i * step) }));
  }
  return colors;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result
    ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16),
      }
    : null;
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } | null {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;

  let { r, g, b } = rgb;
  r /= 255; g /= 255; b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h *= 60;
  }

  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToHex({ h, s, l }: { h: number; s: number; l: number }): string {
  s /= 100; l /= 100;
  const k = (n: number) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n: number) => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
  return rgbToHex(f(0), f(8), f(4));
}

export function generateCSSVariables(palette: AnalysisResult['palette']): Record<string, string> {
  const vars: Record<string, string> = {};
  palette.all.forEach((color, index) => {
    vars[`--palette-${index + 1}`] = color;
  });
  palette.primary.forEach((color, index) => {
    vars[`--palette-primary-${index + 1}`] = color;
  });
  palette.secondary.forEach((color, index) => {
    vars[`--palette-secondary-${index + 1}`] = color;
  });
  palette.neutrals.forEach((color, index) => {
    vars[`--palette-neutral-${index + 1}`] = color;
  });
  return vars;
}

export function getSkinToneInfo(skinTone: SkinDepth): SkinToneInfo {
  return SKIN_DEPTHS[skinTone];
}

export function sortPalettesByHarmony(palettes: string[], baseColor: string): string[] {
  const baseHsl = hexToHsl(baseColor);
  if (!baseHsl) return palettes;

  return [...palettes].sort((a, b) => {
    const hslA = hexToHsl(a);
    const hslB = hexToHsl(b);
    if (!hslA || !hslB) return 0;

    const diffA = Math.abs(hslA.h - baseHsl.h);
    const diffB = Math.abs(hslB.h - baseHsl.h);
    return diffA - diffB;
  });
}
