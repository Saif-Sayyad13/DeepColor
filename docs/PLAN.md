# DeepColor Production Launch - Execution Plan

## Current State Assessment
- **Build**: Next.js 15 static export configured ✓
- **Core Features**: Skin Analysis, Match Garment, Wardrobe, Occasion Outfits ✓
- **Tests**: 14/69 failing (threshold logic, color conversion, OTP config, storage)
- **Missing**: Phase 1 accuracy fixes, Phase 2 architecture, Phase 3 portals, Phase 4 catalog expansion, Phase 5 share studio, Phase 6 chatbot, Phase 7 polish, Phase 8 full quality gates, Phase 9 deploy

---

## PHASE 1 — ACCURACY FOUNDATION (Week 1 Priority)

### 1.1 Fix Classifier Thresholds & Logic
- [ ] Fix ITA_THRESHOLDS ordering (caramel_min = espresso_min = -30 is wrong)
- [ ] Fix hue angle classification (olive overriding cool incorrectly)
- [ ] Fix contrast calculation (featureL vs medianL logic inverted)
- [ ] Fix undertone score summation (soft boundaries adding > 1)
- [ ] Fix RGB→LAB blue conversion (L* should be ~30 not ~32)

### 1.2 Build Calibration Fixtures
- [ ] Create test images: known sRGB swatches spanning Indian skin tones (5 depths × 3 lighting)
- [ ] Add deterministic pixel analysis test harness
- [ ] Assert expected outputs for each fixture

### 1.3 Pipeline Hardening
- [ ] EXIF orientation fix in image loader
- [ ] Face sampling: cheeks, forehead, jaw patches with skin-chroma filtering
- [ ] Hair/lips/eyes/specular/shadow trimming by luminance/chroma percentiles
- [ ] White-balance correction with face-coverage blending
- [ ] Output confidence score (0-1) with reason codes
- [ ] Low confidence → retake tips + manual skin-swatch picker
- [ ] Web Worker for analysis (non-blocking UI)

### 1.4 Recommendations & Validation
- [ ] Top 4 Glow / 3 Avoid colors with ΔE2000 validation against skin
- [ ] One-line reason per color
- [ ] Never rely on color alone for meaning

### 1.5 Documentation
- [ ] Write docs/METHODOLOGY.md
- [ ] In-app "How it works" page with disclaimer

**Files to touch**: `src/lib/model.ts`, `src/lib/constants.ts`, `src/lib/color-theory.ts`, `src/lib/__tests__/classifier-thresholds.test.ts`, `src/lib/__tests__/color-pipeline.test.ts`, `docs/METHODOLOGY.md`

---

## PHASE 2 — ARCHITECTURE & DATA LAYER

### 2.1 StorageProvider Interface
- [ ] Define `StorageProvider` interface in `src/lib/storage-provider.ts`
- [ ] Implement `IndexedDbProvider` with schema versions + migrations
- [ ] Implement `LocalStorageProvider` fallback
- [ ] Handle: Safari private mode, quota exceeded, storage blocked, multi-tab sync (BroadcastChannel)
- [ ] Validate every boundary with Zod schemas

### 2.2 Error Handling
- [ ] Error boundary per route
- [ ] Global error handler with friendly UI
- [ ] Local ring-buffer error log (exportable)

### 2.3 Auth/OtpProvider
- [ ] `OtpProvider` interface + `DemoOtpProvider` implementation
- [ ] Label demo OTP clearly in UI
- [ ] Limit attempts (5 tries, then cooldown)

### 2.4 Validators
- [ ] Name: Unicode `\p{L}\p{M}` letters only, spaces, hyphen, apostrophe, dot
- [ ] Email: strict, trimmed, lowercased
- [ ] Mobile: +91 + 10 digits starting 6-9
- [ ] OTP: exactly 6 digits
- [ ] All unit tested in `src/lib/validators.ts`

**Files to touch**: `src/lib/storage-provider.ts`, `src/lib/storage.ts`, `src/lib/validators.ts`, `src/lib/__tests__/validators.test.ts`, `src/lib/__tests__/storage-migration.test.ts`, `src/lib/__tests__/otp.test.ts`

---

## PHASE 3 — THREE STRICTLY SEPARATED PORTALS

### 3.1 Portal A: General User (/)
- [ ] Welcome & Auth gate when `activeProfile` is null
- [ ] Create Account / Sign In form (Name, Email, optional +91 mobile + OTP, Gender, Consent)
- [ ] 1-click: "Try Male Demo" (Aarav), "Try Female Demo" (Ananya)

