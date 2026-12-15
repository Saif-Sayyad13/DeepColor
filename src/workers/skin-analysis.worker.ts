// Web Worker for deterministic skin-tone analysis
// Runs entirely off-main-thread with OffscreenCanvas, seeded PRNG, ≤512px downscale

import type { SkinDepth, Undertone, ContrastLevel, FaceDetectionResult } from '@/types';
import {
  ITA_THRESHOLDS,
  HUE_THRESHOLDS,
  CONTRAST_THRESHOLDS,
  QUALITY_GATES,
  MODEL_CONFIG,
} from '@/lib/constants';

// ---- Seeded PRNG (Mulberry32) for deterministic results ----
class SeededRandom {
  private state: number;
  constructor(seed: number) { this.state = seed >>> 0; }
  next(): number {
    this.state = (this.state + 0x6D2B79F5) >>> 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), 1 | this.state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) >>> 0;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  nextInt(max: number): number { return Math.floor(this.next() * max); }
  shuffle<T>(arr: T[]): T[] {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = this.nextInt(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
}

// ---- Color Space Conversions ----
function srgbToLinear(c: number): number {
  c = c / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c: number): number {
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

function rgbToLab(r: number, g: number, b: number): { L: number; a: number; b: number } {
  const rLin = srgbToLinear(r);
  const gLin = srgbToLinear(g);
  const bLin = srgbToLinear(b);

  const X = rLin * 0.4124564 + gLin * 0.3575761 + bLin * 0.1804375;
  const Y = rLin * 0.2126729 + gLin * 0.7151522 + bLin * 0.0721750;
  const Z = rLin * 0.0193339 + gLin * 0.1191920 + bLin * 0.9503041;

  const refX = 0.95047;
  const refY = 1.00000;
  const refZ = 1.08883;

  const f = (t: number) => t > 0.008856 ? Math.cbrt(t) : (7.787 * t) + 16 / 116;

  const fX = f(X / refX);
  const fY = f(Y / refY);
  const fZ = f(Z / refZ);

  const L = 116 * fY - 16;
  const a = 500 * (fX - fY);
  const bVal = 200 * (fY - fZ);

  return { L, a, b: bVal };
}

function rgbToYCbCr(r: number, g: number, b: number): { y: number; cb: number; cr: number } {
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  return { y, cb, cr };
}

function isSkinPixelYCbCrLab(r: number, g: number, b: number): boolean {
  if (r < 30 || g < 20 || b < 10) return false;
  if (r > 240 && g > 240 && b > 240) return false;

  const { y, cb, cr } = rgbToYCbCr(r, g, b);
  if (y < 35 || y > 235) return false;
  if (cb < 77 || cb > 127) return false;
  if (cr < 133 || cr > 173) return false;

  const lab = rgbToLab(r, g, b);
  if (lab.L < 15 || lab.L > 95) return false;
  const chroma = Math.sqrt(lab.a * lab.a + lab.b * lab.b);
  if (chroma < 2) return false;

  return true;
}

// ---- Face ellipse helper ----
function getFaceEllipse(faceBox: FaceDetectionResult): { cx: number; cy: number; rx: number; ry: number } {
  return {
    cx: faceBox.x + faceBox.width / 2,
    cy: faceBox.y + faceBox.height / 2,
    rx: faceBox.width * 0.5,
    ry: faceBox.height * 0.6,
  };
}

function pointInEllipse(x: number, y: number, ellipse: { cx: number; cy: number; rx: number; ry: number }): boolean {
  const dx = (x - ellipse.cx) / ellipse.rx;
  const dy = (y - ellipse.cy) / ellipse.ry;
  return dx * dx + dy * dy <= 1;
}

// ---- Gray-World White Balance ----
function computeWhiteBalanceGains(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  faceBox?: FaceDetectionResult
): { r: number; g: number; b: number; faceCoverage: number } {
  let rSum = 0, gSum = 0, bSum = 0;
  let count = 0;
  let facePixelCount = 0;

  const ellipse = faceBox ? getFaceEllipse(faceBox) : null;
  const step = Math.max(1, Math.floor(Math.min(width, height) / 200));

  for (let y = 0; y < height; y += step) {
    const rowOffset = y * width;
    for (let x = 0; x < width; x += step) {
      const idx = (rowOffset + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      if (a < 128) continue;

      const maxVal = Math.max(r, g, b);
      const minVal = Math.min(r, g, b);
      if (maxVal > 245) continue;
      if (minVal < 15) continue;

      const inFace = ellipse ? pointInEllipse(x, y, ellipse) : false;
      if (inFace) facePixelCount++;

      rSum += r; gSum += g; bSum += b;
      count++;
    }
  }

  if (count === 0) return { r: 1, g: 1, b: 1, faceCoverage: 0 };

  const rMean = rSum / count;
  const gMean = gSum / count;
  const bMean = bSum / count;
  const gray = (rMean + gMean + bMean) / 3;

  let rGain = gray / rMean;
  let gGain = gray / gMean;
  let bGain = gray / bMean;

  rGain = Math.max(QUALITY_GATES.minWBGain, Math.min(QUALITY_GATES.maxWBGain, rGain));
  gGain = Math.max(QUALITY_GATES.minWBGain, Math.min(QUALITY_GATES.maxWBGain, gGain));
  bGain = Math.max(QUALITY_GATES.minWBGain, Math.min(QUALITY_GATES.maxWBGain, bGain));

  const faceCoverage = facePixelCount / count;

  return { r: rGain, g: gGain, b: bGain, faceCoverage };
}

function applyWhiteBalance(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  gains: { r: number; g: number; b: number },
  faceCoverage: number
): Uint8ClampedArray {
  const blendFactor = faceCoverage > QUALITY_GATES.faceCoverageMax
    ? 1 - (faceCoverage - QUALITY_GATES.faceCoverageMax) / (1 - QUALITY_GATES.faceCoverageMax)
    : 1;
  const rGain = 1 + (gains.r - 1) * blendFactor;
  const gGain = 1 + (gains.g - 1) * blendFactor;
  const bGain = 1 + (gains.b - 1) * blendFactor;

  const out = new Uint8ClampedArray(data.length);
  for (let i = 0; i < data.length; i += 4) {
    out[i] = Math.min(255, Math.max(0, Math.round(data[i] * rGain)));
    out[i + 1] = Math.min(255, Math.max(0, Math.round(data[i + 1] * gGain)));
    out[i + 2] = Math.min(255, Math.max(0, Math.round(data[i + 2] * bGain)));
    out[i + 3] = data[i + 3];
  }
  return out;
}

// ---- Blur detection (Laplacian variance) ----
function computeBlurVariance(data: Uint8ClampedArray, width: number, height: number): number {
  const gray = new Float32Array(width * height);
  for (let i = 0, j = 0; i < data.length; i += 4, j++) {
    gray[j] = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  }

  let sum = 0;
  let count = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const lap = gray[idx - width] + gray[idx + width] + gray[idx - 1] + gray[idx + 1] - 4 * gray[idx];
      sum += lap * lap;
      count++;
    }
  }
  return count > 0 ? sum / count : 0;
}

// ---- Clipping ratio ----
function computeClippingRatio(data: Uint8ClampedArray): number {
  let clipped = 0;
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i] <= 1 || data[i] >= 254 ||
        data[i + 1] <= 1 || data[i + 1] >= 254 ||
        data[i + 2] <= 1 || data[i + 2] >= 254) {
      clipped++;
    }
    total++;
  }
  return total > 0 ? clipped / total : 0;
}

