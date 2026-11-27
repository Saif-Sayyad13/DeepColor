# DeepColor

**CNN-Based Skin Tone Detection & Personalized Color Recommendation System**

A production-ready, client-side web application for AI-powered skin tone analysis with personalized color palette recommendations. Built on IEEE-published research.

## Features

- 🎯 **Real-time Skin Tone Classification** - CNN-based model running entirely in-browser via Transformers.js (ONNX Runtime WebAssembly + WebGPU)
- 🎨 **Personalized Color Palettes** - Rule-based recommendations using color harmony theory for 5 skin tone categories (Ivory, Sand, Honey, Caramel, Espresso)
- 📷 **Multiple Input Methods** - Drag & drop upload, clipboard paste, live camera capture
- 💾 **Local History & Export** - IndexedDB storage with JSON, CSV, PNG, PDF export
- ⌨️ **Keyboard Shortcuts & Command Palette** - Power-user features (⌘K for commands, N for new analysis, H for history)
- 📊 **Live Telemetry** - Real-time performance metrics (inference time, compute backend, model load time)
- 🌙 **Dark/Light Mode** - System-aware theme with manual toggle
- 🔒 **100% Private** - Zero server calls, all processing happens locally in your browser
- 📱 **Mobile Responsive** - Works seamlessly on desktop and mobile
- ♿ **Accessible** - WCAG 2.1 AA compliant, keyboard navigable, screen reader support

## Tech Stack

- **Framework**: Next.js 15 (App Router) with Static Export
- **Language**: TypeScript (strict mode)
- **Styling**: Tailwind CSS v4 with CSS Variables
- **ML Runtime**: Transformers.js (@xenova/transformers) - ONNX Runtime WebAssembly + WebGPU
- **State**: React Server Components + Zustand for client state
- **Database**: IndexedDB (via idb)
- **Icons**: Lucide React
- **Components**: Radix UI primitives
- **Deployment**: Static hosting (Vercel, Cloudflare Pages, Netlify, GitHub Pages)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/deepcolor.git
cd deepcolor

# Install dependencies
npm install

# Development server
npm run dev

# Production build
npm run build

# Preview production build
npm run preview
```

### Model Setup

The application expects a quantized ONNX model at `public/models/skin_tone_model_int8.onnx`. To convert your Keras model:

```bash
# 1. Convert Keras .h5 to ONNX
python -m tf2onnx.convert --input skin_tone_model.h5 --output skin_tone_model.onnx --opset 17

# 2. Quantize to INT8 (reduces size ~4x)
python -m onnxruntime.quantization.quantize_dynamic skin_tone_model.onnx skin_tone_model_int8.onnx

# 3. Place in public/models/
cp skin_tone_model_int8.onnx public/models/
```

**Note**: Sample images are included as SVG placeholders. Replace with real photos for production.

## Project Structure

```
deepcolor/
├── public/
│   ├── models/              # ONNX model files (gitignored)
│   ├── samples/             # Sample images for demo
│   ├── sw.js                # Service Worker for offline caching
│   └── site.webmanifest     # PWA manifest
├── src/
│   ├── app/
│   │   ├── globals.css      # Design system & Tailwind
│   │   ├── layout.tsx       # Root layout with providers
│   │   └── page.tsx         # Main page
│   ├── components/
│   │   ├── ui/              # Base UI primitives (Button, Card, Badge, etc.)
│   │   └── features/        # Feature components (Analyzer, Palette, History, etc.)
│   ├── hooks/               # Custom React hooks
│   ├── lib/                 # Utilities, constants, ML model, DB, export
│   ├── types/               # TypeScript type definitions
│   └── providers.tsx        # Theme, Toaster, SW registration
├── next.config.js           # Next.js config (static export)
├── tsconfig.json            # TypeScript config
└── package.json
```

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `N` | New Analysis |
| `H` | Open History |
| `F` | Favorites (coming soon) |
| `E` | Export Current Result |
| `⌘K` / `Ctrl+K` | Command Palette |
| `⌘⇧L` / `Ctrl+Shift+L` | Toggle Theme |
| `?` | Help / Command Palette |

## Skin Tone Categories

| Category | Description | Primary Colors |
|----------|-------------|----------------|
| **Ivory** | Cool, porcelain-like with pink undertones | Turquoise, Coral, Warm Red |
| **Sand** | Warm, golden beige with yellow undertones | Gold, Earth Tones, Navy |
| **Honey** | Rich, warm amber with golden undertones | Emerald Green, Burgundy, Olive |
| **Caramel** | Deep, warm brown with reddish undertones | Terracotta, Mustard, Royal Blue |
| **Espresso** | Deep, rich brown with cool undertones | Purple, Bright White, Fuchsia |

## Deployment

### Vercel (Recommended)

```bash
npm i -g vercel
vercel --prod
```

### Cloudflare Pages

1. Connect your GitHub repository
2. Build command: `npm run build`
3. Output directory: `out`
4. Deploy!

### Netlify

1. Connect repository
2. Build command: `npm run build`
3. Publish directory: `out`

### GitHub Pages

```bash
npm run build
# Push the 'out' directory to gh-pages branch
```

## Research Background

This project is based on the IEEE-published research paper:
- **Title**: "DeepColor: A CNN-Based Skin Tone Detection and Personalized Color Recommendation System"
- **Authors**: Sakshi Nikam, Laxmi Aher, Saif Sayyad
- **Institution**: G.H. Raisoni College of Engineering & Management, Pune
- **DOI**: [10.1109/...](https://ieeexplore.ieee.org/document/11377529)

The CNN model achieves 81.12% test accuracy across 5 skin tone categories using the UTKFace dataset.

## License

MIT License - see LICENSE file for details.

## Acknowledgments

- UTKFace dataset for training data
- Transformers.js team for client-side ML runtime
- Radix UI for accessible component primitives
- Tailwind CSS for utility-first styling