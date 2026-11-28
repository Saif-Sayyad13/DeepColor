export const APP_CONFIG = {
  name: 'DeepColor',
  tagline: 'AI Fashion Stylist & Wardrobe Color-Matching',
  version: '2.0.0',
  modelVersion: '1.0.0-int8',
  author: 'Sakshi Nikam, Laxmi Aher, Saif Sayyad',
  institution: 'G.H. Raisoni College of Engineering & Management, Pune',
  paperUrl: 'https://ieeexplore.ieee.org/document/11377529',
  githubUrl: 'https://github.com/saifsayyad/deepcolor',
} as const;

export const MODEL_CONFIG = {
  inputSize: 128,
  modelPath: '/models/skin_tone_model_int8.onnx',
  labels: ['ivory', 'sand', 'honey', 'caramel', 'espresso'] as const,
  confidenceThreshold: 0.5,
} as const;

// Skin Tone Classification Thresholds (tunable, dev-only calibration page will adjust these)
// ITA° = atan((L* - 50) / b*) * 180/π
export const ITA_THRESHOLDS = {
  ivory: 41,      // > 41
  sand: 28,       // 28 - 41
  honey: 10,      // 10 - 28
  caramel: -30,   // -30 - 10
  // espresso: < -30
  // Aliases for test compatibility (snake_case)
  ivory_min: 41,
  sand_min: 28,
  honey_min: 10,
  caramel_min: -30,
  espresso_min: -30,
} as const;

// Undertone via hue angle h* = atan2(b*, a*) in degrees
// Cool < 50°, Neutral 50-57°, Warm >= 57°
// Olive override: h* >= 62° AND a* <= 11
export const HUE_THRESHOLDS = {
  coolMax: 50,
  neutralMax: 57,
  oliveMinHue: 62,
  oliveMaxA: 11,
  // Aliases for test compatibility (snake_case)
  cool_max: 50,
  warm_min: 57,
  warm_max: 57,
  olive_min: 62,
} as const;

// Contrast = median skin L* - feature L* (P5 of face crop L*)
export const CONTRAST_THRESHOLDS = {
  lowMax: 22,      // < 22
  mediumMax: 40,   // 22 - 40
  // high: >= 40
  // Aliases for test compatibility (snake_case)
  low_max: 22,
  medium_max: 40,
} as const;

// Quality Gates
export const QUALITY_GATES = {
  minSkinPixels: 400,
  minBlurVariance: 50,      // Laplacian variance
  maxClippingRatio: 0.02,   // % of pixels at 0 or 255
  maxWBGain: 1.5,
  minWBGain: 0.7,
  faceCoverageMax: 0.6,     // if face > 60% of frame, blend WB down
} as const;

export const STORAGE_KEYS = {
  history: 'deepcolor_history',
  preferences: 'deepcolor_preferences',
  modelCache: 'deepcolor_model_cache',
  telemetry: 'deepcolor_telemetry',
  wardrobe: 'deepcolor_wardrobe',
  outfits: 'deepcolor_outfits',
} as const;

export const SAMPLE_IMAGES = [
  {
    id: 'sample-ivory',
    name: 'Ivory Sample',
    skinDepth: 'ivory' as const,
    undertone: 'cool' as const,
    contrastLevel: 'high' as const,
    src: '/samples/ivory.svg',
    alt: 'Person with ivory skin tone',
  },
  {
    id: 'sample-sand',
    name: 'Sand Sample',
    skinDepth: 'sand' as const,
    undertone: 'warm' as const,
    contrastLevel: 'medium' as const,
    src: '/samples/sand.svg',
    alt: 'Person with sand skin tone',
  },
  {
    id: 'sample-honey',
    name: 'Honey Sample',
    skinDepth: 'honey' as const,
    undertone: 'warm' as const,
    contrastLevel: 'medium' as const,
    src: '/samples/honey.svg',
    alt: 'Person with honey skin tone',
  },
  {
    id: 'sample-caramel',
    name: 'Caramel Sample',
    skinDepth: 'caramel' as const,
    undertone: 'warm' as const,
    contrastLevel: 'high' as const,
    src: '/samples/caramel.svg',
    alt: 'Person with caramel skin tone',
  },
  {
    id: 'sample-espresso',
    name: 'Espresso Sample',
    skinDepth: 'espresso' as const,
    undertone: 'cool' as const,
    contrastLevel: 'high' as const,
    src: '/samples/espresso.svg',
    alt: 'Person with espresso skin tone',
  },
] as const;