// ---- Robust skin sampling with deterministic seeded sampling ----
async function sampleSkinPixelsRobust(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  faceBox?: FaceDetectionResult,
  seed = 0xDEEFC01D
): Promise<{
  medianL: number;
  medianA: number;
  medianB: number;
  featureL: number;
  skinPixelCount: number;
  ita: number;
  hueAngle: number;
} | null> {
  const ellipse = faceBox ? getFaceEllipse(faceBox) : {
    cx: width / 2,
    cy: height / 2,
    rx: Math.min(width, height) * 0.3,
    ry: Math.min(width, height) * 0.35,
  };

  const rng = new SeededRandom(seed);
  const step = Math.max(1, Math.floor(Math.min(ellipse.rx, ellipse.ry) / 30));

  const skinPixels: { L: number; a: number; b: number; y: number }[] = [];
  const allFaceL: number[] = [];

  // Deterministic sampling order
  const scanPoints: { x: number; y: number }[] = [];
  for (let y = Math.max(0, Math.floor(ellipse.cy - ellipse.ry));
       y < Math.min(height, Math.ceil(ellipse.cy + ellipse.ry));
       y += step) {
    const rowOffset = y * width;
    for (let x = Math.max(0, Math.floor(ellipse.cx - ellipse.rx));
         x < Math.min(width, Math.ceil(ellipse.cx + ellipse.rx));
         x += step) {
      if (pointInEllipse(x, y, ellipse)) {
        scanPoints.push({ x, y });
      }
    }
  }

  // Shuffle deterministically for consistent sub-sampling
  rng.shuffle(scanPoints);

  for (const { x, y } of scanPoints) {
    const idx = (y * width + x) * 4;
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const a = data[idx + 3];

    if (a < 128) continue;

    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    allFaceL.push(lum);

    if (isSkinPixelYCbCrLab(r, g, b)) {
      const lab = rgbToLab(r, g, b);
      skinPixels.push({ L: lab.L, a: lab.a, b: lab.b, y });
    }
  }

  // Relax thresholds if too few skin pixels (deterministic second pass)
  const finalSkinPixels = skinPixels;
  if (skinPixels.length < QUALITY_GATES.minSkinPixels) {
    const relaxedPoints = rng.shuffle([...scanPoints]);
    for (const { x, y } of relaxedPoints) {
      if (finalSkinPixels.length >= QUALITY_GATES.minSkinPixels * 2) break;
      const idx = (y * width + x) * 4;
      const r = data[idx], g = data[idx + 1], b = data[idx + 2], a = data[idx + 3];
      if (a < 128) continue;

      const { y: ycbcr, cb, cr } = rgbToYCbCr(r, g, b);
      if (ycbcr >= 30 && ycbcr <= 240 && cb >= 70 && cb <= 135 && cr >= 125 && cr <= 180) {
        const lab = rgbToLab(r, g, b);
        if (lab.L >= 12 && lab.L <= 97) {
          finalSkinPixels.push({ L: lab.L, a: lab.a, b: lab.b, y });
        }
      }
    }
  }

  if (finalSkinPixels.length < QUALITY_GATES.minSkinPixels) {
    return null;
  }

  // Sort by L* for trimming (deterministic)
  finalSkinPixels.sort((a, b) => a.L - b.L);
  const trimStart = Math.floor(finalSkinPixels.length * 0.15);
  const trimEnd = Math.ceil(finalSkinPixels.length * 0.85);
  const trimmed = finalSkinPixels.slice(trimStart, trimEnd);

  // Median of trimmed
  const mid = Math.floor(trimmed.length / 2);
  const medianL = trimmed[mid].L;
  const medianA = trimmed[mid].a;
  const medianB = trimmed[mid].b;

  // Feature L* = P5 of all face pixels (hair, brows, eyes)
  allFaceL.sort((a, b) => a - b);
  const featureL = allFaceL.length > 0 ? allFaceL[Math.floor(allFaceL.length * 0.05)] : medianL;

  // ITA° and hue angle
  const ita = medianB === 0 ? (medianL > 50 ? 90 : -90)
    : Math.atan((medianL - 50) / medianB) * (180 / Math.PI);
  const hueAngle = Math.atan2(medianB, medianA) * (180 / Math.PI);

  return {
    medianL,
    medianA,
    medianB,
    featureL,
    skinPixelCount: finalSkinPixels.length,
    ita,
    hueAngle,
  };
}

