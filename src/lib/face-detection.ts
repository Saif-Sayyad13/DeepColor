// Lightweight face detection using a simple approach
// For production, consider using MediaPipe Face Detection or BlazeFace via Transformers.js

export interface FaceDetectionResult {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  landmarks?: Array<{ x: number; y: number }>;
}

let faceDetector: any = null;
let faceDetectorPromise: Promise<any> | null = null;
let faceDetectorFailed = false;

export async function loadFaceDetector(): Promise<any> {
  if (faceDetector) return faceDetector;
  if (faceDetectorPromise) return faceDetectorPromise;
  if (faceDetectorFailed) return null;

  faceDetectorPromise = (async () => {
    try {
      // Try to load MediaPipe Face Detection via CDN
      const { FaceDetector, FilesetResolver } = await import('@mediapipe/tasks-vision');

      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm'
      );

      faceDetector = await FaceDetector.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite',
          delegate: 'GPU',
        },
        runningMode: 'IMAGE',
        minDetectionConfidence: 0.5,
      });

      return faceDetector;
    } catch (error) {
      // Silently fail - fallback is perfectly fine for our use case
      console.warn('MediaPipe face detector failed to load:', error);
      faceDetectorFailed = true;
      return null;
    }
  })();

  return faceDetectorPromise;
}

export async function detectFace(
  imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement
): Promise<FaceDetectionResult | null> {
  const detector = await loadFaceDetector();

  if (!detector) {
    // Fallback: assume face is in center 60% of image
    let width: number, height: number;

    if (imageElement instanceof HTMLVideoElement) {
      width = imageElement.videoWidth;
      height = imageElement.videoHeight;
    } else if (imageElement instanceof HTMLImageElement) {
      width = imageElement.naturalWidth;
      height = imageElement.naturalHeight;
    } else {
      width = imageElement.width;
      height = imageElement.height;
    }

    const faceSize = Math.min(width, height) * 0.6;
    return {
      x: (width - faceSize) / 2,
      y: (height - faceSize) / 2,
      width: faceSize,
      height: faceSize,
      confidence: 0.5,
    };
  }

  try {
    // Convert to MediaPipe Image
    let mpImage: any;

    if (imageElement instanceof HTMLVideoElement) {
      mpImage = detector.createFromVideoFrame(imageElement);
    } else if (imageElement instanceof HTMLImageElement) {
      mpImage = detector.createFromImage(imageElement);
    } else {
      mpImage = detector.createFromCanvas(imageElement);
    }

    const results = detector.detect(mpImage);

    if (results.detections.length === 0) return null;

    // Get highest confidence detection
    const best = results.detections.reduce((best: any, current: any) =>
      current.categories[0].score > best.categories[0].score ? current : best
    );

    const bbox = best.boundingBox;
    return {
      x: bbox.originX,
      y: bbox.originY,
      width: bbox.width,
      height: bbox.height,
      confidence: best.categories[0].score,
      landmarks: best.keypoints?.map((kp: any) => ({ x: kp.x, y: kp.y })),
    };
  } catch (error) {
    console.error('Face detection failed:', error);
    return null;
  }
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
  const canvas = document.createElement('canvas');
  let width: number, height: number;

  if (sourceElement instanceof HTMLVideoElement) {
    width = sourceElement.videoWidth;
    height = sourceElement.videoHeight;
  } else if (sourceElement instanceof HTMLImageElement) {
    width = sourceElement.naturalWidth;
    height = sourceElement.naturalHeight;
  } else {
    width = sourceElement.width;
    height = sourceElement.height;
  }

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.drawImage(sourceElement, 0, 0, width, height);

  if (face) {
    drawFaceBox(ctx, face);
  }

  return canvas;
}