### 3.2 Portal B: Demo Showcase (/?demo=male|female)
- [ ] Shareable URLs load pre-populated Indian wardrobe (100+ garments/gender)
- [ ] Pre-generated outfits for every occasion
- [ ] Top banner: "Demo Showcase Mode — Preloaded Indian Dataset • [Create Your Free Account]"
- [ ] Demo data in own storage namespace, never merges to real account
- [ ] "Reset demo" action
- [ ] Unknown `?demo=` values fall back to gate

### 3.3 Portal C: Private Admin (/admin)
- [ ] Remove ALL visible "Admin" buttons/links from header, ProfileSwitcher, CommandPalette, footer
- [ ] Passcode gate: `NEXT_PUBLIC_ADMIN_PIN` (default DEEPCOLOR2026) via sessionStorage
- [ ] 5-attempt lockout, auto-lock after 15 idle minutes
- [ ] noindex, Disallow in robots.txt, excluded from sitemap
- [ ] Shows: local profiles, demo stats, catalog/occasion rule inspector, JSON export/reset
- [ ] Build warns if default PIN still in use
- [ ] docs/SECURITY.md honesty: client-side only, not real security

**Files to touch**: `src/app/page.tsx`, `src/app/layout.tsx`, `src/components/features/AnalyzerWorkspace.tsx`, `src/components/features/ProfileSwitcher.tsx`, `src/app/admin/page.tsx`, `src/components/ui/command-palette.tsx`, `src/lib/constants.ts`, `next.config.ts`, `docs/SECURITY.md`

---

## PHASE 4 — CURATED INDIAN CATALOG & 12 OCCASIONS

### 4.1 Research & Documentation
- [ ] WebSearch authentic festive/contemporary color pairings
- [ ] Write docs/CATALOG_RESEARCH.md with source URLs (no copied product names/images)

### 4.2 Types & Data Structures
- [ ] `Garment` type: id, name, type, gender, hex, lab, pattern, fabric, formality, season, occasions, priceBandINR
- [ ] `Outfit` type: id, occasion, gender, items, stylingNote, colorLogic, skinToneFit
- [ ] Parametric SVG renderer: one template per garment type

### 4.3 Build Catalog (src/lib/indian-catalog.ts)
- [ ] Male: kurta, sherwani, bandhgala, Nehru jacket, chinos, linen shirt, cargos, tees, jeans, blazer, jhumka, kolhapuri, loafer, sneaker
- [ ] Female: saree, lehenga, anarkali kurti, palazzo, co-ord set, blazer, jhumka, kolhapuri, loafer, sneaker, tops, skirts, dresses
- [ ] 12 occasions × 10-12 outfits/gender = 240+ outfits minimum
- [ ] Occasions: Diwali, Purnima/Pooja, Shaadi/Sangeet, College, Placement/Interview, Date Night, Party/Club, Navratri, Holi, Eid, Karwa Chauth, Pongal, Onam

### 4.4 Validation Tests
- [ ] Every occasion × gender has 10-12 outfits
- [ ] Every referenced item exists
- [ ] Items gender-appropriate
- [ ] Outfit complete (top+bottom or one-piece, + footwear)
- [ ] No duplicates
- [ ] Hex/Lab agree (ΔE < 1)
- [ ] Total ≥ 240

**Files to touch**: `src/lib/indian-catalog.ts`, `src/lib/outfit-engine.ts`, `src/types/index.ts`, `src/components/ui/garment-swatch.tsx`, `docs/CATALOG_RESEARCH.md`, new test files

---

## PHASE 5 — INSTAGRAM & WHATSAPP SHARE STUDIO

### 5.1 Share Studio Modal
- [ ] 1080×1920 (9:16) PNG on HTML5 Canvas
- [ ] Content: Skin Depth + Undertone badge, Top 4 Glow vs 3 Avoid swatches, Best Outfit preview, DeepColor branding
- [ ] Keep key content inside Instagram safe zones (250px top/bottom)

