'use client';

import * as React from 'react';
import { useWardrobe } from '@/hooks/use-wardrobe';
import { useI18n } from '@/lib/i18n';
import { toast } from 'sonner';
import { GarmentSwatch } from '@/components/ui/garment-swatch';
import { GarmentPreview } from '@/components/features/GarmentPreview';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { CameraCapture } from '@/components/features/CameraCapture';
import { cn } from '@/lib/utils';
import type { GarmentItem, GarmentCategory } from '@/types';
import { GARMENT_CATEGORIES, SAMPLE_WARDROBE_ITEMS } from '@/lib/constants';
import { extractGarmentColor, generateThumbnail } from '@/lib/garment-color';
import {
  Upload,
  Plus,
  Trash2,
  Heart,
  Eye,
  Edit2,
  Camera,
  Image,
  X,
  Check,
  Grid,
  List,
  Filter,
} from 'lucide-react';

interface WardrobeProps {
  skinDepth?: string;
  undertone?: string;
}

export function Wardrobe({ skinDepth, undertone }: WardrobeProps) {
  const { t } = useI18n();
  const {
    items,
    loading,
    error,
    addItem,
    removeItem,
    toggleFavorite,
    updateItem,
    getItemsByCategory,
    getFavorites,
    loadSampleWardrobe,
    clearWardrobe,
    refresh,
  } = useWardrobe();

  const [activeCategory, setActiveCategory] = React.useState<GarmentCategory | 'all' | 'favorites'>('all');
  const [viewMode, setViewMode] = React.useState<'grid' | 'list'>('grid');
  const [showUploadDialog, setShowUploadDialog] = React.useState(false);
  const [showEditDialog, setShowEditDialog] = React.useState<GarmentItem | null>(null);
  const [uploadCategory, setUploadCategory] = React.useState<GarmentCategory>('top');
  const [uploadName, setUploadName] = React.useState('');
  const [uploadTags, setUploadTags] = React.useState('');
  const [dragActive, setDragActive] = React.useState<string | null>(null);
  const [showConfirmDelete, setShowConfirmDelete] = React.useState<string | null>(null);
  const [previewItem, setPreviewItem] = React.useState<GarmentItem | null>(null);

  // Camera capture state
  const [isCameraOpen, setIsCameraOpen] = React.useState(false);
  const [cameraCategory, setCameraCategory] = React.useState<GarmentCategory>('top');
  const [cameraExtractedColor, setCameraExtractedColor] = React.useState<string | null>(null);
  const [cameraColorName, setCameraColorName] = React.useState<string | null>(null);
  const [cameraPalette, setCameraPalette] = React.useState<string[]>([]);
  const [cameraConfidence, setCameraConfidence] = React.useState<number>(0);
  const [cameraDataUrl, setCameraDataUrl] = React.useState<string | null>(null);

  const filteredItems = activeCategory === 'all' ? items : items.filter(i => i.category === activeCategory);
  const favoriteItems = items.filter(i => i.favorite);

  const categoryTabs: { id: GarmentCategory | 'all' | 'favorites'; label: string; icon: React.ReactNode; count: number }[] = [
    { id: 'all', label: 'All', icon: <Grid className="h-4 w-4" />, count: items.length },
    { id: 'favorites', label: 'Favorites', icon: <Heart className="h-4 w-4" />, count: favoriteItems.length },
    ...(['top', 'bottom', 'layer', 'footwear'] as GarmentCategory[]).map(cat => ({
      id: cat,
      label: GARMENT_CATEGORIES[cat].label,
      icon: React.createElement(cat === 'top' ? Image : cat === 'bottom' ? Image : cat === 'layer' ? Image : Image, { className: 'h-4 w-4' }),
      count: items.filter(i => i.category === cat).length,
    })),
  ];

  const handleFileUpload = async (file: File) => {
    const item = await addItem(file, uploadCategory, uploadName || undefined, uploadTags.split(',').map(t => t.trim()).filter(Boolean));
    if (item) {
      setShowUploadDialog(false);
      setUploadName('');
      setUploadTags('');
      toast.success(t('wardrobe.itemAdded'), { description: item.name });
    }
  };

  const handleDragOver = (e: React.DragEvent, category: GarmentCategory) => {
    e.preventDefault();
    setDragActive(category);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(null);
  };

  const handleDrop = (e: React.DragEvent, category: GarmentCategory) => {
    e.preventDefault();
    setDragActive(null);
    const file = e.dataTransfer.files[0];
    if (file) {
      setUploadCategory(category);
      handleFileUpload(file);
    }
  };

  const handleEdit = (item: GarmentItem) => {
    setShowEditDialog(item);
    setUploadName(item.name);
    setUploadTags(item.tags.join(', '));
  };

  const handleSaveEdit = async () => {
    if (showEditDialog) {
      await updateItem(showEditDialog.id, { name: uploadName, tags: uploadTags.split(',').map(t => t.trim()).filter(Boolean) });
      setShowEditDialog(null);
      setUploadName('');
      setUploadTags('');
      toast.success(t('wardrobe.itemUpdated'));
    }
  };

  const handleCameraCapture = async (dataUrl: string, videoElement: HTMLVideoElement) => {
    try {
      const extracted = await extractGarmentColor(videoElement, cameraCategory);

      setCameraExtractedColor(extracted.dominantColor);
      setCameraColorName(extracted.colorName);
      setCameraPalette(extracted.palette);
      setCameraConfidence(extracted.confidence);
      setCameraDataUrl(dataUrl);

      // Pre-fill upload dialog
      setUploadName(extracted.colorName);
      setUploadCategory(cameraCategory);
      setUploadTags('');
    } catch (error) {
      console.error('Failed to extract garment color:', error);
      toast.error(t('wardrobe.cameraError'));
    }
  };

  const handleSaveCameraToWardrobe = async () => {
    if (!cameraDataUrl || !cameraExtractedColor || !cameraColorName) return;

    try {
      // Convert data URL to blob
      const response = await fetch(cameraDataUrl);
      const blob = await response.blob();
      const file = new File([blob], `${cameraCategory}-${Date.now()}.jpg`, { type: 'image/jpeg' });

      // Use the addItem function from the hook
      const item = await addItem(file, cameraCategory, cameraColorName, []);

      if (item) {
        // Reset camera state
        setCameraExtractedColor(null);
        setCameraColorName(null);
        setCameraPalette([]);
        setCameraConfidence(0);
        setCameraDataUrl(null);
        setIsCameraOpen(false);
        setShowUploadDialog(false);
        toast.success(t('wardrobe.itemAdded'), { description: item.name });
      }
    } catch (error) {
      console.error('Failed to save camera capture to wardrobe:', error);
      toast.error(t('wardrobe.saveError'));
    }
  };

  const handleDelete = async (id: string) => {
    await removeItem(id);
    setShowConfirmDelete(null);
    toast.success(t('wardrobe.itemDeleted'));
  };

  const renderUploadZone = (category: GarmentCategory) => (
    <div
      className={cn(
        'relative border-2 border-dashed rounded-xl p-6 text-center transition-all duration-200',
        'hover:border-brand/50',
        dragActive === category && 'border-brand bg-brand/5'
      )}
      onDragOver={(e) => handleDragOver(e, category)}
      onDragLeave={handleDragLeave}
      onDrop={(e) => handleDrop(e, category)}
    >
      <input
        type="file"
        accept="image/*"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileUpload(file);
          e.target.value = '';
        }}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        aria-label={`Upload ${GARMENT_CATEGORIES[category].label.toLowerCase()} image`}
      />
      <Upload className="mx-auto h-10 w-10 text-fg-muted mb-3 opacity-50" />
      <h4 className="font-medium text-fg mb-1">Add {GARMENT_CATEGORIES[category].label}</h4>
      <p className="text-fg-muted text-sm">Drag & drop or click to upload</p>
    </div>
  );

  const renderItemCard = (item: GarmentItem) => (
    <div className="group relative">
      <div className="aspect-square rounded-xl overflow-hidden bg-canvas-sunken relative">
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ backgroundColor: item.dominantColor }}
        >
          <span className="text-4xl font-bold" style={{ color: getTextColor(item.dominantColor) }}>
            {item.dominantColor.toUpperCase()}
          </span>
        </div>

        {/* Favorite badge */}
        <div className="absolute top-2 right-2">
          <button
            onClick={(e) => { e.stopPropagation(); toggleFavorite(item.id); }}
            className={cn(
              'p-1.5 rounded-full transition-colors',
              item.favorite ? 'bg-red-500 text-white' : 'bg-white/80 text-fg-muted hover:bg-red-100'
            )}
            aria-label={item.favorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart className={cn('h-4 w-4', item.favorite && 'fill-current')} />
          </button>
        </div>

        {/* Category badge */}
        <div className="absolute bottom-2 left-2">
          <Badge variant="secondary" className="text-xs px-2 py-0.5">
            {GARMENT_CATEGORIES[item.category].label}
          </Badge>
        </div>

        {/* Actions on hover */}
        <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
          <button
            onClick={(e) => { e.stopPropagation(); setPreviewItem(item); }}
            className="p-2 rounded-full bg-white/90 text-fg hover:bg-white transition-colors"
            aria-label="Preview item with store search links"
          >
            <Eye className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); handleEdit(item); }}
            className="p-2 rounded-full bg-white/90 text-fg hover:bg-white transition-colors"
            aria-label="Edit item"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setShowConfirmDelete(item.id); }}
            className="p-2 rounded-full bg-white/90 text-error hover:bg-red-50 transition-colors"
            aria-label="Delete item"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-2 text-center">
        <p className="font-medium text-fg truncate" title={item.name}>{item.name}</p>
        <p className="text-xs text-fg-muted font-mono">{item.dominantColor.toUpperCase()}</p>
        <p className="text-xs text-fg-subtle">{item.colorName}</p>
      </div>
    </div>
  );

  const renderItemRow = (item: GarmentItem) => (
    <tr className="border-b border-border/50 hover:bg-canvas-sunken/50">
      <td className="py-3 px-4">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg flex-shrink-0"
            style={{ backgroundColor: item.dominantColor }}
          />
          <div>
            <p className="font-medium text-fg">{item.name}</p>
            <p className="text-xs text-fg-muted font-mono">{item.dominantColor.toUpperCase()}</p>
          </div>
        </div>
      </td>
      <td className="py-3 px-4">
        <Badge variant="secondary" className="text-xs">{GARMENT_CATEGORIES[item.category].label}</Badge>
      </td>
      <td className="py-3 px-4 text-sm text-fg-muted">{item.tags.join(', ') || '—'}</td>
      <td className="py-3 px-4 text-sm text-fg-muted">
        {new Date(item.uploadedAt).toLocaleDateString()}
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center gap-2">
          <button
            onClick={(e) => { e.stopPropagation(); toggleFavorite(item.id); }}
            className={cn('p-1.5 rounded', item.favorite ? 'text-red-500' : 'text-fg-muted hover:text-red-500')}
            aria-label={item.favorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <Heart className={cn('h-4 w-4', item.favorite && 'fill-current')} />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); handleEdit(item); }}
            className="p-1.5 rounded text-fg-muted hover:text-fg"
            aria-label="Edit"
          >
            <Edit2 className="h-4 w-4" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); setShowConfirmDelete(item.id); }}
            className="p-1.5 rounded text-fg-muted hover:text-error"
            aria-label="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </td>
    </tr>
  );

  const getTextColor = (hex: string) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return '#0A0A0A';
    const luminance = (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255;
    return luminance > 0.5 ? '#0A0A0A' : '#FAFAFA';
  };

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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-fg">My Wardrobe</h2>
          <p className="text-fg-muted text-sm">
            {items.length} items • {favoriteItems.length} favorites
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={() => setViewMode('grid')} aria-label="Grid view">
            <Grid className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setViewMode('list')} aria-label="List view">
            <List className="h-5 w-5" />
          </Button>
          <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Item
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add to Wardrobe</DialogTitle>
                <DialogDescription>Upload a photo or scan with camera</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                {/* Input method tabs */}
                <div className="flex gap-2" role="tablist">
                  <button
                    role="tab"
                    aria-selected={!isCameraOpen}
                    onClick={() => {
                      setIsCameraOpen(false);
                      setCameraExtractedColor(null);
                      setCameraColorName(null);
                      setCameraPalette([]);
                      setCameraConfidence(0);
                      setCameraDataUrl(null);
                    }}
                    className={cn(
                      'flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors',
                      !isCameraOpen
                        ? 'bg-brand text-brand-fg'
                        : 'bg-canvas-sunken text-fg-muted hover:bg-canvas-sunken/50 hover:text-fg'
                    )}
                  >
                    <Upload className="h-4 w-4 mr-1 inline" />
                    Gallery
                  </button>
                  <button
                    role="tab"
                    aria-selected={isCameraOpen}
                    onClick={() => {
                      setCameraCategory(uploadCategory);
                      setIsCameraOpen(true);
                    }}
                    className={cn(
                      'flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors',
                      isCameraOpen
                        ? 'bg-brand text-brand-fg'
                        : 'bg-canvas-sunken text-fg-muted hover:bg-canvas-sunken/50 hover:text-fg'
                    )}
                  >
                    <Camera className="h-4 w-4 mr-1 inline" />
                    Scan
                  </button>
                </div>

                {!isCameraOpen ? (
                  <>
                    <div>
                      <label className="block text-sm font-medium mb-2">Category</label>
                      <select
                        value={uploadCategory}
                        onChange={(e) => setUploadCategory(e.target.value as GarmentCategory)}
                        className="w-full px-3 py-2 bg-canvas-sunken border border-border rounded-lg focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                      >
                        {(['top', 'bottom', 'layer', 'footwear'] as GarmentCategory[]).map(cat => (
                          <option key={cat} value={cat}>{GARMENT_CATEGORIES[cat].label}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Name (optional)</label>
                      <input
                        type="text"
                        value={uploadName}
                        onChange={(e) => setUploadName(e.target.value)}
                        placeholder="e.g., Navy Button-Down"
                        className="w-full px-3 py-2 bg-canvas-sunken border border-border rounded-lg focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
                      <input
                        type="text"
                        value={uploadTags}
                        onChange={(e) => setUploadTags(e.target.value)}
                        placeholder="e.g., work, cotton, formal"
                        className="w-full px-3 py-2 bg-canvas-sunken border border-border rounded-lg focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                      />
                    </div>
                    <div className="border-2 border-dashed border-border rounded-xl p-6 text-center">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleFileUpload(file);
                        }}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      />
                      <Upload className="mx-auto h-10 w-10 text-fg-muted mb-2 opacity-50" />
                      <p className="text-fg-muted text-sm">Drop image here or click to select</p>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-sm font-medium mb-2">Category</label>
                      <select
                        value={cameraCategory}
                        onChange={(e) => setCameraCategory(e.target.value as GarmentCategory)}
                        className="w-full px-3 py-2 bg-canvas-sunken border border-border rounded-lg focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                      >
                        {(['top', 'bottom', 'layer', 'footwear'] as GarmentCategory[]).map(cat => (
                          <option key={cat} value={cat}>{GARMENT_CATEGORIES[cat].label}</option>
                        ))}
                      </select>
                    </div>

                    {!cameraExtractedColor ? (
                      <div className="border-2 border-dashed border-border rounded-xl p-6 text-center">
                        <Camera className="mx-auto h-12 w-12 text-brand mb-3 opacity-50" />
                        <h4 className="font-medium text-fg mb-1">Scan Your Garment</h4>
                        <p className="text-fg-muted text-sm mb-4">
                          Position your {GARMENT_CATEGORIES[cameraCategory].label.toLowerCase()} in the frame
                        </p>
                        <Button
                          onClick={() => setIsCameraOpen(true)}
                          className="gap-2"
                          size="lg"
                        >
                          <Camera className="h-4 w-4" />
                          Open Camera
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="bg-canvas-sunken rounded-xl p-4">
                          <div className="flex items-center gap-4 mb-3">
                            <div
                              className="w-16 h-16 rounded-lg border border-border flex-shrink-0"
                              style={{ backgroundColor: cameraExtractedColor }}
                            />
                            <div className="flex-1">
                              <p className="font-medium text-fg">Detected: {cameraColorName}</p>
                              <p className="text-sm font-mono text-fg-muted">{cameraExtractedColor}</p>
                              <p className="text-xs text-fg-subtle mt-1">{Math.round(cameraConfidence * 100)}% confidence</p>
                            </div>
                          </div>
                          <div className="flex gap-1">
                            {cameraPalette.slice(0, 5).map((c, i) => (
                              <span
                                key={i}
                                className="w-8 h-8 rounded border border-border flex-shrink-0"
                                style={{ backgroundColor: c }}
                              />
                            ))}
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Name</label>
                          <input
                            type="text"
                            value={uploadName}
                            onChange={(e) => setUploadName(e.target.value)}
                            placeholder="e.g., Navy Button-Down"
                            className="w-full px-3 py-2 bg-canvas-sunken border border-border rounded-lg focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
                          <input
                            type="text"
                            value={uploadTags}
                            onChange={(e) => setUploadTags(e.target.value)}
                            placeholder="e.g., work, cotton, formal"
                            className="w-full px-3 py-2 bg-canvas-sunken border border-border rounded-lg focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" onClick={() => {
                            setIsCameraOpen(false);
                            setCameraExtractedColor(null);
                            setCameraColorName(null);
                            setCameraPalette([]);
                            setCameraConfidence(0);
                            setCameraDataUrl(null);
                          }} className="flex-1">
                            Retake
                          </Button>
                          <Button onClick={handleSaveCameraToWardrobe} className="flex-1 gap-2">
                            <Check className="h-4 w-4" />
                            Save to Wardrobe
                          </Button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
              <DialogFooter>
                <Button variant="ghost" onClick={() => {
                  setShowUploadDialog(false);
                  setIsCameraOpen(false);
                  setCameraExtractedColor(null);
                  setCameraColorName(null);
                  setCameraPalette([]);
                  setCameraConfidence(0);
                  setCameraDataUrl(null);
                }}>Cancel</Button>
                <Button onClick={() => setShowUploadDialog(false)}>Done</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist">
        {categoryTabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeCategory === tab.id}
            onClick={() => setActiveCategory(tab.id)}
            className={cn(
              'px-3 py-1.5 rounded-full text-sm font-medium transition-all',
              'flex items-center gap-1.5',
              activeCategory === tab.id
                ? 'bg-brand text-brand-fg shadow-sm'
                : 'bg-canvas-elevated text-fg-muted hover:bg-canvas-sunken hover:text-fg'
            )}
          >
            {tab.icon}
            {tab.label}
            <span className={cn('px-1.5 py-0.5 rounded-full text-xs', activeCategory === tab.id ? 'bg-brand-fg/20' : 'bg-canvas-sunken')}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Wardrobe Items */}
      {items.length === 0 ? (
        <Card className="p-12 text-center">
          <Image className="mx-auto h-20 w-20 text-fg-muted/30 mb-6" />
          <h3 className="text-xl font-semibold text-fg mb-2">Your Wardrobe is Empty</h3>
          <p className="text-fg-muted mb-6 max-w-md mx-auto">
            Start building your digital closet by uploading photos of your clothes.
            We&apos;ll automatically extract the dominant colors for outfit matching.
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button onClick={() => setShowUploadDialog(true)} size="lg">
              <Upload className="h-4 w-4 mr-2" />
              Upload First Item
            </Button>
            <Button variant="secondary" onClick={() => loadSampleWardrobe()} size="lg">
              Load Sample Wardrobe
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {filteredItems.map(item => (
                <div key={item.id}>{renderItemCard(item)}</div>
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full" role="table">
                <thead>
                  <tr className="border-b border-border text-left text-sm font-medium text-fg-muted">
                    <th className="py-3 px-4">Item</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Tags</th>
                    <th className="py-3 px-4">Added</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.map(item => (
                    <React.Fragment key={item.id}>{renderItemRow(item)}</React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {filteredItems.length === 0 && items.length > 0 && (
            <Card className="p-8 text-center">
              <Filter className="mx-auto h-12 w-12 text-fg-muted/30 mb-4" />
              <h4 className="font-medium text-fg mb-1">No items in this category</h4>
              <p className="text-fg-muted text-sm mb-4">
                Add some {activeCategory !== 'all' && activeCategory !== 'favorites' ? GARMENT_CATEGORIES[activeCategory as GarmentCategory].label.toLowerCase() : 'items'} to see them here
              </p>
              <Button onClick={() => setShowUploadDialog(true)}>Add Item</Button>
            </Card>
          )}
        </>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!showConfirmDelete} onOpenChange={(open) => !open && setShowConfirmDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Item?</DialogTitle>
            <DialogDescription>This action cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowConfirmDelete(null)}>Cancel</Button>
            <Button variant="danger" onClick={() => showConfirmDelete && handleDelete(showConfirmDelete)}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!showEditDialog} onOpenChange={(open) => !open && setShowEditDialog(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Item</DialogTitle>
            <DialogDescription>Update name and tags</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <label className="block text-sm font-medium mb-2">Name</label>
              <input
                type="text"
                value={uploadName}
                onChange={(e) => setUploadName(e.target.value)}
                className="w-full px-3 py-2 bg-canvas-sunken border border-border rounded-lg focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
              <input
                type="text"
                value={uploadTags}
                onChange={(e) => setUploadTags(e.target.value)}
                className="w-full px-3 py-2 bg-canvas-sunken border border-border rounded-lg focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowEditDialog(null)}>Cancel</Button>
            <Button onClick={handleSaveEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Camera Capture Modal */}
      <CameraCapture
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={handleCameraCapture}
        facingMode="environment"
      />
    
      {/* Garment Preview Dialog */}
      <Dialog open={!!previewItem} onOpenChange={(open) => !open && setPreviewItem(null)}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{previewItem?.name}</DialogTitle>
            <DialogDescription>Color preview with shopping search links</DialogDescription>
          </DialogHeader>
          {previewItem && (
            <GarmentPreview
              garment={{
                name: previewItem.name,
                hex: previewItem.dominantColor,
                colorName: previewItem.colorName,
                category: previewItem.category,
                imageUrl: previewItem.thumbnailDataUrl,
              }}
            />
          )}
        </DialogContent>
      </Dialog>
</div>
  );
}