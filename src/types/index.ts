export type SkinDepth = 'ivory' | 'sand' | 'honey' | 'caramel' | 'espresso';
export type Undertone = 'cool' | 'warm' | 'neutral' | 'olive';
export type ContrastLevel = 'low' | 'medium' | 'high';
export type GarmentCategory = 'top' | 'bottom' | 'layer' | 'footwear';
export type Occasion = 'college-fit' | 'placement-interview' | 'date-night' | 'shaadi-festive' | 'party-night-out' | 'navratri' | 'diwali' | 'holi' | 'eid' | 'karwa-chauth' | 'pongal' | 'onam';
export type Gender = 'male' | 'female' | 'unisex';
export type Language = 'en' | 'hi' | 'hinglish';

export type BudgetTier = 'everyday' | 'mid-range' | 'luxury';

export const BUDGET_TIERS: Record<BudgetTier, { label: string; priceRangeINR: string; description: string }> = {
  everyday: { label: 'Everyday', priceRangeINR: 'Under ₹1,500', description: 'Budget-friendly picks from street markets & value brands' },
  'mid-range': { label: 'Mid-Range', priceRangeINR: '₹1,500 – ₹7,000', description: 'Quality brands like Myntra/Ajio house labels & H&M, Zara' },
  luxury: { label: 'Luxury', priceRangeINR: '₹7,000+', description: 'Premium & designer labels' },
};

export interface FaceDetectionResult {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  landmarks?: Array<{ x: number; y: number }>;
  source: 'blazeface' | 'mediapipe' | 'manual' | 'demo' | 'face-detector-api' | 'skin-chroma' | 'fallback';
}

export interface SkinAnalysisResult {
  skinDepth: SkinDepth;
  undertone: Undertone;
  contrastLevel: ContrastLevel;
  confidence: number;
  scores: {
    depth: Record<SkinDepth, number>;
    undertone: Record<Undertone, number>;
    contrast: Record<ContrastLevel, number>;
  };
}

export interface SkinToneInfo {
  id: SkinDepth;
  name: string;
  description: string;
  hex: string;
  borderHex: string;
  palette: {
    primary: string[];
    secondary: string[];
    neutrals: string[];
    glow: string[];
    avoid: string[];
  };
}

export interface UndertoneInfo {
  id: Undertone;
  name: string;
  description: string;
  hex: string;
  characteristics: string[];
  glowColors: string[];
  avoidColors: string[];
}

export interface ContrastInfo {
  id: ContrastLevel;
  name: string;
  description: string;
  hex: string;
  stylingTips: string[];
}

