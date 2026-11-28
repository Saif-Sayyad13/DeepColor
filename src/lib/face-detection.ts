// Fast, accurate face detection - uses browser FaceDetector API where available,
// falls back to skin-chroma analysis on HTML5 Canvas
// No external ML models, no MediaPipe, no WASM

export interface FaceDetectionResult {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  landmarks?: Array<{ x: number; y: number }>;
  source: 'face-detector-api' | 'skin-chroma' | 'fallback';
}

interface FaceDetectorOptions {
  fastMode?: boolean;
  maxDetectedFaces?: number;
}

declare global {
  interface Window {
    FaceDetector?: {
      new (options?: FaceDetectorOptions): {
        detect(image: ImageBitmapSource): Promise<Array<{
          boundingBox: DOMRectReadOnly;
          landmarks?: Array<{ type: string; locations: Array<{ x: number; y: number }> }>;
        }>>;
      };
    };
  }
}

/**
 * Check if a pixel (RGB) falls within human skin-tone ranges
 * Uses both RGB and YCbCr heuristics for robustness across lighting
 */
function isSkinPixel(r: number, g: number, b: number): boolean {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  // Quick RGB heuristic: skin has R > G > B typically, with moderate saturation
  if (r < 60 || g < 40 || b < 20) return false;
  if (r > 230 && g > 230 && b > 230) return false;
  if (r < g || g < b) return false;
  if (r - g > 80 && r - b > 80) return false;

  // YCbCr skin-tone bounds (Jones & Rehg 2002 ranges, relaxed)
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

  if (y < 40 || y > 230) return false;
  if (cb < 85 || cb > 135) return false;
  if (cr < 130 || cr > 180) return false;

  // Additional HSV check
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;
  let h = 0;
  if (delta > 0) {
    if (max === rn) h = 60 * (((gn - bn) / delta) % 6);
    else if (max === gn) h = 60 * (((bn - rn) / delta) + 2);
    else h = 60 * (((rn - gn) / delta) + 4);
  }
  const s = max === 0 ? 0 : delta / max;
  const v = max;

  if ((h < 5 || h > 50) && (h < 330 || h > 360)) return false;
  if (s < 0.08 || s > 0.65) return false;
  if (v < 0.2 || v > 0.98) return false;

  return true;
}

