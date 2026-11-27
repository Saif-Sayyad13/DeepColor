'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface FaceOverlayProps {
  imageSrc: string;
  faceBox: { x: number; y: number; width: number; height: number } | null;
  imageWidth: number;
  imageHeight: number;
  containerWidth: number;
  containerHeight: number;
  className?: string;
}

export function FaceOverlay({
  imageSrc,
  faceBox,
  imageWidth,
  imageHeight,
  containerWidth,
  containerHeight,
  className,
}: FaceOverlayProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !faceBox) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Calculate scale to fit container
    const scale = Math.min(containerWidth / imageWidth, containerHeight / imageHeight);
    const drawWidth = imageWidth * scale;
    const drawHeight = imageHeight * scale;
    const offsetX = (containerWidth - drawWidth) / 2;
    const offsetY = (containerHeight - drawHeight) / 2;

    // Set canvas size
    canvas.width = containerWidth;
    canvas.height = containerHeight;

    // Clear and draw image
    ctx.clearRect(0, 0, containerWidth, containerHeight);
    ctx.drawImage(
      document.querySelector(`img[src="${imageSrc}"]`) as HTMLImageElement,
      offsetX, offsetY, drawWidth, drawHeight
    );

    // Draw face box
    const faceX = offsetX + faceBox.x * scale;
    const faceY = offsetY + faceBox.y * scale;
    const faceW = faceBox.width * scale;
    const faceH = faceBox.height * scale;

    // Outer glow
    ctx.shadowColor = '#312E81';
    ctx.shadowBlur = 8;
    ctx.strokeStyle = '#312E81';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 4]);
    ctx.strokeRect(faceX, faceY, faceW, faceH);
    ctx.setLineDash([]);
    ctx.shadowBlur = 0;

    // Inner box
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.strokeRect(faceX + 2, faceY + 2, faceW - 4, faceH - 4);

    // Corner markers
    const cornerSize = 20;
    const cornerOffset = 2;
    ctx.strokeStyle = '#312E81';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';

    // Top-left
    ctx.beginPath();
    ctx.moveTo(faceX + cornerOffset, faceY + cornerOffset + cornerSize);
    ctx.lineTo(faceX + cornerOffset, faceY + cornerOffset);
    ctx.lineTo(faceX + cornerOffset + cornerSize, faceY + cornerOffset);
    ctx.stroke();

    // Top-right
    ctx.beginPath();
    ctx.moveTo(faceX + faceW - cornerOffset - cornerSize, faceY + cornerOffset);
    ctx.lineTo(faceX + faceW - cornerOffset, faceY + cornerOffset);
    ctx.lineTo(faceX + faceW - cornerOffset, faceY + cornerOffset + cornerSize);
    ctx.stroke();

    // Bottom-left
    ctx.beginPath();
    ctx.moveTo(faceX + cornerOffset, faceY + faceH - cornerOffset - cornerSize);
    ctx.lineTo(faceX + cornerOffset, faceY + faceH - cornerOffset);
    ctx.lineTo(faceX + cornerOffset + cornerSize, faceY + faceH - cornerOffset);
    ctx.stroke();

    // Bottom-right
    ctx.beginPath();
    ctx.moveTo(faceX + faceW - cornerOffset - cornerSize, faceY + faceH - cornerOffset);
    ctx.lineTo(faceX + faceW - cornerOffset, faceY + faceH - cornerOffset);
    ctx.lineTo(faceX + faceW - cornerOffset, faceY + faceH - cornerOffset - cornerSize);
    ctx.stroke();

    // Label
    ctx.fillStyle = '#312E81';
    ctx.font = '600 12px Inter, system-ui';
    ctx.fillText('Face Detected', faceX, faceY - 8);
  }, [faceBox, imageSrc, imageWidth, imageHeight, containerWidth, containerHeight]);

  return (
    <div className={cn('relative', className)}>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
}