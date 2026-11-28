'use client';

import * as React from 'react';
import { Upload, Image as ImageIcon, X, Camera, MousePointerClick } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface ImageUploaderProps {
  onFileSelect: (file: File) => void;
  onCameraClick: () => void;
  onSampleClick: (sampleId: string) => void;
  samples: Array<{ id: string; name: string; src: string; alt: string }>;
  currentImage: string | null;
  disabled?: boolean;
  className?: string;
}

export function ImageUploader({
  onFileSelect,
  onCameraClick,
  onSampleClick,
  samples,
  currentImage,
  disabled,
  className,
}: ImageUploaderProps) {
  const { t } = useI18n();
  const [dragActive, setDragActive] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const dropzoneRef = React.useRef<HTMLDivElement>(null);

  const handleDrag = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = React.useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelect(e.dataTransfer.files[0]);
    }
  }, [onFileSelect]);

  const handleFileChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelect(e.target.files[0]);
      e.target.value = '';
    }
  }, [onFileSelect]);

  const handlePaste = React.useCallback((e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) onFileSelect(file);
        break;
      }
    }
  }, [onFileSelect]);

  const handleRemove = React.useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onFileSelect(new File([''], '', { type: 'image/png' }));
  }, [onFileSelect]);

  const triggerFileInput = React.useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  // Show preview if image exists, otherwise show upload zone
  if (currentImage) {
    return (
      <div className={cn('relative', className)}>
        <Card className="overflow-hidden">
          <div className="relative aspect-[4/3]">
            {/* eslint-disable-next-line @next/next/no-img-element -- blob URL, not optimizable */}
            <img
              src={currentImage}
              alt="Uploaded image"
              className="w-full h-full object-cover"
            />
            <button
              onClick={handleRemove}
              className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
              aria-label={t('skinAnalysis.newAnalysis')}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </Card>
        <div className="mt-4 flex items-center justify-center gap-4 text-sm text-fg-muted">
          <Button variant="ghost" size="sm" onClick={triggerFileInput} disabled={disabled}>
            <MousePointerClick className="h-4 w-4 mr-1" />
            {t('skinAnalysis.uploadImage')}
          </Button>
          <Button variant="ghost" size="sm" onClick={onCameraClick} disabled={disabled}>
            <Camera className="h-4 w-4 mr-1" />
            {t('skinAnalysis.takePhoto')}
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          disabled={disabled}
          aria-label="Upload image"
        />
      </div>
    );
  }

  return (
    <div className={cn('space-y-6', className)}>
      {/* Main Upload Zone */}
      <Card
        ref={dropzoneRef}
        className={cn(
          'relative overflow-hidden transition-all duration-200',
          'hover:border-brand/50',
          dragActive && 'border-brand bg-brand/5 scale-[1.01] shadow-lg'
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onPaste={handlePaste}
        onClick={triggerFileInput}
      >
        {/* File input - hidden, triggered by buttons/card click */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          disabled={disabled}
          aria-label="Upload image"
        />

        <div className="flex flex-col items-center justify-center p-12 text-center">
          <div className={cn(
            'mb-4 p-4 rounded-full bg-brand/10 text-brand transition-colors',
            dragActive && 'bg-brand text-brand-fg scale-110'
          )}>
            <Upload className="h-8 w-8" />
          </div>

          <h3 className="text-lg font-semibold text-fg mb-1">
            {t('skinAnalysis.uploadImage')}
          </h3>
          <p className="text-sm text-fg-muted mb-6 max-w-xs">
            Supports JPG, PNG, WebP up to 10MB. Paste from clipboard (Cmd+V) also works.
          </p>

          <div className="flex items-center gap-4">
            <Button variant="secondary" size="lg" onClick={(e) => { e.stopPropagation(); triggerFileInput(); }} disabled={disabled}>
              <ImageIcon className="h-4 w-4 mr-2" />
              {t('skinAnalysis.uploadImage')}
            </Button>
            <Button variant="outline" size="lg" onClick={(e) => { e.stopPropagation(); onCameraClick(); }} disabled={disabled}>
              <Camera className="h-4 w-4 mr-2" />
              {t('skinAnalysis.takePhoto')}
            </Button>
          </div>
        </div>

        {/* Drag overlay */}
        {dragActive && (
          <div className="absolute inset-0 bg-brand/10 flex items-center justify-center pointer-events-none">
            <div className="text-center">
              <div className="text-2xl font-bold text-brand mb-1">{t('skinAnalysis.uploadImage')}</div>
              <div className="text-sm text-brand/80">Release your file here</div>
            </div>
          </div>
        )}
      </Card>

      {/* Sample Images */}
      <div>
        <h4 className="text-sm font-medium text-fg-muted uppercase tracking-wider mb-3">
          {t('skinAnalysis.trySample')}
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {samples.map(sample => (
            <button
              key={sample.id}
              onClick={() => onSampleClick(sample.id)}
              disabled={disabled}
              className={cn(
                'relative aspect-[4/3] rounded-lg overflow-hidden border border-border',
                'transition-all duration-200 hover:shadow-lg hover:scale-[1.02]',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2',
                disabled && 'opacity-50 cursor-not-allowed'
              )}
              aria-label={`${t('skinAnalysis.trySample')} ${sample.name}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- local static asset */}
              <img
                src={sample.src}
                alt={sample.alt}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-200 flex items-end p-3">
                <span className="text-sm font-medium text-white w-full text-center">
                  {sample.name}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