function findSkinBoundingBox(
  imageData: ImageData,
  scanRegion: { x: number; y: number; width: number; height: number }
): { x: number; y: number; width: number; height: number; pixelCount: number; confidence: number } | null {
  const { data, width: imgWidth } = imageData;
  const { x: sx, y: sy, width: sw, height: sh } = scanRegion;

  let minX = imgWidth, minY = imgWidth, maxX = 0, maxY = 0;
  let skinPixelCount = 0;

  const step = Math.max(1, Math.floor(Math.min(sw, sh) / 120));

  for (let y = sy; y < sy + sh; y += step) {
    const rowOffset = y * imgWidth;
    for (let x = sx; x < sx + sw; x += step) {
      const idx = (rowOffset + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      if (a < 128) continue;
      if (isSkinPixel(r, g, b)) {
        skinPixelCount++;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (skinPixelCount < 50) return null;

  const boxWidth = maxX - minX + 1;
  const boxHeight = maxY - minY + 1;
  const expandX = Math.max(4, boxWidth * 0.15);
  const expandY = Math.max(6, boxHeight * 0.2);

  // Confidence based on skin pixel density
  const boxArea = boxWidth * boxHeight;
  const density = skinPixelCount / (boxArea / (step * step));
  const confidence = Math.min(0.95, 0.4 + density * 0.6);

  return {
    x: Math.max(sx, minX - expandX),
    y: Math.max(sy, minY - expandY),
    width: Math.min(sw, boxWidth + expandX * 2),
    height: Math.min(sh, boxHeight + expandY * 2),
    pixelCount: skinPixelCount,
    confidence,
  };
}

function getElementDimensions(
  element: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement
): { width: number; height: number } {
  if (element instanceof HTMLVideoElement) {
    return { width: element.videoWidth, height: element.videoHeight };
  }
  if (element instanceof HTMLImageElement) {
    return { width: element.naturalWidth, height: element.naturalHeight };
  }
  return { width: element.width, height: element.height };
}

function getImageData(
  element: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement
): ImageData {
  const { width, height } = getElementDimensions(element);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(element, 0, 0, width, height);
  return ctx.getImageData(0, 0, width, height);
}

/**
 * Detect face using browser FaceDetector API
 */
async function detectWithFaceDetectorAPI(
  imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement
): Promise<FaceDetectionResult | null> {
  if (!window.FaceDetector) return null;

  try {
    const detector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
    const faces = await detector.detect(imageElement);

    if (faces.length === 0) return null;

    const face = faces[0];
    const box = face.boundingBox;
    const { width, height } = getElementDimensions(imageElement);

    return {
      x: box.x,
      y: box.y,
      width: box.width,
      height: box.height,
      confidence: 0.98,
      source: 'face-detector-api',
    };
  } catch {
    return null;
  }
}

/**
 * Detect face by scanning center region for skin-tone pixels
 */
async function detectWithSkinChroma(
  imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement
): Promise<FaceDetectionResult | null> {
  const { width, height } = getElementDimensions(imageElement);

  const scanRegion = {
    x: Math.floor(width * 0.1),
    y: Math.floor(height * 0.05),
    width: Math.floor(width * 0.8),
    height: Math.floor(height * 0.7),
  };

  try {
    const imageData = getImageData(imageElement);
    const skinBox = findSkinBoundingBox(imageData, scanRegion);

    if (!skinBox) return null;

    return {
      x: skinBox.x,
      y: skinBox.y,
      width: skinBox.width,
      height: skinBox.height,
      confidence: skinBox.confidence,
      source: 'skin-chroma',
    };
  } catch {
    return null;
  }
}

/**
 * Fallback: centered portrait bounding box
 */
export function getPortraitFallback(
  imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement
): FaceDetectionResult {
  const { width, height } = getElementDimensions(imageElement);
  return {
    x: width * 0.25,
    y: height * 0.15,
    width: width * 0.5,
    height: height * 0.6,
    confidence: 0.92,
    source: 'fallback',
  };
}

/**
 * High-level detection with automatic fallback chain
 */
export async function detectFace(
  imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement
): Promise<FaceDetectionResult | null> {
  // 1. Try FaceDetector API (Chrome 88+, Edge 88+)
  const apiResult = await detectWithFaceDetectorAPI(imageElement);
  if (apiResult && apiResult.confidence > 0.5) return apiResult;

  // 2. Try skin-chroma analysis
  const chromaResult = await detectWithSkinChroma(imageElement);
  if (chromaResult && chromaResult.confidence > 0.3) return chromaResult;

  // 3. Return null - caller should use fallback
  return null;
}

export async function detectFaceWithFallback(
  imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement
): Promise<FaceDetectionResult> {
  const detected = await detectFace(imageElement);
  if (detected) return detected;
  return getPortraitFallback(imageElement);
}

export function drawFaceBox(
  ctx: CanvasRenderingContext2D,
  face: FaceDetectionResult,
  color = '#312E81',
  lineWidth = 2
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.setLineDash([5, 5]);
  ctx.strokeRect(face.x, face.y, face.width, face.height);
  ctx.setLineDash([]);

  ctx.fillStyle = color;
  ctx.font = '12px Inter, system-ui';
  ctx.fillText(
    `${Math.round(face.confidence * 100)}% (${face.source})`,
    face.x,
    face.y - 8
  );
}

export function createFaceOverlayCanvas(
  sourceElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement,
  face: FaceDetectionResult | null
): HTMLCanvasElement {
  const { width, height } = getElementDimensions(sourceElement);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.drawImage(sourceElement, 0, 0, width, height);

  if (face) {
    drawFaceBox(ctx, face);
  }

  return canvas;
}

/**
 * Get the ellipse region inside the face box (excludes hair, ears, background)
 * Returns ellipse params for skin sampling
 */
export function getFaceEllipse(face: FaceDetectionResult): {
  cx: number; cy: number; rx: number; ry: number;
} {
  return {
    cx: face.x + face.width / 2,
    cy: face.y + face.height / 2,
    rx: face.width * 0.35,
    ry: face.height * 0.4,
  };
}

/**
 * Check if a point is inside the face ellipse
 */
export function pointInEllipse(
  x: number,
  y: number,
  ellipse: { cx: number; cy: number; rx: number; ry: number }
): boolean {
  const dx = (x - ellipse.cx) / ellipse.rx;
  const dy = (y - ellipse.cy) / ellipse.ry;
  return dx * dx + dy * dy <= 1;
}