// ---- Classification ----
function classifyFromLab(params: {
  medianL: number;
  medianA: number;
  medianB: number;
  featureL: number;
}): {
  skinDepth: SkinDepth;
  undertone: Undertone;
  contrastLevel: ContrastLevel;
  scores: { depth: Record<SkinDepth, number>; undertone: Record<Undertone, number>; contrast: Record<ContrastLevel, number> };
  ita: number;
  hueAngle: number;
  confidence: number;
  palette: { primary: string[]; secondary: string[]; neutrals: string[]; glow: string[]; avoid: string[]; all: string[] };
} {
  const { medianL, medianA, medianB, featureL } = params;

  const ita = medianB === 0 ? (medianL > 50 ? 90 : -90)
    : Math.atan((medianL - 50) / medianB) * (180 / Math.PI);
  const hueAngle = Math.atan2(medianB, medianA) * (180 / Math.PI);
  const contrast = medianL - featureL;

  // Depth via ITA°
  const depthScores: Record<SkinDepth, number> = { ivory: 0, sand: 0, honey: 0, caramel: 0, espresso: 0 };
  if (ita > ITA_THRESHOLDS.ivory) depthScores.ivory = 1;
  else if (ita > ITA_THRESHOLDS.sand) depthScores.sand = 1;
  else if (ita > ITA_THRESHOLDS.honey) depthScores.honey = 1;
  else if (ita > ITA_THRESHOLDS.caramel) depthScores.caramel = 1;
  else depthScores.espresso = 1;

  // Soft boundaries
  if (ita > ITA_THRESHOLDS.ivory - 3 && ita <= ITA_THRESHOLDS.ivory) { depthScores.sand += 0.3; depthScores.ivory = 0.7; }
  else if (ita > ITA_THRESHOLDS.sand - 3 && ita <= ITA_THRESHOLDS.sand) { depthScores.honey += 0.3; depthScores.sand = 0.7; }
  else if (ita > ITA_THRESHOLDS.honey - 3 && ita <= ITA_THRESHOLDS.honey) { depthScores.caramel += 0.3; depthScores.honey = 0.7; }
  else if (ita > ITA_THRESHOLDS.caramel - 3 && ita <= ITA_THRESHOLDS.caramel) { depthScores.espresso += 0.3; depthScores.caramel = 0.7; }

  const depthLabels = MODEL_CONFIG.labels;
  let maxDepth: SkinDepth = depthLabels[0];
  for (const d of depthLabels) if (depthScores[d] > depthScores[maxDepth]) maxDepth = d;

  // Undertone via hue angle - check olive FIRST
  const undertoneScores: Record<Undertone, number> = { cool: 0, warm: 0, neutral: 0, olive: 0 };
  const h = (hueAngle + 360) % 360;

  const isOlive = h >= HUE_THRESHOLDS.oliveMinHue && h <= 160 && medianA <= HUE_THRESHOLDS.oliveMaxA;

  if (isOlive) {
    undertoneScores.olive = 1;
    undertoneScores.warm = 0.3;
  } else {
    const isCool = h < HUE_THRESHOLDS.coolMax || h >= 330;
    if (isCool) undertoneScores.cool = 1;
    else if (h < HUE_THRESHOLDS.warmMin) undertoneScores.neutral = 1;
    else if (h < HUE_THRESHOLDS.warmMax) undertoneScores.warm = 1;
    else undertoneScores.neutral = 1;
  }

  // Soft boundaries
  if (!isOlive) {
    if (h >= HUE_THRESHOLDS.coolMax - 3 && h < HUE_THRESHOLDS.coolMax + 3) { undertoneScores.neutral += 0.3; undertoneScores.cool = 0.7; }
    if (h >= 327 && h < 333) { undertoneScores.neutral += 0.3; undertoneScores.cool = 0.7; }
    if (h >= HUE_THRESHOLDS.warmMax - 3 && h < HUE_THRESHOLDS.warmMax + 3) { undertoneScores.neutral += 0.3; undertoneScores.warm = 0.7; }
  }

  // Normalize undertone scores
  const undertoneSum = Object.values(undertoneScores).reduce((a, b) => a + b, 0);
  if (undertoneSum > 0) {
    for (const k of Object.keys(undertoneScores) as Undertone[]) {
      undertoneScores[k] = undertoneScores[k] / undertoneSum;
    }
  }

  const undertoneLabels: Undertone[] = ['cool', 'warm', 'neutral', 'olive'];
  let maxUndertone = undertoneLabels[0];
  for (const u of undertoneLabels) if (undertoneScores[u] > undertoneScores[maxUndertone]) maxUndertone = u;

  // Contrast
  const contrastScores: Record<ContrastLevel, number> = { low: 0, medium: 0, high: 0 };
  if (contrast < CONTRAST_THRESHOLDS.lowMax) contrastScores.low = 1;
  else if (contrast < CONTRAST_THRESHOLDS.mediumMax) contrastScores.medium = 1;
  else contrastScores.high = 1;

  // Soft boundaries
  if (contrast >= CONTRAST_THRESHOLDS.lowMax - 2 && contrast < CONTRAST_THRESHOLDS.lowMax + 2) { contrastScores.medium += 0.3; contrastScores.low = 0.7; }
  if (contrast >= CONTRAST_THRESHOLDS.mediumMax - 2 && contrast < CONTRAST_THRESHOLDS.mediumMax + 2) { contrastScores.high += 0.3; contrastScores.medium = 0.7; }

  // Normalize contrast scores
  const contrastSum = Object.values(contrastScores).reduce((a, b) => a + b, 0);
  if (contrastSum > 0) {
    for (const k of Object.keys(contrastScores) as ContrastLevel[]) {
      contrastScores[k] = contrastScores[k] / contrastSum;
    }
  }

  const contrastLabels: ContrastLevel[] = ['low', 'medium', 'high'];
  let maxContrast = contrastLabels[0];
  for (const c of contrastLabels) if (contrastScores[c] > contrastScores[maxContrast]) maxContrast = c;

  // Calculate confidence
  const depthConfidence = depthScores[maxDepth] || 0.5;
  const undertoneConfidence = undertoneScores[maxUndertone] || 0.5;
  const contrastConfidence = contrastScores[maxContrast] || 0.5;
  const confidence = (depthConfidence + undertoneConfidence + contrastConfidence) / 3;

  // Generate palette
  const palette = generatePalette(maxDepth, maxUndertone, maxContrast);

  return {
    skinDepth: maxDepth,
    undertone: maxUndertone,
    contrastLevel: maxContrast,
    scores: { depth: depthScores, undertone: undertoneScores, contrast: contrastScores },
    ita,
    hueAngle: (hueAngle + 360) % 360,
    confidence,
    palette,
  };
}