// Demo profile seed Lab values (used for deterministic demo analyses)
// Aarav (Male): Honey depth, Warm undertone, Medium contrast
// L* ~58, a* ~14, b* ~24 -> ITA° ~25 (Honey), h* ~60 (Warm), ΔL* ~31 (Medium)
export const DEMO_AARAV_LAB = { L: 58, a: 14, b: 24 };
export const DEMO_AARAV_FEATURE_L = 27; // P5 of face crop (hair/brows/eyes)

// Ananya (Female): Caramel depth, Olive undertone (display "warm-olive"), High contrast
// L* ~50, a* ~9, b* ~22 -> ITA° ~5 (Caramel), h* ~68, a* <= 11 -> Olive, ΔL* ~41 (High)
export const DEMO_ANANYA_LAB = { L: 50, a: 9, b: 22 };
export const DEMO_ANANYA_FEATURE_L = 9;

export const SAMPLE_WARDROBE_ITEMS = [
  // Tops
  { id: 'sample-top-navy', name: 'Navy Button-Down', category: 'top' as const, color: '#1B2A4A', colorName: 'Navy', src: '/wardrobe-samples/top-navy.svg' },
  { id: 'sample-top-white', name: 'White Oxford', category: 'top' as const, color: '#FFFFFF', colorName: 'Bright White', src: '/wardrobe-samples/top-white.svg' },
  { id: 'sample-top-olive', name: 'Olive Polo', category: 'top' as const, color: '#6B8E23', colorName: 'Olive Green', src: '/wardrobe-samples/top-olive.svg' },
  { id: 'sample-top-burgundy', name: 'Burgundy Sweater', category: 'top' as const, color: '#800020', colorName: 'Burgundy', src: '/wardrobe-samples/top-burgundy.svg' },
  { id: 'sample-top-mustard', name: 'Mustard Tee', category: 'top' as const, color: '#FFDB58', colorName: 'Mustard Yellow', src: '/wardrobe-samples/top-mustard.svg' },
  { id: 'sample-top-lightblue', name: 'Light Blue Chambray', category: 'top' as const, color: '#A8D0E6', colorName: 'Light Blue', src: '/wardrobe-samples/top-lightblue.svg' },
  // Bottoms
  { id: 'sample-bottom-khaki', name: 'Khaki Chinos', category: 'bottom' as const, color: '#C3B091', colorName: 'Khaki', src: '/wardrobe-samples/bottom-khaki.svg' },
  { id: 'sample-bottom-charcoal', name: 'Charcoal Wool Pants', category: 'bottom' as const, color: '#36454F', colorName: 'Charcoal', src: '/wardrobe-samples/bottom-charcoal.svg' },
  { id: 'sample-bottom-navy', name: 'Navy Dress Pants', category: 'bottom' as const, color: '#1B2A4A', colorName: 'Navy', src: '/wardrobe-samples/bottom-navy.svg' },
  { id: 'sample-bottom-olive', name: 'Olive Cargo Pants', category: 'bottom' as const, color: '#6B8E23', colorName: 'Olive Green', src: '/wardrobe-samples/bottom-olive.svg' },
  { id: 'sample-bottom-beige', name: 'Beige Linen Pants', category: 'bottom' as const, color: '#DCC896', colorName: 'Beige', src: '/wardrobe-samples/bottom-beige.svg' },
  { id: 'sample-bottom-black', name: 'Black Jeans', category: 'bottom' as const, color: '#1A1A1A', colorName: 'Black', src: '/wardrobe-samples/bottom-black.svg' },
  // Layers
  { id: 'sample-layer-navyblazer', name: 'Navy Blazer', category: 'layer' as const, color: '#1B2A4A', colorName: 'Navy', src: '/wardrobe-samples/layer-navyblazer.svg' },
  { id: 'sample-layer-camelcoat', name: 'Camel Overcoat', category: 'layer' as const, color: '#C19A6B', colorName: 'Camel', src: '/wardrobe-samples/layer-camelcoat.svg' },
  { id: 'sample-layer-graycardigan', name: 'Gray Cardigan', category: 'layer' as const, color: '#808080', colorName: 'Medium Gray', src: '/wardrobe-samples/layer-graycardigan.svg' },
  { id: 'sample-layer-denimjacket', name: 'Denim Jacket', category: 'layer' as const, color: '#4A6FA5', colorName: 'Denim Blue', src: '/wardrobe-samples/layer-denimjacket.svg' },
  // Footwear
  { id: 'sample-foot-brownleather', name: 'Brown Leather Boots', category: 'footwear' as const, color: '#8B4513', colorName: 'Saddle Brown', src: '/wardrobe-samples/foot-brownleather.svg' },
  { id: 'sample-foot-whitesneakers', name: 'White Sneakers', category: 'footwear' as const, color: '#FFFFFF', colorName: 'White', src: '/wardrobe-samples/foot-whitesneakers.svg' },
  { id: 'sample-foot-blackloafers', name: 'Black Loafers', category: 'footwear' as const, color: '#1A1A1A', colorName: 'Black', src: '/wardrobe-samples/foot-blackloafers.svg' },
  { id: 'sample-foot-tanboots', name: 'Tan Desert Boots', category: 'footwear' as const, color: '#D2B48C', colorName: 'Tan', src: '/wardrobe-samples/foot-tanboots.svg' },
] as const;

