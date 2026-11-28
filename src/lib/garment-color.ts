import { GARMENT_EXTRACTION_CONFIG, INDIAN_COLOR_NAMES } from '@/lib/constants';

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

// ---- Color Space Helpers ----
function srgbToLinear(c: number): number {
  c = c / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c: number): number {
  return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055;
}

export function rgbToLab(r: number, g: number, b: number): { L: number; a: number; b: number } {
  let rLin = srgbToLinear(r);
  let gLin = srgbToLinear(g);
  let bLin = srgbToLinear(b);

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

function labToRgb(L: number, a: number, b: number): { r: number; g: number; b: number } {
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

  let rLin = X * 3.2404542 + Y * -1.5371385 + Z * -0.4985314;
  let gLin = X * -0.9692660 + Y * 1.8760108 + Z * 0.0415560;
  let bLin = X * 0.0556434 + Y * -0.2040259 + Z * 1.0572252;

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
function deltaE2000(lab1: { L: number; a: number; b: number }, lab2: { L: number; a: number; b: number }): number {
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
class SeededRandom {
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

function getColorName(hex: string): string {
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

// ---- Main Extraction ----
export async function extractGarmentColor(
  imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement,
  category: 'top' | 'bottom' | 'layer' | 'footwear'
): Promise<ExtractedGarmentColor> {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;

  let sourceWidth: number, sourceHeight: number;
  if (imageElement instanceof HTMLVideoElement) {
    sourceWidth = imageElement.videoWidth;
    sourceHeight = imageElement.videoHeight;
  } else if (imageElement instanceof HTMLImageElement) {
    sourceWidth = imageElement.naturalWidth;
    sourceHeight = imageElement.naturalHeight;
  } else {
    sourceWidth = imageElement.width;
    sourceHeight = imageElement.height;
  }

  const sampleSize = GARMENT_EXTRACTION_CONFIG.sampleSize;
  const scale = Math.min(sampleSize / sourceWidth, sampleSize / sourceHeight);
  canvas.width = Math.round(sourceWidth * scale);
  canvas.height = Math.round(sourceHeight * scale);
  ctx.drawImage(imageElement, 0, 0, canvas.width, canvas.height);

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

  const cropData = cropCtx.getImageData(0, 0, cropW, cropH);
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

  let assignments = new Array(pixels.length).fill(0);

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
    let mergedWeight = 0;
    let count = 0;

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

export function generateThumbnail(
  imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement,
  maxSize = 200
): string {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  let sourceWidth: number, sourceHeight: number;
  if (imageElement instanceof HTMLVideoElement) {
    sourceWidth = imageElement.videoWidth;
    sourceHeight = imageElement.videoHeight;
  } else if (imageElement instanceof HTMLImageElement) {
    sourceWidth = imageElement.naturalWidth;
    sourceHeight = imageElement.naturalHeight;
  } else {
    sourceWidth = imageElement.width;
    sourceHeight = imageElement.height;
  }

  const scale = Math.min(maxSize / sourceWidth, maxSize / sourceHeight, 1);
  canvas.width = Math.round(sourceWidth * scale);
  canvas.height = Math.round(sourceHeight * scale);

  ctx.drawImage(imageElement, 0, 0, canvas.width, canvas.height);

  return canvas.toDataURL('image/jpeg', 0.8);
}