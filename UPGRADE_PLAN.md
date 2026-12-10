# DeepColor Upgrade Plan

## Mission: Production-Polish & Full Feature Upgrade

### 1. FIX ALL CONSOLE ERRORS & NEXT.JS WARNINGS FIRST
- [ ] Fix React Hydration Mismatch in `src/app/page.tsx` (`LandingPage`): Ensure `localStorage` reads only happen inside `useEffect`
- [ ] In `src/app/layout.tsx`:
  - [ ] Add `metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000')` to `metadata`
  - [ ] Add `data-scroll-behavior="smooth"` to the `<html>` element
  - [ ] Replace any raw `<script>` tags inside React JSX with `next/script` (`<Script>`)

### 2. SIMPLIFY AUTH & REMOVE OTP BLOCKERS
- [ ] Remove phone number / OTP requirement completely
- [ ] Keep local profile creation instant: **Name + Email + Gender** (or 1-click **Male Demo** / **Female Demo**)
- [ ] No passwords, no OTP gates
- [ ] Keep `ProfileSwitcher` working cleanly (switch profile, edit profile, reset demo, sign out, delete my data)
- [ ] Clearly show in UI that **photos never leave the user's device**

### 3. EXPAND OCCASION OUTFIT GENERATOR (5 TO 10 COMBINATIONS + "WHAT TO AVOID")
- [ ] Upgrade Occasion Outfit Generator for every occasion to generate **6-10 distinct outfit combinations**
- [ ] Add **"What to Wear vs. What to Avoid"** breakdown for every occasion and skin undertone
- [ ] Format prices in Indian Rupees using `Intl.NumberFormat('en-IN')`
- [ ] Add clickable marketplace search links (Myntra, Ajio, Amazon.in, Flipkart)

### 4. VISUAL GARMENT PREVIEWS (REAL IMAGES + ZERO-COST SVG/CANVAS GARMENT STUDIO)
- [ ] Generate crisp SVG garment illustrations dynamically tinted with exact hex color
- [ ] Support fabric textures (linen, cotton, silk, denim, wool) and silhouettes
- [ ] Pair with curated Unsplash/Pexels reference imagery + fallback
- [ ] Add "View Similar on Myntra / Ajio / Google Images" links

### 5. COMPLETE COLOR UNIVERSE & UNIVERSAL AGE-FRIENDLY UI (AGES 5 TO 90)
- [ ] Expand color database to full spectrum with undertone compatibility scores
- [ ] Add Indian festive shades (Rani Pink, Haldi Yellow, Sindoor Red, Mehndi Green, Peacock Blue, Ivory, Charcoal)
- [ ] Add **"Easy / Large Text Mode"** toggle in header/settings

### 6. UPGRADE THE AI STYLIST CHAT (GENERAL + SMART CONTEXTUAL ASSISTANT)
- [ ] Handle any fashion/grooming/styling question intelligently
- [ ] Use active user's saved skin depth, undertone, gender, wardrobe as context
- [ ] Add quick-tap prompt chips for common questions

### 7. MANDATORY VERIFICATION BEFORE FINISHING
- [ ] Save plan to `UPGRADE_PLAN.md` ✅
- [ ] Pass `npx vitest run` (125 tests)
- [ ] Pass `npx tsc --noEmit` (0 errors)
- [ ] Pass `npm run build` (0 errors, zero hydration/console errors)
- [ ] Paste terminal output of all commands and list every file changed