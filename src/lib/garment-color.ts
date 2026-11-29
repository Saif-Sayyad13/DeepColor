import { GARMENT_EXTRACTION_CONFIG, INDIAN_COLOR_NAMES, HARMONY_TYPES } from '@/lib/constants';
import { resolveToDrawable } from '@/lib/model';

// ---- Safe getImageData helper for Safari/WebKit ----
// WebKit throws IndexSizeError if coords/dimensions are out of bounds
function safeGetImageData(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number
): ImageData {
  const canvas = ctx.canvas;
  const sx = Math.max(0, Math.min(canvas.width - 1, Math.floor(x)));
  const sy = Math.max(0, Math.min(canvas.height - 1, Math.floor(y)));
  const sw = Math.max(1, Math.min(canvas.width - sx, Math.floor(width)));
  const sh = Math.max(1, Math.min(canvas.height - sy, Math.floor(height)));
  return ctx.getImageData(sx, sy, sw, sh);
}

// ---- Color Space Helpers ----
export function srgbToLinear(c: number): number {
  c = c / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function linearToSrgb(c: number): number {
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

export function rgbToLab(r: number, g: number, b: number): { L: number; a: number; b: number } {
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

export function labToRgb(L: number, a: number, b: number): { r: number; g: number; b: number } {
  const fY = (L + 16) / 116;
  const fX = a / 500 + fY;
  const fZ = fY - b / 200;

  const invF = (t: number) => {
    const t3 = t * t * t;
    return t3 > 0.008856 ? t3 : (t - 16 / 116) / 7.787;
  };

  const X = 0.95047 * invF(fX);
  const Y = 1.00000 * invF(fY);
  const Z = 1.08883 * invF(fZ);

  const rLin = X * 3.2404542 + Y * -1.5371385 + Z * -0.4985314;
  const gLin = X * -0.9692660 + Y * 1.8760108 + Z * 0.0415560;
  const bLin = X * 0.0556434 + Y * -0.2040259 + Z * 1.0572252;

  return {
    r: Math.round(linearToSrgb(rLin) * 255),
    g: Math.round(linearToSrgb(gLin) * 255),
    b: Math.round(linearToSrgb(bLin) * 255),
  };
}

function rgbToHex(r: number, g: number, b: number): string {
  return '#' + [r, g, b].map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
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

// ---- Delta E 2000 ----
export function deltaE2000(lab1: { L: number; a: number; b: number }, lab2: { L: number; a: number; b: number }): number {
  const kL = 1, kC = 1, kH = 1;
  const L1 = lab1.L, a1 = lab1.a, b1 = lab1.b;
  const L2 = lab2.L, a2 = lab2.a, b2 = lab2.b;

  const C1 = Math.sqrt(a1 * a1 + b1 * b1);
  const C2 = Math.sqrt(a2 * a2 + b2 * b2);
  const Cbar = (C1 + C2) / 2;
  const Cbar7 = Math.pow(Cbar, 7);
  const G = 0.5 * (1 - Math.sqrt(Cbar7 / (Cbar7 + 6103515625))); // 25^7

  const a1p = a1 * (1 + G);
  const a2p = a2 * (1 + G);
  const C1p = Math.sqrt(a1p * a1p + b1 * b1);
  const C2p = Math.sqrt(a2p * a2p + b2 * b2);
  const Cbarp = (C1p + C2p) / 2;

  const h1p = C1p === 0 ? 0 : (Math.atan2(b1, a1p) * 180 / Math.PI + 360) % 360;
  const h2p = C2p === 0 ? 0 : (Math.atan2(b2, a2p) * 180 / Math.PI + 360) % 360;

  const dLp = L2 - L1;
  const dCp = C2p - C1p;

  let dhp = h2p - h1p;
  if (C1p * C2p === 0) dhp = 0;
  else if (dhp > 180) dhp -= 360;
  else if (dhp < -180) dhp += 360;

  const dHp = 2 * Math.sqrt(C1p * C2p) * Math.sin(dhp * Math.PI / 360);

  const Lpbar = (L1 + L2) / 2;
  const Cpbar = Cbarp;

  let hpbar = (h1p + h2p) / 2;
  if (C1p * C2p !== 0) {
    if (Math.abs(h1p - h2p) > 180) hpbar += 180;
    if (hpbar >= 360) hpbar -= 360;
  }

  const T = 1 - 0.17 * Math.cos((hpbar - 30) * Math.PI / 180)
    + 0.24 * Math.cos(2 * hpbar * Math.PI / 180)
    + 0.32 * Math.cos((3 * hpbar + 6) * Math.PI / 180)
    - 0.20 * Math.cos((4 * hpbar - 63) * Math.PI / 180);

  const dTheta = 30 * Math.exp(-Math.pow((hpbar - 275) / 25, 2));
  const Rc = 2 * Math.sqrt(Math.pow(Cpbar, 7) / (Math.pow(Cpbar, 7) + 6103515625));
  const Sl = 1 + 0.015 * Math.pow(Lpbar - 50, 2) / Math.sqrt(20 + Math.pow(Lpbar - 50, 2));
  const Sc = 1 + 0.045 * Cpbar;
  const Sh = 1 + 0.015 * Cpbar * T;
  const Rt = -Math.sin(2 * dTheta * Math.PI / 180) * Rc;

  const dLpSl = dLp / (kL * Sl);
  const dCpSc = dCp / (kC * Sc);
  const dHpSh = dHp / (kH * Sh);

  return Math.sqrt(dLpSl * dLpSl + dCpSc * dCpSc + dHpSh * dHpSh + Rt * dCpSc * dHpSh);
}

// ---- Seeded PRNG ----
export class SeededRandom {
  private seed: number;
  constructor(seed: number) { this.seed = seed >>> 0; }
  next(): number {
    this.seed = (this.seed * 1664525 + 1013904223) >>> 0;
    return this.seed / 0x100000000;
  }
  nextInt(max: number): number {
    return Math.floor(this.next() * max);
  }
}

export function getColorName(hex: string): string {
  const upperHex = hex.toUpperCase();
  if (INDIAN_COLOR_NAMES[upperHex]) return INDIAN_COLOR_NAMES[upperHex];

  const targetRgb = hexToRgb(hex);
  if (!targetRgb) return 'Custom';

  let minDist = Infinity;
  let closestName = 'Custom';

  for (const [namedHex, name] of Object.entries(INDIAN_COLOR_NAMES)) {
    const namedRgb = hexToRgb(namedHex);
    if (!namedRgb) continue;

    const dist = Math.sqrt(
      Math.pow(targetRgb.r - namedRgb.r, 2) +
      Math.pow(targetRgb.g - namedRgb.g, 2) +
      Math.pow(targetRgb.b - namedRgb.b, 2)
    );

    if (dist < minDist) {
      minDist = dist;
      closestName = name;
    }
  }

  return closestName;
}

function isNearNeutral(lab: { L: number; a: number; b: number }): boolean {
  const chroma = Math.sqrt(lab.a * lab.a + lab.b * lab.b);
  return chroma < 5;
}

function isWhiteGarment(lab: { L: number; a: number; b: number }): boolean {
  return lab.L > 85 && isNearNeutral(lab);
}

function isBlackGarment(lab: { L: number; a: number; b: number }): boolean {
  return lab.L < 20 && isNearNeutral(lab);
}

export interface ExtractedGarmentColor {
  dominantColor: string;
  colorName: string;
  secondaryColor?: string;
  secondaryColorName?: string;
  palette: string[];
  confidence: number;
  lab: { L: number; a: number; b: number };
  secondaryLab?: { L: number; a: number; b: number };
}

// ---- Main Extraction ----
export async function extractGarmentColor(
  imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement,
  _category: 'top' | 'bottom' | 'layer' | 'footwear'
): Promise<ExtractedGarmentColor> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;

  // Use shared resolver for safe image handling
  const { element, width: sourceWidth, height: sourceHeight } = await resolveToDrawable(imageElement);

  const sampleSize = GARMENT_EXTRACTION_CONFIG.sampleSize;
  const scale = Math.min(sampleSize / sourceWidth, sampleSize / sourceHeight);
  canvas.width = Math.round(sourceWidth * scale);
  canvas.height = Math.round(sourceHeight * scale);
  ctx.drawImage(element, 0, 0, canvas.width, canvas.height);

  // Center crop
  const cropRatio = GARMENT_EXTRACTION_CONFIG.centerCropRatio;
  const cropW = Math.round(canvas.width * cropRatio);
  const cropH = Math.round(canvas.height * cropRatio);
  const cropX = (canvas.width - cropW) / 2;
  const cropY = (canvas.height - cropH) / 2;

  const cropCanvas = document.createElement('canvas');
  cropCanvas.width = cropW;
  cropCanvas.height = cropH;
  const cropCtx = cropCanvas.getContext('2d', { willReadFrequently: true })!;
  cropCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

  const cropData = safeGetImageData(cropCtx, 0, 0, cropW, cropH);
  const { data } = cropData;

  // Sample border ring for background estimation (if garment doesn't fill frame)
  const borderWidth = Math.max(1, Math.round(Math.min(cropW, cropH) * GARMENT_EXTRACTION_CONFIG.borderRingWidth));
  const borderPixels: { r: number; g: number; b: number; lab: { L: number; a: number; b: number } }[] = [];

  for (let y = 0; y < cropH; y++) {
    for (let x = 0; x < cropW; x++) {
      const isBorder = x < borderWidth || x >= cropW - borderWidth || y < borderWidth || y >= cropH - borderWidth;
      if (!isBorder) continue;

      const idx = (y * cropW + x) * 4;
      const a = data[idx + 3];
      if (a < 128) continue;

      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      const lab = rgbToLab(r, g, b);
      borderPixels.push({ r, g, b, lab });
    }
  }

  let backgroundLab: { L: number; a: number; b: number } | null = null;
  if (borderPixels.length > 10) {
    // Check if border is relatively uniform (low variance)
    const avgL = borderPixels.reduce((s, p) => s + p.lab.L, 0) / borderPixels.length;
    const avgA = borderPixels.reduce((s, p) => s + p.lab.a, 0) / borderPixels.length;
    const avgB = borderPixels.reduce((s, p) => s + p.lab.b, 0) / borderPixels.length;
    const varL = borderPixels.reduce((s, p) => s + Math.pow(p.lab.L - avgL, 2), 0) / borderPixels.length;
    const varA = borderPixels.reduce((s, p) => s + Math.pow(p.lab.a - avgA, 2), 0) / borderPixels.length;
    const varB = borderPixels.reduce((s, p) => s + Math.pow(p.lab.b - avgB, 2), 0) / borderPixels.length;

    if (varL < 100 && varA < 25 && varB < 25) {
      backgroundLab = { L: avgL, a: avgA, b: avgB };
    }
  }

  // Collect garment pixels (non-background, non-glare, non-shadow)
  const pixels: { r: number; g: number; b: number; lab: { L: number; a: number; b: number }; weight: number }[] = [];
  const cx = cropW / 2, cy = cropH / 2;
  const maxDist = Math.sqrt(cx * cx + cy * cy);

  for (let y = 0; y < cropH; y++) {
    for (let x = 0; x < cropW; x++) {
      const idx = (y * cropW + x) * 4;
      const a = data[idx + 3];
      if (a < 128) continue;

      const r = data[idx], g = data[idx + 1], b = data[idx + 2];
      const lab = rgbToLab(r, g, b);

      // Glare: L* > 96, chroma < 5
      const chroma = Math.sqrt(lab.a * lab.a + lab.b * lab.b);
      if (lab.L > 244 && chroma < 5) continue; // 0.96 * 255 ≈ 244

      // Deep shadow: L* < 6
      if (lab.L < 6) continue;

      // Background removal via ΔE2000
      if (backgroundLab) {
        const dE = deltaE2000(lab, backgroundLab);
        if (dE < GARMENT_EXTRACTION_CONFIG.deltaEBackgroundThreshold) continue;
      }

      // Center weight
      const dx = x - cx, dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const weight = 1 - 0.5 * (dist / maxDist);

      pixels.push({ r, g, b, lab, weight });
    }
  }

  // Neutral garment fallback (white shirt on white wall, etc.)
  if (pixels.length < 50) {
    // Re-collect with relaxed background removal
    for (let y = 0; y < cropH; y++) {
      for (let x = 0; x < cropW; x++) {
        const idx = (y * cropW + x) * 4;
        const a = data[idx + 3];
        if (a < 128) continue;
        const r = data[idx], g = data[idx + 1], b = data[idx + 2];
        const lab = rgbToLab(r, g, b);
        const chroma = Math.sqrt(lab.a * lab.a + lab.b * lab.b);
        if (lab.L > 244 && chroma < 5) continue;
        if (lab.L < 6) continue;
        const dx = x - cx, dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const weight = 1 - 0.5 * (dist / maxDist);
        pixels.push({ r, g, b, lab, weight });
      }
    }
  }

  if (pixels.length === 0) {
    return {
      dominantColor: '#808080',
      colorName: 'Gray',
      palette: ['#808080'],
      confidence: 0,
      lab: { L: 50, a: 0, b: 0 },
    };
  }

  // K-means++ in LAB with seeded PRNG
  const k = Math.min(GARMENT_EXTRACTION_CONFIG.numClusters, pixels.length);
  const maxIterations = GARMENT_EXTRACTION_CONFIG.iterations;
  const rng = new SeededRandom(GARMENT_EXTRACTION_CONFIG.seedPRNG);

  // Weighted k-means++
  const centroids: { L: number; a: number; b: number }[] = [];
  centroids.push(pixels[rng.nextInt(pixels.length)].lab);

  for (let c = 1; c < k; c++) {
    const distances = pixels.map(p => {
      let minDist = Infinity;
      for (const centroid of centroids) {
        const d = deltaE2000(p.lab, centroid);
        if (d < minDist) minDist = d;
      }
      return minDist * minDist * p.weight;
    });

    const totalDist = distances.reduce((a, b) => a + b, 0);
    let rand = rng.next() * totalDist;
    for (let i = 0; i < pixels.length; i++) {
      rand -= distances[i];
      if (rand <= 0) {
        centroids.push(pixels[i].lab);
        break;
      }
    }
  }

  const assignments = new Array(pixels.length).fill(0);

  for (let iter = 0; iter < maxIterations; iter++) {
    let changed = false;
    for (let i = 0; i < pixels.length; i++) {
      let bestCentroid = 0;
      let bestDist = Infinity;
      for (let c = 0; c < centroids.length; c++) {
        const d = deltaE2000(pixels[i].lab, centroids[c]);
        if (d < bestDist) {
          bestDist = d;
          bestCentroid = c;
        }
      }
      if (assignments[i] !== bestCentroid) {
        assignments[i] = bestCentroid;
        changed = true;
      }
    }
    if (!changed) break;

    const newCentroids: { L: number; a: number; b: number }[] = [];
    const weights = new Array(k).fill(0);

    for (let c = 0; c < k; c++) {
      newCentroids.push({ L: 0, a: 0, b: 0 });
    }

    for (let i = 0; i < pixels.length; i++) {
      const c = assignments[i];
      const w = pixels[i].weight;
      newCentroids[c].L += pixels[i].lab.L * w;
      newCentroids[c].a += pixels[i].lab.a * w;
      newCentroids[c].b += pixels[i].lab.b * w;
      weights[c] += w;
    }

    for (let c = 0; c < k; c++) {
      if (weights[c] > 0) {
        centroids[c] = {
          L: newCentroids[c].L / weights[c],
          a: newCentroids[c].a / weights[c],
          b: newCentroids[c].b / weights[c],
        };
      }
    }
  }

  // Merge clusters under ΔE2000 threshold
  const mergedCentroids: { L: number; a: number; b: number }[] = [];
  const clusterMap = new Array(k).fill(-1);

  for (let c = 0; c < k; c++) {
    if (clusterMap[c] !== -1) continue;
    let mergedL = centroids[c].L, mergedA = centroids[c].a, mergedB = centroids[c].b;

    for (let c2 = c; c2 < k; c2++) {
      if (c2 === c || clusterMap[c2] !== -1) continue;
      if (deltaE2000(centroids[c], centroids[c2]) < GARMENT_EXTRACTION_CONFIG.minColorDistance) {
        clusterMap[c2] = c;
        // Weighted average
        let w1 = 0, w2 = 0;
        for (let i = 0; i < pixels.length; i++) {
          if (assignments[i] === c) w1 += pixels[i].weight;
          if (assignments[i] === c2) w2 += pixels[i].weight;
        }
        mergedL = (mergedL * w1 + centroids[c2].L * w2) / (w1 + w2);
        mergedA = (mergedA * w1 + centroids[c2].a * w2) / (w1 + w2);
        mergedB = (mergedB * w1 + centroids[c2].b * w2) / (w1 + w2);
      }
    }
    clusterMap[c] = mergedCentroids.length;
    mergedCentroids.push({ L: mergedL, a: mergedA, b: mergedB });
  }

  // Remap assignments
  for (let i = 0; i < assignments.length; i++) {
    assignments[i] = clusterMap[assignments[i]];
  }

  const finalK = mergedCentroids.length;

  // Find largest cluster by weighted count
  const clusterWeights = new Array(finalK).fill(0);
  for (let i = 0; i < assignments.length; i++) {
    clusterWeights[assignments[i]] += pixels[i].weight;
  }

  let dominantCluster = 0;
  let maxWeight = 0;
  for (let c = 0; c < finalK; c++) {
    if (clusterWeights[c] > maxWeight) {
      maxWeight = clusterWeights[c];
      dominantCluster = c;
    }
  }

  // Dominant color (weighted average)
  let sumR = 0, sumG = 0, sumB = 0, totalWeight = 0;
  for (let i = 0; i < pixels.length; i++) {
    if (assignments[i] === dominantCluster) {
      const w = pixels[i].weight;
      sumR += pixels[i].r * w;
      sumG += pixels[i].g * w;
      sumB += pixels[i].b * w;
      totalWeight += w;
    }
  }

  const avgR = Math.round(sumR / totalWeight);
  const avgG = Math.round(sumG / totalWeight);
  const avgB = Math.round(sumB / totalWeight);
  const dominantHex = rgbToHex(avgR, avgG, avgB);
  const dominantLab = rgbToLab(avgR, avgG, avgB);

  // Palette from all clusters
  const palette: string[] = [];
  const clusterPalettes: { L: number; a: number; b: number }[] = [];

  for (let c = 0; c < finalK; c++) {
    let sumR = 0, sumG = 0, sumB = 0, totalW = 0;
    for (let i = 0; i < pixels.length; i++) {
      if (assignments[i] === c) {
        const w = pixels[i].weight;
        sumR += pixels[i].r * w;
        sumG += pixels[i].g * w;
        sumB += pixels[i].b * w;
        totalW += w;
      }
    }
    if (totalW > 0) {
      const cr = Math.round(sumR / totalW);
      const cg = Math.round(sumG / totalW);
      const cb = Math.round(sumB / totalW);
      palette.push(rgbToHex(cr, cg, cb));
      clusterPalettes.push(rgbToLab(cr, cg, cb));
    }
  }

  // Secondary color if > 20% weight
  let secondaryColor: string | undefined;
  let secondaryColorName: string | undefined;
  let secondaryLab: { L: number; a: number; b: number } | undefined;

  const totalWeightAll = clusterWeights.reduce((a, b) => a + b, 0);
  for (let c = 0; c < finalK; c++) {
    if (c === dominantCluster) continue;
    if (clusterWeights[c] / totalWeightAll > GARMENT_EXTRACTION_CONFIG.minClusterWeight) {
      secondaryColor = palette[c];
      secondaryColorName = getColorName(secondaryColor);
      secondaryLab = clusterPalettes[c];
      break;
    }
  }

  const confidence = maxWeight / totalWeightAll;

  return {
    dominantColor: dominantHex,
    colorName: getColorName(dominantHex),
    secondaryColor,
    secondaryColorName,
    palette,
    confidence,
    lab: dominantLab,
    secondaryLab,
  };
}

// ---- Color Harmony Matching ----
export interface HarmonyMatch {
  type: string;
  name: string;
  score: number;
  targetColor: string;
  targetColorName: string;
  description: string;
}

export function getHarmonyMatches(
  sourceColor: string,
  skinUndertone?: 'cool' | 'warm' | 'neutral' | 'olive'
): HarmonyMatch[] {
  const rgb = hexToRgb(sourceColor);
  if (!rgb) return [];
  const sourceLab = rgbToLab(rgb.r, rgb.g, rgb.b);
  const sourceHue = Math.atan2(sourceLab.b, sourceLab.a) * 180 / Math.PI;
  const normalizedHue = (sourceHue + 360) % 360;

  const matches: HarmonyMatch[] = [];

  // Complementary (opposite on color wheel)
  const compHue = (normalizedHue + 180) % 360;
  const compLab = { L: sourceLab.L, a: Math.cos(compHue * Math.PI / 180) * 50, b: Math.sin(compHue * Math.PI / 180) * 50 };
  const compRgb = labToRgb(compLab.L, compLab.a, compLab.b);
  const compHex = rgbToHex(compRgb.r, compRgb.g, compRgb.b);
  matches.push({
    type: 'complementary',
    name: 'Complementary',
    score: 1.0,
    targetColor: compHex,
    targetColorName: getColorName(compHex),
    description: 'Opposite on color wheel - high contrast, vibrant',
  });

  // Analogous (adjacent on color wheel)
  for (const offset of [-30, 30]) {
    const analogHue = (normalizedHue + offset + 360) % 360;
    const analogLab = { L: sourceLab.L, a: Math.cos(analogHue * Math.PI / 180) * 50, b: Math.sin(analogHue * Math.PI / 180) * 50 };
    const analogRgb = labToRgb(analogLab.L, analogLab.a, analogLab.b);
    const analogHex = rgbToHex(analogRgb.r, analogRgb.g, analogRgb.b);
    matches.push({
      type: 'analogous',
      name: 'Analogous',
      score: 0.9,
      targetColor: analogHex,
      targetColorName: getColorName(analogHex),
      description: 'Adjacent on color wheel - harmonious, serene',
    });
  }

  // Triadic (three evenly spaced)
  for (const offset of [120, 240]) {
    const triadHue = (normalizedHue + offset) % 360;
    const triadLab = { L: sourceLab.L, a: Math.cos(triadHue * Math.PI / 180) * 50, b: Math.sin(triadHue * Math.PI / 180) * 50 };
    const triadRgb = labToRgb(triadLab.L, triadLab.a, triadLab.b);
    const triadHex = rgbToHex(triadRgb.r, triadRgb.g, triadRgb.b);
    matches.push({
      type: 'triadic',
      name: 'Triadic',
      score: 0.85,
      targetColor: triadHex,
      targetColorName: getColorName(triadHex),
      description: 'Three evenly spaced colors - balanced, dynamic',
    });
  }

  // Monochrome (same hue, different values)
  for (const lOffset of [-30, -15, 15, 30]) {
    const monoLab = { L: Math.max(10, Math.min(90, sourceLab.L + lOffset)), a: sourceLab.a, b: sourceLab.b };
    const monoRgb = labToRgb(monoLab.L, monoLab.a, monoLab.b);
    const monoHex = rgbToHex(monoRgb.r, monoRgb.g, monoRgb.b);
    matches.push({
      type: 'monochrome',
      name: 'Monochrome',
      score: 0.8,
      targetColor: monoHex,
      targetColorName: getColorName(monoHex),
      description: 'Same hue, different values - sophisticated, elongating',
    });
  }

  // Earth Tone Contrast (warm neutrals with depth)
  const earthTones = ['#C68958', '#E8B45B', '#F4E4BC', '#FFFFF0', '#5D3A2B', '#8B4513', '#C19A6B', '#D2B48C'];
  for (const earthHex of earthTones) {
    const rgbVal = hexToRgb(earthHex);
    if (!rgbVal) continue;
    const earthLab = rgbToLab(rgbVal.r, rgbVal.g, rgbVal.b);
    const de = deltaE2000(sourceLab, earthLab);
    if (de > 20 && de < 60) { // Good contrast but not too extreme
      matches.push({
        type: 'earth-tone',
        name: 'Earth Tone Contrast',
        score: 0.95,
        targetColor: earthHex,
        targetColorName: getColorName(earthHex),
        description: 'Warm neutrals with depth - natural, grounded',
      });
    }
  }

  // Neutral Pairing (versatile neutrals)
  const neutrals = ['#1A1A1A', '#36454F', '#808080', '#C0C0C0', '#FFFFFF', '#F5F5F5'];
  for (const neutralHex of neutrals) {
    const rgbVal = hexToRgb(neutralHex);
    if (!rgbVal) continue;
    const neutralLab = rgbToLab(rgbVal.r, rgbVal.g, rgbVal.b);
    const de = deltaE2000(sourceLab, neutralLab);
    if (de > 15) {
      matches.push({
        type: 'neutral',
        name: 'Neutral Pairing',
        score: 0.75,
        targetColor: neutralHex,
        targetColorName: getColorName(neutralHex),
        description: 'Versatile neutrals - goes with everything',
      });
    }
  }

  // Sort by score descending and deduplicate by targetColor
  const unique = new Map<string, HarmonyMatch>();
  for (const match of matches.sort((a, b) => b.score - a.score)) {
    if (!unique.has(match.targetColor.toUpperCase())) {
      unique.set(match.targetColor.toUpperCase(), match);
    }
  }

  // Filter by skin undertone if provided (boost scores for harmonious combinations)
  let result = Array.from(unique.values());
  if (skinUndertone) {
    result = result.map(match => {
      const rgbVal = hexToRgb(match.targetColor);
      if (!rgbVal) return match;
      const matchLab = rgbToLab(rgbVal.r, rgbVal.g, rgbVal.b);
      const matchHue = (Math.atan2(matchLab.b, matchLab.a) * 180 / Math.PI + 360) % 360;
      let boost = 0;
      if (skinUndertone === 'cool' && (matchHue >= 200 || matchHue <= 20)) boost = 0.05;
      if (skinUndertone === 'warm' && matchHue >= 20 && matchHue <= 70) boost = 0.05;
      if (skinUndertone === 'olive' && matchHue >= 70 && matchHue <= 160) boost = 0.05;
      if (skinUndertone === 'neutral') boost = 0.02;
      return { ...match, score: Math.min(1, match.score + boost) };
    });
  }

  return result.sort((a, b) => b.score - a.score).slice(0, 10);
}

export async function generateThumbnail(
  imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement,
  maxSize = 200
): Promise<string> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  // Use shared resolver for safe image handling
  const { element, width: sourceWidth, height: sourceHeight } = await resolveToDrawable(imageElement);

  const scale = Math.min(maxSize / sourceWidth, maxSize / sourceHeight, 1);
  canvas.width = Math.round(sourceWidth * scale);
  canvas.height = Math.round(sourceHeight * scale);

  ctx.drawImage(element, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL('image/jpeg', 0.8);
}