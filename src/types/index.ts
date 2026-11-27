export type SkinTone = 'ivory' | 'sand' | 'honey' | 'caramel' | 'espresso';

export interface SkinToneInfo {
  id: SkinTone;
  name: string;
  description: string;
  hex: string;
  borderHex: string;
  palette: {
    primary: string[];
    secondary: string[];
    neutrals: string[];
  };
}

export const SKIN_TONES: Record<SkinTone, SkinToneInfo> = {
  ivory: {
    id: 'ivory',
    name: 'Ivory',
    description: 'Cool, porcelain-like with pink undertones',
    hex: '#FFFFF0',
    borderHex: '#E8E8D0',
    palette: {
      primary: ['#00CED1', '#FF7F50', '#FF2400'], // Turquoise, Coral, Warm Red
      secondary: ['#4682B4', '#FF6347', '#FFD700'], // Steel Blue, Tomato, Gold
      neutrals: ['#F5F5DC', '#FFFFFF'], // Beige, White
    },
  },
  sand: {
    id: 'sand',
    name: 'Sand',
    description: 'Warm, golden beige with yellow undertones',
    hex: '#F4E4BC',
    borderHex: '#DCC896',
    palette: {
      primary: ['#FFD700', '#8B7355', '#000080'], // Gold, Earth Tone, Navy
      secondary: ['#DAA520', '#A0522D', '#4169E1'], // Goldenrod, Sienna, Royal Blue
      neutrals: ['#F5F5DC', '#FFFFFF'], // Beige, White
    },
  },
  honey: {
    id: 'honey',
    name: 'Honey',
    description: 'Rich, warm amber with golden undertones',
    hex: '#E8B45B',
    borderHex: '#D4A047',
    palette: {
      primary: ['#50C878', '#800020', '#6B8E23'], // Emerald, Burgundy, Olive
      secondary: ['#228B22', '#DC143C', '#8FBC8F'], // Forest Green, Crimson, Dark Sea Green
      neutrals: ['#F5F5DC', '#FFF8DC'], // Beige, Cornsilk
    },
  },
  caramel: {
    id: 'caramel',
    name: 'Caramel',
    description: 'Deep, warm brown with reddish undertones',
    hex: '#C68958',
    borderHex: '#B07648',
    palette: {
      primary: ['#E2725B', '#FFDB58', '#4169E1'], // Terracotta, Mustard, Royal Blue
      secondary: ['#CD5C5C', '#DAA520', '#0000CD'], // Indian Red, Goldenrod, Medium Blue
      neutrals: ['#F5F5DC', '#FFF8DC'], // Beige, Cornsilk
    },
  },
  espresso: {
    id: 'espresso',
    name: 'Espresso',
    description: 'Deep, rich brown with cool undertones',
    hex: '#5D3A2B',
    borderHex: '#4A2E23',
    palette: {
      primary: ['#800080', '#FFFFFF', '#FF00FF'], // Purple, Bright White, Fuchsia
      secondary: ['#9400D3', '#F0F8FF', '#FF1493'], // Dark Violet, Alice Blue, Deep Pink
      neutrals: ['#F5F5DC', '#FFFFFF'], // Beige, White
    },
  },
};

export const SKIN_TONE_ORDER: SkinTone[] = ['ivory', 'sand', 'honey', 'caramel', 'espresso'];

export interface AnalysisResult {
  id: string;
  timestamp: number;
  skinTone: SkinTone;
  confidence: number;
  allScores: Record<SkinTone, number>;
  palette: {
    primary: string[];
    secondary: string[];
    neutrals: string[];
    all: string[];
  };
  metadata: {
    processingTime: number;
    modelVersion: string;
    faceDetected: boolean;
    boundingBox: { x: number; y: number; width: number; height: number } | null;
    imageWidth: number;
    imageHeight: number;
    computeBackend: 'webgpu' | 'wasm';
  };
  imageDataUrl?: string; // For history display
  tags?: string[];
  notes?: string;
}

export interface HistoryFilters {
  search: string;
  skinTone: SkinTone | 'all';
  dateRange: 'all' | 'today' | 'week' | 'month';
  sortBy: 'newest' | 'oldest' | 'confidence';
}

export interface ExportOptions {
  format: 'json' | 'csv' | 'png' | 'pdf';
  includeImage: boolean;
  includeMetadata: boolean;
}

export interface TelemetryData {
  modelLoadTime: number;
  inferenceTime: number;
  computeBackend: 'webgpu' | 'wasm';
  modelCached: boolean;
  timestamp: number;
}

export interface ShortcutAction {
  id: string;
  label: string;
  description: string;
  keys: string[];
  action: () => void;
  global?: boolean;
}

export interface CommandPaletteItem {
  id: string;
  label: string;
  description: string;
  icon?: React.ReactNode;
  keys?: string[];
  action: () => void;
  section?: string;
}

export interface SampleImage {
  id: string;
  name: string;
  skinTone: SkinTone;
  src: string;
  alt: string;
}