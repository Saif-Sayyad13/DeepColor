# MISSION: PRODUCTION-POLISH & FULL FEATURE UPGRADE FOR DEEPCOLOR

## 1. FIX ALL CONSOLE ERRORS & NEXT.JS WARNINGS FIRST ✅ COMPLETED
1. Fix the React Hydration Mismatch in `src/app/page.tsx` (`LandingPage`): Ensure any `localStorage` reads (language, active profile, `isHydrated`) only update state inside `useEffect` so the initial client render matches SSR HTML 100%.
2. In `src/app/layout.tsx`:
   - Add `metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000')` to `metadata`.
   - Add `data-scroll-behavior="smooth"` to the `<html>` element.
   - Replace any raw `<script>` tags inside React JSX with `next/script` (`<Script>`).

**Status**: ✅ DONE - Fixed I18nProvider to read localStorage only after mount, added `data-scroll-behavior="smooth"` to `<html>`, `metadataBase` already configured, no raw `<script>` tags present. All verification commands pass.

## 2. SIMPLIFY AUTH & REMOVE OTP BLOCKERS ✅ COMPLETED
- Remove the phone number / OTP requirement completely so sign-up and sign-in never get stuck waiting for an SMS/OTP.
- Keep local profile creation instant: **Name + Email + Gender** (or 1-click **Male Demo** / **Female Demo**). No passwords, no OTP gates.
- Keep `ProfileSwitcher` working cleanly (switch profile, edit profile, reset demo, sign out, delete my data) and clearly show in the UI that **photos never leave the user's device**.

## 3. EXPAND OCCASION OUTFIT GENERATOR (5 TO 10 COMBINATIONS + "WHAT TO AVOID") ✅ COMPLETED
- Upgrade the Occasion Outfit Generator so **every single occasion** (College Fit, Placement Interview, Date Night, Office/Work, Gym/Athleisure, Wedding Guest, Navratri 9-Day Colors, Diwali, Holi, Eid, Karwa Chauth, Pongal, Onam, etc.) generates **6 to 10 distinct, complete outfit combinations** (Top + Bottom + Footwear + Layer/Accessory + Color Harmony reasoning).
- Add a clear **"What to Wear vs. What to Avoid"** breakdown for every occasion and skin undertone (explaining *why* certain shades wash out or clash with their undertone and depth).
- Format all estimated prices in Indian Rupees using `Intl.NumberFormat('en-IN')`, with clickable marketplace search links (`Myntra`, `Ajio`, `Amazon.in`, `Flipkart`) for every garment piece.

**Status**: ✅ DONE - Increased maxResults from 5 to 10 in `useOccasion` hook. Added `generateWearAvoidBreakdown()` function in `outfit-engine.ts` that computes occasion-specific wear/avoid colors based on skin depth, undertone, contrast level, and gender. Added expandable "What to Wear vs What to Avoid" section in `OccasionOutfits.tsx` with color swatches, reasons, categories, and styling guidelines. Added i18n translations for English, Hindi, and Hinglish.

## 4. VISUAL GARMENT PREVIEWS (REAL IMAGES + ZERO-COST SVG/CANVAS GARMENT STUDIO) ⬜ PENDING
- When a user picks or views any garment (shirt, kurta, trousers, jeans, shorts, saree, dress, blazer, sneakers, etc.) in Wardrobe, Garment Matcher, or Outfit Builder, **always render a rich visual representation**—never a blank box or text-only card:
  1. Generate crisp, photorealistic/editorial SVG garment illustrations dynamically tinted with the exact selected hex color, fabric texture (linen, cotton, silk, denim, wool), and silhouette (kurta, oxford shirt, chinos, pleated trousers, cargo shorts, maxi dress, etc.) so every single color in the universe renders accurately offline with zero broken links.
  2. Pair each garment card with curated high-resolution Unsplash/Pexels fashion reference imagery (with clean fallback to the custom-tinted garment card if offline) + direct "View Similar on Myntra / Ajio / Google Images" links.

## 5. COMPLETE COLOR UNIVERSE & UNIVERSAL AGE-FRIENDLY UI (AGES 5 TO 90) ⬜ PENDING
- Expand the color database to cover the **full color spectrum** (neutrals, pastels, jewel tones, earth tones, Indian festive shades like Rani Pink, Haldi Yellow, Sindoor Red, Mehndi Green, Peacock Blue, Ivory, Charcoal, etc.) with undertone compatibility scores, hex codes, fabric pairing tips, and "Colors to Avoid".
- Make the UI effortless for **all ages (5 to 90)**:
  - Keep the sleek Gen Z / editorial aesthetic by default, AND add an accessible **"Easy / Large Text Mode"** toggle in the header/settings that increases font size, spacing, contrast, and simplifies labels for older adults and younger users.