// Generate color palette based on skin analysis
function generatePalette(skinDepth: SkinDepth, undertone: Undertone, contrastLevel: ContrastLevel): {
  primary: string[];
  secondary: string[];
  neutrals: string[];
  glow: string[];
  avoid: string[];
  all: string[];
} {
  const glowMap: Record<SkinDepth, Record<Undertone, string[]>> = {
    ivory: {
      cool: ['#E8F4FD', '#B3D9F2', '#6BA3D6', '#312E81', '#1E3A8A', '#0F172A', '#FFFFFF', '#F8FAFC'],
      warm: ['#FFF7ED', '#FFEDD5', '#FBBF24', '#F59E0B', '#D97706', '#92400E', '#FEF3C7', '#FEFCE8'],
      neutral: ['#F0FDF4', '#DCFCE7', '#86EFAC', '#4ADE80', '#22C55E', '#16A34A', '#D1FAE5', '#ECFDF5'],
      olive: ['#F0FDF4', '#DCFCE7', '#84CC16', '#65A30D', '#4D7C0F', '#3F6212', '#D1FAE5', '#ECFDF5'],
    },
    sand: {
      cool: ['#E8F4FD', '#B3D9F2', '#6BA3D6', '#312E81', '#1E3A8A', '#0F172A', '#FFFFFF', '#F8FAFC'],
      warm: ['#FFF7ED', '#FFEDD5', '#FBBF24', '#F59E0B', '#D97706', '#92400E', '#FEF3C7', '#FEFCE8'],
      neutral: ['#F0FDF4', '#DCFCE7', '#86EFAC', '#4ADE80', '#22C55E', '#16A34A', '#D1FAE5', '#ECFDF5'],
      olive: ['#F0FDF4', '#DCFCE7', '#84CC16', '#65A30D', '#4D7C0F', '#3F6212', '#D1FAE5', '#ECFDF5'],
    },
    honey: {
      cool: ['#E8F4FD', '#B3D9F2', '#6BA3D6', '#312E81', '#1E3A8A', '#0F172A', '#FFFFFF', '#F8FAFC'],
      warm: ['#FFF7ED', '#FFEDD5', '#FBBF24', '#F59E0B', '#D97706', '#92400E', '#FEF3C7', '#FEFCE8'],
      neutral: ['#F0FDF4', '#DCFCE7', '#86EFAC', '#4ADE80', '#22C55E', '#16A34A', '#D1FAE5', '#ECFDF5'],
      olive: ['#F0FDF4', '#DCFCE7', '#84CC16', '#65A30D', '#4D7C0F', '#3F6212', '#D1FAE5', '#ECFDF5'],
    },
    caramel: {
      cool: ['#E8F4FD', '#B3D9F2', '#6BA3D6', '#312E81', '#1E3A8A', '#0F172A', '#FFFFFF', '#F8FAFC'],
      warm: ['#FFF7ED', '#FFEDD5', '#FBBF24', '#F59E0B', '#D97706', '#92400E', '#FEF3C7', '#FEFCE8'],
      neutral: ['#F0FDF4', '#DCFCE7', '#86EFAC', '#4ADE80', '#22C55E', '#16A34A', '#D1FAE5', '#ECFDF5'],
      olive: ['#F0FDF4', '#DCFCE7', '#84CC16', '#65A30D', '#4D7C0F', '#3F6212', '#D1FAE5', '#ECFDF5'],
    },
    espresso: {
      cool: ['#E8F4FD', '#B3D9F2', '#6BA3D6', '#312E81', '#1E3A8A', '#0F172A', '#FFFFFF', '#F8FAFC'],
      warm: ['#FFF7ED', '#FFEDD5', '#FBBF24', '#F59E0B', '#D97706', '#92400E', '#FEF3C7', '#FEFCE8'],
      neutral: ['#F0FDF4', '#DCFCE7', '#86EFAC', '#4ADE80', '#22C55E', '#16A34A', '#D1FAE5', '#ECFDF5'],
      olive: ['#F0FDF4', '#DCFCE7', '#84CC16', '#65A30D', '#4D7C0F', '#3F6212', '#D1FAE5', '#ECFDF5'],
    },
  };

  const avoidMap: Record<Undertone, string[]> = {
    cool: ['#FF6B6B', '#FF8E53', '#FFB347', '#FFD93D', '#FFA07A', '#FF7F50'],
    warm: ['#4ECDC4', '#45B7D1', '#96CEB4', '#A8D8EA', '#87CEEB', '#B0E0E6'],
    neutral: ['#FF6B6B', '#4ECDC4', '#FF8E53', '#45B7D1', '#FFB347', '#96CEB4'],
    olive: ['#FF6B6B', '#FF8E53', '#FFB347', '#FFD93D', '#FFA07A', '#FF7F50'],
  };

  const primary = ['#312E81', '#1E1B4B', '#0F172A'];
  const secondary = ['#F59E0B', '#D97706', '#92400E'];
  const neutrals = ['#FFFFFF', '#F8FAFC', '#F1F5F9', '#E2E8F0', '#94A3B8', '#64748B', '#334155', '#1E293B', '#0F172A'];

  const glow = glowMap[skinDepth]?.[undertone] || glowMap.honey.warm;
  const avoid = avoidMap[undertone] || avoidMap.neutral;
  const all = [...primary, ...secondary, ...neutrals, ...glow, ...avoid];

  return { primary, secondary, neutrals, glow, avoid, all };
}