### 5.2 Actions
- [ ] Share to Instagram/Apps: `navigator.share` with PNG file (when `canShare({files})`), else download
- [ ] Download 9:16 Story PNG
- [ ] Share on WhatsApp: `wa.me` link with text + site URL (WhatsApp can't take image via URL)

### 5.3 Technical Details
- [ ] Wait for `document.fonts.ready`
- [ ] Bundle fonts (no external requests)
- [ ] Revoke object URLs
- [ ] Treat user-cancelled share (AbortError) as success
- [ ] Test iOS Safari behavior

### 5.4 Privacy
- [ ] User's photo never on card by default
- [ ] Name optional

**Files to touch**: `src/lib/export.ts`, `src/components/features/PaletteDisplay.tsx`, new `src/components/features/ShareStudio.tsx`

---

## PHASE 6 — "ASK STYLIST AI" CHATBOT

### 6.1 UI
- [ ] Floating bottom-right drawer
- [ ] Cmd/Ctrl+K integration: "Ask Stylist AI" as first auto-focused action in CommandPalette
- [ ] Prompt chips: "Diwali outfit for my skin tone", "What to wear for Purnima pooja?", "Style my wardrobe for college", "Which colors should I avoid?"
- [ ] Focus trap, Esc to close, aria-live for new messages

### 6.2 Engine (src/lib/stylist-chat.ts)
- [ ] Deterministic, context-aware (reads Skin Depth, Undertone, Contrast, Gender, Wardrobe, all curated outfits)
- [ ] Intents: occasion outfits, colors to avoid, style my wardrobe for X, explain my result, how it works, help, graceful fallback
- [ ] Understands English + Hinglish keywords (shaadi, pooja, kya pehnu)
- [ ] If no analysis: helpful answer + inline "Run skin analysis" action
- [ ] Replies include interactive outfit preview cards
- [ ] Persist last 50 messages locally with Clear button

### 6.3 Tests
- [ ] ≥ 40 prompt→intent test cases

**Files to touch**: `src/lib/stylist-chat.ts`, `src/components/ui/command-palette.tsx`, new `src/components/features/StylistChat.tsx`, new test file

---

## PHASE 7 — SAAS-GRADE POLISH

### 7.1 Landing & Onboarding
- [ ] Landing page (hero, how it works, privacy-first promise, FAQ, CTA)
- [ ] 3-step onboarding
- [ ] Skeleton loaders, toasts, empty/error/offline states

### 7.2 Theming & PWA
- [ ] Light/dark themes perfect
- [ ] PWA: manifest, icons (192, 512, maskable), service worker with offline support, install prompt

### 7.3 SEO & Legal
- [ ] Titles, descriptions, OG/Twitter images, sitemap.xml, robots.txt, JSON-LD
- [ ] Privacy Policy, Terms, consent banner (DPDP Act 2023 draft)
- [ ] "Delete all my data" action + data export
- [ ] Feedback: mailto or free form endpoint

### 7.4 i18n
- [ ] UI strings extracted for English / Hindi / Marathi (Hinglish already)

### 7.5 Accessibility
- [ ] WCAG 2.2 AA: keyboard flow, focus rings, contrast, reduced motion, labelled controls

### 7.6 Feature Flags & Analytics
- [ ] Feature flags in `src/lib/flags.ts`
- [ ] Optional analytics/Sentry via env, off by default, consent-gated

**Files to touch**: Many - new pages, `src/lib/i18n.tsx`, `public/manifest.json`, `public/sw.js`, `src/app/layout.tsx`, `src/app/globals.css`, legal pages

---

## PHASE 8 — QUALITY GATE (Run After EVERY Phase)

### 8.1 Automated Checks
```bash
npx tsc --noEmit          # TypeScript strict
npm run lint              # ESLint
npm run test              # Vitest (all passing)
npm run build             # Must emit /index.html and /admin/index.html
npx playwright test       # E2E
```

### 8.2 Playwright Matrix
- [ ] Chromium, Firefox, WebKit + Pixel 5 + iPhone 12 viewports
- [ ] 4× CPU-throttled run

### 8.3 Required Playwright Checks
- [ ] `/` opens on Auth/Demo gate; zero visible "Admin" text/links anywhere
- [ ] `/admin` locked behind passcode; wrong PIN, lockout, correct PIN all behave
- [ ] Signup negatives: digits in name, bad email, 9-digit phone, wrong OTP rejected
- [ ] Demo isolation + reset; data survives reload; storage-blocked degrades gracefully; offline works
- [ ] Every one of 12 occasions shows 5-6 Male AND 5-6 Female outfits
- [ ] Share Studio output decodes to exactly 1080×1920; WhatsApp + download work
- [ ] Stylist chat answers all 4 prompt chips with outfit cards
- [ ] Zero console errors/warnings, zero failed network requests
- [ ] Keyboard-only walkthrough; axe-core no serious/critical issues

### 8.4 Extra Gates
- [ ] Lighthouse CI on `out/` (Perf ≥ 90, A11y ≥ 95, Best Practices ≥ 95, SEO ≥ 95)
- [ ] Bundle-size budget set and enforced
- [ ] `npm audit --omit=dev` no high/critical
- [ ] Strict CSP + security headers (`public/_headers`)
- [ ] No secrets in repo, `.env.example` present
- [ ] Prove `out/` contains only static assets

**Files to touch**: `playwright.config.ts`, `package.json` (add test script), `public/_headers`, `.env.example`, GitHub Actions workflow

---

## PHASE 9 — DEPLOY

### 9.1 Platform Research
- [ ] WebSearch: Cloudflare Pages, Netlify, Vercel, GitHub Pages free tiers
- [ ] Commercial use allowed? Bandwidth/build limits? Custom domains?
- [ ] Pick best fit, record evidence in `docs/DEPLOYMENT.md`

### 9.2 CI/CD
- [ ] GitHub Actions: gate on every PR, deploy on main, preview on PRs
- [ ] Dependabot config

### 9.3 Preflight Script
- [ ] `scripts/preflight.mjs`: runs all gates, prints go/no-go table
- [ ] Fails if default admin PIN used in production

### 9.4 Documentation
- [ ] `README.md` (setup, scripts, mermaid architecture, env vars)
- [ ] `docs/DEPLOYMENT.md` (< 10 steps, custom domain, HTTPS)
- [ ] `docs/RUNBOOK.md` (rollback, hotfix)
- [ ] `docs/SECURITY.md`
- [ ] `docs/KNOWN_LIMITATIONS.md`
- [ ] `docs/ROADMAP.md` (real accounts/sync, SMS OTP, Razorpay, premium, affiliate, real admin)
- [ ] Update `CLAUDE.md`

---

## DEFINITION OF DONE (Final Report Must Contain)
- [ ] Table of every gate + actual result
- [ ] Outfit count matrix (12 occasions × Male/Female)
- [ ] Bundle sizes + Lighthouse scores
- [ ] Everything NOT done / partially done + known limitations
- [ ] Manual QA checklist (real phones, real faces, slow connection, Instagram in-app browser, iOS Safari)
- [ ] Exact deploy steps in order

---

## RISK REGISTER
| Risk | Impact | Likelihood | Mitigation |
|------|--------|------------|------------|
| Classifier accuracy on diverse Indian skin tones | P0 | High | Phase 1 fixtures + calibration; manual QA on real faces |
| IndexedDB Safari private mode | P1 | Medium | Fallback to localStorage + clear warning |
| iOS Safari Share API limitations | P1 | High | Test early; fallback to download |
| Bundle size > budget | P1 | Medium | Code splitting; dynamic imports; analyze with `next-bundle-analyzer` |
| Lighthouse Perf < 90 | P1 | Medium | Optimize images, fonts, model loading |
| ONNX model not found in static export | P0 | High | Verify `public/models/` copied to `out/` |
| Admin PIN in client bundle | P2 | Low | Document honestly; roadmap real backend |

---

## PHASE ORDER & DEPENDENCIES
```
Phase 1 (Accuracy) ──────────────────────────┐
Phase 2 (Architecture) ──────────────────────┤
Phase 3 (Portals) ───────────────────────────┤→ All must pass Phase 8 before next
Phase 4 (Catalog) ───────────────────────────┤
Phase 5 (Share Studio) ──────────────────────┤
Phase 6 (Chatbot) ───────────────────────────┤
Phase 7 (Polish) ────────────────────────────┘
Phase 8 (Quality Gate) ← Runs after EACH phase above
Phase 9 (Deploy) ← Runs after all phases + Phase 8 green
```

---

## TIME ESTIMATES (Single Session Targets)
- Phase 1: ~2-3 hours (most critical, fix tests first)
- Phase 2: ~1-2 hours
- Phase 3: ~1-2 hours
- Phase 4: ~2-3 hours (largest data task)
- Phase 5: ~1 hour
- Phase 6: ~1-2 hours
- Phase 7: ~2-3 hours
- Phase 8: ~30 min per run (runs 7 times)
- Phase 9: ~1 hour

**Total: ~15-20 hours of focused work** — will need multiple sessions.