export const SKIN_DEPTHS: Record<SkinDepth, SkinToneInfo> = {
  ivory: {
    id: 'ivory',
    name: 'Ivory',
    description: 'Cool, porcelain-like with pink undertones',
    hex: '#FFFFF0',
    borderHex: '#E8E8D0',
    palette: {
      primary: ['#00CED1', '#FF7F50', '#FF2400'],
      secondary: ['#4682B4', '#FF6347', '#FFD700'],
      neutrals: ['#F5F5DC', '#FFFFFF'],
      glow: ['#00CED1', '#FF7F50', '#FF2400', '#4682B4', '#FFD700', '#9370DB', '#20B2AA', '#FF69B4'],
      avoid: ['#FFFFF0', '#F5F5DC', '#FFF8DC', '#FFFFE0', '#F0E68C'],
    },
  },
  sand: {
    id: 'sand',
    name: 'Sand',
    description: 'Warm, golden beige with yellow undertones',
    hex: '#F4E4BC',
    borderHex: '#DCC896',
    palette: {
      primary: ['#FFD700', '#8B7355', '#000080'],
      secondary: ['#DAA520', '#A0522D', '#4169E1'],
      neutrals: ['#F5F5DC', '#FFFFFF'],
      glow: ['#FFD700', '#8B7355', '#000080', '#DAA520', '#4169E1', '#8FBC8F', '#CD5C5C', '#6A5ACD'],
      avoid: ['#F4E4BC', '#F5F5DC', '#FFF8DC', '#FFFFE0', '#F0E68C', '#E6E6FA'],
    },
  },
  honey: {
    id: 'honey',
    name: 'Honey',
    description: 'Rich, warm amber with golden undertones',
    hex: '#E8B45B',
    borderHex: '#D4A047',
    palette: {
      primary: ['#50C878', '#800020', '#6B8E23'],
      secondary: ['#228B22', '#DC143C', '#8FBC8F'],
      neutrals: ['#F5F5DC', '#FFF8DC'],
      glow: ['#50C878', '#800020', '#6B8E23', '#228B22', '#DC143C', '#4682B4', '#FF8C00', '#9932CC'],
      avoid: ['#E8B45B', '#FFF8DC', '#F5DEB3', '#FFDAB9', '#FFE4B5', '#F0E68C'],
    },
  },
  caramel: {
    id: 'caramel',
    name: 'Caramel',
    description: 'Deep, warm brown with reddish undertones',
    hex: '#C68958',
    borderHex: '#B07648',
    palette: {
      primary: ['#E2725B', '#FFDB58', '#4169E1'],
      secondary: ['#CD5C5C', '#DAA520', '#0000CD'],
      neutrals: ['#F5F5DC', '#FFF8DC'],
      glow: ['#E2725B', '#FFDB58', '#4169E1', '#CD5C5C', '#DAA520', '#50C878', '#FF6347', '#8A2BE2'],
      avoid: ['#C68958', '#D2B48C', '#DEB887', '#F5DEB3', '#FFF8DC', '#F0E68C'],
    },
  },
  espresso: {
    id: 'espresso',
    name: 'Espresso',
    description: 'Deep, rich brown with cool undertones',
    hex: '#5D3A2B',
    borderHex: '#4A2E23',
    palette: {
      primary: ['#800080', '#FFFFFF', '#FF00FF'],
      secondary: ['#9400D3', '#F0F8FF', '#FF1493'],
      neutrals: ['#F5F5DC', '#FFFFFF'],
      glow: ['#800080', '#FFFFFF', '#FF00FF', '#9400D3', '#F0F8FF', '#FF1493', '#00FFFF', '#FFD700'],
      avoid: ['#5D3A2B', '#8B4513', '#A0522D', '#CD853F', '#D2691E', '#6B4423'],
    },
  },
};

export const SKIN_DEPTH_ORDER: SkinDepth[] = ['ivory', 'sand', 'honey', 'caramel', 'espresso'];

export const UNDERTONES: Record<Undertone, UndertoneInfo> = {
  cool: {
    id: 'cool',
    name: 'Cool',
    description: 'Pink, red, or bluish undertones',
    hex: '#6366F1',
    characteristics: ['Veins appear blue/purple', 'Silver jewelry flatters', 'Burns easily in sun'],
    glowColors: ['#00CED1', '#4682B4', '#9370DB', '#20B2AA', '#FF69B4', '#4169E1', '#6A5ACD', '#00FFFF'],
    avoidColors: ['#FFD700', '#FFA500', '#FF8C00', '#DAA520', '#F0E68C', '#FFF8DC'],
  },
  warm: {
    id: 'warm',
    name: 'Warm',
    description: 'Yellow, golden, or peachy undertones',
    hex: '#F59E0B',
    characteristics: ['Veins appear green', 'Gold jewelry flatters', 'Tans easily in sun'],
    glowColors: ['#FFD700', '#FF8C00', '#E2725B', '#CD5C5C', '#50C878', '#6B8E23', '#FF6347', '#FFDB58'],
    avoidColors: ['#00CED1', '#4682B4', '#9370DB', '#20B2AA', '#4169E1', '#6A5ACD'],
  },
  neutral: {
    id: 'neutral',
    name: 'Neutral',
    description: 'Balanced mix of cool and warm',
    hex: '#84CC16',
    characteristics: ['Veins appear blue-green', 'Both gold & silver work', 'Tans then burns'],
    glowColors: ['#FFD700', '#00CED1', '#50C878', '#800020', '#FF2400', '#4169E1', '#9370DB', '#FF69B4'],
    avoidColors: ['#FFFFF0', '#F5F5DC', '#FFF8DC', '#5D3A2B', '#8B4513'],
  },
  olive: {
    id: 'olive',
    name: 'Olive',
    description: 'Greenish/grayish undertone with warmth',
    hex: '#65A30D',
    characteristics: ['Greenish cast to skin', 'Gold jewelry preferred', 'Tans easily, rarely burns'],
    glowColors: ['#6B8E23', '#50C878', '#FFD700', '#E2725B', '#FF8C00', '#DAA520', '#CD5C5C', '#8FBC8F'],
    avoidColors: ['#00CED1', '#4682B4', '#9370DB', '#FF69B4', '#F0F8FF'],
  },
};

