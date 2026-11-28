import { useState, useCallback, useRef, useEffect } from 'react';
import type { AnalysisResult, SkinDepth, SampleImage, Undertone, ContrastLevel } from '@/types';
import { ANALYSIS_STAGES, SAMPLE_IMAGES } from '@/lib/constants';
import { generateId } from '@/lib/utils';
import { analyzeImage } from '@/lib/model';
import { detectFace } from '@/lib/face-detection';
import { generatePalette } from '@/lib/color-theory';
import { saveAnalysis, getActiveProfile } from '@/lib/storage';

export type AnalysisStage = (typeof ANALYSIS_STAGES)[number]['id'];

export interface AnalyzerState {
  stage: AnalysisStage;
  progress: number;
  currentImage: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement | null;
  imageDataUrl: string | null;
  faceBox: { x: number; y: number; width: number; height: number } | null;
  result: AnalysisResult | null;
  error: string | null;
  isAnalyzing: boolean;
}

const initialState: AnalyzerState = {
  stage: 'load',
  progress: 0,
  currentImage: null,
  imageDataUrl: null,
  faceBox: null,
  result: null,
  error: null,
  isAnalyzing: false,
};

export function useAnalyzer(profileId?: string) {
  const [state, setState] = useState<AnalyzerState>(initialState);
  const abortRef = useRef<AbortController | null>(null);
  const sampleImagesRef = useRef<SampleImage[]>([]);

  // Update stage with progress
  const setStage = useCallback((stage: AnalysisStage, progress?: number) => {
    setState(prev => ({
      ...prev,
      stage,
      progress: progress ?? prev.progress,
    }));
  }, []);

  // Load sample images
  const loadSampleImages = useCallback(async (): Promise<SampleImage[]> => {
    if (sampleImagesRef.current.length > 0) {
      return sampleImagesRef.current;
    }

    const samples: SampleImage[] = SAMPLE_IMAGES.map(s => ({
      id: s.id,
      name: s.name,
      skinDepth: s.skinDepth,
      undertone: s.undertone,
      contrastLevel: s.contrastLevel,
      src: s.src,
      alt: s.alt,
    }));

    sampleImagesRef.current = samples;
    return samples;
  }, []);

  // Load image from file
  const loadImageFromFile = useCallback((file: File): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      if (!file || file.size === 0) {
        reject(new Error('Invalid file selected'));
        return;
      }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load image'));
      };
      img.src = url;
    });
  }, []);

  // Load image from data URL
  const loadImageFromDataUrl = useCallback((dataUrl: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = dataUrl;
    });
  }, []);

  // Load image from sample
  const loadImageFromSample = useCallback(async (sample: SampleImage): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = sample.src;
    });
  }, []);

  // Main analysis function
  const runAnalysis = useCallback(async (
    imageElement: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement,
    imageDataUrl: string
  ) => {
    if (!imageElement || !imageDataUrl) {
      setState(prev => ({ ...prev, error: 'No image to analyze', isAnalyzing: false }));
      return;
    }

    abortRef.current = new AbortController();
    setState(prev => ({ ...prev, isAnalyzing: true, error: null, result: null, currentImage: imageElement, imageDataUrl }));

    try {
      // Stage 1: Detect face
      setStage('detect', 20);
      const faceBox = await detectFace(imageElement);
      setState(prev => ({ ...prev, faceBox }));

      // Stage 2: Preprocess
      setStage('preprocess', 40);

      // Stage 3: Infer
      setStage('infer', 60);
      const inferenceResult = await analyzeImage(imageElement, faceBox || undefined);

      // Stage 4: Generate palette
      setStage('palette', 80);

      // Use the full inference result with undertone and contrast
      const palette = generatePalette(inferenceResult.predictedClass);

      // Stage 5: Complete
      setStage('complete', 100);

      // Get image dimensions
      let imageWidth: number, imageHeight: number;
      if (imageElement instanceof HTMLVideoElement) {
        imageWidth = imageElement.videoWidth;
        imageHeight = imageElement.videoHeight;
      } else if (imageElement instanceof HTMLImageElement) {
        imageWidth = imageElement.naturalWidth;
        imageHeight = imageElement.naturalHeight;
      } else if (imageElement instanceof HTMLCanvasElement) {
        imageWidth = imageElement.width;
        imageHeight = imageElement.height;
      } else {
        imageWidth = 0;
        imageHeight = 0;
      }

      const activeProfile = profileId || (await getActiveProfile())?.id;

      const result: AnalysisResult = {
        id: generateId(),
        timestamp: Date.now(),
        profileId: activeProfile || 'unknown',
        skinDepth: inferenceResult.predictedClass,
        undertone: inferenceResult.undertone,
        contrastLevel: inferenceResult.contrastLevel,
        confidence: inferenceResult.confidence,
        allScores: inferenceResult.allScores,
        palette,
        metadata: {
          processingTime: inferenceResult.processingTime,
          modelVersion: '1.0.0-int8',
          faceDetected: inferenceResult.faceDetected,
          boundingBox: inferenceResult.boundingBox,
          imageWidth,
          imageHeight,
          computeBackend: inferenceResult.computeBackend,
          wbGains: inferenceResult.metadata.wbGains,
          skinPixelCount: inferenceResult.metadata.skinPixelCount,
          ita: inferenceResult.metadata.ita,
          hueAngle: inferenceResult.metadata.hueAngle,
          featureL: inferenceResult.metadata.featureL,
          medianSkinL: inferenceResult.metadata.medianSkinL,
        },
        imageDataUrl,
      };

      // Save to history
      await saveAnalysis(result);

      setState(prev => ({
        ...prev,
        result,
        isAnalyzing: false,
      }));

    } catch (error) {
      console.error('Analysis failed:', error);
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Analysis failed',
        isAnalyzing: false,
      }));
    } finally {
      // Guarantee isAnalyzing is reset even if an unexpected error escapes the catch block
      setState(prev => {
        if (prev.isAnalyzing) {
          return { ...prev, isAnalyzing: false };
        }
        return prev;
      });
    }
  }, [setStage, profileId]);

  // Set image from file and run analysis
  const setImageFromFile = useCallback(async (file: File) => {
    try {
      setStage('load', 10);
      const img = await loadImageFromFile(file);
      const url = img.src;
      setState(prev => ({
        ...prev,
        currentImage: img,
        imageDataUrl: url,
        result: null,
        error: null,
        faceBox: null,
      }));
      await runAnalysis(img, url);
    } catch (error) {
      setState(prev => ({ ...prev, error: error instanceof Error ? error.message : 'Failed to load image' }));
    }
  }, [loadImageFromFile, runAnalysis, setStage]);

  // Set image from data URL and run analysis
  const setImageFromDataUrl = useCallback(async (dataUrl: string) => {
    try {
      setStage('load', 10);
      const img = await loadImageFromDataUrl(dataUrl);
      setState(prev => ({
        ...prev,
        currentImage: img,
        imageDataUrl: dataUrl,
        result: null,
        error: null,
        faceBox: null,
      }));
      await runAnalysis(img, dataUrl);
    } catch (error) {
      setState(prev => ({ ...prev, error: error instanceof Error ? error.message : 'Failed to load image' }));
    }
  }, [loadImageFromDataUrl, runAnalysis, setStage]);

  // Set image from sample and run analysis
  const setImageFromSample = useCallback(async (sample: SampleImage) => {
    try {
      setStage('load', 10);
      const img = await loadImageFromSample(sample);
      setState(prev => ({
        ...prev,
        currentImage: img,
        imageDataUrl: sample.src,
        result: null,
        error: null,
        faceBox: null,
      }));
      await runAnalysis(img, sample.src);
    } catch (error) {
      setState(prev => ({ ...prev, error: error instanceof Error ? error.message : 'Failed to load sample image' }));
    }
  }, [loadImageFromSample, runAnalysis, setStage]);

  // Set image from camera and run analysis
  const setImageFromCamera = useCallback(async (dataUrl: string, videoElement: HTMLVideoElement) => {
    try {
      setStage('load', 10);
      setState(prev => ({
        ...prev,
        currentImage: videoElement,
        imageDataUrl: dataUrl,
        result: null,
        error: null,
        faceBox: null,
      }));
      await runAnalysis(videoElement, dataUrl);
    } catch (error) {
      setState(prev => ({ ...prev, error: error instanceof Error ? error.message : 'Failed to process camera image' }));
    }
  }, [runAnalysis, setStage]);

  // Reset analyzer
  const reset = useCallback(() => {
    if (state.imageDataUrl && state.imageDataUrl.startsWith('blob:')) {
      URL.revokeObjectURL(state.imageDataUrl);
    }
    setState(initialState);
  }, [state.imageDataUrl]);

  // Retry analysis
  const retry = useCallback(() => {
    if (state.currentImage && state.imageDataUrl) {
      runAnalysis(state.currentImage, state.imageDataUrl);
    }
  }, [state.currentImage, state.imageDataUrl, runAnalysis]);

  // Clear result when profile changes
  useEffect(() => {
    if (profileId) {
      setState(prev => ({ ...prev, result: null }));
    }
  }, [profileId]);

  return {
    ...state,
    setImageFromFile,
    setImageFromDataUrl,
    setImageFromSample,
    setImageFromCamera,
    analyze: runAnalysis,
    reset,
    retry,
    loadSampleImages,
  };
}