import type { AnalysisResult, ExportOptions, SkinDepth } from '@/types';
import { SKIN_DEPTHS } from '@/types';
import { formatDate, generateId, hexToRgb, getTextColorForBackground } from '@/lib/utils';

/**
 * Safely resolve skin depth key from analysis record, handling legacy 'skinTone' property
 * and providing a guaranteed fallback to 'honey' with valid toneInfo.
 */
function getToneInfo(analysis: AnalysisResult & { skinTone?: string }): { hex: string; borderHex: string; name: string } {
  const depthKey = (analysis.skinDepth ?? analysis.skinTone ?? 'honey').toLowerCase() as SkinDepth;
  return SKIN_DEPTHS[depthKey] ?? SKIN_DEPTHS.honey;
}

export function exportToJSON(analyses: AnalysisResult[], options: ExportOptions): string {
  const data = analyses.map(analysis => ({
    id: analysis.id,
    timestamp: analysis.timestamp,
    date: formatDate(analysis.timestamp),
    skinDepth: analysis.skinDepth,
    confidence: analysis.confidence,
    allScores: analysis.allScores,
    palette: options.includeMetadata ? analysis.palette : analysis.palette.all,
    metadata: options.includeMetadata ? analysis.metadata : undefined,
    tags: analysis.tags,
    notes: analysis.notes,
  }));
  return JSON.stringify(data, null, 2);
}

export function exportToCSV(analyses: AnalysisResult[]): string {
  const headers = [
    'ID',
    'Date',
    'Skin Depth',
    'Confidence',
    'Primary Colors',
    'Secondary Colors',
    'Neutral Colors',
    'All Colors',
    'Processing Time (ms)',
    'Compute Backend',
    'Face Detected',
    'Tags',
    'Notes',
  ];

  const rows = analyses.map(analysis => [
    analysis.id,
    formatDate(analysis.timestamp),
    getToneInfo(analysis).name,
    (analysis.confidence * 100).toFixed(1) + '%',
    analysis.palette.primary.join('; '),
    analysis.palette.secondary.join('; '),
    analysis.palette.neutrals.join('; '),
    analysis.palette.all.join('; '),
    analysis.metadata.processingTime.toFixed(0),
    analysis.metadata.computeBackend,
    analysis.metadata.faceDetected ? 'Yes' : 'No',
    analysis.tags?.join('; ') || '',
    analysis.notes?.replace(/"/g, '""') || '',
  ]);

  return [headers.join(','), ...rows.map(r => r.map(v => `"${v}"`).join(','))].join('\n');
}

export async function exportToPNG(
  analysis: AnalysisResult,
  options: ExportOptions
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  const width = 1200;
  const height = 800;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  // Background
  ctx.fillStyle = '#FAFAFA';
  ctx.fillRect(0, 0, width, height);

  // Title
  ctx.fillStyle = '#0A0A0A';
  ctx.font = 'bold 32px Inter, system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('DeepColor Analysis Report', width / 2, 60);

  // Skin tone badge
  const toneInfo = getToneInfo(analysis);
  ctx.fillStyle = toneInfo.hex;
  ctx.fillRect(width / 2 - 150, 90, 300, 80);
  ctx.fillStyle = getTextColorForBackground(toneInfo.hex);
  ctx.font = 'bold 24px Inter, system-ui';
  ctx.fillText(toneInfo.name, width / 2, 145);

  // Confidence
  ctx.fillStyle = '#71717A';
  ctx.font = '16px Inter, system-ui';
  ctx.fillText(`Confidence: ${(analysis.confidence * 100).toFixed(1)}%`, width / 2, 185);

  // Date
  ctx.fillStyle = '#A1A1AA';
  ctx.font = '14px Inter, system-ui';
  ctx.fillText(formatDate(analysis.timestamp), width / 2, 210);

  // Palette
  const palette = analysis.palette.all;
  const swatchSize = 100;
  const gap = 20;
  const totalWidth = palette.length * swatchSize + (palette.length - 1) * gap;
  const startX = (width - totalWidth) / 2;
  const startY = 260;

  palette.forEach((color, i) => {
    const x = startX + i * (swatchSize + gap);
    const y = startY;

    // Swatch
    ctx.fillStyle = color;
    ctx.fillRect(x, y, swatchSize, swatchSize);

    // Border
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, swatchSize, swatchSize);

    // Hex label
    ctx.fillStyle = getTextColorForBackground(color);
    ctx.font = 'bold 14px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(color.toUpperCase(), x + swatchSize / 2, y + swatchSize + 25);

    // Category label
    let category = '';
    if (i < 3) category = 'Primary';
    else if (i < 6) category = 'Secondary';
    else category = 'Neutral';

    ctx.fillStyle = '#A1A1AA';
    ctx.font = '11px Inter, system-ui';
    ctx.fillText(category, x + swatchSize / 2, y + swatchSize + 42);
  });

  // Image if included
  if (options.includeImage && analysis.imageDataUrl) {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = reject;
      img.src = analysis.imageDataUrl!;
    });

    const imgSize = 200;
    const imgX = width - imgSize - 40;
    const imgY = height - imgSize - 40;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(imgX, imgY, imgSize, imgSize, 12);
    ctx.clip();
    ctx.drawImage(img, imgX, imgY, imgSize, imgSize);
    ctx.restore();

    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 1;
    ctx.strokeRect(imgX, imgY, imgSize, imgSize);
  }

  // Footer
  ctx.fillStyle = '#A1A1AA';
  ctx.font = '12px Inter, system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('Generated by DeepColor • CNN-Based Skin Tone Detection', width / 2, height - 30);
  ctx.fillText(`Model v${analysis.metadata.modelVersion} • ${analysis.metadata.computeBackend.toUpperCase()}`, width / 2, height - 15);

  return new Promise(resolve => canvas.toBlob(blob => resolve(blob!), 'image/png', 1.0));
}