export const UNDERTONE_ORDER: Undertone[] = ['cool', 'warm', 'neutral', 'olive'];

export const CONTRAST_LEVELS: Record<ContrastLevel, ContrastInfo> = {
  low: {
    id: 'low',
    name: 'Low Contrast',
    description: 'Similar depth between hair, eyes, and skin',
    hex: '#94A3B8',
    stylingTips: ['Monochromatic looks work best', 'Tone-on-tone dressing', 'Avoid high-contrast patterns'],
  },
  medium: {
    id: 'medium',
    name: 'Medium Contrast',
    description: 'Noticeable but not extreme difference',
    hex: '#64748B',
    stylingTips: ['Balanced contrast in outfits', 'One focal point of contrast', 'Mix light and medium tones'],
  },
  high: {
    id: 'high',
    name: 'High Contrast',
    description: 'Strong difference between features',
    hex: '#1E293B',
    stylingTips: ['High-contrast outfits flatter', 'Black & white combinations', 'Bold patterns and color blocking'],
  },
};

export const CONTRAST_ORDER: ContrastLevel[] = ['low', 'medium', 'high'];

export interface GarmentItem {
  id: string;
  name: string;
  category: GarmentCategory;
  dominantColor: string;
  colorName: string;
  imageDataUrl: string;
  thumbnailDataUrl: string;
  tags: string[];
  favorite: boolean;
  uploadedAt: number;
  lab?: { L: number; a: number; b: number };
  secondaryColor?: string;
  secondaryColorName?: string;
  metadata: {
    width: number;
    height: number;
    fileSize: number;
    extractedColors: string[];
  };
}

export interface WardrobeData {
  items: GarmentItem[];
  version: number;
}

export const GARMENT_CATEGORIES: Record<GarmentCategory, { label: string; icon: string; description: string }> = {
  top: { label: 'Tops / Shirts', icon: 'shirt', description: 'Shirts, t-shirts, blouses, sweaters' },
  bottom: { label: 'Bottoms / Pants', icon: 'pants', description: 'Pants, jeans, skirts, shorts' },
  layer: { label: 'Layers', icon: 'coat', description: 'Jackets, blazers, cardigans, coats' },
  footwear: { label: 'Footwear', icon: 'footprints', description: 'Shoes, boots, sneakers, sandals' },
};

export interface OccasionConfig {
  id: Occasion;
  name: string;
  description: string;
  icon: string;
  formality: number;
  preferredContrast: ContrastLevel[];
  colorTemperature: 'cool' | 'warm' | 'neutral' | 'any';
  bannedColors: string[];
  requiredItems: GarmentCategory[];
  styleGuidelines: string[];
  gender?: Gender[];
}