// Demo profiles' wardrobes (12+ items each)
export const DEMO_AARAV_WARDROBE = [
  // Tops (6)
  { name: 'White Linen Shirt', category: 'top' as const, color: '#FFFFFF', colorName: 'White', tags: ['formal', 'summer', 'linen'] },
  { name: 'Navy Blazer', category: 'top' as const, color: '#1B2A4A', colorName: 'Navy', tags: ['formal', 'blazer', 'structured'] },
  { name: 'Black Kurta', category: 'top' as const, color: '#1A1A1A', colorName: 'Black', tags: ['ethnic', 'festive', 'cotton'] },
  { name: 'Mustard Festive Kurta', category: 'top' as const, color: '#FFDB58', colorName: 'Mustard Yellow', tags: ['festive', 'ethnic', 'silk'] },
  { name: 'Charcoal Henley', category: 'top' as const, color: '#36454F', colorName: 'Charcoal', tags: ['casual', 'henley', 'knit'] },
  { name: 'Nehru Jacket', category: 'top' as const, color: '#8B4513', colorName: 'Saddle Brown', tags: ['ethnic', 'layer', 'structured'] },
  // Bottoms (4)
  { name: 'Olive Cargo Pants', category: 'bottom' as const, color: '#6B8E23', colorName: 'Olive Green', tags: ['casual', 'cargo', 'cotton'] },
  { name: 'Beige Chinos', category: 'bottom' as const, color: '#DCC896', colorName: 'Beige', tags: ['smart-casual', 'chinos', 'cotton'] },
  { name: 'Indigo Denim Jeans', category: 'bottom' as const, color: '#4A6FA5', colorName: 'Denim Blue', tags: ['casual', 'denim', 'jeans'] },
  { name: 'Black Trousers', category: 'bottom' as const, color: '#1A1A1A', colorName: 'Black', tags: ['formal', 'trousers', 'wool'] },
  // Layers (2)
  { name: 'Denim Jacket', category: 'layer' as const, color: '#4A6FA5', colorName: 'Denim Blue', tags: ['casual', 'jacket', 'denim'] },
  { name: 'Leather Belt', category: 'layer' as const, color: '#8B4513', colorName: 'Saddle Brown', tags: ['accessory', 'leather', 'belt'] },
  // Footwear (2)
  { name: 'Tan Loafers', category: 'footwear' as const, color: '#D2B48C', colorName: 'Tan', tags: ['formal', 'loafers', 'leather'] },
  { name: 'White Sneakers', category: 'footwear' as const, color: '#FFFFFF', colorName: 'White', tags: ['casual', 'sneakers', 'canvas'] },
] as const;