export async function exportToPDF(
  analysis: AnalysisResult,
  options: ExportOptions
): Promise<Blob> {
  // Dynamic import to avoid SSR issues
  const { jsPDF } = await import('jspdf');

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'px',
    format: [1200, 800],
  });

  const width = 1200;
  const height = 800;

  // Background
  pdf.setFillColor('#FAFAFA');
  pdf.rect(0, 0, width, height, 'F');

  // Title
  pdf.setTextColor('#0A0A0A');
  pdf.setFont('helvetica', 'bold');
  pdf.setFontSize(32);
  pdf.text('DeepColor Analysis Report', width / 2, 60, { align: 'center' });

  // Skin tone badge
  const toneInfo = getToneInfo(analysis);
  pdf.setFillColor(toneInfo.hex);
  pdf.roundedRect(width / 2 - 150, 90, 300, 80, 12, 12, 'F');
  pdf.setTextColor(getTextColorForBackground(toneInfo.hex));
  pdf.setFontSize(24);
  pdf.text(toneInfo.name, width / 2, 145, { align: 'center' });

  // Confidence
  pdf.setTextColor('#71717A');
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(16);
  pdf.text(`Confidence: ${(analysis.confidence * 100).toFixed(1)}%`, width / 2, 185, { align: 'center' });

  // Date
  pdf.setTextColor('#A1A1AA');
  pdf.setFontSize(14);
  pdf.text(formatDate(analysis.timestamp), width / 2, 210, { align: 'center' });

  // Palette
  const palette = analysis.palette.all;
  const swatchSize = 100;
  const gap = 20;
  const totalWidth = palette.length * swatchSize + (palette.length - 1) * gap;
  const startX = (width - totalWidth) / 2;
  const startY = 260;

  palette.forEach((color, i) => {
    const x = startX + i * (swatchSize + gap);
    const y = startY;

    pdf.setFillColor(color);
    pdf.roundedRect(x, y, swatchSize, swatchSize, 8, 8, 'F');
    pdf.setDrawColor('rgba(0,0,0,0.1)');
    pdf.setLineWidth(1);
    pdf.roundedRect(x, y, swatchSize, swatchSize, 8, 8, 'S');

    // Hex label
    pdf.setTextColor(getTextColorForBackground(color));
    pdf.setFont('courier', 'bold');
    pdf.setFontSize(14);
    pdf.text(color.toUpperCase(), x + swatchSize / 2, y + swatchSize + 25, { align: 'center' });

    // Category label
    let category = '';
    if (i < 3) category = 'Primary';
    else if (i < 6) category = 'Secondary';
    else category = 'Neutral';

    pdf.setTextColor('#A1A1AA');
    pdf.setFont('helvetica', 'normal');
    pdf.setFontSize(11);
    pdf.text(category, x + swatchSize / 2, y + swatchSize + 42, { align: 'center' });
  });

  // Image if included
  if (options.includeImage && analysis.imageDataUrl) {
    pdf.addImage(analysis.imageDataUrl, 'JPEG', width - 240, height - 240, 200, 200);
  }

  // Footer
  pdf.setTextColor('#A1A1AA');
  pdf.setFont('helvetica', 'normal');
  pdf.setFontSize(12);
  pdf.text('Generated by DeepColor • CNN-Based Skin Tone Detection', width / 2, height - 30, { align: 'center' });
  pdf.text(`Model v${analysis.metadata.modelVersion} • ${analysis.metadata.computeBackend.toUpperCase()}`, width / 2, height - 15, { align: 'center' });

  return pdf.output('blob');
}