export const OCCASIONS: Record<Occasion, OccasionConfig> = {
  'college-fit': {
    id: 'college-fit',
    name: 'College Fit',
    description: 'Casual, expressive, budget-friendly daily wear',
    icon: 'graduation-cap',
    formality: 1,
    preferredContrast: ['low', 'medium'],
    colorTemperature: 'any',
    bannedColors: [],
    requiredItems: ['top', 'bottom'],
    styleGuidelines: [
      'Comfort meets style - think elevated basics',
      'Layering works well for changing temperatures',
      'Express personality through color and pattern',
      'Denim is your best friend - jeans, jackets, shirts',
      'Sneakers and loafers work for most occasions',
      'Oversized fits are trendy and comfortable',
    ],
  },
  'placement-interview': {
    id: 'placement-interview',
    name: 'Placement / Interview',
    description: 'Professional, polished, credible - make an impression',
    icon: 'briefcase',
    formality: 5,
    preferredContrast: ['medium', 'high'],
    colorTemperature: 'cool',
    bannedColors: ['#FF69B4', '#FF00FF', '#00FFFF', '#FFD700', '#FFA500', '#FF0000'],
    requiredItems: ['top', 'bottom', 'layer', 'footwear'],
    styleGuidelines: [
      'Navy, charcoal, black, and white are your power colors',
      'High contrast conveys authority: crisp white shirt + dark suit',
      'Keep patterns subtle - pinstripes, micro-checks, solid colors',
      'Shoes must be polished leather - oxfords, derbies, loafers',
      'Minimal accessories: simple watch, leather belt matching shoes',
      'Fit is everything - get pieces tailored if needed',
    ],
  },
  'date-night': {
    id: 'date-night',
    name: 'Date Night',
    description: 'Romantic, confident, memorable - wear your glow colors',
    icon: 'heart',
    formality: 3,
    preferredContrast: ['medium', 'high'],
    colorTemperature: 'warm',
    bannedColors: ['#808080', '#A9A9A9', '#D3D3D3'],
    requiredItems: ['top', 'bottom'],
    styleGuidelines: [
      'Wear your "glow" colors to enhance your natural coloring',
      'One statement piece - let it shine (bold shirt or nice jacket)',
      'Fit is everything - tailored but comfortable enough to eat',
      'Deep, rich colors create intimacy: burgundy, emerald, navy, charcoal',
      'Dark denim or chinos with a well-fitted shirt works perfectly',
      'Clean sneakers or Chelsea boots complete the look',
    ],
  },
  'shaadi-festive': {
    id: 'shaadi-festive',
    name: 'Shaadi / Festive',
    description: 'Elegant, celebratory, tradition meets trend',
    icon: 'crown',
    formality: 5,
    preferredContrast: ['high'],
    colorTemperature: 'any',
    bannedColors: ['#FFFFFF'],
    requiredItems: ['top', 'bottom', 'layer', 'footwear'],
    styleGuidelines: [
      'Respect the dress code - sherwani, kurta-pajama, bandhgala, or Indo-western',
      'Rich jewel tones: emerald, ruby, sapphire, deep gold, maroon',
      'Avoid pure white (bridal) and pure black (unless evening reception)',
      'Coordinates matter - pocket square, brooch, mojaris/juttis, stole',
      'Layer thoughtfully: Nehru jacket, bandhgala, or embroidered waistcoat',
      'Traditional footwear (mojaris, juttis) elevates the entire look',
    ],
  },
  'party-night-out': {
    id: 'party-night-out',
    name: 'Party / Night Out',
    description: 'Bold, fun, conversation-starting - own the night',
    icon: 'music',
    formality: 2,
    preferredContrast: ['high'],
    colorTemperature: 'any',
    bannedColors: [],
    requiredItems: ['top', 'bottom'],
    styleGuidelines: [
      'This is your moment for bold color, pattern, and texture',
      'Metallics, sequins, velvet, leather - texture plays in low light',
      'High contrast outfits pop: black + neon, white + bright color',
      'Statement accessories encouraged: chains, rings, bold watch',
      'Layer with a bomber, leather jacket, or oversized shirt',
      'Confidence is the best accessory - wear what makes you feel unstoppable',
    ],
  },
  'navratri': {
    id: 'navratri',
    name: 'Navratri (9 Nights)',
    description: 'Traditional Garba/Dandiya colors for each night',
    icon: 'sparkles',
    formality: 3,
    preferredContrast: ['high'],
    colorTemperature: 'warm',
    bannedColors: [],
    requiredItems: ['top', 'bottom'],
    styleGuidelines: [
      'Day 1 (Pratipada): Yellow - wear yellow kurta/chaniya choli',
      'Day 2 (Dwitiya): Green - emerald or olive tones',
      'Day 3 (Tritiya): Grey - silver/grey ethnic wear',
      'Day 4 (Chaturthi): Orange - bright orange or saffron',
      'Day 5 (Panchami): White - ivory/cream traditional outfit',
      'Day 6 (Shashti): Red - deep red or maroon',
      'Day 7 (Saptami): Royal Blue - navy/indigo ethnic',
      'Day 8 (Ashtami): Pink - magenta/rose traditional',
      'Day 9 (Navami): Purple - violet/deep purple outfit',
    ],
  },
  'diwali': {
    id: 'diwali',
    name: 'Diwali',
    description: 'Festival of lights - gold, red, maroon, emerald',
    icon: 'sparkles',
    formality: 4,
    preferredContrast: ['high'],
    colorTemperature: 'warm',
    bannedColors: ['#000000'],
    requiredItems: ['top', 'bottom', 'layer'],
    styleGuidelines: [
      'Gold, deep red, maroon, emerald green, royal blue',
      'Silk, brocade, velvet textures work beautifully',
      'Traditional jewelry - jhumkas, kadas, necklaces',
      'Avoid black - opt for deep navy or charcoal instead',
    ],
  },
  'holi': {
    id: 'holi',
    name: 'Holi',
    description: 'Festival of colors - white base with bright accents',
    icon: 'droplet',
    formality: 1,
    preferredContrast: ['high'],
    colorTemperature: 'any',
    bannedColors: [],
    requiredItems: ['top', 'bottom'],
    styleGuidelines: [
      'White kurta/tee as base - colors pop beautifully',
      'Bright pink, yellow, blue, green accents',
      'Wear clothes you do not mind getting stained',
      'Old sneakers or waterproof footwear',
    ],
  },
  'eid': {
    id: 'eid',
    name: 'Eid',
    description: 'Elegant celebration - whites, pastels, gold accents',
    icon: 'moon',
    formality: 4,
    preferredContrast: ['medium', 'high'],
    colorTemperature: 'cool',
    bannedColors: [],
    requiredItems: ['top', 'bottom', 'layer'],
    styleGuidelines: [
      'White, ivory, cream, pastel blue, mint green',
      'Gold embroidery or accents elevate the look',
      'Crisp tailoring - sherwani, kurta-pajama, anarkali',
      'Polished footwear - mojaris, juttis, loafers',
    ],
  },
  'karwa-chauth': {
    id: 'karwa-chauth',
    name: 'Karwa Chauth',
    description: 'Traditional reds, maroons, golds for married women',
    icon: 'heart',
    formality: 4,
    preferredContrast: ['high'],
    colorTemperature: 'warm',
    bannedColors: [],
    requiredItems: ['top', 'bottom', 'layer'],
    styleGuidelines: [
      'Red, maroon, deep pink, gold, orange',
      'Heavy embroidery, zari, gota work',
      'Traditional jewelry set - maang tikka, jhumkas, bangles',
      'Red bindi and sindoor complete the look',
    ],
  },
  'pongal': {
    id: 'pongal',
    name: 'Pongal',
    description: 'Harvest festival - yellow, green, earth tones',
    icon: 'sun',
    formality: 2,
    preferredContrast: ['medium'],
    colorTemperature: 'warm',
    bannedColors: [],
    requiredItems: ['top', 'bottom'],
    styleGuidelines: [
      'Yellow (turmeric), green (sugarcane), brown (earth)',
      'Cotton, silk cotton, khadi fabrics',
      'Simple gold jewelry',
      'Traditional veshti/dhoti or saree',
    ],
  },
  'onam': {
    id: 'onam',
    name: 'Onam',
    description: 'Kerala harvest festival - white/cream with gold border',
    icon: 'leaf',
    formality: 3,
    preferredContrast: ['low', 'medium'],
    colorTemperature: 'neutral',
    bannedColors: [],
    requiredItems: ['top', 'bottom'],
    styleGuidelines: [
      'White/cream kasavu saree or mundu with gold border',
      'Green, red, yellow flower accessories (pookalam colors)',
      'Simple gold jewelry',
      'Fresh jasmine flowers in hair',
    ],
  },
};