// ---- Quality Gate ----
interface QualityResult {
  passed: boolean;
  issues: string[];
  tips: string[];
  confidence: number;
}

function runQualityGate(params: {
  blurVariance: number;
  clippingRatio: number;
  skinPixelCount: number;
  wbGains: { r: number; g: number; b: number };
  faceDetected: boolean;
}): QualityResult {
  const issues: string[] = [];
  const tips: string[] = [];

  if (params.blurVariance < QUALITY_GATES.minBlurVariance) {
    issues.push('Image is blurry');
    tips.push('Hold phone steady, tap to focus');
  }
  if (params.clippingRatio > QUALITY_GATES.maxClippingRatio) {
    issues.push('Over/under-exposed areas detected');
    tips.push('Face the light source, avoid direct sun');
  }
  if (params.skinPixelCount < QUALITY_GATES.minSkinPixels) {
    issues.push('Insufficient skin pixels detected');
    tips.push('Move closer, ensure face fills frame');
  }
  if (params.wbGains.r > QUALITY_GATES.maxWBGain || params.wbGains.r < QUALITY_GATES.minWBGain ||
      params.wbGains.g > QUALITY_GATES.maxWBGain || params.wbGains.g < QUALITY_GATES.minWBGain ||
      params.wbGains.b > QUALITY_GATES.maxWBGain || params.wbGains.b < QUALITY_GATES.minWBGain) {
    issues.push('Extreme lighting color cast');
    tips.push('Turn off colored bulbs, use daylight');
  }
  if (!params.faceDetected) {
    issues.push('No face detected');
    tips.push('Center your face, remove glasses/mask');
  }

  let confidence = 1.0;
  if (issues.length > 0) confidence = Math.max(0.4, 1 - issues.length * 0.15);

  return { passed: issues.length === 0, issues, tips, confidence };
}