export const DEMO_ANANYA_WARDROBE = [
  // Tops (6)
  { name: 'Emerald Silk Kurti', category: 'top' as const, color: '#50C878', colorName: 'Emerald Green', tags: ['ethnic', 'festive', 'silk'] },
  { name: 'Rust Crop Top', category: 'top' as const, color: '#E2725B', colorName: 'Rust', tags: ['casual', 'crop', 'cotton'] },
  { name: 'Pastel Pink Saree Blouse', category: 'top' as const, color: '#FFB6C1', colorName: 'Pastel Pink', tags: ['ethnic', 'festive', 'silk'] },
  { name: 'Black Blazer', category: 'top' as const, color: '#1A1A1A', colorName: 'Black', tags: ['formal', 'blazer', 'structured'] },
  { name: 'Satin Ivory Top', category: 'top' as const, color: '#FFFFF0', colorName: 'Ivory', tags: ['formal', 'satin', 'evening'] },
  { name: 'Denim Jacket', category: 'top' as const, color: '#4A6FA5', colorName: 'Denim Blue', tags: ['casual', 'jacket', 'denim'] },
  // Bottoms (4)
  { name: 'Ivory Palazzo Pants', category: 'bottom' as const, color: '#FFFFF0', colorName: 'Ivory', tags: ['ethnic', 'palazzo', 'cotton'] },
  { name: 'High-Waist Wide-Leg Jeans', category: 'bottom' as const, color: '#4A6FA5', colorName: 'Denim Blue', tags: ['casual', 'jeans', 'wide-leg'] },
  { name: 'Black Formal Trousers', category: 'bottom' as const, color: '#1A1A1A', colorName: 'Black', tags: ['formal', 'trousers', 'crepe'] },
  { name: 'Olive Green Skirt', category: 'bottom' as const, color: '#6B8E23', colorName: 'Olive Green', tags: ['casual', 'skirt', 'cotton'] },
  // Layers (2)
  { name: 'Camel Overcoat', category: 'layer' as const, color: '#C19A6B', colorName: 'Camel', tags: ['formal', 'coat', 'wool'] },
  { name: 'Gold Jhumkas', category: 'layer' as const, color: '#FFD700', colorName: 'Gold', tags: ['accessory', 'jewelry', 'traditional'] },
  // Footwear (2)
  { name: 'Block Heels', category: 'footwear' as const, color: '#8B4513', colorName: 'Saddle Brown', tags: ['formal', 'heels', 'leather'] },
  { name: 'White Sneakers', category: 'footwear' as const, color: '#FFFFFF', colorName: 'White', tags: ['casual', 'sneakers', 'canvas'] },
] as const;

export const EXPORT_MIME_TYPES = {
  json: 'application/json',
  csv: 'text/csv',
  png: 'image/png',
  pdf: 'application/pdf',
} as const;

export const KEYBOARD_SHORTCUTS = {
  newAnalysis: { keys: ['n'], label: 'New Analysis', description: 'Start a new skin tone analysis' },
  history: { keys: ['h'], label: 'History', description: 'Open analysis history' },
  favorites: { keys: ['f'], label: 'Favorites', description: 'View favorite palettes' },
  export: { keys: ['e'], label: 'Export', description: 'Export current result' },
  help: { keys: ['?'], label: 'Help', description: 'Show keyboard shortcuts' },
  commandPalette: { keys: ['meta', 'k'], label: 'Command Palette', description: 'Open command palette' },
  toggleTheme: { keys: ['meta', 'shift', 'l'], label: 'Toggle Theme', description: 'Switch light/dark mode' },
  tabSkinAnalysis: { keys: ['1'], label: 'Skin Analysis', description: 'Switch to Skin Analysis tab' },
  tabMatchGarment: { keys: ['2'], label: 'Match Garment', description: 'Switch to Match Garment tab' },
  tabWardrobe: { keys: ['3'], label: 'My Wardrobe', description: 'Switch to My Wardrobe tab' },
  tabOccasionOutfits: { keys: ['4'], label: 'Occasion Outfits', description: 'Switch to Occasion Outfits tab' },
  shareStoryCard: { keys: ['s'], label: 'Share Story Card', description: 'Export 9:16 story card for Instagram/WhatsApp' },
} as const;

export const ANALYSIS_STAGES = [
  { id: 'load', label: 'Loading Model', description: 'Initializing neural network' },
  { id: 'detect', label: 'Detecting Face', description: 'Locating facial region' },
  { id: 'preprocess', label: 'Preprocessing', description: 'Preparing image for analysis' },
  { id: 'infer', label: 'Analyzing', description: 'Running skin tone classification' },
  { id: 'palette', label: 'Generating Palette', description: 'Creating color recommendations' },
  { id: 'complete', label: 'Complete', description: 'Analysis finished' },
] as const;

export const GARMENT_EXTRACTION_CONFIG = {
  sampleSize: 150,
  numClusters: 5,
  iterations: 10,
  centerCropRatio: 0.6,
  minColorDistance: 15,
  backgroundColorThreshold: 0.9,
  // New config for improved extraction
  borderRingWidth: 0.05,        // 5% border for white reference
  deltaEBackgroundThreshold: 10, // ΔE2000 threshold for background removal
  glareLuminanceThreshold: 0.96, // L* > 96
  glareChromaThreshold: 5,      // chroma < 5
  shadowLuminanceThreshold: 0.06, // L* < 6
  minClusterWeight: 0.2,        // secondary color if > 20%
  seedPRNG: 0xDEEFC01D,         // fixed seed for determinism
} as const;

