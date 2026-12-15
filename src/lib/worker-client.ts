// Main-thread client for the skin-analysis Web Worker
// Handles OffscreenCanvas transfer, fallback to main-thread, and result caching

import type { SkinDepth, Undertone, ContrastLevel, FaceDetectionResult } from '@/types';

export interface WorkerAnalysisResult {
  scores: Record<SkinDepth, number>;
  predictedClass: SkinDepth;
  confidence: number;
  processingTime: number;
  computeBackend: 'worker' | 'main' | 'demo';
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
}

interface PendingRequest {
  resolve: (value: WorkerAnalysisResult) => void;
  reject: (reason: Error) => void;
}

class SkinAnalysisWorkerClient {
  private worker: Worker | null = null;
  private pendingRequests = new Map<string, PendingRequest>();
  private requestId = 0;
  private initialized = false;
  private initPromise: Promise<void> | null = null;
  private fallbackMode = false;
  private workerSupported = false;

  constructor() {
    // Check worker support immediately
    this.workerSupported = typeof Worker !== 'undefined' && typeof OffscreenCanvas !== 'undefined';
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;
    if (this.initPromise) return this.initPromise;

    this.initPromise = this._initialize();
    return this.initPromise;
  }

  private async _initialize(): Promise<void> {
    if (!this.workerSupported) {
      console.warn('[WorkerClient] Web Workers or OffscreenCanvas not supported, using main-thread fallback');
      this.fallbackMode = true;
      this.initialized = true;
      return;
    }

    try {
      // Create worker using URL syntax for Next.js 15 (App Router)
      this.worker = new Worker(
        new URL('../workers/skin-analysis.worker.ts', import.meta.url),
        { type: 'module' }
      );

      const worker = this.worker;
      if (!worker) return;

      worker.onmessage = (event: MessageEvent) => {
        const response = event.data;
        const pending = this.pendingRequests.get(response.id);
        if (!pending) return;

        this.pendingRequests.delete(response.id);

        if (response.type === 'result') {
          pending.resolve(response.result);
        } else if (response.type === 'error') {
          pending.reject(new Error(response.error));
        }
      };

      worker.onerror = (error) => {
        console.error('[WorkerClient] Worker error:', error);
        this.fallbackMode = true;
        // Reject all pending requests
        for (const [, pending] of this.pendingRequests) {
          pending.reject(new Error('Worker error: ' + error.message));
        }
        this.pendingRequests.clear();
      };

      // Test worker with a ping
      await this.testWorker();
      this.initialized = true;
      console.log('[WorkerClient] Skin analysis worker initialized successfully');
    } catch (error) {
      console.warn('[WorkerClient] Failed to initialize worker, falling back to main thread:', error);
      this.worker = null;
      this.fallbackMode = true;
      this.initialized = true;
    }
  }

  private async testWorker(): Promise<void> {
    const worker = this.worker;
    if (!worker) throw new Error('Worker not initialized');

    return new Promise((resolve, reject) => {
      const id = `test-${++this.requestId}`;
      const timeout = setTimeout(() => {
        this.pendingRequests.delete(id);
        reject(new Error('Worker test timeout'));
      }, 5000);

      this.pendingRequests.set(id, {
        resolve: () => { clearTimeout(timeout); resolve(); },
        reject: (err) => { clearTimeout(timeout); reject(err); },
      });

      // Send a minimal test message
      worker.postMessage({ type: 'analyze', id, imageData: new Uint8ClampedArray(4), width: 1, height: 1 });
    });
  }

