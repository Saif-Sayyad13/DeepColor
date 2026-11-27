export const APP_CONFIG = {
  name: 'DeepColor',
  tagline: 'CNN-Based Skin Tone Detection & Color Recommendation',
  version: '1.0.0',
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
} as const;

export const SAMPLE_IMAGES = [
  {
    id: 'sample-ivory',
    name: 'Ivory Sample',
    skinTone: 'ivory' as const,
    src: '/samples/ivory.svg',
    alt: 'Person with ivory skin tone',
  },
  {
    id: 'sample-sand',
    name: 'Sand Sample',
    skinTone: 'sand' as const,
    src: '/samples/sand.svg',
    alt: 'Person with sand skin tone',
  },
  {
    id: 'sample-honey',
    name: 'Honey Sample',
    skinTone: 'honey' as const,
    src: '/samples/honey.svg',
    alt: 'Person with honey skin tone',
  },
  {
    id: 'sample-caramel',
    name: 'Caramel Sample',
    skinTone: 'caramel' as const,
    src: '/samples/caramel.svg',
    alt: 'Person with caramel skin tone',
  },
  {
    id: 'sample-espresso',
    name: 'Espresso Sample',
    skinTone: 'espresso' as const,
    src: '/samples/espresso.svg',
    alt: 'Person with espresso skin tone',
  },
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
} as const;

export const ANALYSIS_STAGES = [
  { id: 'load', label: 'Loading Model', description: 'Initializing neural network' },
  { id: 'detect', label: 'Detecting Face', description: 'Locating facial region' },
  { id: 'preprocess', label: 'Preprocessing', description: 'Preparing image for analysis' },
  { id: 'infer', label: 'Analyzing', description: 'Running skin tone classification' },
  { id: 'palette', label: 'Generating Palette', description: 'Creating color recommendations' },
  { id: 'complete', label: 'Complete', description: 'Analysis finished' },
] as const;