export const OCCASION_ORDER: Occasion[] = [
  'college-fit',
  'placement-interview',
  'date-night',
  'shaadi-festive',
  'party-night-out',
  'navratri',
  'diwali',
  'holi',
  'eid',
  'karwa-chauth',
  'pongal',
  'onam',
];

export interface HarmonyMatch {
  garmentColor: string;
  garmentName: string;
  matchedColor: string;
  matchedName: string;
  harmonyScore: number;
  harmonyType: 'complementary' | 'analogous' | 'triadic' | 'monochrome' | 'earth-tone' | 'neutral';
  reasoning: string;
}

export type AnalysisStage = 'load' | 'detect' | 'preprocess' | 'infer' | 'palette' | 'complete';

export interface OutfitRecommendation {
  id: string;
  top: GarmentItem | null;
  bottom: GarmentItem | null;
  layer: GarmentItem | null;
  footwear: GarmentItem | null;
  occasion: Occasion;
  overallScore: number;
  skinHarmonyScore: number;
  colorTheoryScore: number;
  occasionFitScore: number;
  explanation: string;
  isStoreSuggestion: boolean;
  storeSuggestions?: { category: GarmentCategory; color: string; reason: string }[];
}

export interface AnalysisResult {
  id: string;
  timestamp: number;
  profileId: string;
  skinDepth: SkinDepth;
  undertone: Undertone;
  contrastLevel: ContrastLevel;
  confidence: number;
  allScores: {
    depth: Record<SkinDepth, number>;
    undertone: Record<Undertone, number>;
    contrast: Record<ContrastLevel, number>;
  };
  palette: {
    primary: string[];
    secondary: string[];
    neutrals: string[];
    glow: string[];
    avoid: string[];
    all: string[];
  };
  metadata: {
    processingTime: number;
    modelVersion: string;
    faceDetected: boolean;
    boundingBox: { x: number; y: number; width: number; height: number } | null;
    imageWidth: number;
    imageHeight: number;
    computeBackend: 'webgpu' | 'wasm' | 'demo';
    wbGains?: { r: number; g: number; b: number };
    skinPixelCount?: number;
    ita?: number;
    hueAngle?: number;
    featureL?: number;
    medianSkinL?: number;
    override?: { skinDepth?: SkinDepth; undertone?: Undertone; contrastLevel?: ContrastLevel };
  };
  imageDataUrl?: string;
  tags?: string[];
  notes?: string;
}

