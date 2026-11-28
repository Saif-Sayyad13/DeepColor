# DeepColor Deployment Guide

## Overview
DeepColor is a 100% client-side, zero-backend AI Fashion Stylist & Wardrobe Color-Matching SaaS built with Next.js 15 (Static Export), Transformers.js (ONNX Runtime Web), and IndexedDB. It deploys as a static site to any static hosting platform at **$0 cost**.

---

## 🚀 Quick Deploy Options

### Option 1: Vercel (Recommended)
```bash
# 1. Install Vercel CLI
npm i -g vercel

# 2. Login
vercel login

# 3. Deploy from project root
vercel --prod
```
**Or**: Connect GitHub repo at [vercel.com/new](https://vercel.com/new) → Auto-detects Next.js → Deploys on push to main.

### Option 2: Cloudflare Pages
```bash
# 1. Build locally
npm run build

# 2. Deploy via Wrangler
npx wrangler pages deploy out --project-name=deepcolor
```
**Or**: Connect GitHub repo at [dash.cloudflare.com/pages](https://dash.cloudflare.com/pages) → Build command: `npm run build` → Output: `out`

### Option 3: Netlify
```bash
# 1. Build locally
npm run build

# 2. Deploy via CLI
npx netlify deploy --prod --dir=out
```
**Or**: Connect GitHub repo at [app.netlify.com/start](https://app.netlify.com/start) → Build command: `npm run build` → Publish: `out`

### Option 4: GitHub Pages
```bash
# 1. Add to package.json scripts:
# "deploy:gh": "npm run build && npx gh-pages -d out"

# 2. Deploy
npm run deploy:gh
```
**Or**: Use GitHub Actions workflow (included in `.github/workflows/ci-cd.yml`)

---

## 🔧 Pre-Deployment Checklist

Run all checks before deploying:

```bash
# 1. Install dependencies
npm ci

# 2. Lint (0 errors required)
npm run lint

# 3. Type check
npx tsc --noEmit

# 4. Unit tests (125 tests)
npm run test

# 5. E2E tests (requires running dev server)
npm run dev &
sleep 10
npm run test:e2e

# 6. Security audit (0 high/critical vulns)
npm audit --audit-level=high

# 7. Production build
npm run build

# 8. Verify build output
ls -la out/
# Should contain: index.html, sw.js, site.webmanifest, _next/, models/, samples/, wardrobe-samples/
```

### Expected Build Output
```
out/
├── index.html              # Landing page (50.5KB)
├── sw.js                   # Service Worker (8.9KB)
├── site.webmanifest        # PWA Manifest (2.5KB)
├── 404.html                # Custom 404
├── _next/
│   └── static/chunks/      # Code-split JS bundles
├── models/
│   └── skin_tone_model_int8.onnx  # ML Model (~2MB, cached by SW)
├── samples/                # 5 sample images for "Try Sample"
├── wardrobe-samples/       # 16 pre-loaded wardrobe items
└── icons/                  # PWA icons (192px, 512px)
```

---

## 🔐 Environment Variables

No required environment variables for core functionality (100% client-side).

| Variable | Required | Purpose |
|----------|----------|---------|
| `NEXT_TELEMETRY_DISABLED` | No | Disable Next.js telemetry (set to `1` in CI) |
| `VERCEL_TOKEN` | For CI/CD | Vercel deployment token |
| `VERCEL_ORG_ID` | For CI/CD | Vercel organization ID |
| `VERCEL_PROJECT_ID` | For CI/CD | Vercel project ID |
| `SNYK_TOKEN` | Optional | Snyk security scanning |

### GitHub Actions Secrets
Add these in **Settings → Secrets and variables → Actions**:
```
VERCEL_TOKEN          # From vercel.com/account/tokens
VERCEL_ORG_ID         # From vercel.com/settings/teams
VERCEL_PROJECT_ID     # From project settings in Vercel
SNYK_TOKEN            # Optional, from snyk.io
```

---

## 📋 Platform-Specific Config

### Vercel (`vercel.json`)
- Static export configured
- Security headers (CSP, X-Frame-Options, etc.)
- Long-term caching for model, samples, static assets
- Service Worker allowed at root

### Cloudflare Pages (`wrangler.toml` - create if needed)
```toml
name = "deepcolor"
compatibility_date = "2024-01-01"
pages_build_output_dir = "out"
```

### Netlify (`netlify.toml` - create if needed)
```toml
[build]
  command = "npm run build"
  publish = "out"

[[headers]]
  for = "/sw.js"
  [headers.values]
    Service-Worker-Allowed = "/"
    Cache-Control = "public, max-age=0, must-revalidate"

[[headers]]
  for = "/models/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

---

## 🎯 Performance Targets (Verify Post-Deploy)

| Metric | Target | Tool |
|--------|--------|------|
| LCP (Landing) | < 1.8s | Lighthouse |
| LCP (Analyzer) | < 2.5s | Lighthouse |
| FID | < 50ms | Lighthouse |
| CLS | < 0.05 | Lighthouse |
| Bundle (JS gzipped) | < 100KB | `gzip-size out/_next/static/chunks/*.js` |
| Model Load | < 300ms WebGPU / < 800ms WASM | DevTools Network |
| TTI | < 3s | Lighthouse |

Run Lighthouse CI locally:
```bash
npm i -g @lhci/cli
lhci autorun
```

---

## 🔄 CI/CD Pipeline (`.github/workflows/ci-cd.yml`)

### Triggers
- Push to `main` → Full pipeline + Production deploy
- Pull Request → Full pipeline + Preview deploy
- Manual dispatch

### Stages
1. **Lint & Type Check** - ESLint + TypeScript
2. **Unit Tests** - 125 Vitest tests
3. **E2E Tests** - Playwright (Chromium)
4. **Build** - Next.js static export
5. **Security Audit** - npm audit + Snyk
6. **Deploy Preview** (PRs) → Vercel Preview URL
7. **Deploy Production** (main) → Vercel Production

### Local CI Simulation
```bash
# Run all checks locally (mirrors CI)
npm ci && npm run lint && npx tsc --noEmit && npm run test && npm run build && npm audit --audit-level=high
```

---

## 🌐 Custom Domain Setup

### Vercel
1. Project → Settings → Domains → Add
2. Add `deepcolor.app` (or your domain)
3. Configure DNS:
   - A record: `@` → `76.76.21.21`
   - CNAME: `www` → `cname.vercel-dns.com`
4. SSL auto-provisioned

### Cloudflare Pages
1. Pages → Project → Custom domains → Add
2. DNS managed in Cloudflare dashboard

---

## 📦 PWA & Offline Verification

After deploy, verify:
1. **Install prompt** appears on mobile
2. **Offline mode** works:
   - Open app → Disconnect network → Refresh → App loads
   - Model cached → Analysis works offline
3. **Service Worker** registered (DevTools → Application → Service Workers)
4. **Manifest** valid (DevTools → Application → Manifest)

---

## 🐛 Troubleshooting

### Build Fails
```bash
# Clear cache
rm -rf .next node_modules package-lock.json
npm install
npm run build
```

### Model Not Loading
- Check `out/models/skin_tone_model_int8.onnx` exists (~2MB)
- Verify SW caches model (Network tab → Service Worker → Cache Storage)
- Demo mode auto-fallback if model fails

### Hydration Errors
- Ensure `output: 'export'` in `next.config.js`
- No `window`/`document` access in server components
- Use `'use client'` for browser-only components

### 404 on Refresh (SPA Routes)
- Static export doesn't support client-side routing for `/app/*`
- Ensure `trailingSlash: true` in next.config.js
- All links use `<Link href="/app">` not `/app/`

---

## 📊 Monitoring & Analytics

### Vercel Analytics (Free, Optional)
```bash
# Add to package.json dependencies:
# "@vercel/analytics": "^1.0.0"

# In app/layout.tsx:
import { Analytics } from '@vercel/analytics/react';
export default function RootLayout({children}) {
  return <>{children}<Analytics /></>;
}
```

### Custom Events (Already Implemented)
- `skin_analysis_complete` - Analysis finished
- `wardrobe_item_added` - Item uploaded
- `outfit_generated` - Occasion outfit created
- `export_clicked` - User exported results

---

## 🔒 Security Checklist (Post-Deploy)

- [ ] HTTPS enforced (auto on all platforms)
- [ ] CSP headers present (check `vercel.json` headers)
- [ ] No secrets in client bundle (verify `out/_next/static/chunks/`)
- [ ] Model file not executable
- [ ] IndexedDB only stores user data locally
- [ ] No cookies set (verify DevTools → Application → Cookies)
- [ ] `npm audit` shows 0 high/critical

---

## 📝 Rollback Procedure

### Vercel
```bash
# List deployments
vercel ls deepcolor

# Rollback to previous
vercel rollback <deployment-url>
```

### GitHub Pages
```bash
# Revert commit and redeploy
git revert HEAD
npm run deploy:gh
```

---

## 📚 Related Documentation

- [CLAUDE.md](./CLAUDE.md) - Project specification
- [RTK.md](./RTK.md) - Token optimization CLI
- [next.config.js](./next.config.js) - Next.js configuration
- [public/sw.js](./public/sw.js) - Service Worker
- [src/lib/constants.ts](./src/lib/constants.ts) - App constants (occasions, skin tones, etc.)

---

## ✅ Deploy Verification Checklist

- [ ] Landing page loads at production URL
- [ ] "Try Sample" works on landing page
- [ ] `/app?demo=male` loads user portal with demo profile
- [ ] Skin Analysis: Upload/Camera/Sample all work
- [ ] Match Garment: Color picker + harmony ranking works
- [ ] My Wardrobe: Upload + sample wardrobe loads
- [ ] Occasion Outfits: Generator produces recommendations
- [ ] PWA install prompt appears
- [ ] Offline mode works (disconnect WiFi, refresh)
- [ ] Export (JSON/CSV/PNG/PDF) downloads correctly
- [ ] History persists across sessions
- [ ] Dark/Light mode toggle works
- [ ] i18n: English/Hindi/Hinglish switch works
- [ ] Lighthouse score > 90 (Performance, Accessibility, Best Practices, SEO, PWA)

---

**DeepColor** — Deployed with confidence. 🎨✨