// ---- Worker Message Types ----
interface AnalyzeRequest {
  type: 'analyze';
  id: string;
  imageData: Uint8ClampedArray;
  width: number;
  height: number;
  faceBox?: FaceDetectionResult;
  seed?: number;
}

interface AnalyzeResponse {
  type: 'result';
  id: string;
  result: {
    scores: Record<SkinDepth, number>;
    predictedClass: SkinDepth;
    confidence: number;
    processingTime: number;
    computeBackend: 'worker';
    faceDetected: boolean;
    boundingBox: FaceDetectionResult | null;
    undertone: Undertone;
    contrastLevel: ContrastLevel;
    allScores: { depth: Record<SkinDepth, number>; undertone: Record<Undertone, number>; contrast: Record<ContrastLevel, number> };
    metadata: {
      wbGains: { r: number; g: number; b: number };
      skinPixelCount: number;
      ita: number;
      hueAngle: number;
      featureL: number;
      medianSkinL: number;
      blurVariance: number;
      clippingRatio: number;
      qualityIssues: string[];
      qualityTips: string[];
    };
  };
}

interface ErrorResponse {
  type: 'error';
  id: string;
  error: string;
}

type WorkerRequest = AnalyzeRequest;
type WorkerResponse = AnalyzeResponse | ErrorResponse;