export interface HistoryFilters {
  search: string;
  skinDepth: SkinDepth | 'all';
  undertone: Undertone | 'all';
  contrastLevel: ContrastLevel | 'all';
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
  computeBackend: 'webgpu' | 'wasm' | 'demo';
  modelCached: boolean;
  timestamp: number;
  skinDepth: SkinDepth;
  undertone: Undertone;
  contrastLevel: ContrastLevel;
  confidence: number;
  profileId: string;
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
  skinDepth: SkinDepth;
  undertone: Undertone;
  contrastLevel: ContrastLevel;
  src: string;
  alt: string;
}

export const SKIN_TONES = SKIN_DEPTHS;
export const SKIN_TONE_ORDER = SKIN_DEPTH_ORDER;
export type SkinTone = SkinDepth;

// Profile & Auth Types
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone?: string;
  phoneVerified?: boolean;
  gender: Gender;
  isDemo: boolean;
  imageDataUrl?: string;
  createdAt: number;
  lastActiveAt: number;
  preferences: {
    theme: 'light' | 'dark' | 'system';
    language: 'en' | 'hi' | 'hinglish';
    reduceMotion: boolean;
    autoSave: boolean;
    cameraEnabled: boolean;
    largeText: boolean;
    colorBlindSafe: boolean;
    budgetTier: BudgetTier;
  };
}

export interface ProfileStorage {
  profiles: UserProfile[];
  activeProfileId: string | null;
  schemaVersion: number;
}

export interface OtpProvider {
  send(phone: string): Promise<void>;
  verify(phone: string, code: string): Promise<boolean>;
}

export interface OtpState {
  code: string;
  expiresAt: number;
  attempts: number;
  resendCooldown: number;
  lockedUntil?: number;
}

export interface CatalogItem {
  id: string;
  name: string;
  category: GarmentCategory;
  gender: Gender[];
  hex: string;
  priceRangeINR: { min: number; max: number };
  tags: string[];
  buyUrl?: string;
}

export interface OccasionTemplate {
  occasion: Occasion;
  gender: Gender;
  slots: Partial<Record<GarmentCategory, { color: string; name: string; tags: string[] }>>;
}