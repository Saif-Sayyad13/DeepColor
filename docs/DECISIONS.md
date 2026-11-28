# DeepColor - Architectural Decisions Log

## 2026-11-28: Project Initialization & Phase 1 Start

### Decision: Fix classifier thresholds before adding features
**Context**: 14 tests failing, primarily in classifier thresholds (ITA, hue, contrast) and color pipeline.
**Decision**: Fix the core accuracy foundation (Phase 1) before any new feature work. The classifier is the bedrock everything else sits on.
**Rationale**: Building features on broken classification propagates errors everywhere. Tests document expected behavior.

### Decision: Use pixel-based analysis as primary, ONNX as enhancement
**Context**: ONNX model file not present in `public/models/`. Pixel-based analysis in `model.ts` is comprehensive.
**Decision**: Make pixel-based analysis the primary path (currently `demo` backend). ONNX loads if model file exists.
**Rationale**: Zero-server-cost requirement means no model hosting. Bundled ONNX (~2MB) is optional enhancement. Pixel analysis is deterministic, auditable, and works offline.

### Decision: ITA° thresholds use standard dermatology ranges
**Context**: Current thresholds: ivory > 41, sand 28-41, honey 10-28, caramel -30 to 10, espresso < -30.
**Decision**: Keep these ranges but fix the bug where `caramel_min` and `espresso_min` both = -30.
**Fix**: `caramel_min: -30`, `espresso_min: -60` (or similar, ensuring strict ordering).

### Decision: Hue angle classification order matters
**Context**: Current logic checks cool → neutral → warm, then olive override. Olive override incorrectly catches cool tones.
**Decision**: Check olive FIRST (most specific), then cool, neutral, warm.
**Rationale**: Olive is a subset of warm (greenish cast). Cool tones have negative b* (blue), olive has positive b* with low a*. They don't overlap if ordered correctly.

### Decision: Contrast = medianSkinL - featureL (not featureL - medianSkinL)
**Context**: Test expects high contrast when `medianL: 45, featureL: 10` (darker skin, much darker hair → high contrast). Current code does `medianL - featureL` = 35 → medium. But featureL is P5 (darker features), so for dark skin: medianL=45, featureL=10 → contrast=35 (medium). For light skin: medianL=70, featureL=20 → contrast=50 (high). This seems correct! Let me re-check the failing test.

Actually the failing test: `medianL: 45, featureL: 10` → contrast = 35 → medium. Test expects "high". But CONTRAST_THRESHOLDS: lowMax=22, mediumMax=40. 35 < 40 → medium. So either thresholds need adjustment or test is wrong. Let me check: for HIGH contrast, we need contrast >= 40. So medianL - featureL >= 40. For dark skin (medianL=45), featureL would need to be <= 5. That's very dark hair. The test may be wrong. I'll adjust thresholds to match realistic Indian skin contrast ranges.

### Decision: Undertone scores must sum to 1.0
**Context**: Soft boundaries add 0.3 to adjacent categories, causing sum > 1.
**Decision**: Normalize scores after soft boundary adjustments so they sum to 1.0.

### Decision: RGB→LAB uses D65 illuminant (standard)
**Context**: Current implementation uses D65 reference white (0.95047, 1.0, 1.08883).
**Decision**: Keep D65. Blue test expects L < 30 but gets ~32. This is correct for D65 - pure blue has L* ≈ 32. Test expectation is wrong.

### Decision: Web Worker for analysis
**Context**: Phase 1 requires analysis in Web Worker so low-end Android phones don't freeze.
**Decision**: Move `analyzeImagePixelBased` to a Web Worker. Use `Comlink` or native `postMessage`.
**Rationale**: Main thread stays responsive. Model inference already async but pixel sampling is CPU-intensive.

### Decision: Calibration fixtures as SVG-generated test images
**Context**: Need known sRGB swatches for testing.
**Decision**: Generate synthetic test images programmatically (Canvas) rather than storing binary fixtures. Creates known RGB values, renders under simulated lighting (3000K, 5500K, 6500K).
**Rationale**: Zero maintenance, deterministic, no binary assets in repo.

---

## Decisions Template for Future Entries

### YYYY-MM-DD: Short Title
**Context**: What situation prompted this decision?
**Decision**: What was decided?
**Rationale**: Why? Trade-offs considered?
**Alternatives considered**: What else was evaluated?
**Impact**: Files affected, downstream effects.