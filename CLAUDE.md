# DeepColor - Project Configuration for Claude Code

## Project Overview
**DeepColor**: AI Fashion Stylist & Wardrobe Color-Matching SaaS (Zero Backend, 100% Client-Side)
- IEEE Published Research (2025) - DOI: 10.1109/...
- Authors: Sakshi Nikam, Laxmi Aher, Saif Sayyad
- G.H. Raisoni College of Engineering & Management, Pune

## Mandatory Rules

### Auto-Commit & Auto-Push
**After completing and verifying (`npm run build`) any code modification, ALWAYS run:**
```bash
git config --local commit.gpgsign false && git add . && git commit -m '<concise summary>' && git push origin main
```
**This must be executed automatically before finishing your turn.**

## Development Commands
- `npm run dev` - Start development server
- `npm run build` - Build for production (static export)
- `npm run lint` - Run ESLint
- `npm run test` - Run Vitest tests
- `npm run test:e2e` - Run Playwright E2E tests

## Tech Stack
- Next.js 15 (App Router) + TypeScript - Static Export
- Tailwind CSS v4 + CSS Variables
- Transformers.js (ONNX Runtime Web / WebAssembly + WebGPU)
- IndexedDB (idb) for local persistence
- Vercel/Cloudflare Pages/Netlify for hosting