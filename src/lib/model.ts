import type { SkinDepth, Undertone, ContrastLevel } from '@/types';
import type { FaceDetectionResult } from '@/lib/face-detection';
import type { InferenceSession } from 'onnxruntime-web';
import {
  MODEL_CONFIG,
  ITA_THRESHOLDS,
  HUE_THRESHOLDS,
  CONTRAST_THRESHOLDS,
  QUALITY_GATES,
} from '@/lib/constants';
import { getFaceEllipse, pointInEllipse } from '@/lib/face-detection';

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

let modelPromise: Promise<{
  model: InferenceSession;
  backend: 'webgpu' | 'wasm';
  loadTime: number;
}> | null = null;

let session: InferenceSession | null = null;

// ---- Shared Image Loader Helper ----
/**
 * Resolves any image source to a drawable CanvasImageSource with dimensions.
 * Handles: data URLs, blob URLs, /samples/... paths, HTMLImageElement, HTMLCanvasElement, HTMLVideoElement, ImageBitmap, ImageData
 */
export async function resolveToDrawable(
  source: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement | ImageBitmap | ImageData | string
): Promise<{ element: CanvasImageSource; width: number; height: number }> {
  // String sources (data URL, blob URL, relative path)
  if (typeof source === 'string') {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = source;
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`Failed to load image: ${source}`));
    });
    // Decode for better performance (optional, may fail in some browsers)
    try {
      await img.decode();
    } catch {
      // Ignore decode errors
    }
    if (img.naturalWidth === 0 || img.naturalHeight === 0) {
      throw new Error('Image has zero dimensions');
    }
    return { element: img, width: img.naturalWidth, height: img.naturalHeight };
  }

  // HTMLImageElement - wait for complete if needed
  if (source instanceof HTMLImageElement) {
    if (!source.complete || source.naturalWidth === 0) {
      await new Promise<void>((resolve, reject) => {
        source.onload = () => resolve();
        source.onerror = () => reject(new Error('Image failed to load'));
        // If already loaded but not complete (edge case)
        if (source.complete) resolve();
      });
    }
    // Handle SVG images that may not have naturalWidth/naturalHeight set
    const width = source.naturalWidth || source.width || 512;
    const height = source.naturalHeight || source.height || 512;
    if (width === 0 || height === 0) {
      throw new Error('Image has zero dimensions');
    }
    return { element: source, width, height };
  }

  // HTMLCanvasElement
  if (source instanceof HTMLCanvasElement) {
    return { element: source, width: source.width, height: source.height };
  }

  // HTMLVideoElement
  if (source instanceof HTMLVideoElement) {
    return { element: source, width: source.videoWidth, height: source.videoHeight };
  }

  // ImageBitmap
  if (typeof ImageBitmap !== 'undefined' && source instanceof ImageBitmap) {
    return { element: source, width: source.width, height: source.height };
  }

  // ImageData - draw to temporary canvas
  if (source instanceof ImageData) {
    const canvas = document.createElement('canvas');
    canvas.width = source.width;
    canvas.height = source.height;
    const ctx = canvas.getContext('2d')!;
    ctx.putImageData(source, 0, 0);
    return { element: canvas, width: canvas.width, height: canvas.height };
  }

  throw new Error('Unsupported image source type');
}