export async function downloadBlob(blob: Blob, filename: string): Promise<void> {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function generateFilename(analysis: AnalysisResult, format: ExportOptions['format']): string {
  const date = new Date(analysis.timestamp).toISOString().split('T')[0];
  const tone = analysis.skinDepth;
  return `deepcolor-${tone}-${date}-${generateId().slice(0, 8)}.${format}`;
}

// 9:16 Story Card Export (1080x1920) for Instagram Stories / WhatsApp Status
export async function exportToStoryCard(
  analysis: AnalysisResult,
  bestOutfit?: { topColor: string; bottomColor: string; topName: string; bottomName: string }
): Promise<Blob> {
  const canvas = document.createElement('canvas');
  const width = 1080;
  const height = 1920;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  const toneInfo = getToneInfo(analysis);
  const undertoneInfo = analysis.undertone ? {
    cool: { name: 'Cool', hex: '#6366F1' },
    warm: { name: 'Warm', hex: '#F59E0B' },
    neutral: { name: 'Neutral', hex: '#84CC16' },
    olive: { name: 'Olive', hex: '#65A30D' },
  }[analysis.undertone] : { name: '—', hex: '#71717A' };

  // Helper functions
  const drawRoundedRect = (x: number, y: number, w: number, h: number, r: number) => {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  };

  const getTextColor = (bgHex: string) => {
    const rgb = hexToRgb(bgHex);
    if (!rgb) return '#0A0A0A';
    const luminance = (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255;
    return luminance > 0.5 ? '#0A0A0A' : '#FAFAFA';
  };

  // ===== BACKGROUND GRADIENT =====
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, '#FAFAFA');
  gradient.addColorStop(0.5, toneInfo.hex + '20');
  gradient.addColorStop(1, '#FAFAFA');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  // ===== TOP SECTION: SKIN TONE =====
  const topSectionHeight = 480;

  // Skin tone badge background
  ctx.fillStyle = toneInfo.hex;
  drawRoundedRect(60, 80, width - 120, 180, 24);
  ctx.fill();

  // Skin depth name
  ctx.fillStyle = getTextColor(toneInfo.hex);
  ctx.font = 'bold 48px Inter, system-ui';
  ctx.textAlign = 'center';
  ctx.fillText(toneInfo.name, width / 2, 190);

  // Undertone
  ctx.font = '24px Inter, system-ui';
  ctx.fillText(`${undertoneInfo.name} Undertone`, width / 2, 240);

  // Confidence
  ctx.font = '18px Inter, system-ui';
  ctx.fillStyle = getTextColor(toneInfo.hex) + 'CC';
  ctx.fillText(`${(analysis.confidence * 100).toFixed(0)}% Match`, width / 2, 280);

  // Contrast level
  const contrastLabels = { low: 'Low Contrast', medium: 'Medium Contrast', high: 'High Contrast' };
  ctx.font = '16px Inter, system-ui';
  ctx.fillText(contrastLabels[analysis.contrastLevel], width / 2, 320);

  // DeepColor branding
  ctx.fillStyle = '#312E81';
  ctx.font = 'bold 20px Inter, system-ui';
  ctx.fillText('DeepColor', width / 2, 380);
  ctx.font = '14px Inter, system-ui';
  ctx.fillStyle = '#71717A';
  ctx.fillText('AI Fashion Stylist', width / 2, 410);

  // ===== MIDDLE SECTION: COLORS TO WEAR =====
  let yPos = topSectionHeight + 40;
  const sectionPadding = 60;
  const cardWidth = width - sectionPadding * 2;
  const cardRadius = 20;

  // Wear Colors Card
  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(sectionPadding, yPos, cardWidth, 580, cardRadius);
  ctx.shadowColor = 'rgba(0,0,0,0.08)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 4;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Card header
  ctx.fillStyle = '#059669';
  drawRoundedRect(sectionPadding, yPos, cardWidth, 70, cardRadius);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 24px Inter, system-ui';
  ctx.textAlign = 'left';
  ctx.fillText('✨ Colors That Make You Glow', sectionPadding + 30, yPos + 48);

  // Wear color swatches
  const glowColors = analysis.palette.glow.slice(0, 10);
  const swatchSize = 80;
  const swatchGap = 16;
  const swatchesPerRow = 5;
  const swatchStartY = yPos + 100;

  glowColors.forEach((color, i) => {
    const row = Math.floor(i / swatchesPerRow);
    const col = i % swatchesPerRow;
    const x = sectionPadding + 30 + col * (swatchSize + swatchGap);
    const y = swatchStartY + row * (swatchSize + swatchGap + 30);

    // Swatch background
    ctx.fillStyle = color;
    drawRoundedRect(x, y, swatchSize, swatchSize, 16);
    ctx.fill();

    // Border
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 2;
    drawRoundedRect(x, y, swatchSize, swatchSize, 16);
    ctx.stroke();

    // Hex label
    ctx.fillStyle = getTextColor(color);
    ctx.font = 'bold 14px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(color.toUpperCase(), x + swatchSize / 2, y + swatchSize + 22);

    // Category
    ctx.font = '11px Inter, system-ui';
    ctx.fillStyle = '#71717A';
    const category = i < 3 ? 'Primary' : i < 6 ? 'Secondary' : 'Accent';
    ctx.fillText(category, x + swatchSize / 2, y + swatchSize + 38);
  });

  // ===== AVOID COLORS SECTION =====
  yPos = swatchStartY + 2 * (swatchSize + swatchGap + 30) + 60;

  // Avoid Colors Card
  const avoidColors = analysis.palette.avoid.slice(0, 6);
  const avoidCardHeight = 280;

  ctx.fillStyle = '#FFFFFF';
  drawRoundedRect(sectionPadding, yPos, cardWidth, avoidCardHeight, cardRadius);
  ctx.shadowColor = 'rgba(0,0,0,0.08)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 4;
  ctx.fill();
  ctx.shadowColor = 'transparent';

  // Card header
  ctx.fillStyle = '#DC2626';
  drawRoundedRect(sectionPadding, yPos, cardWidth, 60, cardRadius);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 24px Inter, system-ui';
  ctx.textAlign = 'left';
  ctx.fillText('🚫 Colors That Wash You Out', sectionPadding + 30, yPos + 42);

  // Avoid color swatches
  const avoidSwatchSize = 64;
  const avoidSwatchGap = 12;
  const avoidStartY = yPos + 85;

  avoidColors.forEach((color, i) => {
    const x = sectionPadding + 30 + i * (avoidSwatchSize + avoidSwatchGap);
    const y = avoidStartY;

    ctx.fillStyle = color;
    drawRoundedRect(x, y, avoidSwatchSize, avoidSwatchSize, 12);
    ctx.fill();

    // Diagonal strikethrough
    ctx.strokeStyle = getTextColor(color) + '80';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x + 8, y + avoidSwatchSize - 8);
    ctx.lineTo(x + avoidSwatchSize - 8, y + 8);
    ctx.stroke();

    // Hex label
    ctx.fillStyle = '#71717A';
    ctx.font = 'bold 12px JetBrains Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(color.toUpperCase(), x + avoidSwatchSize / 2, y + avoidSwatchSize + 20);
  });

  // ===== BOTTOM SECTION: BEST OUTFIT =====
  if (bestOutfit) {
    yPos = avoidStartY + avoidSwatchSize + 60;
    const outfitCardHeight = 320;

    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(sectionPadding, yPos, cardWidth, outfitCardHeight, cardRadius);
    ctx.shadowColor = 'rgba(0,0,0,0.08)';
    ctx.shadowBlur = 20;
    ctx.shadowOffsetY = 4;
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Card header
    ctx.fillStyle = '#312E81';
    drawRoundedRect(sectionPadding, yPos, cardWidth, 70, cardRadius);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px Inter, system-ui';
    ctx.textAlign = 'left';
    ctx.fillText('👔 Your Best Outfit Match', sectionPadding + 30, yPos + 48);

    // Outfit visualization - two large color blocks side by side
    const outfitBlockWidth = (cardWidth - 100) / 2;
    const outfitBlockHeight = 180;
    const outfitBlockY = yPos + 100;

    // Top block
    ctx.fillStyle = bestOutfit.topColor;
    drawRoundedRect(sectionPadding + 30, outfitBlockY, outfitBlockWidth, outfitBlockHeight, 16);
    ctx.fill();

    ctx.fillStyle = getTextColor(bestOutfit.topColor);
    ctx.font = 'bold 20px Inter, system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(bestOutfit.topName, sectionPadding + 30 + outfitBlockWidth / 2, outfitBlockY + 60);
    ctx.font = 'bold 18px JetBrains Mono, monospace';
    ctx.fillText(bestOutfit.topColor.toUpperCase(), sectionPadding + 30 + outfitBlockWidth / 2, outfitBlockY + 100);
    ctx.font = '14px Inter, system-ui';
    ctx.fillText('Shirt / Top', sectionPadding + 30 + outfitBlockWidth / 2, outfitBlockY + 140);

    // Bottom block
    ctx.fillStyle = bestOutfit.bottomColor;
    drawRoundedRect(sectionPadding + 30 + outfitBlockWidth + 40, outfitBlockY, outfitBlockWidth, outfitBlockHeight, 16);
    ctx.fill();

    ctx.fillStyle = getTextColor(bestOutfit.bottomColor);
    ctx.font = 'bold 20px Inter, system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(bestOutfit.bottomName, sectionPadding + 30 + outfitBlockWidth + 40 + outfitBlockWidth / 2, outfitBlockY + 60);
    ctx.font = 'bold 18px JetBrains Mono, monospace';
    ctx.fillText(bestOutfit.bottomColor.toUpperCase(), sectionPadding + 30 + outfitBlockWidth + 40 + outfitBlockWidth / 2, outfitBlockY + 100);
    ctx.font = '14px Inter, system-ui';
    ctx.fillText('Pants / Bottom', sectionPadding + 30 + outfitBlockWidth + 40 + outfitBlockWidth / 2, outfitBlockY + 140);

    yPos += outfitCardHeight + 30;
  }

  // ===== FOOTER =====
  ctx.fillStyle = '#71717A';
  ctx.font = '14px Inter, system-ui';
  ctx.textAlign = 'center';
  ctx.fillText('Generated by DeepColor', width / 2, height - 60);
  ctx.fillText(`@deepcolor.ai • ${new Date().toLocaleDateString()}`, width / 2, height - 35);

  return new Promise(resolve => canvas.toBlob(blob => resolve(blob!), 'image/png', 1.0));
}