  async analyze(
    imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement | OffscreenCanvas,
    faceBox?: FaceDetectionResult,
    seed = 0xDEEFC01D
  ): Promise<WorkerAnalysisResult> {
    await this.initialize();

    // If worker not available or fallback mode, use main-thread analysis
    if (this.fallbackMode || !this.worker) {
      return this.analyzeMainThread(imageElement, faceBox, seed);
    }

    try {
      // Convert image to OffscreenCanvas and transfer
      const offscreenCanvas = await this.elementToOffscreenCanvas(imageElement);
      const { width, height } = offscreenCanvas;

      // Downscale to max 512px for speed (deterministic)
      const maxDim = 512;
      const scale = Math.min(maxDim / width, maxDim / height, 1);
      const scaledWidth = Math.round(width * scale);
      const scaledHeight = Math.round(height * scale);

      // Create scaled OffscreenCanvas
      const scaledCanvas = new OffscreenCanvas(scaledWidth, scaledHeight);
      const ctx = scaledCanvas.getContext('2d')!;
      ctx.drawImage(offscreenCanvas, 0, 0, scaledWidth, scaledHeight);

      // Get ImageData (transferable)
      const imageData = ctx.getImageData(0, 0, scaledWidth, scaledHeight);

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
        };
      }

      return new Promise((resolve, reject) => {
        const id = `analyze-${++this.requestId}`;
        const timeout = setTimeout(() => {
          this.pendingRequests.delete(id);
          reject(new Error('Worker analysis timeout'));
        }, 30000);

        this.pendingRequests.set(id, {
          resolve: (result) => {
            clearTimeout(timeout);
            resolve(result);
          },
          reject: (err) => {
            clearTimeout(timeout);
            reject(err);
          },
        });

        // Transfer the ImageData buffer to worker (zero-copy)
        this.worker!.postMessage(
          {
            type: 'analyze',
            id,
            imageData: imageData.data,
            width: scaledWidth,
            height: scaledHeight,
            faceBox: scaledFaceBox,
            seed,
          },
          [imageData.data.buffer]
        );
      });
    } catch (error) {
      console.warn('[WorkerClient] Worker analysis failed, falling back:', error);
      this.fallbackMode = true;
      return this.analyzeMainThread(imageElement, faceBox, seed);
    }
  }

  private async elementToOffscreenCanvas(
    element: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement | OffscreenCanvas
  ): Promise<OffscreenCanvas> {
    if (element instanceof OffscreenCanvas) {
      return element;
    }

    const canvas = new OffscreenCanvas(
      element instanceof HTMLImageElement ? element.naturalWidth : element.width,
      element instanceof HTMLImageElement ? element.naturalHeight : element.height
    );
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(element, 0, 0);
    return canvas;
  }

  private async analyzeMainThread(
    imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement | OffscreenCanvas,
    faceBox?: FaceDetectionResult,
    seed = 0xDEEFC01D
  ): Promise<WorkerAnalysisResult> {
    // Dynamic import to avoid circular dependency
    const { analyzeImagePixelBased } = await import('./model');

    // The pixel-based analyzer draws via a main-thread canvas; OffscreenCanvas is
    // not accepted by resolveToDrawable, so render it onto a canvas first.
    let mainThreadSource = imageElement;
    if (mainThreadSource instanceof OffscreenCanvas) {
      const canvas = document.createElement('canvas');
      canvas.width = mainThreadSource.width;
      canvas.height = mainThreadSource.height;
      canvas.getContext('2d')!.drawImage(mainThreadSource, 0, 0);
      mainThreadSource = canvas;
    }
    const result = await analyzeImagePixelBased(mainThreadSource, faceBox);
    return {
      ...result,
      computeBackend: 'main',
    };
  }

  terminate(): void {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.initialized = false;
    this.initPromise = null;
    this.pendingRequests.clear();
  }

  isWorkerActive(): boolean {
    return this.initialized && !this.fallbackMode && this.worker !== null;
  }

  getBackend(): 'worker' | 'main' | 'demo' {
    if (this.fallbackMode) return 'main';
    if (!this.initialized) return 'demo';
    return this.worker ? 'worker' : 'main';
  }
}

// Singleton instance
export const skinAnalysisWorker = new SkinAnalysisWorkerClient();

// Convenience function for one-off analysis
export async function analyzeInWorker(
  imageElement: HTMLImageElement | HTMLCanvasElement | HTMLVideoElement | OffscreenCanvas,
  faceBox?: FaceDetectionResult,
  seed = 0xDEEFC01D
): Promise<WorkerAnalysisResult> {
  return skinAnalysisWorker.analyze(imageElement, faceBox, seed);
}