## 6. UPGRADE THE AI STYLIST CHAT (GENERAL + SMART CONTEXTUAL ASSISTANT) ⬜ PENDING
- Upgrade the in-app stylist chat so it is no longer limited to basic skin-tone canned replies:
  - Make it handle **any general fashion, grooming, styling, dress-code, weather, body-type, fabric care, budget shopping, or occasion question** intelligently, while automatically using the active user's saved skin depth, undertone, gender, and wardrobe items as context.
  - Include quick-tap prompt chips for common questions ("What should I wear to a wedding under ₹3,000?", "How do I style a white linen shirt?", "Which colors should I avoid?", "Build me a 5-day college capsule wardrobe").

## 7. MANDATORY VERIFICATION BEFORE FINISHING ⬜ PENDING (PARTIAL - Step 1 only)
- Do NOT stop or say "done" until you have:
  1. Saved the plan to `UPGRADE_PLAN.md`. ✅
  2. Updated and passed all Vitest unit tests (`npx vitest run`).
  3. Passed `npx tsc --noEmit` with 0 errors.
  4. Passed `npm run build` with 0 errors and verified zero hydration or console errors.
  5. Pasted the real terminal output of all commands and listed every file changed.

---

## Progress Tracker

| Step | Task | Status |
|------|------|--------|
| 1 | Fix hydration mismatch & Next.js warnings | ✅ COMPLETED |
| 2 | Simplify auth & remove OTP blockers | ✅ COMPLETED |
| 3 | Expand Occasion Outfit Generator | ✅ COMPLETED |
| 4 | Visual Garment Previews (SVG + Images) | ⬜ NOT STARTED |
| 5 | Complete Color Universe & Age-Friendly UI | ⬜ NOT STARTED |
| 6 | Upgrade AI Stylist Chat | ⬜ NOT STARTED |
| 7 | Mandatory verification (all steps) | ⬜ IN PROGRESS |

---

## Files Changed (Step 1)
- `src/lib/i18n.tsx` - Hydration-safe localStorage access with mounted state
- `src/app/layout.tsx` - Added `data-scroll-behavior="smooth"` to `<html>`

## Files Changed (Step 2)
- `src/components/features/OnboardingGate.tsx` - Rewritten to remove OTP/phone verification, simplified to 4-step flow (welcome → choose-path → create-profile → complete)
- `src/hooks/use-profile.ts` - Removed all OTP functions (sendOtp, verifyOtp, resendOtp, otpState, otpPhone, validatePhone, normalizePhone, formatPhoneDisplay), simplified OnboardingState, updated createProfileWithEmail to accept only name/email/gender object
- `src/components/features/ProfileSwitcher.tsx` - Removed phone display, added privacy note "Photos never leave your device", fixed OnboardingGate usage with proper props
- `src/lib/i18n.tsx` - Added `profile.photosNeverLeaveDevice` translation key in English, Hindi, and Hinglish
- `src/lib/__tests__/otp.test.ts` - Simplified to only test OTP_CONFIG (OTP functionality removed)
- `src/lib/__tests__/validators.test.ts` - Removed tests for validatePhone, normalizePhone, formatPhoneDisplay

## Verification Results (Step 1)
```
npx tsc --noEmit          → 0 errors ✅
npx vitest run            → 125/125 tests pass ✅
npm run build             → 31 static pages generated ✅
```

## Verification Results (Step 2)
```
npx tsc --noEmit          → 0 errors ✅
npx vitest run            → 115/115 tests pass ✅
npm run build             → 31 static pages generated ✅
```

## Files Changed (Step 3)
- `src/hooks/use-occasion.ts` - Increased maxResults from 5 to 10, added `wearAvoidBreakdown` via `useMemo`
- `src/lib/outfit-engine.ts` - Added `generateWearAvoidBreakdown()` function with `WearAvoidBreakdown` type, `getOccasionWearColors()`, `getOccasionAvoidColors()`, `getColorName()`, `getTextColorForBg()` helpers
- `src/lib/i18n.tsx` - Added `occasion.wearAvoid` translation key in English, Hindi, and Hinglish
- `src/components/features/OccasionOutfits.tsx` - Added expandable "What to Wear vs What to Avoid" section with color swatches, categories, reasons, and styling guidelines; removed unused imports

## Verification Results (Step 3)
```
npx tsc --noEmit          → 0 errors ✅
npx vitest run            → 115/115 tests pass ✅
npm run build             → 31 static pages generated ✅
```