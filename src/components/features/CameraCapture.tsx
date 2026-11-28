'use client';

import * as React from 'react';
import { X, Camera, Check, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface CameraCaptureProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (dataUrl: string, videoElement: HTMLVideoElement) => void;
  facingMode?: 'user' | 'environment';
  className?: string;
}

const stopCamera = (stream: MediaStream | null, setStream: React.Dispatch<React.SetStateAction<MediaStream | null>>) => {
  if (stream) {
    stream.getTracks().forEach(track => track.stop());
    setStream(null);
  }
};

export function CameraCapture({
  isOpen,
  onClose,
  onCapture,
  facingMode = 'user',
  className,
}: CameraCaptureProps) {
  const videoRef = React.useRef<HTMLVideoElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = React.useState<MediaStream | null>(null);
  const [captured, setCaptured] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [permissionDenied, setPermissionDenied] = React.useState(false);
  const [isVideoReady, setIsVideoReady] = React.useState(false);
  const streamRef = React.useRef<MediaStream | null>(null);

  // Start camera when opened
  React.useEffect(() => {
    if (!isOpen) return;

    let mounted = true;

    const startCamera = async () => {
      try {
        setError(null);
        setIsVideoReady(false);
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (mounted) {
          setStream(mediaStream);
          streamRef.current = mediaStream;
        }
      } catch (err) {
        console.error('Camera access denied:', err);
        if (mounted) {
          setPermissionDenied(true);
          setError('Camera access denied. Please allow camera permissions in your browser settings.');
        }
      }
    };

    startCamera();

    return () => {
      mounted = false;
      stopCamera(streamRef.current, setStream);
    };
  }, [isOpen, facingMode]);

  // Attach stream to video element and start playback
  React.useEffect(() => {
    const video = videoRef.current;
    if (!video || !stream) return;

    // Assign srcObject directly and wait for metadata
    video.srcObject = stream;
    video.muted = true;
    video.playsInline = true;
    // @ts-expect-error - autoplay property for HTMLVideoElement
    video.autoPlay = true;

    const handleLoadedMetadata = async () => {
      try {
        // Ensure video has actual dimensions before playing
        if (video.videoWidth > 0 && video.videoHeight > 0) {
          await video.play();
          setIsVideoReady(true);
        } else {
          // Wait a bit for dimensions to be available
          setTimeout(() => {
            if (video.videoWidth > 0 && video.videoHeight > 0) {
              video.play().then(() => setIsVideoReady(true)).catch(() => {});
            }
          }, 100);
        }
      } catch (playError) {
        console.error('Video play failed:', playError);
        setError('Failed to start camera preview. Please try again.');
      }
    };

    // Handle case where metadata might already be loaded
    if (video.readyState >= 1) {
      handleLoadedMetadata();
    } else {
      video.onloadedmetadata = handleLoadedMetadata;
    }

    return () => {
      video.onloadedmetadata = null;
      video.pause();
      video.srcObject = null;
    };
  }, [stream]);

  // Cleanup when closed
  React.useEffect(() => {
    if (isOpen) return;
    stopCamera(stream, setStream);
    setTimeout(() => {
      setCaptured(null);
      setError(null);
      setPermissionDenied(false);
      setIsVideoReady(false);
    }, 0);
  }, [isOpen, stream]);

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Mirror for front camera
    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
    setCaptured(dataUrl);
  };

  const handleConfirm = () => {
    if (captured && videoRef.current) {
      onCapture(captured, videoRef.current);
      onClose();
    }
  };

  const handleSwitchCamera = async () => {
    const newFacingMode = facingMode === 'user' ? 'environment' : 'user';
    stopCamera(stream, setStream);
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: newFacingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      setStream(mediaStream);
    } catch (err) {
      console.error('Failed to switch camera:', err);
      setError('Failed to switch camera');
    }
  };

  const handleRetake = () => {
    setCaptured(null);
    setIsVideoReady(true);
  };

  if (!isOpen) return null;

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center',
        'bg-black/80 backdrop-blur-sm',
        className
      )}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="camera-title"
    >
      <div
        className="relative w-full max-w-lg mx-4 bg-canvas-elevated rounded-xl overflow-hidden shadow-xl animate-in fade-in zoom-in-95"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 id="camera-title" className="text-lg font-semibold text-fg">
            {captured ? 'Confirm Capture' : 'Camera'}
          </h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close camera"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Camera View / Captured Image */}
        <div className="relative aspect-video bg-black overflow-hidden min-h-[320px]">
          {/* Video element */}
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
            style={{ transform: facingMode === 'user' ? 'scaleX(-1)' : 'none' }}
          />
          {/* Offscreen canvas for capture */}
          <canvas ref={canvasRef} className="hidden" />

          {!captured && stream && isVideoReady ? (
            <>
              {/* Face guide overlay */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <svg className="w-3/4 h-3/4 max-w-[300px] max-h-[300px]" viewBox="0 0 100 100">
                  <ellipse
                    cx="50"
                    cy="45"
                    rx="35"
                    ry="42"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeDasharray="8,4"
                    className="text-brand/50 animate-pulse"
                  />
                  <path
                    d="M50 10 v15 M50 75 v15 M10 45 h15 M75 45 h15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="text-brand/30"
                  />
                </svg>
                <p className="absolute bottom-6 text-center text-white/80 text-sm font-medium">
                  Position your face in the oval
                </p>
              </div>
            </>
          ) : captured ? (
            <>
              <img
                src={captured}
                alt="Captured photo"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            </>
          ) : permissionDenied ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center text-white">
              <Camera className="h-12 w-12 text-white/50 mb-4" />
              <h3 className="text-lg font-semibold mb-2">Camera Access Required</h3>
              <p className="text-white/70 mb-6 max-w-xs">
                Please enable camera permissions in your browser settings to use this feature.
              </p>
              <Button variant="secondary" onClick={() => window.open('https://support.google.com/chrome/answer/2693767', '_blank')}>
                Learn How
              </Button>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center text-white">
              <Camera className="h-12 w-12 text-error mb-4" />
              <h3 className="text-lg font-semibold mb-2">Camera Error</h3>
              <p className="text-white/70 mb-6 max-w-xs">{error}</p>
              <Button variant="secondary" onClick={onClose}>
                Close
              </Button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full p-8 text-center text-white">
              <div className="animate-spin rounded-full h-10 w-10 border-3 border-white/30 border-t-white mb-4" />
              <p className="text-white/70">Starting camera...</p>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center justify-center gap-4 p-6 border-t border-border">
          {!captured ? (
            <>
              <Button
                variant="outline"
                size="lg"
                onClick={handleSwitchCamera}
                disabled={!stream}
                className="gap-2"
              >
                <RotateCcw className="h-5 w-5" />
                Switch Camera
              </Button>
              <Button
                variant="primary"
                size="lg"
                onClick={handleCapture}
                disabled={!stream || !isVideoReady}
                className="gap-2 min-w-[160px]"
              >
                <Camera className="h-5 w-5" />
                Capture
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                size="lg"
                onClick={handleRetake}
                className="gap-2"
              >
                <RotateCcw className="h-5 w-5" />
                Retake
              </Button>
              <Button
                variant="primary"
                size="lg"
                onClick={handleConfirm}
                className="gap-2 min-w-[160px]"
              >
                <Check className="h-5 w-5" />
                Use Photo
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
