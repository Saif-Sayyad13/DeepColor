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
  sampleSize: 150, // Resize image to this size for k-means
  numClusters: 5,  // Number of color clusters
  iterations: 10,  // K-means iterations
  centerCropRatio: 0.6, // Use center 60% of image
  minColorDistance: 15, // Minimum distance between clusters in LAB
  backgroundColorThreshold: 0.9, // Exclude near-white/black (normalized)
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

// Re-export from types for easier imports
export type { Occasion, GarmentCategory, SkinDepth, Undertone, ContrastLevel } from '@/types';
export { OCCASIONS, OCCASION_ORDER, GARMENT_CATEGORIES, SKIN_DEPTHS, SKIN_DEPTH_ORDER } from '@/types';