async function checkModelExists(): Promise<boolean> {
  try {
    // Use Range request to check file size without downloading entire file
    const response = await fetch(MODEL_CONFIG.modelPath, {
      method: 'GET',
      headers: { 'Range': 'bytes=0-1023' }, // First 1KB
      cache: 'no-cache'
    });
    if (!response.ok && response.status !== 206) return false;

    // Check if it's a real ONNX file by reading first few bytes
    // Real ONNX files start with "ONNX" magic bytes or have protobuf structure
    const buffer = await response.arrayBuffer();
    const bytes = new Uint8Array(buffer);

    // Check for placeholder text (starts with "# Placeholder")
    const text = new TextDecoder().decode(bytes.slice(0, Math.min(50, bytes.length)));
    if (text.trim().startsWith('# Placeholder') || text.trim().startsWith('#')) {
      console.warn('ONNX model is a placeholder file, using pixel-based analysis');
      return false;
    }

    // Check minimum size for a real model (at least 50KB)
    const contentLength = response.headers.get('content-length');
    if (contentLength) {
      const size = parseInt(contentLength, 10);
      if (size < 50000) {
        console.warn('ONNX model file too small:', size, 'bytes');
        return false;
      }
    }

    // Also verify content-type
    const contentType = response.headers.get('content-type');
    if (contentType && !contentType.includes('octet-stream') && !contentType.includes('onnx')) {
      console.warn('ONNX model has unexpected content-type:', contentType);
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

async function getOnnxRuntime() {
  if (typeof window === 'undefined') {
    throw new Error('ONNX Runtime can only run in browser');
  }
  const ort = await import('onnxruntime-web');

  // Configure to use smaller WASM file (non-jsep version, 14.2MB vs 28.2MB)
  // This must be done before creating any InferenceSession
  ort.env.wasm.wasmPaths = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/';

  return ort;
}

export async function loadModel(): Promise<{
  model: InferenceSession;
  backend: 'webgpu' | 'wasm';
  loadTime: number;
}> {
  if (modelPromise) return modelPromise;

  const modelExists = await checkModelExists();
  if (!modelExists) {
    throw new Error('ONNX model not found - using pixel-based analysis');
  }

  modelPromise = (async () => {
    const startTime = performance.now();
    const ort = await getOnnxRuntime();

    let backend: 'webgpu' | 'wasm' = 'wasm';
    try {
      session = await ort.InferenceSession.create(MODEL_CONFIG.modelPath, {
        executionProviders: ['webgpu'],
        graphOptimizationLevel: 'all',
      });
      backend = 'webgpu';
    } catch (webgpuError) {
      console.warn('WebGPU not available, falling back to WASM:', webgpuError);
      session = await ort.InferenceSession.create(MODEL_CONFIG.modelPath, {
        executionProviders: ['wasm'],
        graphOptimizationLevel: 'all',
      });
      backend = 'wasm';
    }

    const loadTime = performance.now() - startTime;
    return { model: session, backend, loadTime };
  })();

  return modelPromise;
}

export async function preprocessImage(
  imageData: ImageData | HTMLCanvasElement | HTMLImageElement,
  targetSize = MODEL_CONFIG.inputSize
): Promise<Float32Array> {
  let canvas: HTMLCanvasElement;

  if (imageData instanceof HTMLCanvasElement) {
    canvas = imageData;
  } else if (imageData instanceof HTMLImageElement) {
    canvas = document.createElement('canvas');
    canvas.width = imageData.width;
    canvas.height = imageData.height;
    canvas.getContext('2d')!.drawImage(imageData, 0, 0);
  } else {
    canvas = document.createElement('canvas');
    canvas.width = imageData.width;
    canvas.height = imageData.height;
    canvas.getContext('2d')!.putImageData(imageData, 0, 0);
  }

  const resizedCanvas = document.createElement('canvas');
  resizedCanvas.width = targetSize;
  resizedCanvas.height = targetSize;
  const ctx = resizedCanvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(canvas, 0, 0, targetSize, targetSize);

  const { data } = safeGetImageData(ctx, 0, 0, targetSize, targetSize);
  const floatData = new Float32Array(1 * 3 * targetSize * targetSize);

  for (let i = 0; i < data.length; i += 4) {
    const idx = (i / 4);
    floatData[idx] = data[i] / 255;
    floatData[idx + targetSize * targetSize] = data[i + 1] / 255;
    floatData[idx + 2 * targetSize * targetSize] = data[i + 2] / 255;
  }

  return floatData;
}

export async function runInference(
  session: InferenceSession,
  inputTensor: Float32Array
): Promise<{ scores: Record<SkinDepth, number>; predictedClass: SkinDepth; confidence: number }> {
  const inputName = session.inputNames[0];
  const outputName = session.outputNames[0];

  const ort = await getOnnxRuntime();
  const tensor = new ort.Tensor('float32', inputTensor, [1, 3, MODEL_CONFIG.inputSize, MODEL_CONFIG.inputSize]);

  const feeds = { [inputName]: tensor };
  const results = await session.run(feeds);
  const output = results[outputName];
  const logits = output.data as Float32Array;

  const maxLogit = Math.max(...logits);
  const expLogits = Array.from(logits).map(v => Math.exp(v - maxLogit));
  const sumExp = expLogits.reduce((a, b) => a + b, 0);
  const probabilities = expLogits.map(v => v / sumExp);

  const labels = MODEL_CONFIG.labels;
  const scores: Record<SkinDepth, number> = {} as Record<SkinDepth, number>;

  labels.forEach((label, i) => {
    scores[label] = probabilities[i];
  });

  const predictedIndex = probabilities.indexOf(Math.max(...probabilities));
  const predictedClass = labels[predictedIndex] as SkinDepth;
  const confidence = probabilities[predictedIndex];

  return { scores, predictedClass, confidence };
}

// ---- Color Space Conversions ----

function srgbToLinear(c: number): number {
  c = c / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgb(c: number): number {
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
  if (chroma < 2) return false; // reject near-neutral specular highlights

  return true;
}

// ---- Seeded PRNG for deterministic k-means ----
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

// ---- Gray-World White Balance (proper) ----
function computeWhiteBalanceGains(
  imageData: ImageData,
  faceBox?: FaceDetectionResult
): { r: number; g: number; b: number; faceCoverage: number } {
  const { data, width, height } = imageData;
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

      // Trim saturated and near-black pixels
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

  // Clamp gains
  rGain = Math.max(QUALITY_GATES.minWBGain, Math.min(QUALITY_GATES.maxWBGain, rGain));
  gGain = Math.max(QUALITY_GATES.minWBGain, Math.min(QUALITY_GATES.maxWBGain, gGain));
  bGain = Math.max(QUALITY_GATES.minWBGain, Math.min(QUALITY_GATES.maxWBGain, bGain));

  const faceCoverage = facePixelCount / count;

  return { r: rGain, g: gGain, b: bGain, faceCoverage };
}

function applyWhiteBalance(
  imageData: ImageData,
  gains: { r: number; g: number; b: number },
  faceCoverage: number
): ImageData {
  // If face covers > 60% of frame, blend WB correction down to avoid neutralizing skin
  const blendFactor = faceCoverage > QUALITY_GATES.faceCoverageMax
    ? 1 - (faceCoverage - QUALITY_GATES.faceCoverageMax) / (1 - QUALITY_GATES.faceCoverageMax)
    : 1;
  const rGain = 1 + (gains.r - 1) * blendFactor;
  const gGain = 1 + (gains.g - 1) * blendFactor;
  const bGain = 1 + (gains.b - 1) * blendFactor;

  const { data, width, height } = imageData;
  const out = new ImageData(width, height);
  for (let i = 0; i < data.length; i += 4) {
    out.data[i] = Math.min(255, Math.max(0, data[i] * rGain));
    out.data[i + 1] = Math.min(255, Math.max(0, data[i + 1] * gGain));
    out.data[i + 2] = Math.min(255, Math.max(0, data[i + 2] * bGain));
    out.data[i + 3] = data[i + 3];
  }
  return out;
}

// ---- Blur detection (Laplacian variance) ----
function computeBlurVariance(imageData: ImageData): number {
  const { data, width, height } = imageData;
  // Convert to grayscale
  const gray = new Float32Array(width * height);
  for (let i = 0, j = 0; i < data.length; i += 4, j++) {
    gray[j] = 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2];
  }

  // Laplacian kernel: [[0,1,0],[1,-4,1],[0,1,0]]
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
function computeClippingRatio(imageData: ImageData): number {
  const { data } = imageData;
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

// ---- Robust skin sampling ----
async function sampleSkinPixelsRobust(
  imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement,
  faceBox?: FaceDetectionResult
): Promise<{
  medianL: number;
  medianA: number;
  medianB: number;
  featureL: number;
  skinPixelCount: number;
  ita: number;
  hueAngle: number;
} | null> {
  // Use shared resolver to handle all image source types safely
  const { element, width: sourceWidth, height: sourceHeight } = await resolveToDrawable(imageElement);

  // Defensive: validate dimensions and element
  if (!sourceWidth || !sourceHeight || sourceWidth <= 0 || sourceHeight <= 0) {
    console.warn('[sampleSkinPixelsRobust] Invalid source dimensions:', { sourceWidth, sourceHeight });
    return null;
  }

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;

  canvas.width = sourceWidth;
  canvas.height = sourceHeight;

  // Defensive: ensure element is drawable
  if (!element || (element instanceof HTMLImageElement && (!element.complete || element.naturalWidth === 0)) ||
      (element instanceof HTMLVideoElement && (element.videoWidth === 0 || element.readyState < 2))) {
    console.warn('[sampleSkinPixelsRobust] Element not ready for drawing:', element);
    return null;
  }

  ctx.drawImage(element, 0, 0, sourceWidth, sourceHeight);

  const imageData = safeGetImageData(ctx, 0, 0, sourceWidth, sourceHeight);

  // Compute WB gains from whole frame
  const wb = computeWhiteBalanceGains(imageData, faceBox);
  const correctedData = applyWhiteBalance(imageData, wb, wb.faceCoverage);
  ctx.putImageData(correctedData, 0, 0);

  // Get corrected pixel data
  const { data } = safeGetImageData(ctx, 0, 0, sourceWidth, sourceHeight);

  const ellipse = faceBox ? getFaceEllipse(faceBox) : {
    cx: sourceWidth / 2,
    cy: sourceHeight / 2,
    rx: Math.min(sourceWidth, sourceHeight) * 0.3,
    ry: Math.min(sourceWidth, sourceHeight) * 0.35,
  };

  const step = Math.max(1, Math.floor(Math.min(ellipse.rx, ellipse.ry) / 30));
  const skinPixels: { L: number; a: number; b: number; y: number }[] = [];
  const allFaceL: number[] = [];

  for (let y = Math.max(0, Math.floor(ellipse.cy - ellipse.ry));
       y < Math.min(sourceHeight, Math.ceil(ellipse.cy + ellipse.ry));
       y += step) {
    const rowOffset = y * sourceWidth;
    for (let x = Math.max(0, Math.floor(ellipse.cx - ellipse.rx));
         x < Math.min(sourceWidth, Math.ceil(ellipse.cx + ellipse.rx));
         x += step) {
      if (!pointInEllipse(x, y, ellipse)) continue;

      const idx = (rowOffset + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      if (a < 128) continue;

      const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      allFaceL.push(lum);

      if (isSkinPixelYCbCrLab(r, g, b)) {
        const lab = rgbToLab(r, g, b);
        skinPixels.push({ L: lab.L, a: lab.a, b: lab.b, y: y });
      }
    }
  }

  // Relax thresholds if too few skin pixels
  const finalSkinPixels = skinPixels;
  if (skinPixels.length < QUALITY_GATES.minSkinPixels) {
    // Second pass with relaxed YCbCr bounds
    for (let y = Math.max(0, Math.floor(ellipse.cy - ellipse.ry));
         y < Math.min(sourceHeight, Math.ceil(ellipse.cy + ellipse.ry));
         y += step) {
      const rowOffset = y * sourceWidth;
      for (let x = Math.max(0, Math.floor(ellipse.cx - ellipse.rx));
           x < Math.min(sourceWidth, Math.ceil(ellipse.cx + ellipse.rx));
           x += step) {
        if (!pointInEllipse(x, y, ellipse)) continue;
        const idx = (rowOffset + x) * 4;
        const r = data[idx], g = data[idx + 1], b = data[idx + 2], a = data[idx + 3];
        if (a < 128) continue;

        const { y: ycbcr, cb, cr } = rgbToYCbCr(r, g, b);
        if (ycbcr >= 30 && ycbcr <= 240 && cb >= 70 && cb <= 135 && cr >= 125 && cr <= 180) {
          const lab = rgbToLab(r, g, b);
          if (lab.L >= 12 && lab.L <= 97) {
            finalSkinPixels.push({ L: lab.L, a: lab.a, b: lab.b, y: y });
          }
        }
      }
    }
  }

  if (finalSkinPixels.length < QUALITY_GATES.minSkinPixels) {
    return null;
  }

  // Sort by L* for trimming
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
export function classifyFromLab(params: {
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
  palette: {
    primary: string[];
    secondary: string[];
    neutrals: string[];
    glow: string[];
    avoid: string[];
    all: string[];
  };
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

  const depthLabels = [...MODEL_CONFIG.labels] as SkinDepth[];
  let maxDepth: SkinDepth = depthLabels[0];
  for (const d of depthLabels) if (depthScores[d] > depthScores[maxDepth]) maxDepth = d;

  // Undertone via hue angle - check olive FIRST (most specific), then cool, neutral, warm
  const undertoneScores: Record<Undertone, number> = { cool: 0, warm: 0, neutral: 0, olive: 0 };
  const h = (hueAngle + 360) % 360;

  // Olive: greenish cast (hue 70-160°) AND low a* (<= 11)
  // Check first to avoid misclassifying cool tones
  const isOlive = h >= HUE_THRESHOLDS.oliveMinHue && h <= 160 && medianA <= HUE_THRESHOLDS.oliveMaxA;

  if (isOlive) {
    undertoneScores.olive = 1;
    undertoneScores.warm = 0.3;  // Olive is warm-adjacent
  } else {
    // Cool: blue/pink undertones - hue near 0° (330-360°) OR low positive (0-20°)
    // In CIELAB: cool = positive a* (red), negative b* (blue) → hue ~330-360°
    const isCool = h < HUE_THRESHOLDS.coolMax || h >= 330;

    if (isCool) {
      undertoneScores.cool = 1;
    } else if (h < HUE_THRESHOLDS.warmMin) {
      // Neutral: transition zone (20-20° = boundary)
      undertoneScores.neutral = 1;
    } else if (h < HUE_THRESHOLDS.warmMax) {
      // Warm: yellow/golden undertones (20-68°)
      undertoneScores.warm = 1;
    } else {
      // Between warm and olive (68-68° = boundary)
      undertoneScores.neutral = 1;
    }
  }

  // Soft boundaries (only apply when not olive)
  if (!isOlive) {
    // Cool boundary at coolMax (20°) and wraparound (330°)
    if (h >= HUE_THRESHOLDS.coolMax - 3 && h < HUE_THRESHOLDS.coolMax + 3) { undertoneScores.neutral += 0.3; undertoneScores.cool = 0.7; }
    if (h >= 327 && h < 333) { undertoneScores.neutral += 0.3; undertoneScores.cool = 0.7; }
    // Warm/olive boundary at warmMax/oliveMin (68°)
    if (h >= HUE_THRESHOLDS.warmMax - 3 && h < HUE_THRESHOLDS.warmMax + 3) { undertoneScores.neutral += 0.3; undertoneScores.warm = 0.7; }
  }

  // Normalize undertone scores so they sum to 1.0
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

  // Calculate confidence based on highest scores
  const depthConfidence = depthScores[maxDepth] || 0.5;
  const undertoneConfidence = undertoneScores[maxUndertone] || 0.5;
  const contrastConfidence = contrastScores[maxContrast] || 0.5;
  const confidence = (depthConfidence + undertoneConfidence + contrastConfidence) / 3;

  // Generate palette based on skin depth and undertone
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
  // Define glow colors for each skin depth + undertone combination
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

  // Define avoid colors for each undertone
  const avoidMap: Record<Undertone, string[]> = {
    cool: ['#FF6B6B', '#FF8E53', '#FFB347', '#FFD93D', '#FFA07A', '#FF7F50'],
    warm: ['#4ECDC4', '#45B7D1', '#96CEB4', '#A8D8EA', '#87CEEB', '#B0E0E6'],
    neutral: ['#FF6B6B', '#4ECDC4', '#FF8E53', '#45B7D1', '#FFB347', '#96CEB4'],
    olive: ['#FF6B6B', '#FF8E53', '#FFB347', '#FFD93D', '#FFA07A', '#FF7F50'],
  };

  const primary = ['#312E81', '#1E1B4B', '#0F172A']; // Deep indigo family
  const secondary = ['#F59E0B', '#D97706', '#92400E']; // Amber/warm family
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

// ---- Main Analysis Function ----
export async function analyzeImage(
  imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement,
  faceBox?: FaceDetectionResult
): Promise<{
  scores: Record<SkinDepth, number>;
  predictedClass: SkinDepth;
  confidence: number;
  processingTime: number;
  computeBackend: 'webgpu' | 'wasm' | 'demo';
  faceDetected: boolean;
  boundingBox: { x: number; y: number; width: number; height: number } | null;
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
}> {
  const startTime = performance.now();

  // Detect face if not provided
  let detectedFace = faceBox;
  let faceDetected = !!faceBox;
  let faceSource = 'provided';

  if (!detectedFace) {
    const faceResult = await import('@/lib/face-detection').then(m => m.detectFaceWithFallback(imageElement));
    detectedFace = faceResult;
    faceDetected = faceResult.source !== 'fallback';
    faceSource = faceResult.source;
  }

  // Try ONNX model
  let modelResult: { model: InferenceSession; backend: 'webgpu' | 'wasm'; loadTime: number } | null = null;
  let usePixelAnalysis = false;

  try {
    modelResult = await loadModel();
  } catch {
    usePixelAnalysis = true;
  }

  if (usePixelAnalysis || !modelResult) {
    return analyzeImagePixelBased(imageElement, detectedFace);
  }

  // ONNX path (simplified - returns depth only, we still need pixel analysis for undertone/contrast)
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d')!;

  // Use shared resolver for safe image handling
  const { element, width: sourceWidth, height: sourceHeight } = await resolveToDrawable(imageElement);

  if (detectedFace) {
    const padding = 0.2;
    const sx = Math.max(0, detectedFace.x - detectedFace.width * padding);
    const sy = Math.max(0, detectedFace.y - detectedFace.height * padding);
    const sw = Math.min(sourceWidth - sx, detectedFace.width * (1 + 2 * padding));
    const sh = Math.min(sourceHeight - sy, detectedFace.height * (1 + 2 * padding));

    canvas.width = MODEL_CONFIG.inputSize;
    canvas.height = MODEL_CONFIG.inputSize;
    ctx.drawImage(element, sx, sy, sw, sh, 0, 0, MODEL_CONFIG.inputSize, MODEL_CONFIG.inputSize);
  } else {
    canvas.width = MODEL_CONFIG.inputSize;
    canvas.height = MODEL_CONFIG.inputSize;
    ctx.drawImage(element, 0, 0, MODEL_CONFIG.inputSize, MODEL_CONFIG.inputSize);
  }

  const inputTensor = await preprocessImage(canvas);
  const inferenceStart = performance.now();
  const { scores, predictedClass, confidence } = await runInference(modelResult.model, inputTensor);
  const inferenceTime = performance.now() - inferenceStart;

  // Still need pixel analysis for undertone/contrast
  const pixelResult = await analyzeImagePixelBased(imageElement, detectedFace);

  return {
    scores: { ...scores, ...pixelResult.scores },
    predictedClass,
    confidence: Math.max(confidence, pixelResult.confidence),
    processingTime: performance.now() - startTime,
    computeBackend: modelResult.backend,
    faceDetected,
    boundingBox: detectedFace,
    undertone: pixelResult.undertone,
    contrastLevel: pixelResult.contrastLevel,
    allScores: pixelResult.allScores,
    metadata: {
      wbGains: pixelResult.metadata.wbGains,
      skinPixelCount: pixelResult.metadata.skinPixelCount,
      ita: pixelResult.metadata.ita,
      hueAngle: pixelResult.metadata.hueAngle,
      featureL: pixelResult.metadata.featureL,
      medianSkinL: pixelResult.metadata.medianSkinL,
      blurVariance: pixelResult.metadata.blurVariance,
      clippingRatio: pixelResult.metadata.clippingRatio,
      qualityIssues: pixelResult.metadata.qualityIssues,
      qualityTips: pixelResult.metadata.qualityTips,
    },
  };
}

export async function analyzeImagePixelBased(
  imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement,
  faceBox?: FaceDetectionResult
): Promise<{
  scores: Record<SkinDepth, number>;
  predictedClass: SkinDepth;
  confidence: number;
  processingTime: number;
  computeBackend: 'webgpu' | 'wasm' | 'demo';
  faceDetected: boolean;
  boundingBox: { x: number; y: number; width: number; height: number } | null;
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
}> {
  const startTime = performance.now();

  // Draw to canvas for pixel access - use shared resolver
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;

  // Use shared resolver for safe image handling
  const { element, width: sourceWidth, height: sourceHeight } = await resolveToDrawable(imageElement);

  // Downscale to max 512px for speed
  const maxDim = 512;
  const scale = Math.min(maxDim / sourceWidth, maxDim / sourceHeight, 1);
  canvas.width = Math.round(sourceWidth * scale);
  canvas.height = Math.round(sourceHeight * scale);
  ctx.drawImage(element, 0, 0, canvas.width, canvas.height);

  const imageData = safeGetImageData(ctx, 0, 0, canvas.width, canvas.height);

  // Scale face box if provided
  let scaledFaceBox: FaceDetectionResult | undefined;
  if (faceBox) {
    scaledFaceBox = {
      x: faceBox.x * scale,
      y: faceBox.y * scale,
      width: faceBox.width * scale,
      height: faceBox.height * scale,
      confidence: faceBox.confidence,
      source: faceBox.source,
    } as FaceDetectionResult;
  }

  // Blur and clipping on original
  const blurVariance = computeBlurVariance(imageData);
  const clippingRatio = computeClippingRatio(imageData);

  // Robust skin sampling with WB
  const sampleResult = await sampleSkinPixelsRobust(
    canvas,
    scaledFaceBox
  );

  if (!sampleResult) {
    return fallbackAnalysis(scaledFaceBox);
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
    wbGains: { r: 1, g: 1, b: 1 }, // Will be overridden by actual WB gains
    faceDetected: !!faceBox,
  });

  // Re-compute WB gains for metadata
  const wb = computeWhiteBalanceGains(imageData, scaledFaceBox);

  const processingTime = performance.now() - startTime;

  return {
    scores: classification.scores.depth,
    predictedClass: classification.skinDepth,
    confidence: Math.min(classification.scores.depth[classification.skinDepth] || 0.5, quality.confidence),
    processingTime,
    computeBackend: 'demo',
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
  };
}

function fallbackAnalysis(
  faceBox?: FaceDetectionResult
): {
  scores: Record<SkinDepth, number>;
  predictedClass: SkinDepth;
  confidence: number;
  processingTime: number;
  computeBackend: 'webgpu' | 'wasm' | 'demo';
  faceDetected: boolean;
  boundingBox: { x: number; y: number; width: number; height: number } | null;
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
} {
  const labels = MODEL_CONFIG.labels;
  const scores: Record<SkinDepth, number> = {} as Record<SkinDepth, number>;
  labels.forEach(l => scores[l] = 0.2);

  return {
    scores,
    predictedClass: 'honey',
    confidence: 0.5,
    processingTime: 100,
    computeBackend: 'demo',
    faceDetected: !!faceBox,
    boundingBox: faceBox || null,
    undertone: 'neutral',
    contrastLevel: 'medium',
    allScores: {
      depth: scores,
      undertone: { cool: 0.25, warm: 0.25, neutral: 0.25, olive: 0.25 },
      contrast: { low: 0.33, medium: 0.34, high: 0.33 },
    },
    metadata: {
      wbGains: { r: 1, g: 1, b: 1 },
      skinPixelCount: 0,
      ita: 0,
      hueAngle: 0,
      featureL: 0,
      medianSkinL: 0,
      blurVariance: 0,
      clippingRatio: 0,
      qualityIssues: ['Analysis failed - using defaults'],
      qualityTips: ['Retake photo in good lighting'],
    },
  };
}

export function getModelStatus(): 'idle' | 'loading' | 'ready' | 'error' {
  if (!modelPromise) return 'idle';
  return 'loading';
}

export function resetModel(): void {
  modelPromise = null;
  session = null;
}

// ---- Calibration Harness (dev-only) ----
export interface CalibrationResult {
  imageName: string;
  skinDepth: SkinDepth;
  undertone: Undertone;
  contrastLevel: ContrastLevel;
  confidence: number;
  ita: number;
  hueAngle: number;
  contrast: number;
  medianL: number;
  medianA: number;
  medianB: number;
  featureL: number;
}

export async function runCalibration(
  images: Array<{ name: string; element: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement; expected?: { depth: SkinDepth; undertone: Undertone; contrast: ContrastLevel } }>
): Promise<CalibrationResult[]> {
  const results: CalibrationResult[] = [];

  for (const img of images) {
    const result = await analyzeImagePixelBased(img.element);
    results.push({
      imageName: img.name,
      skinDepth: result.predictedClass,
      undertone: result.undertone,
      contrastLevel: result.contrastLevel,
      confidence: result.confidence,
      ita: result.metadata.ita,
      hueAngle: result.metadata.hueAngle,
      contrast: result.metadata.medianSkinL - result.metadata.featureL,
      medianL: result.metadata.medianSkinL,
      medianA: 0, // Would need to extract from sampleResult
      medianB: 0,
      featureL: result.metadata.featureL,
    });
  }

  return results;
}