// ---- Main Worker Handler ----
self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const request = event.data;

  if (request.type !== 'analyze') return;

  const startTime = performance.now();

  try {
    const { imageData, width, height, faceBox, seed = 0xDEEFC01D } = request;

    // Compute blur and clipping on original
    const blurVariance = computeBlurVariance(imageData, width, height);
    const clippingRatio = computeClippingRatio(imageData);

    // Compute WB gains from whole frame
    const wb = computeWhiteBalanceGains(imageData, width, height, faceBox);

    // Apply WB
    const correctedData = applyWhiteBalance(imageData, width, height, wb, wb.faceCoverage);

    // Robust skin sampling with WB-corrected data
    const sampleResult = await sampleSkinPixelsRobust(
      correctedData,
      width,
      height,
      faceBox,
      seed
    );

    if (!sampleResult) {
      const response: ErrorResponse = {
        type: 'error',
        id: request.id,
        error: 'Insufficient skin pixels detected',
      };
      self.postMessage(response);
      return;
    }

    const classification = classifyFromLab({
      medianL: sampleResult.medianL,
      medianA: sampleResult.medianA,
      medianB: sampleResult.medianB,
      featureL: sampleResult.featureL,
    });

    const quality = runQualityGate({
      blurVariance,
      clippingRatio,
      skinPixelCount: sampleResult.skinPixelCount,
      wbGains: wb,
      faceDetected: !!faceBox,
    });

    const processingTime = performance.now() - startTime;

    const response: AnalyzeResponse = {
      type: 'result',
      id: request.id,
      result: {
        scores: classification.scores.depth,
        predictedClass: classification.skinDepth,
        confidence: Math.min(classification.confidence, quality.confidence),
        processingTime,
        computeBackend: 'worker',
        faceDetected: !!faceBox,
        boundingBox: faceBox || null,
        undertone: classification.undertone,
        contrastLevel: classification.contrastLevel,
        allScores: classification.scores,
        metadata: {
          wbGains: wb,
          skinPixelCount: sampleResult.skinPixelCount,
          ita: classification.ita,
          hueAngle: classification.hueAngle,
          featureL: sampleResult.featureL,
          medianSkinL: sampleResult.medianL,
          blurVariance,
          clippingRatio,
          qualityIssues: quality.issues,
          qualityTips: quality.tips,
        },
      },
    };

    self.postMessage(response);
  } catch (error) {
    const response: ErrorResponse = {
      type: 'error',
      id: request.id,
      error: error instanceof Error ? error.message : 'Unknown error',
    };
    self.postMessage(response);
  }
};

// Export for type checking
export type { WorkerRequest, WorkerResponse };