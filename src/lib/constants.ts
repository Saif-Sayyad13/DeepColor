import type { Occasion, Gender, GarmentCategory } from '@/types';

export const APP_CONFIG = {
  name: 'DeepColor',
  tagline: 'AI Fashion Stylist & Wardrobe Color-Matching',
  version: '2.0.0',
  modelVersion: '1.0.0-int8',
  author: 'Sakshi Nikam, Laxmi Aher, Saif Sayyad',
  institution: 'G.H. Raisoni College of Engineering & Management, Pune',
  paperUrl: 'https://ieeexplore.ieee.org/document/11377529',
  githubUrl: 'https://github.com/saifsayyad/deepcolor',
  supportEmail: 'supportcustomer.enquiry@gmail.com',
} as const;

export const MODEL_CONFIG = {
  inputSize: 128,
  modelPath: '/models/skin_tone_model_int8.onnx',
  labels: ['ivory', 'sand', 'honey', 'caramel', 'espresso'] as const,
  confidenceThreshold: 0.5,
} as const;

// Skin Tone Classification Thresholds (tunable, dev-only calibration page will adjust these)
// ITA° = atan((L* - 50) / b*) * 180/π
// Published ranges (Del Bino et al. 2013 / Fitzpatrick correlations):
// Type I (Ivory):        > 55°
// Type II (Sand):        41 - 55°
// Type III (Honey):      28 - 41°
// Type IV (Caramel):     10 - 28°
// Type V (Espresso):     -30 - 10°
// Type VI (Deep Espresso): < -30°
export const ITA_THRESHOLDS = {
  ivory: 55,      // > 55
  sand: 41,       // 41 - 55
  honey: 28,      // 28 - 41
  caramel: 10,    // 10 - 28
  // espresso: -30 - 10
  // deep espresso: < -30
  // Aliases for test compatibility (snake_case) - strictly ordered
  ivory_min: 55,
  sand_min: 41,
  honey_min: 28,
  caramel_min: 10,
  espresso_min: -30,  // Must be < caramel_min for strict ordering
} as const;

