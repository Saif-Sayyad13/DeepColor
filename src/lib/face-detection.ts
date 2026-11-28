// Fast, 100% browser-native face detection via skin-chroma analysis
// No external ML models, no MediaPipe, no WASM — pure HTML5 Canvas pixel scanning

export interface FaceDetectionResult {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  landmarks?: Array<{ x: number; y: number }>;
}

/**
 * Check if a pixel (RGB) falls within human skin-tone ranges
 * Uses both RGB and YCbCr heuristics for robustness across lighting
 */
function isSkinPixel(r: number, g: number, b: number): boolean {
  // Normalize to 0-1
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  // Quick RGB heuristic: skin has R > G > B typically, with moderate saturation
  if (r < 60 || g < 40 || b < 20) return false; // Too dark
  if (r > 230 && g > 230 && b > 230) return false; // Near white (background)
  if (r < g || g < b) return false; // Not skin-like ordering
  if (r - g > 80 && r - b > 80) return false; // Too red (lips/blush, not skin)

  // YCbCr skin-tone bounds (classic Jones & Rehg 2002 ranges, relaxed)
  const y = 0.299 * r + 0.587 * g + 0.114 * b;
  const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
  const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

  // Extended skin region in YCbCr
  if (y < 40 || y > 230) return false;
  if (cb < 85 || cb > 135) return false;
  if (cr < 130 || cr > 180) return false;

  // Additional HSV check for very pale/dark skin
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

  // Skin hue typically 0-50 (red-yellow) or 330-360 (red-magenta)
  // Saturation should be moderate (not pure gray, not pure color)
  if ((h < 5 || h > 50) && (h < 330 || h > 360)) return false;
  if (s < 0.08 || s > 0.65) return false;
  if (v < 0.2 || v > 0.98) return false;

  return true;
}

/**
 * Scan the center region of an image for skin-tone pixels and compute a bounding box
 */
function findSkinBoundingBox(
  imageData: ImageData,
  scanRegion: { x: number; y: number; width: number; height: number }
): { x: number; y: number; width: number; height: number; pixelCount: number } | null {
  const { data, width: imgWidth } = imageData;
  const { x: sx, y: sy, width: sw, height: sh } = scanRegion;

  let minX = imgWidth, minY = imgWidth, maxX = 0, maxY = 0;
  let skinPixelCount = 0;

  // Sample every Nth pixel for speed (adaptive based on image size)
  const step = Math.max(1, Math.floor(Math.min(sw, sh) / 120));

  for (let y = sy; y < sy + sh; y += step) {
    const rowOffset = y * imgWidth;
    for (let x = sx; x < sx + sw; x += step) {
      const idx = (rowOffset + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const a = data[idx + 3];

      if (a < 128) continue; // Skip transparent
      if (isSkinPixel(r, g, b)) {
        skinPixelCount++;
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (skinPixelCount < 50) return null; // Too few skin pixels = not a face

  // Expand box slightly to include hair/forehead/chin
  const boxWidth = maxX - minX + 1;
  const boxHeight = maxY - minY + 1;
  const expandX = Math.max(4, boxWidth * 0.15);
  const expandY = Math.max(6, boxHeight * 0.2);

  return {
    x: Math.max(sx, minX - expandX),
    y: Math.max(sy, minY - expandY),
    width: Math.min(sw, boxWidth + expandX * 2),
    height: Math.min(sh, boxHeight + expandY * 2),
    pixelCount: skinPixelCount,
  };
}

/**
 * Get image dimensions from various element types
 */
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

/**
 * Draw element to canvas and return its ImageData
 */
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
 * Detect face by scanning center region for skin-tone pixels
 * Returns null if no skin-tone cluster found (caller should use fallback)
 */
export async function detectFace(
  imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement
): Promise<FaceDetectionResult | null> {
  const { width, height } = getElementDimensions(imageElement);

  // Define center scan region (portrait-oriented: upper 70%, center 80% horizontally)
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

    // Confidence based on skin pixel density in the box
    const boxArea = skinBox.width * skinBox.height;
    const density = skinBox.pixelCount / (boxArea / (4 * 4)); // Adjust for sampling step
    const confidence = Math.min(0.98, 0.5 + density * 0.8);

    return {
      x: skinBox.x,
      y: skinBox.y,
      width: skinBox.width,
      height: skinBox.height,
      confidence: Math.round(confidence * 100) / 100,
    };
  } catch {
    return null;
  }
}

/**
 * Fallback: centered portrait bounding box (used when skin detection fails)
 * Matches the specification: { x: width * 0.25, y: height * 0.15, width: width * 0.5, height: height * 0.6, confidence: 0.92 }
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
  };
}

/**
 * High-level detection with automatic fallback
 * Always returns a valid FaceDetectionResult
 */
export async function detectFaceWithFallback(
  imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement
): Promise<FaceDetectionResult> {
  const detected = await detectFace(imageElement);
  if (detected && detected.confidence > 0.3) {
    return detected;
  }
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

  // Draw confidence label
  ctx.fillStyle = color;
  ctx.font = '12px Inter, system-ui';
  ctx.fillText(
    `${Math.round(face.confidence * 100)}%`,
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