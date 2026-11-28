import { GARMENT_EXTRACTION_CONFIG } from '@/lib/constants';

export interface ExtractedGarmentColor {
  dominantColor: string;
  colorName: string;
  palette: string[];
  confidence: number;
}

function rgbToLab(r: number, g: number, b: number): { L: number; a: number; b: number } {
  const toLinear = (c: number) => {
    c = c / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  };

  let rLin = toLinear(r);
  let gLin = toLinear(g);
  let bLin = toLinear(b);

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

function labDistance(lab1: { L: number; a: number; b: number }, lab2: { L: number; a: number; b: number }): number {
  return Math.sqrt(
    Math.pow(lab1.L - lab2.L, 2) +
    Math.pow(lab1.a - lab2.a, 2) +
    Math.pow(lab1.b - lab2.b, 2)
  );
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

function getColorName(hex: string): string {
  const colorNames: Record<string, string> = {
    '#FFFFFF': 'White',
    '#000000': 'Black',
    '#FF0000': 'Red',
    '#00FF00': 'Lime',
    '#0000FF': 'Blue',
    '#FFFF00': 'Yellow',
    '#FF00FF': 'Magenta',
    '#00FFFF': 'Cyan',
    '#800000': 'Maroon',
    '#008000': 'Green',
    '#000080': 'Navy',
    '#808000': 'Olive',
    '#800080': 'Purple',
    '#008080': 'Teal',
    '#C0C0C0': 'Silver',
    '#808080': 'Gray',
    '#FFA500': 'Orange',
    '#FFC0CB': 'Pink',
    '#A52A2A': 'Brown',
    '#FFFFF0': 'Ivory',
    '#F5F5DC': 'Beige',
    '#D2B48C': 'Tan',
    '#DEB887': 'Burlywood',
    '#BC8F8F': 'Rosy Brown',
    '#F4E4BC': 'Sand',
    '#E8B45B': 'Honey',
    '#C68958': 'Caramel',
    '#5D3A2B': 'Espresso',
    '#1B2A4A': 'Navy',
    '#36454F': 'Charcoal',
    '#6B8E23': 'Olive Green',
    '#800020': 'Burgundy',
    '#FFDB58': 'Mustard Yellow',
    '#A8D0E6': 'Light Blue',
    '#C3B091': 'Khaki',
    '#DCC896': 'Beige',
    '#1A1A1A': 'Black',
    '#C19A6B': 'Camel',
    '#4A6FA5': 'Denim Blue',
    '#8B4513': 'Saddle Brown',
  };

  // Find closest named color
  const targetRgb = hexToRgb(hex);
  if (!targetRgb) return 'Custom';

  let minDist = Infinity;
  let closestName = 'Custom';

  for (const [namedHex, name] of Object.entries(colorNames)) {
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

function isBackgroundColor(r: number, g: number, b: number): boolean {
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const normalizedLum = luminance / 255;
  return normalizedLum > GARMENT_EXTRACTION_CONFIG.backgroundColorThreshold || normalizedLum < (1 - GARMENT_EXTRACTION_CONFIG.backgroundColorThreshold);
}

export async function extractGarmentColor(
  imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement,
  category: 'top' | 'bottom' | 'layer' | 'footwear'
): Promise<ExtractedGarmentColor> {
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

  // Resize for faster processing
  const sampleSize = GARMENT_EXTRACTION_CONFIG.sampleSize;
  const scale = Math.min(sampleSize / sourceWidth, sampleSize / sourceHeight);
  canvas.width = Math.round(sourceWidth * scale);
  canvas.height = Math.round(sourceHeight * scale);

  ctx.drawImage(imageElement, 0, 0, canvas.width, canvas.height);

  // Center crop to focus on garment
  const cropRatio = GARMENT_EXTRACTION_CONFIG.centerCropRatio;
  const cropW = Math.round(canvas.width * cropRatio);
  const cropH = Math.round(canvas.height * cropRatio);
  const cropX = (canvas.width - cropW) / 2;
  const cropY = (canvas.height - cropH) / 2;

  const cropCanvas = document.createElement('canvas');
  cropCanvas.width = cropW;
  cropCanvas.height = cropH;
  const cropCtx = cropCanvas.getContext('2d')!;
  cropCtx.drawImage(canvas, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);

  // Get pixel data from cropped region
  const { data } = cropCtx.getImageData(0, 0, cropW, cropH);

  // Collect valid pixels (filter background)
  const pixels: { r: number; g: number; b: number; lab: { L: number; a: number; b: number } }[] = [];

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const alpha = data[i + 3];

    if (alpha < 128) continue; // Skip transparent
    if (isBackgroundColor(r, g, b)) continue; // Skip background

    const lab = rgbToLab(r, g, b);
    pixels.push({ r, g, b, lab });
  }

  if (pixels.length === 0) {
    // Fallback: use average of all non-transparent pixels
    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3];
      if (alpha < 128) continue;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      const lab = rgbToLab(r, g, b);
      pixels.push({ r, g, b, lab });
    }
  }

  if (pixels.length === 0) {
    return {
      dominantColor: '#808080',
      colorName: 'Gray',
      palette: ['#808080'],
      confidence: 0,
    };
  }

  // K-means clustering in LAB space
  const k = Math.min(GARMENT_EXTRACTION_CONFIG.numClusters, pixels.length);
  const maxIterations = GARMENT_EXTRACTION_CONFIG.iterations;

  // Initialize centroids using k-means++
  const centroids: { L: number; a: number; b: number }[] = [];
  centroids.push(pixels[Math.floor(Math.random() * pixels.length)].lab);

  for (let c = 1; c < k; c++) {
    const distances = pixels.map(p => {
      let minDist = Infinity;
      for (const centroid of centroids) {
        const d = labDistance(p.lab, centroid);
        if (d < minDist) minDist = d;
      }
      return minDist;
    });

    const totalDist = distances.reduce((a, b) => a + b, 0);
    let rand = Math.random() * totalDist;
    for (let i = 0; i < pixels.length; i++) {
      rand -= distances[i];
      if (rand <= 0) {
        centroids.push(pixels[i].lab);
        break;
      }
    }
  }

  // K-means iterations
  let assignments = new Array(pixels.length).fill(0);

  for (let iter = 0; iter < maxIterations; iter++) {
    // Assign pixels to nearest centroid
    let changed = false;
    for (let i = 0; i < pixels.length; i++) {
      let bestCentroid = 0;
      let bestDist = Infinity;
      for (let c = 0; c < centroids.length; c++) {
        const d = labDistance(pixels[i].lab, centroids[c]);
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

    // Update centroids
    const newCentroids: { L: number; a: number; b: number }[] = [];
    const counts = new Array(k).fill(0);

    for (let c = 0; c < k; c++) {
      newCentroids.push({ L: 0, a: 0, b: 0 });
    }

    for (let i = 0; i < pixels.length; i++) {
      const c = assignments[i];
      newCentroids[c].L += pixels[i].lab.L;
      newCentroids[c].a += pixels[i].lab.a;
      newCentroids[c].b += pixels[i].lab.b;
      counts[c]++;
    }

    for (let c = 0; c < k; c++) {
      if (counts[c] > 0) {
        centroids[c] = {
          L: newCentroids[c].L / counts[c],
          a: newCentroids[c].a / counts[c],
          b: newCentroids[c].b / counts[c],
        };
      }
    }
  }

  // Find largest cluster (dominant color)
  const clusterSizes = new Array(k).fill(0);
  for (const assignment of assignments) {
    clusterSizes[assignment]++;
  }

  let dominantCluster = 0;
  let maxSize = 0;
  for (let c = 0; c < k; c++) {
    if (clusterSizes[c] > maxSize) {
      maxSize = clusterSizes[c];
      dominantCluster = c;
    }
  }

  // Get average color of dominant cluster
  let sumR = 0, sumG = 0, sumB = 0;
  let dominantCount = 0;

  for (let i = 0; i < pixels.length; i++) {
    if (assignments[i] === dominantCluster) {
      sumR += pixels[i].r;
      sumG += pixels[i].g;
      sumB += pixels[i].b;
      dominantCount++;
    }
  }

  const avgR = Math.round(sumR / dominantCount);
  const avgG = Math.round(sumG / dominantCount);
  const avgB = Math.round(sumB / dominantCount);
  const dominantHex = rgbToHex(avgR, avgG, avgB);

  // Get palette from all clusters
  const palette: string[] = [];
  for (let c = 0; c < k; c++) {
    let sumR = 0, sumG = 0, sumB = 0, count = 0;
    for (let i = 0; i < pixels.length; i++) {
      if (assignments[i] === c) {
        sumR += pixels[i].r;
        sumG += pixels[i].g;
        sumB += pixels[i].b;
        count++;
      }
    }
    if (count > 0) {
      palette.push(rgbToHex(Math.round(sumR / count), Math.round(sumG / count), Math.round(sumB / count)));
    }
  }

  const confidence = dominantCount / pixels.length;

  return {
    dominantColor: dominantHex,
    colorName: getColorName(dominantHex),
    palette,
    confidence,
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