// Undertone via hue angle h* = atan2(b*, a*) in degrees
// CIELAB hue for skin tones: Cool (pink/blue) ~330-20°, Warm (yellow) ~20-67.5°, Olive (greenish) ~67.5-160°
// Neutral: transition zone ~20-50°
export const HUE_THRESHOLDS = {
  coolMax: 20,         // Cool: h < 20° OR h >= 330° (wraparound)
  warmMin: 20,         // Warm starts at 20°
  warmMax: 67.5,       // Warm ends at 67.5° (allows Ananya at 67.8° to be olive)
  oliveMinHue: 67.5,   // Olive starts at 67.5°
  oliveMaxA: 11,       // Olive requires a* <= 11 (greenish cast)
  // Aliases for test compatibility (snake_case)
  cool_max: 20,
  warm_min: 20,
  warm_max: 67.5,
  olive_min: 67.5,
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

export const ADMIN_PASSCODE = 'deepcolor2025';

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
// L* ~67, a* ~14, b* ~24 -> ITA° = atan((67-50)/24) = atan(0.708) ≈ 35.2° (Honey 28-41°), h* = atan2(24,14) ≈ 60° (Warm), ΔL* ~31 (Medium)
export const DEMO_AARAV_LAB = { L: 67, a: 14, b: 24 };
export const DEMO_AARAV_FEATURE_L = 36; // P5 of face crop (hair/brows/eyes) -> contrast = 67-36 = 31 (Medium)

// Ananya (Female): Caramel depth, Olive undertone (display "warm-olive"), High contrast
// L* ~58, a* ~9, b* ~22 -> ITA° = atan((58-50)/22) = atan(0.364) ≈ 20° (Caramel 10-28°), h* = atan2(22,9) ≈ 67.8°, a* <= 11 -> Olive, ΔL* ~41 (High)
export const DEMO_ANANYA_LAB = { L: 58, a: 9, b: 22 };
export const DEMO_ANANYA_FEATURE_L = 17; // P5 of face crop -> contrast = 58-17 = 41 (High)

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

// ---- Festive Occasion Color Suggestions (extra cultural color picks) ----
export interface FestiveColorSuggestion {
  occasion: Occasion;
  colors: {
    hex: string;
    name: string;
    indianName?: string;
    day?: number; // For Navratri 9-day colors
    context: string; // e.g., "Day 1 (Pratipada)", "Main festival day"
    gender: Gender[];
  }[];
  description: string;
}

export const FESTIVE_COLOR_SUGGESTIONS: FestiveColorSuggestion[] = [
  {
    occasion: 'navratri',
    description: 'Traditional 9-night color palette for Garba/Dandiya',
    colors: [
      { hex: '#FFDB58', name: 'Yellow', indianName: 'Peela', day: 1, context: 'Day 1 (Pratipada) - Goddess Shailputri', gender: ['male', 'female'] },
      { hex: '#138808', name: 'Green', indianName: 'Hara', day: 2, context: 'Day 2 (Dwitiya) - Goddess Brahmacharini', gender: ['male', 'female'] },
      { hex: '#808080', name: 'Grey', indianName: 'Saleti', day: 3, context: 'Day 3 (Tritiya) - Goddess Chandraghanta', gender: ['male', 'female'] },
      { hex: '#FF9933', name: 'Orange', indianName: 'Narangi', day: 4, context: 'Day 4 (Chaturthi) - Goddess Kushmanda', gender: ['male', 'female'] },
      { hex: '#FFFFF0', name: 'White/Ivory', indianName: 'Safed', day: 5, context: 'Day 5 (Panchami) - Goddess Skandamata', gender: ['male', 'female'] },
      { hex: '#DC143C', name: 'Red', indianName: 'Laal', day: 6, context: 'Day 6 (Shashti) - Goddess Katyayani', gender: ['male', 'female'] },
      { hex: '#1B2A4A', name: 'Royal Blue', indianName: 'Neela', day: 7, context: 'Day 7 (Saptami) - Goddess Kalaratri', gender: ['male', 'female'] },
      { hex: '#FF69B4', name: 'Pink', indianName: 'Gulabi', day: 8, context: 'Day 8 (Ashtami) - Goddess Mahagauri', gender: ['male', 'female'] },
      { hex: '#800080', name: 'Purple', indianName: 'Baingani', day: 9, context: 'Day 9 (Navami) - Goddess Siddhidatri', gender: ['male', 'female'] },
    ],
  },
  {
    occasion: 'diwali',
    description: 'Festival of Lights - auspicious colors for each day',
    colors: [
      { hex: '#FFD700', name: 'Gold', indianName: 'Sona', context: 'Dhanteras / Main Lakshmi Puja', gender: ['male', 'female'] },
      { hex: '#DC143C', name: 'Deep Red', indianName: 'Laal', context: 'Choti Diwali / Naraka Chaturdashi', gender: ['female'] },
      { hex: '#50C878', name: 'Emerald Green', indianName: 'Panna', context: 'Main Diwali / Lakshmi Puja', gender: ['male', 'female'] },
      { hex: '#4169E1', name: 'Royal Blue', indianName: 'Neela', context: 'Govardhan Puja', gender: ['male'] },
      { hex: '#FFFFF0', name: 'Ivory/White', indianName: 'Safed', context: 'Bhai Dooj', gender: ['male', 'female'] },
      { hex: '#FF9933', name: 'Saffron Orange', indianName: 'Kesari', context: 'All Diwali days', gender: ['male', 'female'] },
      { hex: '#800020', name: 'Maroon', indianName: 'Jaamni', context: 'Evening celebrations', gender: ['female'] },
    ],
  },
  {
    occasion: 'holi',
    description: 'Festival of Colors - bright accent colors for white base',
    colors: [
      { hex: '#FF69B4', name: 'Hot Pink', indianName: 'Gulabi', context: 'Color powder accent', gender: ['male', 'female'] },
      { hex: '#FFDB58', name: 'Yellow', indianName: 'Peela', context: 'Turmeric/gulal color', gender: ['male', 'female'] },
      { hex: '#00CED1', name: 'Bright Blue', indianName: 'Neela', context: 'Blue gulal', gender: ['male', 'female'] },
      { hex: '#50C878', name: 'Emerald Green', indianName: 'Hara', context: 'Green gulal', gender: ['male', 'female'] },
      { hex: '#FF6347', name: 'Tomato Red', indianName: 'Laal', context: 'Red gulal', gender: ['male', 'female'] },
      { hex: '#FFA500', name: 'Orange', indianName: 'Narangi', context: 'Orange gulal', gender: ['male', 'female'] },
      { hex: '#8A2BE2', name: 'Purple', indianName: 'Baingani', context: 'Purple gulal', gender: ['female'] },
    ],
  },
  {
    occasion: 'eid',
    description: 'Eid al-Fitr / Eid al-Adha - elegant whites and pastels',
    colors: [
      { hex: '#FFFFF0', name: 'Ivory', indianName: 'Doodhiya', context: 'Main Eid day - sherwani/kurta', gender: ['male', 'female'] },
      { hex: '#A8D0E6', name: 'Pastel Blue', indianName: 'Aasmani', context: 'Eid day - anarkali/churidar', gender: ['female'] },
      { hex: '#F0FFF0', name: 'Mint Green', indianName: 'Pudina', context: 'Eid day - subtle elegance', gender: ['male', 'female'] },
      { hex: '#FFFAF0', name: 'Cream', indianName: 'Malai', context: 'Eid day - traditional', gender: ['male', 'female'] },
      { hex: '#FFD700', name: 'Gold', indianName: 'Sona', context: 'Embroidery/accents', gender: ['male', 'female'] },
      { hex: '#C0C0C0', name: 'Silver', indianName: 'Chandi', context: 'Jewelry/accents', gender: ['female'] },
    ],
  },
  {
    occasion: 'karwa-chauth',
    description: 'Karwa Chauth - traditional reds and golds for married women',
    colors: [
      { hex: '#DC143C', name: 'Deep Red', indianName: 'Laal', context: 'Main festival - saree/suit', gender: ['female'] },
      { hex: '#800020', name: 'Maroon', indianName: 'Jaamni', context: 'Alternative to red', gender: ['female'] },
      { hex: '#FF69B4', name: 'Pink', indianName: 'Gulabi', context: 'Modern twist', gender: ['female'] },
      { hex: '#FFD700', name: 'Gold', indianName: 'Sona', context: 'Embroidery/jewelry', gender: ['female'] },
      { hex: '#FF9933', name: 'Saffron', indianName: 'Kesari', context: 'Dupatta/blouse accent', gender: ['female'] },
      { hex: '#FFFFFF', name: 'White', indianName: 'Safed', context: 'Pallu/contrast', gender: ['female'] },
    ],
  },
  {
    occasion: 'pongal',
    description: 'Pongal harvest festival - yellow, green, earth tones',
    colors: [
      { hex: '#FFDB58', name: 'Turmeric Yellow', indianName: 'Haldi Peela', context: 'Main festival - silk cotton veshti/saree', gender: ['male', 'female'] },
      { hex: '#228B22', name: 'Sugarcane Green', indianName: 'Ganna Hara', context: 'Green accents', gender: ['male', 'female'] },
      { hex: '#A0522D', name: 'Earth Brown', indianName: 'Mitti', context: 'Traditional veshti/mundu', gender: ['male'] },
      { hex: '#D2B48C', name: 'Tan', indianName: 'Bhoora', context: 'Footwear/accessories', gender: ['male', 'female'] },
      { hex: '#FFD700', name: 'Gold', indianName: 'Sona', context: 'Jewelry/borders', gender: ['female'] },
      { hex: '#FFFFFF', name: 'White', indianName: 'Safed', context: 'Traditional base', gender: ['male', 'female'] },
    ],
  },
  {
    occasion: 'onam',
    description: 'Onam - Kerala harvest festival with kasavu (gold border) whites',
    colors: [
      { hex: '#FFFFF0', name: 'Cream/White', indianName: 'Venna', context: 'Kasavu saree/mundu base', gender: ['male', 'female'] },
      { hex: '#FFD700', name: 'Gold Border', indianName: 'Kasavu Sona', context: 'Gold border on kasavu', gender: ['male', 'female'] },
      { hex: '#228B22', name: 'Mehendi Green', indianName: 'Mehendi', context: 'Pookalam flower colors', gender: ['female'] },
      { hex: '#DC143C', name: 'Red', indianName: 'Chembarathi', context: 'Hibiscus flower - pookalam', gender: ['female'] },
      { hex: '#FFDB58', name: 'Yellow', indianName: 'Manjal', context: 'Marigold flower - pookalam', gender: ['female'] },
      { hex: '#FF69B4', name: 'Pink', indianName: 'Gulabi', context: 'Rose flower - pookalam', gender: ['female'] },
      { hex: '#D2B48C', name: 'Tan Sandals', indianName: 'Chappal', context: 'Traditional leather sandals', gender: ['male', 'female'] },
    ],
  },
  {
    occasion: 'shaadi-festive',
    description: 'Wedding/Festive - rich jewel tones and metallics',
    colors: [
      { hex: '#50C878', name: 'Emerald', indianName: 'Panna', context: 'Sherwani/lehenga - day ceremony', gender: ['male', 'female'] },
      { hex: '#800020', name: 'Maroon/Jaamni', indianName: 'Jaamni', context: 'Sherwani/lehenga - evening', gender: ['male', 'female'] },
      { hex: '#FFD700', name: 'Gold', indianName: 'Sona', context: 'Embroidery/accessories', gender: ['male', 'female'] },
      { hex: '#DC143C', name: 'Crimson', indianName: 'Deep Laal', context: 'Bridal party / reception', gender: ['female'] },
      { hex: '#4169E1', name: 'Royal Blue', indianName: 'Shahi Neela', context: 'Sherwani/suit - modern', gender: ['male'] },
      { hex: '#9370DB', name: 'Purple', indianName: 'Baingani', context: 'Contemporary wedding guest', gender: ['female'] },
      { hex: '#C0C0C0', name: 'Silver', indianName: 'Chandi', context: 'Jewelry/accents', gender: ['female'] },
    ],
  },
  {
    occasion: 'party-night-out',
    description: 'Party/Night Out - bold, high-contrast colors',
    colors: [
      { hex: '#FF00FF', name: 'Magenta', indianName: 'Neela Baingani', context: 'Neon accent piece', gender: ['male', 'female'] },
      { hex: '#00FFFF', name: 'Cyan', indianName: 'Neelam', context: 'Electric blue statement', gender: ['male', 'female'] },
      { hex: '#FF69B4', name: 'Hot Pink', indianName: 'Gulabi', context: 'Bold top/dress', gender: ['female'] },
      { hex: '#FFD700', name: 'Metallic Gold', indianName: 'Sona', context: 'Sequins/metallics', gender: ['male', 'female'] },
      { hex: '#C0C0C0', name: 'Metallic Silver', indianName: 'Chandi', context: 'Sequins/metallics', gender: ['male', 'female'] },
      { hex: '#00FF7F', name: 'Spring Green', indianName: 'Hara', context: 'Neon accent', gender: ['male', 'female'] },
      { hex: '#1A1A1A', name: 'Jet Black', indianName: 'Kala', context: 'Base for high contrast', gender: ['male', 'female'] },
    ],
  },
  {
    occasion: 'date-night',
    description: 'Date Night - deep, rich colors that flatter',
    colors: [
      { hex: '#800020', name: 'Burgundy', indianName: 'Jaamni', context: 'Warm undertone glow color', gender: ['male', 'female'] },
      { hex: '#1B2A4A', name: 'Midnight Navy', indianName: 'Raati Neela', context: 'Universal flatterer', gender: ['male', 'female'] },
      { hex: '#DC143C', name: 'Crimson', indianName: 'Deep Laal', context: 'Cool undertone glow color', gender: ['female'] },
      { hex: '#50C878', name: 'Emerald', indianName: 'Panna', context: 'Olive/neutral undertone glow', gender: ['female'] },
      { hex: '#C19A6B', name: 'Camel', indianName: 'Badami', context: 'Layer piece', gender: ['male', 'female'] },
      { hex: '#FFD700', name: 'Gold', indianName: 'Sona', context: 'Jewelry accent', gender: ['male', 'female'] },
    ],
  },
  {
    occasion: 'placement-interview',
    description: 'Interview - professional, authoritative colors',
    colors: [
      { hex: '#1B2A4A', name: 'Navy', indianName: 'Neela', context: 'Suit/power color', gender: ['male', 'female'] },
      { hex: '#36454F', name: 'Charcoal', indianName: 'Angara', context: 'Suit alternative', gender: ['male', 'female'] },
      { hex: '#1A1A1A', name: 'Black', indianName: 'Kala', context: 'Formal suit', gender: ['male', 'female'] },
      { hex: '#FFFFFF', name: 'Crisp White', indianName: 'Safed', context: 'Shirt/blouse', gender: ['male', 'female'] },
      { hex: '#C0C0C0', name: 'Silver/Gray', indianName: 'Chandi', context: 'Tie/accessory', gender: ['male', 'female'] },
    ],
  },
  {
    occasion: 'college-fit',
    description: 'College/Daily - expressive, comfortable colors',
    colors: [
      { hex: '#A8D0E6', name: 'Sky Blue', indianName: 'Aasmani', context: 'Casual top', gender: ['male', 'female'] },
      { hex: '#FFB6C1', name: 'Pastel Pink', indianName: 'Gulabi', context: 'Light layer', gender: ['female'] },
      { hex: '#FFDB58', name: 'Mustard', indianName: 'Peela', context: 'Statement sweater', gender: ['male', 'female'] },
      { hex: '#8FBC8F', name: 'Sage Green', indianName: 'Mehendi', context: 'Relaxed pants', gender: ['male', 'female'] },
      { hex: '#D2B48C', name: 'Tan/Khaki', indianName: 'Mitti', context: 'Chinos/versatile', gender: ['male', 'female'] },
      { hex: '#FFFFFF', name: 'White', indianName: 'Safed', context: 'Basic tee', gender: ['male', 'female'] },
    ],
  },
] as const;

export function getFestiveColorsForOccasion(occasion: Occasion, gender: Gender): { hex: string; name: string; indianName?: string; day?: number; context: string }[] {
  const suggestion = FESTIVE_COLOR_SUGGESTIONS.find(s => s.occasion === occasion);
  if (!suggestion) return [];
  return suggestion.colors
    .filter(c => c.gender.includes(gender) || c.gender.includes('unisex'))
    .map(c => ({ hex: c.hex, name: c.name, indianName: c.indianName, day: c.day, context: c.context }));
}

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
  lockoutMinutes: 15,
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

// ---- Gender-Aware Occasion Templates ----
export interface OccasionTemplate {
  occasion: Occasion;
  gender: Gender;
  slots: Partial<Record<GarmentCategory, { color: string; name: string; tags: string[] }>>;
}

// Male occasion templates
export const MALE_OCCASION_TEMPLATES: OccasionTemplate[] = [
  {
    occasion: 'college-fit',
    gender: 'male',
    slots: {
      top: { color: '#4A6FA5', name: 'Denim Shirt', tags: ['casual', 'denim', 'everyday'] },
      bottom: { color: '#1A1A1A', name: 'Black Jeans', tags: ['casual', 'jeans', 'versatile'] },
      layer: { color: '#8B4513', name: 'Brown Bomber', tags: ['casual', 'jacket', 'layer'] },
      footwear: { color: '#FFFFFF', name: 'White Sneakers', tags: ['casual', 'sneakers', 'canvas'] },
    },
  },
  {
    occasion: 'placement-interview',
    gender: 'male',
    slots: {
      top: { color: '#FFFFFF', name: 'White Dress Shirt', tags: ['formal', 'interview', 'crisp'] },
      bottom: { color: '#1B2A4A', name: 'Navy Suit Pants', tags: ['formal', 'suit', 'tailored'] },
      layer: { color: '#1B2A4A', name: 'Navy Blazer', tags: ['formal', 'blazer', 'structured'] },
      footwear: { color: '#1A1A1A', name: 'Black Oxfords', tags: ['formal', 'leather', 'polished'] },
    },
  },
  {
    occasion: 'date-night',
    gender: 'male',
    slots: {
      top: { color: '#800020', name: 'Burgundy Polo', tags: ['date', 'rich-color', 'fitted'] },
      bottom: { color: '#1B2A4A', name: 'Navy Chinos', tags: ['smart-casual', 'chinos', 'tailored'] },
      layer: { color: '#36454F', name: 'Charcoal Cardigan', tags: ['layer', 'knit', 'sophisticated'] },
      footwear: { color: '#8B4513', name: 'Brown Chelsea Boots', tags: ['date', 'leather', 'polished'] },
    },
  },
  {
    occasion: 'shaadi-festive',
    gender: 'male',
    slots: {
      top: { color: '#FFDB58', name: 'Kesari Silk Kurta', tags: ['festive', 'ethnic', 'silk'] },
      bottom: { color: '#FFFFF0', name: 'Ivory Churidar', tags: ['festive', 'traditional', 'cotton-silk'] },
      layer: { color: '#C19A6B', name: 'Camel Nehru Jacket', tags: ['festive', 'layer', 'embroidered'] },
      footwear: { color: '#8B4513', name: 'Brown Mojaris', tags: ['festive', 'traditional', 'leather'] },
    },
  },
  {
    occasion: 'party-night-out',
    gender: 'male',
    slots: {
      top: { color: '#1A1A1A', name: 'Black Silk Shirt', tags: ['party', 'bold', 'silk'] },
      bottom: { color: '#1B2A4A', name: 'Navy Slim Pants', tags: ['party', 'slim-fit', 'modern'] },
      layer: { color: '#1A1A1A', name: 'Leather Jacket', tags: ['party', 'edgy', 'leather'] },
      footwear: { color: '#1A1A1A', name: 'Black Chelsea Boots', tags: ['party', 'leather', 'statement'] },
    },
  },
  {
    occasion: 'navratri',
    gender: 'male',
    slots: {
      top: { color: '#FFDB58', name: 'Yellow Kurta', tags: ['navratri', 'ethnic', 'cotton'] },
      bottom: { color: '#FFFFF0', name: 'Ivory Dhoti Pants', tags: ['navratri', 'traditional', 'comfortable'] },
      layer: { color: '#FF9933', name: 'Orange Nehru Jacket', tags: ['navratri', 'festive', 'layer'] },
      footwear: { color: '#D2B48C', name: 'Tan Mojaris', tags: ['navratri', 'traditional', 'comfortable'] },
    },
  },
  {
    occasion: 'diwali',
    gender: 'male',
    slots: {
      top: { color: '#50C878', name: 'Emerald Kurta', tags: ['diwali', 'festive', 'silk'] },
      bottom: { color: '#FFFFF0', name: 'Ivory Pyjama', tags: ['diwali', 'traditional', 'silk-cotton'] },
      layer: { color: '#FFD700', name: 'Gold Embroidered Jacket', tags: ['diwali', 'festive', 'embroidered'] },
      footwear: { color: '#8B4513', name: 'Brown Mojaris', tags: ['diwali', 'traditional', 'leather'] },
    },
  },
  {
    occasion: 'holi',
    gender: 'male',
    slots: {
      top: { color: '#FFFFFF', name: 'White Kurta', tags: ['holi', 'white-base', 'cotton'] },
      bottom: { color: '#FFFFFF', name: 'White Pants', tags: ['holi', 'white-base', 'cotton'] },
      footwear: { color: '#4A6FA5', name: 'Old Blue Sneakers', tags: ['holi', 'waterproof', 'disposable'] },
    },
  },
  {
    occasion: 'eid',
    gender: 'male',
    slots: {
      top: { color: '#FFFFF0', name: 'Ivory Sherwani', tags: ['eid', 'formal', 'embroidered'] },
      bottom: { color: '#FFFFF0', name: 'Ivory Churidar', tags: ['eid', 'traditional', 'silk'] },
      layer: { color: '#C19A6B', name: 'Camel Shawl', tags: ['eid', 'layer', 'wool'] },
      footwear: { color: '#8B4513', name: 'Brown Leather Loafers', tags: ['eid', 'formal', 'leather'] },
    },
  },
  {
    occasion: 'pongal',
    gender: 'male',
    slots: {
      top: { color: '#FFDB58', name: 'Yellow Angavastram', tags: ['pongal', 'traditional', 'cotton'] },
      bottom: { color: '#FFFFF0', name: 'White Veshti', tags: ['pongal', 'traditional', 'cotton'] },
      layer: { color: '#8B4513', name: 'Brown Angavastram', tags: ['pongal', 'layer', 'cotton'] },
      footwear: { color: '#D2B48C', name: 'Tan Leather Sandals', tags: ['pongal', 'traditional', 'leather'] },
    },
  },
  {
    occasion: 'onam',
    gender: 'male',
    slots: {
      top: { color: '#FFFFF0', name: 'White Mundu Shirt', tags: ['onam', 'traditional', 'cotton'] },
      bottom: { color: '#FFFFF0', name: 'White Mundu', tags: ['onam', 'kasavu', 'cotton'] },
      footwear: { color: '#D2B48C', name: 'Tan Leather Sandals', tags: ['onam', 'traditional', 'leather'] },
    },
  },
];

// Female occasion templates
export const FEMALE_OCCASION_TEMPLATES: OccasionTemplate[] = [
  {
    occasion: 'college-fit',
    gender: 'female',
    slots: {
      top: { color: '#A8D0E6', name: 'Sky Blue Top', tags: ['casual', 'light', 'cotton'] },
      bottom: { color: '#4A6FA5', name: 'High-Waist Jeans', tags: ['casual', 'jeans', 'wide-leg'] },
      layer: { color: '#FFB6C1', name: 'Pink Cardigan', tags: ['casual', 'layer', 'knit'] },
      footwear: { color: '#FFFFFF', name: 'White Sneakers', tags: ['casual', 'sneakers', 'canvas'] },
    },
  },
  {
    occasion: 'placement-interview',
    gender: 'female',
    slots: {
      top: { color: '#FFFFFF', name: 'White Silk Blouse', tags: ['formal', 'interview', 'silk'] },
      bottom: { color: '#1A1A1A', name: 'Black Trousers', tags: ['formal', 'trousers', 'crepe'] },
      layer: { color: '#1A1A1A', name: 'Black Blazer', tags: ['formal', 'blazer', 'structured'] },
      footwear: { color: '#1A1A1A', name: 'Black Block Heels', tags: ['formal', 'heels', 'leather'] },
    },
  },
  {
    occasion: 'date-night',
    gender: 'female',
    slots: {
      top: { color: '#DC143C', name: 'Crimson Wrap Top', tags: ['date', 'glow-color', 'silk'] },
      bottom: { color: '#1A1A1A', name: 'Black Palazzo Pants', tags: ['date', 'elegant', 'flowy'] },
      layer: { color: '#C19A6B', name: 'Camel Trench Coat', tags: ['date', 'sophisticated', 'coat'] },
      footwear: { color: '#8B4513', name: 'Brown Ankle Boots', tags: ['date', 'heels', 'leather'] },
    },
  },
  {
    occasion: 'shaadi-festive',
    gender: 'female',
    slots: {
      top: { color: '#50C878', name: 'Emerald Anarkali', tags: ['festive', 'ethnic', 'silk'] },
      bottom: { color: '#FFFFF0', name: 'Ivory Churidar', tags: ['festive', 'traditional', 'cotton-silk'] },
      layer: { color: '#FFD700', name: 'Gold Dupatta', tags: ['festive', 'accessory', 'embroidered'] },
      footwear: { color: '#FFD700', name: 'Gold Juttis', tags: ['festive', 'traditional', 'embroidered'] },
    },
  },
  {
    occasion: 'party-night-out',
    gender: 'female',
    slots: {
      top: { color: '#FF69B4', name: 'Hot Pink Sequin Top', tags: ['party', 'bold', 'sequin'] },
      bottom: { color: '#1A1A1A', name: 'Black Leather Skirt', tags: ['party', 'edgy', 'leather'] },
      layer: { color: '#1A1A1A', name: 'Black Moto Jacket', tags: ['party', 'edgy', 'leather'] },
      footwear: { color: '#1A1A1A', name: 'Black Stilettos', tags: ['party', 'heels', 'statement'] },
    },
  },
  {
    occasion: 'navratri',
    gender: 'female',
    slots: {
      top: { color: '#FFDB58', name: 'Yellow Chaniya Choli', tags: ['navratri', 'ethnic', 'cotton'] },
      bottom: { color: '#FFDB58', name: 'Yellow Skirt', tags: ['navratri', 'traditional', 'mirror-work'] },
      layer: { color: '#FF9933', name: 'Orange Dupatta', tags: ['navratri', 'festive', 'bandhani'] },
      footwear: { color: '#D2B48C', name: 'Tan Mojaris', tags: ['navratri', 'traditional', 'comfortable'] },
    },
  },
  {
    occasion: 'diwali',
    gender: 'female',
    slots: {
      top: { color: '#DC143C', name: 'Deep Red Saree', tags: ['diwali', 'festive', 'silk'] },
      bottom: { color: '#DC143C', name: 'Matching Petticoat', tags: ['diwali', 'traditional', 'cotton'] },
      layer: { color: '#FFD700', name: 'Gold Embroidered Blouse', tags: ['diwali', 'festive', 'embroidered'] },
      footwear: { color: '#FFD700', name: 'Gold Heels', tags: ['diwali', 'festive', 'heels'] },
    },
  },
  {
    occasion: 'holi',
    gender: 'female',
    slots: {
      top: { color: '#FFFFFF', name: 'White Kurta', tags: ['holi', 'white-base', 'cotton'] },
      bottom: { color: '#FFFFFF', name: 'White Leggings', tags: ['holi', 'white-base', 'cotton'] },
      footwear: { color: '#FFFFFF', name: 'Old White Sneakers', tags: ['holi', 'waterproof', 'disposable'] },
    },
  },
  {
    occasion: 'eid',
    gender: 'female',
    slots: {
      top: { color: '#A8D0E6', name: 'Pastel Blue Anarkali', tags: ['eid', 'formal', 'chiffon'] },
      bottom: { color: '#A8D0E6', name: 'Matching Churidar', tags: ['eid', 'traditional', 'chiffon'] },
      layer: { color: '#FFFFF0', name: 'Ivory Organza Dupatta', tags: ['eid', 'layer', 'organza'] },
      footwear: { color: '#C0C0C0', name: 'Silver Juttis', tags: ['eid', 'formal', 'embroidered'] },
    },
  },
  {
    occasion: 'karwa-chauth',
    gender: 'female',
    slots: {
      top: { color: '#DC143C', name: 'Red Saree', tags: ['karwa-chauth', 'traditional', 'silk'] },
      bottom: { color: '#DC143C', name: 'Matching Petticoat', tags: ['karwa-chauth', 'traditional', 'cotton'] },
      layer: { color: '#FFD700', name: 'Gold Embroidered Blouse', tags: ['karwa-chauth', 'festive', 'heavy-work'] },
      footwear: { color: '#FFD700', name: 'Gold Heels', tags: ['karwa-chauth', 'festive', 'heels'] },
    },
  },
  {
    occasion: 'pongal',
    gender: 'female',
    slots: {
      top: { color: '#FFDB58', name: 'Yellow Silk Saree', tags: ['pongal', 'traditional', 'silk'] },
      bottom: { color: '#FFDB58', name: 'Matching Petticoat', tags: ['pongal', 'traditional', 'cotton'] },
      layer: { color: '#8FBC8F', name: 'Green Blouse', tags: ['pongal', 'festive', 'cotton'] },
      footwear: { color: '#D2B48C', name: 'Tan Leather Sandals', tags: ['pongal', 'traditional', 'leather'] },
    },
  },
  {
    occasion: 'onam',
    gender: 'female',
    slots: {
      top: { color: '#FFFFF0', name: 'White Kasavu Saree', tags: ['onam', 'kasavu', 'cotton'] },
      bottom: { color: '#FFFFF0', name: 'White Petticoat', tags: ['onam', 'traditional', 'cotton'] },
      layer: { color: '#FFD700', name: 'Gold Border Blouse', tags: ['onam', 'kasavu', 'silk'] },
      footwear: { color: '#D2B48C', name: 'Tan Leather Sandals', tags: ['onam', 'traditional', 'leather'] },
    },
  },
];

export const ALL_OCCASION_TEMPLATES = [...MALE_OCCASION_TEMPLATES, ...FEMALE_OCCASION_TEMPLATES];

// ---- Catalog Items (Store Suggestions) ----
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

export const CATALOG_ITEMS: CatalogItem[] = [
  // MALE TOPS
  { id: 'cat-m-top-1', name: 'White Oxford Shirt', category: 'top', gender: ['male', 'unisex'], hex: '#FFFFFF', priceRangeINR: { min: 800, max: 2500 }, tags: ['formal', 'office', 'crisp', 'versatile'] },
  { id: 'cat-m-top-2', name: 'Navy Polo', category: 'top', gender: ['male', 'unisex'], hex: '#1B2A4A', priceRangeINR: { min: 600, max: 2000 }, tags: ['smart-casual', 'polo', 'everyday'] },
  { id: 'cat-m-top-3', name: 'Black Crewneck Tee', category: 'top', gender: ['male', 'unisex'], hex: '#1A1A1A', priceRangeINR: { min: 400, max: 1500 }, tags: ['casual', 'basic', 'layering'] },
  { id: 'cat-m-top-4', name: 'Olive Utility Shirt', category: 'top', gender: ['male'], hex: '#6B8E23', priceRangeINR: { min: 1000, max: 3000 }, tags: ['casual', 'utility', 'outdoor'] },
  { id: 'cat-m-top-5', name: 'Burgundy Sweater', category: 'top', gender: ['male', 'unisex'], hex: '#800020', priceRangeINR: { min: 1500, max: 4000 }, tags: ['winter', 'knit', 'rich-color'] },
  { id: 'cat-m-top-6', name: 'Mustard Kurta', category: 'top', gender: ['male'], hex: '#FFDB58', priceRangeINR: { min: 1200, max: 3500 }, tags: ['festive', 'ethnic', 'cotton-silk'] },
  { id: 'cat-m-top-7', name: 'Charcoal Henley', category: 'top', gender: ['male'], hex: '#36454F', priceRangeINR: { min: 800, max: 2500 }, tags: ['casual', 'henley', 'textured'] },
  { id: 'cat-m-top-8', name: 'Nehru Jacket', category: 'top', gender: ['male'], hex: '#8B4513', priceRangeINR: { min: 2000, max: 6000 }, tags: ['ethnic', 'layer', 'structured'] },

  // FEMALE TOPS
  { id: 'cat-f-top-1', name: 'White Silk Blouse', category: 'top', gender: ['female', 'unisex'], hex: '#FFFFFF', priceRangeINR: { min: 1000, max: 3500 }, tags: ['formal', 'office', 'silk', 'versatile'] },
  { id: 'cat-f-top-2', name: 'Emerald Kurti', category: 'top', gender: ['female'], hex: '#50C878', priceRangeINR: { min: 1200, max: 4000 }, tags: ['festive', 'ethnic', 'cotton-silk'] },
  { id: 'cat-f-top-3', name: 'Pastel Pink Saree Blouse', category: 'top', gender: ['female'], hex: '#FFB6C1', priceRangeINR: { min: 800, max: 2500 }, tags: ['festive', 'ethnic', 'silk'] },
  { id: 'cat-f-top-4', name: 'Black Blazer', category: 'top', gender: ['female', 'unisex'], hex: '#1A1A1A', priceRangeINR: { min: 2000, max: 6000 }, tags: ['formal', 'blazer', 'structured'] },
  { id: 'cat-f-top-5', name: 'Satin Ivory Top', category: 'top', gender: ['female'], hex: '#FFFFF0', priceRangeINR: { min: 1200, max: 3500 }, tags: ['formal', 'satin', 'evening'] },
  { id: 'cat-f-top-6', name: 'Rust Crop Top', category: 'top', gender: ['female'], hex: '#E2725B', priceRangeINR: { min: 600, max: 2000 }, tags: ['casual', 'crop', 'cotton'] },
  { id: 'cat-f-top-7', name: 'Crimson Wrap Top', category: 'top', gender: ['female'], hex: '#DC143C', priceRangeINR: { min: 1000, max: 3000 }, tags: ['date', 'glow-color', 'silk'] },
  { id: 'cat-f-top-8', name: 'Hot Pink Sequin Top', category: 'top', gender: ['female'], hex: '#FF69B4', priceRangeINR: { min: 1500, max: 4000 }, tags: ['party', 'bold', 'sequin'] },

  // MALE BOTTOMS
  { id: 'cat-m-bottom-1', name: 'Navy Suit Trousers', category: 'bottom', gender: ['male', 'unisex'], hex: '#1B2A4A', priceRangeINR: { min: 1500, max: 4000 }, tags: ['formal', 'suit', 'tailored'] },
  { id: 'cat-m-bottom-2', name: 'Charcoal Wool Pants', category: 'bottom', gender: ['male', 'unisex'], hex: '#36454F', priceRangeINR: { min: 1500, max: 4000 }, tags: ['formal', 'wool', 'office'] },
  { id: 'cat-m-bottom-3', name: 'Khaki Chinos', category: 'bottom', gender: ['male', 'unisex'], hex: '#C3B091', priceRangeINR: { min: 1000, max: 3000 }, tags: ['smart-casual', 'chinos', 'versatile'] },
  { id: 'cat-m-bottom-4', name: 'Indigo Denim Jeans', category: 'bottom', gender: ['male', 'unisex'], hex: '#4A6FA5', priceRangeINR: { min: 1200, max: 3500 }, tags: ['casual', 'denim', 'everyday'] },
  { id: 'cat-m-bottom-5', name: 'Black Jeans', category: 'bottom', gender: ['male', 'unisex'], hex: '#1A1A1A', priceRangeINR: { min: 1000, max: 3000 }, tags: ['casual', 'jeans', 'versatile'] },
  { id: 'cat-m-bottom-6', name: 'Olive Cargo Pants', category: 'bottom', gender: ['male'], hex: '#6B8E23', priceRangeINR: { min: 1200, max: 3500 }, tags: ['casual', 'cargo', 'utility'] },
  { id: 'cat-m-bottom-7', name: 'Ivory Churidar', category: 'bottom', gender: ['male'], hex: '#FFFFF0', priceRangeINR: { min: 800, max: 2500 }, tags: ['ethnic', 'festive', 'cotton-silk'] },
  { id: 'cat-m-bottom-8', name: 'Beige Linen Pants', category: 'bottom', gender: ['male', 'unisex'], hex: '#DCC896', priceRangeINR: { min: 1500, max: 4000 }, tags: ['summer', 'linen', 'breathable'] },

  // FEMALE BOTTOMS
  { id: 'cat-f-bottom-1', name: 'Black Formal Trousers', category: 'bottom', gender: ['female', 'unisex'], hex: '#1A1A1A', priceRangeINR: { min: 1500, max: 4000 }, tags: ['formal', 'trousers', 'crepe'] },
  { id: 'cat-f-bottom-2', name: 'Ivory Palazzo Pants', category: 'bottom', gender: ['female'], hex: '#FFFFF0', priceRangeINR: { min: 1200, max: 3500 }, tags: ['ethnic', 'palazzo', 'flowy'] },
  { id: 'cat-f-bottom-3', name: 'High-Waist Wide-Leg Jeans', category: 'bottom', gender: ['female', 'unisex'], hex: '#4A6FA5', priceRangeINR: { min: 1500, max: 4000 }, tags: ['casual', 'jeans', 'wide-leg'] },
  { id: 'cat-f-bottom-4', name: 'Olive Green Skirt', category: 'bottom', gender: ['female'], hex: '#6B8E23', priceRangeINR: { min: 1000, max: 3000 }, tags: ['casual', 'skirt', 'cotton'] },
  { id: 'cat-f-bottom-5', name: 'Black Leather Skirt', category: 'bottom', gender: ['female'], hex: '#1A1A1A', priceRangeINR: { min: 2000, max: 5000 }, tags: ['party', 'edgy', 'leather'] },
  { id: 'cat-f-bottom-6', name: 'Crimson Palazzo', category: 'bottom', gender: ['female'], hex: '#DC143C', priceRangeINR: { min: 1200, max: 3500 }, tags: ['date', 'glow-color', 'flowy'] },
  { id: 'cat-f-bottom-7', name: 'Gold Tissue Skirt', category: 'bottom', gender: ['female'], hex: '#FFD700', priceRangeINR: { min: 2000, max: 5000 }, tags: ['festive', 'party', 'tissue'] },

  // LAYERS (UNISEX)
  { id: 'cat-layer-1', name: 'Navy Blazer', category: 'layer', gender: ['male', 'female', 'unisex'], hex: '#1B2A4A', priceRangeINR: { min: 3000, max: 8000 }, tags: ['formal', 'blazer', 'structured', 'versatile'] },
  { id: 'cat-layer-2', name: 'Camel Overcoat', category: 'layer', gender: ['male', 'female', 'unisex'], hex: '#C19A6B', priceRangeINR: { min: 4000, max: 12000 }, tags: ['winter', 'coat', 'wool', 'sophisticated'] },
  { id: 'cat-layer-3', name: 'Gray Cardigan', category: 'layer', gender: ['male', 'female', 'unisex'], hex: '#808080', priceRangeINR: { min: 1500, max: 4000 }, tags: ['casual', 'knit', 'layering'] },
  { id: 'cat-layer-4', name: 'Denim Jacket', category: 'layer', gender: ['male', 'female', 'unisex'], hex: '#4A6FA5', priceRangeINR: { min: 2000, max: 5000 }, tags: ['casual', 'jacket', 'denim'] },
  { id: 'cat-layer-5', name: 'Leather Bomber', category: 'layer', gender: ['male', 'female', 'unisex'], hex: '#1A1A1A', priceRangeINR: { min: 4000, max: 10000 }, tags: ['edgy', 'leather', 'party'] },
  { id: 'cat-layer-6', name: 'Black Moto Jacket', category: 'layer', gender: ['male', 'female', 'unisex'], hex: '#1A1A1A', priceRangeINR: { min: 3000, max: 8000 }, tags: ['edgy', 'leather', 'party'] },
  { id: 'cat-layer-7', name: 'Gold Embroidered Jacket', category: 'layer', gender: ['male', 'female'], hex: '#FFD700', priceRangeINR: { min: 3000, max: 8000 }, tags: ['festive', 'embroidered', 'celebration'] },
  { id: 'cat-layer-8', name: 'Trench Coat', category: 'layer', gender: ['male', 'female', 'unisex'], hex: '#C19A6B', priceRangeINR: { min: 4000, max: 12000 }, tags: ['classic', 'coat', 'rain'] },

  // FOOTWEAR (UNISEX)
  { id: 'cat-foot-1', name: 'Black Oxfords', category: 'footwear', gender: ['male', 'unisex'], hex: '#1A1A1A', priceRangeINR: { min: 2500, max: 7000 }, tags: ['formal', 'leather', 'polished', 'interview'] },
  { id: 'cat-foot-2', name: 'Brown Loafers', category: 'footwear', gender: ['male', 'unisex'], hex: '#8B4513', priceRangeINR: { min: 2000, max: 6000 }, tags: ['formal', 'leather', 'versatile'] },
  { id: 'cat-foot-3', name: 'White Leather Sneakers', category: 'footwear', gender: ['male', 'female', 'unisex'], hex: '#FFFFFF', priceRangeINR: { min: 2000, max: 6000 }, tags: ['casual', 'sneakers', 'clean'] },
  { id: 'cat-foot-4', name: 'Tan Desert Boots', category: 'footwear', gender: ['male', 'unisex'], hex: '#D2B48C', priceRangeINR: { min: 2500, max: 7000 }, tags: ['smart-casual', 'boots', 'suede'] },
  { id: 'cat-foot-5', name: 'Black Block Heels', category: 'footwear', gender: ['female', 'unisex'], hex: '#1A1A1A', priceRangeINR: { min: 1500, max: 4500 }, tags: ['formal', 'heels', 'comfortable'] },
  { id: 'cat-foot-6', name: 'Gold Juttis', category: 'footwear', gender: ['female', 'male'], hex: '#FFD700', priceRangeINR: { min: 1500, max: 4000 }, tags: ['festive', 'traditional', 'embroidered'] },
  { id: 'cat-foot-7', name: 'Brown Mojaris', category: 'footwear', gender: ['male', 'female'], hex: '#8B4513', priceRangeINR: { min: 1200, max: 3500 }, tags: ['ethnic', 'traditional', 'leather'] },
  { id: 'cat-foot-8', name: 'Black Chelsea Boots', category: 'footwear', gender: ['male', 'female', 'unisex'], hex: '#1A1A1A', priceRangeINR: { min: 3000, max: 8000 }, tags: ['edgy', 'boots', 'leather'] },
];

// Skin Tone Color Palettes (for SEO pages)
export const SKIN_TONE_PALETTES: Record<string, { glow: string[]; avoid: string[]; primary: string[]; secondary: string[]; neutrals: string[] }> = {
  'depth-ivory': {
    glow: ['#FFFFFF', '#F5F5DC', '#E8E8D0', '#A8D0E6', '#F59E0B', '#1E3A5F', '#6B8E23', '#C68958'],
    avoid: ['#1A1A1A', '#0F5132', '#6F1D1B', '#4A6FA5', '#8B4513'],
    primary: ['#1E3A5F', '#A8D0E6', '#F5F5DC'],
    secondary: ['#6B8E23', '#F59E0B', '#C68958'],
    neutrals: ['#FFFFFF', '#F5F5DC', '#E8E8D0', '#1E293B'],
  },
  'depth-sand': {
    glow: ['#F4E4BC', '#DCC896', '#C68958', '#A8D0E6', '#6B8E23', '#F5F5DC', '#800020', '#22C55E'],
    avoid: ['#1A1A1A', '#0F5132', '#6F1D1B', '#EC4899', '#3B82F6'],
    primary: ['#C68958', '#F4E4BC', '#DCC896'],
    secondary: ['#6B8E23', '#A8D0E6', '#800020'],
    neutrals: ['#F5F5DC', '#F4E4BC', '#DCC896', '#1E293B'],
  },
  'depth-honey': {
    glow: ['#E8B45B', '#D4A047', '#6B8E23', '#C68958', '#F59E0B', '#FFFFFF', '#1E3A5F', '#0F5132'],
    avoid: ['#1A1A1A', '#3B82F6', '#EC4899', '#8B4513', '#4A6FA5'],
    primary: ['#E8B45B', '#6B8E23', '#F59E0B'],
    secondary: ['#C68958', '#FFFFFF', '#1E3A5F'],
    neutrals: ['#F5F5DC', '#F4E4BC', '#DCC896', '#1E293B'],
  },
  'depth-caramel': {
    glow: ['#C68958', '#B07648', '#0F5132', '#800020', '#F59E0B', '#FFFFFF', '#22C55E', '#1E3A5F'],
    avoid: ['#F5F5DC', '#A8D0E6', '#3B82F6', '#EC4899', '#FFFFFF'],
    primary: ['#C68958', '#0F5132', '#F59E0B'],
    secondary: ['#800020', '#FFFFFF', '#1E3A5F'],
    neutrals: ['#F4E4BC', '#DCC896', '#C68958', '#1A1A1A'],
  },
  'depth-espresso': {
    glow: ['#5D3A2B', '#4A2E23', '#F59E0B', '#FFFFFF', '#6B8E23', '#C68958', '#F5F5DC', '#800020'],
    avoid: ['#A8D0E6', '#3B82F6', '#EC4899', '#F5F5DC', '#A8D0E6'],
    primary: ['#5D3A2B', '#F59E0B', '#FFFFFF'],
    secondary: ['#6B8E23', '#C68958', '#F5F5DC'],
    neutrals: ['#4A2E23', '#5D3A2B', '#C68958', '#F5F5DC'],
  },
  'undertone-cool': {
    glow: ['#1E3A5F', '#6366F1', '#A8D0E6', '#FFFFFF', '#800020', '#0F5132', '#50C878', '#F5F5DC'],
    avoid: ['#F59E0B', '#F97316', '#F4E4BC', '#DCC896', '#C68958'],
    primary: ['#1E3A5F', '#6366F1', '#FFFFFF'],
    secondary: ['#A8D0E6', '#800020', '#0F5132'],
    neutrals: ['#FFFFFF', '#F5F5DC', '#1E293B', '#1A1A1A'],
  },
  'undertone-warm': {
    glow: ['#F59E0B', '#F97316', '#C68958', '#E8B45B', '#FFFFFF', '#6B8E23', '#800020', '#F5F5DC'],
    avoid: ['#6366F1', '#3B82F6', '#A8D0E6', '#0F5132', '#50C878'],
    primary: ['#F59E0B', '#C68958', '#FFFFFF'],
    secondary: ['#E8B45B', '#6B8E23', '#F5F5DC'],
    neutrals: ['#F5F5DC', '#F4E4BC', '#DCC896', '#1A1A1A'],
  },
  'undertone-neutral': {
    glow: ['#6B8E23', '#84CC16', '#F5F5DC', '#FFFFFF', '#1E3A5F', '#F59E0B', '#A8D0E6', '#C68958'],
    avoid: ['#EC4899', '#F97316', '#6366F1', '#0F5132', '#8B4513'],
    primary: ['#6B8E23', '#84CC16', '#FFFFFF'],
    secondary: ['#F5F5DC', '#1E3A5F', '#F59E0B'],
    neutrals: ['#FFFFFF', '#F5F5DC', '#1E293B', '#F4E4BC'],
  },
  'undertone-olive': {
    glow: ['#65A30D', '#6B8E23', '#C68958', '#F59E0B', '#FFFFFF', '#1E3A5F', '#F5F5DC', '#800020'],
    avoid: ['#EC4899', '#F97316', '#6366F1', '#A8D0E6', '#50C878'],
    primary: ['#65A30D', '#6B8E23', '#FFFFFF'],
    secondary: ['#C68958', '#F5F5DC', '#1E3A5F'],
    neutrals: ['#F5F5DC', '#F4E4BC', '#DCC896', '#1A1A1A'],
  },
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
// ============================================================================
// Expanded Color Universe - 57 shades for stylists ( neutrals, pastels, jewel,
// earth, metallics, Indian festive )
// ============================================================================

export interface ExpandedShade {
  id: string;
  name: string;
  hex: string;
  undertone: 'cool' | 'warm' | 'neutral' | 'olive';
  category: 'neutrals' | 'pastels' | 'jewel' | 'earth' | 'metallics' | 'festive';
  season: string;
  contrastLevel: 'low' | 'medium' | 'high';
  /** Text label designed to stay readable under color-vision deficiency */
  colorBlindLabel: string;
}

export const EXPANDED_COLOR_UNIVERSE: ExpandedShade[] = [
  { id: 'optic-white', name: 'Optic White', hex: '#FFFFFF', undertone: 'cool', category: 'neutrals', season: 'all-season', contrastLevel: 'high', colorBlindLabel: 'White' },
  { id: 'ivory', name: 'Ivory', hex: '#FFFFF0', undertone: 'warm', category: 'neutrals', season: 'all-season', contrastLevel: 'low', colorBlindLabel: 'Cream white' },
  { id: 'bone', name: 'Bone', hex: '#E8E2D5', undertone: 'neutral', category: 'neutrals', season: 'all-season', contrastLevel: 'low', colorBlindLabel: 'Light beige' },
  { id: 'oatmeal', name: 'Oatmeal', hex: '#D9CBB8', undertone: 'warm', category: 'neutrals', season: 'all-season', contrastLevel: 'low', colorBlindLabel: 'Beige' },
  { id: 'greige', name: 'Greige', hex: '#B8B2A7', undertone: 'neutral', category: 'neutrals', season: 'all-season', contrastLevel: 'medium', colorBlindLabel: 'Gray-beige' },
  { id: 'dove-gray', name: 'Dove Gray', hex: '#A9A9A9', undertone: 'cool', category: 'neutrals', season: 'all-season', contrastLevel: 'medium', colorBlindLabel: 'Light gray' },
  { id: 'slate-gray', name: 'Slate Gray', hex: '#708090', undertone: 'cool', category: 'neutrals', season: 'all-season', contrastLevel: 'medium', colorBlindLabel: 'Medium gray' },
  { id: 'charcoal', name: 'Charcoal', hex: '#36454F', undertone: 'neutral', category: 'neutrals', season: 'winter', contrastLevel: 'high', colorBlindLabel: 'Dark gray' },
  { id: 'jet-black', name: 'Jet Black', hex: '#0F0F0F', undertone: 'neutral', category: 'neutrals', season: 'winter', contrastLevel: 'high', colorBlindLabel: 'Black' },
  { id: 'espresso-brown', name: 'Espresso Brown', hex: '#3B2A20', undertone: 'warm', category: 'neutrals', season: 'winter', contrastLevel: 'high', colorBlindLabel: 'Very dark brown' },
  { id: 'taupe', name: 'Taupe', hex: '#8B8378', undertone: 'neutral', category: 'neutrals', season: 'autumn', contrastLevel: 'medium', colorBlindLabel: 'Brown-gray' },
  { id: 'blush-pink', name: 'Blush Pink', hex: '#F8C8DC', undertone: 'cool', category: 'pastels', season: 'spring', contrastLevel: 'low', colorBlindLabel: 'Soft pink' },
  { id: 'baby-pink', name: 'Baby Pink', hex: '#FFB6C1', undertone: 'cool', category: 'pastels', season: 'spring', contrastLevel: 'low', colorBlindLabel: 'Light pink' },
  { id: 'peach-nude', name: 'Peach Nude', hex: '#FFDAB9', undertone: 'warm', category: 'pastels', season: 'spring', contrastLevel: 'low', colorBlindLabel: 'Light peach' },
  { id: 'apricot-cream', name: 'Apricot Cream', hex: '#FDD5B1', undertone: 'warm', category: 'pastels', season: 'spring', contrastLevel: 'low', colorBlindLabel: 'Pale orange' },
  { id: 'butter-yellow', name: 'Butter Yellow', hex: '#FFF4B8', undertone: 'warm', category: 'pastels', season: 'summer', contrastLevel: 'low', colorBlindLabel: 'Pale yellow' },
  { id: 'powder-blue', name: 'Powder Blue', hex: '#B0E0E6', undertone: 'cool', category: 'pastels', season: 'summer', contrastLevel: 'low', colorBlindLabel: 'Light blue' },
  { id: 'sky-mist', name: 'Sky Mist', hex: '#CFE8F5', undertone: 'cool', category: 'pastels', season: 'summer', contrastLevel: 'low', colorBlindLabel: 'Very light blue' },
  { id: 'mint-cream', name: 'Mint Cream', hex: '#E0F2E0', undertone: 'cool', category: 'pastels', season: 'spring', contrastLevel: 'low', colorBlindLabel: 'Pale green' },
  { id: 'sage', name: 'Sage', hex: '#9CAF88', undertone: 'neutral', category: 'pastels', season: 'spring', contrastLevel: 'medium', colorBlindLabel: 'Muted green' },
  { id: 'lilac', name: 'Lilac', hex: '#C8A2C8', undertone: 'cool', category: 'pastels', season: 'spring', contrastLevel: 'low', colorBlindLabel: 'Light purple' },
  { id: 'lavender-mist', name: 'Lavender Mist', hex: '#E6E6FA', undertone: 'cool', category: 'pastels', season: 'spring', contrastLevel: 'low', colorBlindLabel: 'Very light purple' },
  { id: 'periwinkle', name: 'Periwinkle', hex: '#CCCCFF', undertone: 'cool', category: 'pastels', season: 'summer', contrastLevel: 'low', colorBlindLabel: 'Blue-purple' },
  { id: 'seafoam', name: 'Seafoam', hex: '#A7E8BD', undertone: 'cool', category: 'pastels', season: 'summer', contrastLevel: 'low', colorBlindLabel: 'Light green-blue' },
  { id: 'sapphire', name: 'Sapphire', hex: '#0F52BA', undertone: 'cool', category: 'jewel', season: 'winter', contrastLevel: 'high', colorBlindLabel: 'Deep blue' },
  { id: 'emerald', name: 'Emerald', hex: '#28887A', undertone: 'cool', category: 'jewel', season: 'winter', contrastLevel: 'high', colorBlindLabel: 'Deep green' },
  { id: 'ruby', name: 'Ruby', hex: '#9B1B30', undertone: 'cool', category: 'jewel', season: 'winter', contrastLevel: 'high', colorBlindLabel: 'Deep red' },
  { id: 'amethyst', name: 'Amethyst', hex: '#6A3AA0', undertone: 'cool', category: 'jewel', season: 'winter', contrastLevel: 'high', colorBlindLabel: 'Purple' },
  { id: 'teal', name: 'Teal', hex: '#008080', undertone: 'cool', category: 'jewel', season: 'all-season', contrastLevel: 'high', colorBlindLabel: 'Blue-green' },
  { id: 'royal-indigo', name: 'Royal Indigo', hex: '#312E81', undertone: 'cool', category: 'jewel', season: 'winter', contrastLevel: 'high', colorBlindLabel: 'Very dark blue-purple' },
  { id: 'garnet', name: 'Garnet', hex: '#733635', undertone: 'warm', category: 'jewel', season: 'winter', contrastLevel: 'high', colorBlindLabel: 'Dark red-brown' },
  { id: 'peacock-blue', name: 'Peacock Blue', hex: '#1F6F8B', undertone: 'cool', category: 'jewel', season: 'all-season', contrastLevel: 'high', colorBlindLabel: 'Blue-green dark' },
  { id: 'plum-wine', name: 'Plum Wine', hex: '#673147', undertone: 'cool', category: 'jewel', season: 'winter', contrastLevel: 'high', colorBlindLabel: 'Dark purple-red' },
  { id: 'forest-green', name: 'Forest Green', hex: '#228B22', undertone: 'cool', category: 'jewel', season: 'autumn', contrastLevel: 'high', colorBlindLabel: 'Bright green' },
  { id: 'camel', name: 'Camel', hex: '#C19A6B', undertone: 'warm', category: 'earth', season: 'autumn', contrastLevel: 'medium', colorBlindLabel: 'Tan brown' },
  { id: 'cognac', name: 'Cognac', hex: '#9A5B33', undertone: 'warm', category: 'earth', season: 'autumn', contrastLevel: 'high', colorBlindLabel: 'Rich brown' },
  { id: 'terracotta', name: 'Terracotta', hex: '#E2725B', undertone: 'warm', category: 'earth', season: 'autumn', contrastLevel: 'medium', colorBlindLabel: 'Orange-red' },
  { id: 'rust', name: 'Rust', hex: '#B7410E', undertone: 'warm', category: 'earth', season: 'autumn', contrastLevel: 'high', colorBlindLabel: 'Dark orange-brown' },
  { id: 'olive', name: 'Olive', hex: '#6B8E23', undertone: 'olive', category: 'earth', season: 'autumn', contrastLevel: 'medium', colorBlindLabel: 'Yellow-green' },
  { id: 'khaki', name: 'Khaki', hex: '#C3B091', undertone: 'warm', category: 'earth', season: 'autumn', contrastLevel: 'low', colorBlindLabel: 'Pale brown-green' },
  { id: 'mehndi-green', name: 'Mehndi Green', hex: '#7A8B3D', undertone: 'olive', category: 'earth', season: 'autumn', contrastLevel: 'medium', colorBlindLabel: 'Olive green' },
  { id: 'chocolate', name: 'Chocolate', hex: '#5C4033', undertone: 'warm', category: 'earth', season: 'winter', contrastLevel: 'high', colorBlindLabel: 'Dark brown' },
  { id: 'sandstone', name: 'Sandstone', hex: '#D2B48C', undertone: 'warm', category: 'earth', season: 'summer', contrastLevel: 'low', colorBlindLabel: 'Light tan' },
  { id: 'gold', name: 'Gold', hex: '#D4AF37', undertone: 'warm', category: 'metallics', season: 'festive', contrastLevel: 'high', colorBlindLabel: 'Yellow gold' },
  { id: 'rose-gold', name: 'Rose Gold', hex: '#B76E79', undertone: 'warm', category: 'metallics', season: 'festive', contrastLevel: 'medium', colorBlindLabel: 'Pink-gold' },
  { id: 'silver', name: 'Silver', hex: '#C0C0C0', undertone: 'cool', category: 'metallics', season: 'all-season', contrastLevel: 'medium', colorBlindLabel: 'Light gray metal' },
  { id: 'champagne', name: 'Champagne', hex: '#E8D5A3', undertone: 'warm', category: 'metallics', season: 'festive', contrastLevel: 'low', colorBlindLabel: 'Pale gold' },
  { id: 'bronze', name: 'Bronze', hex: '#B08D57', undertone: 'warm', category: 'metallics', season: 'autumn', contrastLevel: 'medium', colorBlindLabel: 'Brown-gold' },
  { id: 'copper', name: 'Copper', hex: '#B87333', undertone: 'warm', category: 'metallics', season: 'autumn', contrastLevel: 'high', colorBlindLabel: 'Orange-brown metal' },
  { id: 'rani-pink', name: 'Rani Pink', hex: '#E7305B', undertone: 'cool', category: 'festive', season: 'festive', contrastLevel: 'high', colorBlindLabel: 'Bright pink' },
  { id: 'haldi-yellow', name: 'Haldi Yellow', hex: '#F4C430', undertone: 'warm', category: 'festive', season: 'festive', contrastLevel: 'high', colorBlindLabel: 'Turmeric yellow' },
  { id: 'sindoor-red', name: 'Sindoor Red', hex: '#C21807', undertone: 'warm', category: 'festive', season: 'festive', contrastLevel: 'high', colorBlindLabel: 'Bright red' },
  { id: 'marigold', name: 'Marigold', hex: '#EAA221', undertone: 'warm', category: 'festive', season: 'festive', contrastLevel: 'high', colorBlindLabel: 'Orange-yellow' },
  { id: 'kumkum-crimson', name: 'Kumkum Crimson', hex: '#B0132F', undertone: 'cool', category: 'festive', season: 'festive', contrastLevel: 'high', colorBlindLabel: 'Deep red' },
  { id: 'bandhani-magenta', name: 'Bandhani Magenta', hex: '#C2185B', undertone: 'cool', category: 'festive', season: 'festive', contrastLevel: 'high', colorBlindLabel: 'Dark pink' },
  { id: 'kanjivaram-purple', name: 'Kanjivaram Purple', hex: '#5D2A64', undertone: 'cool', category: 'festive', season: 'festive', contrastLevel: 'high', colorBlindLabel: 'Dark violet' },
  { id: 'temple-saffron', name: 'Temple Saffron', hex: '#FF9933', undertone: 'warm', category: 'festive', season: 'festive', contrastLevel: 'high', colorBlindLabel: 'Orange' },
];