export const HARMONY_TYPES = {
  complementary: { name: 'Complementary', weight: 1.0, description: 'Opposite on color wheel - high contrast, vibrant' },
  analogous: { name: 'Analogous', weight: 0.9, description: 'Adjacent on color wheel - harmonious, serene' },
  triadic: { name: 'Triadic', weight: 0.85, description: 'Three evenly spaced colors - balanced, dynamic' },
  monochrome: { name: 'Monochrome', weight: 0.8, description: 'Same hue, different values - sophisticated, elongating' },
  'earth-tone': { name: 'Earth Tone Contrast', weight: 0.95, description: 'Warm neutrals with depth - natural, grounded' },
  neutral: { name: 'Neutral Pairing', weight: 0.75, description: 'Versatile neutrals - goes with everything' },
} as const;

export const OUTFIT_SCORING_WEIGHTS = {
  skinHarmony: 0.4,
  colorTheory: 0.35,
  occasionFit: 0.25,
} as const;

// Indian-friendly color names
export const INDIAN_COLOR_NAMES: Record<string, string> = {
  '#FFDB58': 'Kesari (Saffron Yellow)',
  '#FF9933': 'Kesari Orange',
  '#FF6F00': 'Deep Saffron',
  '#138808': 'India Green',
  '#FFFFFF': 'Safed (White)',
  '#000080': 'Neela (Navy)',
  '#800020': 'Maroon / Jaamni',
  '#C68958': 'Caramel / Badami',
  '#E8B45B': 'Honey / Shehad',
  '#F4E4BC': 'Sand / Ret',
  '#FFFFF0': 'Ivory / Doodhiya',
  '#5D3A2B': 'Espresso / Gहरा Brown',
  '#6B8E23': 'Mehendi Green',
  '#FF69B4': 'Gulabi (Pink)',
  '#FF0000': 'Laal (Red)',
  '#FFA500': 'Narangi (Orange)',
  '#800080': 'Baingani (Purple)',
  '#00FFFF': 'Neelam (Cyan)',
  '#FFD700': 'Sona (Gold)',
  '#C0C0C0': 'Chandi (Silver)',
  '#A0522D': 'Sienna / Mitti',
  '#D2B48C': 'Tan / Mushroom',
  '#C3B091': 'Khaki / Mitti',
  '#36454F': 'Charcoal / Angara',
  '#1B2A4A': 'Midnight Navy',
  '#4A6FA5': 'Denim Neela',
  '#A8D0E6': 'Aasmani (Sky Blue)',
  '#8FBC8F': 'Light Mehendi',
  '#CD5C5C': 'Indian Red / Lakdi',
  '#DAA520': 'Goldenrod / Sonahra',
  '#FF8C00': 'Dark Orange / Santra',
  '#228B22': 'Forest Green / Jungle',
  '#DC143C': 'Crimson / Deep Laal',
  '#4169E1': 'Royal Blue / Shahi Neela',
  '#9370DB': 'Medium Purple / Baingani',
  '#20B2AA': 'Light Sea Green / Samudra',
  '#FF6347': 'Tomato / Tamatar',
  '#8A2BE2': 'Blue Violet / Neel Baingani',
  '#00CED1': 'Dark Turquoise / Firozi',
  '#50C878': 'Emerald / Panna',
  '#65A30D': 'Olive / Jaitun',
  '#84CC16': 'Lime / Nimbu',
  '#F59E0B': 'Amber / Kerí',
  '#6366F1': 'Indigo / Neel',
} as const;

// OTP Configuration
export const OTP_CONFIG = {
  codeLength: 6,
  expiryMinutes: 5,
  resendCooldownSeconds: 30,
  maxAttempts: 5,
  lockoutMinutes: 10,
  // Demo flag - MUST be switched off before real public launch
  DEMO_OTP_ENABLED: true,
} as const;

// Language / i18n
export const SUPPORTED_LANGUAGES = ['en', 'hi', 'hinglish'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const LANGUAGE_LABELS: Record<Language, string> = {
  en: 'English',
  hi: 'हिंदी',
  hinglish: 'Hinglish',
};

// PWA
export const PWA_CONFIG = {
  name: 'DeepColor',
  shortName: 'DeepColor',
  description: 'AI Fashion Stylist & Wardrobe Color-Matching',
  themeColor: '#312E81',
  backgroundColor: '#FAFAFA',
  display: 'standalone',
  orientation: 'portrait-primary',
  scope: '/',
  startUrl: '/',
} as const;

// Re-export types
export type { Occasion, GarmentCategory, SkinDepth, Undertone, ContrastLevel, Gender } from '@/types';
export { OCCASIONS, OCCASION_ORDER, GARMENT_CATEGORIES, SKIN_DEPTHS, SKIN_DEPTH_ORDER, UNDERTONES, UNDERTONE_ORDER, CONTRAST_LEVELS, CONTRAST_ORDER } from '@/types';