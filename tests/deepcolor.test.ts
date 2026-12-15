import { test, expect } from '@playwright/test';
import type { Page } from '@playwright/test';

test.setTimeout(300000);

const BASE = 'http://localhost:3000';

const DEPTH_NAMES = ['Ivory', 'Sand', 'Honey', 'Caramel', 'Espresso'];

interface ErrorCollector {
  pageErrors: string[];
  consoleErrors: string[];
}

function attachErrorCollector(page: Page): ErrorCollector {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];

  page.on('pageerror', (error) => {
    pageErrors.push(`Page error: ${error.message}`);
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(`Console error: ${msg.text()}`);
    }
  });

  return { pageErrors, consoleErrors };
}

function filterExpectedErrors(consoleErrors: string[]): string[] {
  return consoleErrors.filter(
    (e) =>
      (e.includes('Failed to load resource') && e.includes('404')) ||
      e.includes('VersionError') ||
      e.includes('IndexedDB')
  );
}

function assertNoCriticalErrors(ec: ErrorCollector): void {
  const expected = filterExpectedErrors(ec.consoleErrors);
  const otherConsoleErrors = ec.consoleErrors.filter((e) => !expected.includes(e));
  expect(ec.pageErrors, 'page errors').toEqual([]);
  expect(otherConsoleErrors, 'unexpected console errors').toEqual([]);
  if (otherConsoleErrors.length > 0) {
    console.log('Unexpected console errors:', otherConsoleErrors);
  }
  if (expected.length > 0) {
    console.log(`Expected (filtered) errors: ${expected.length}`);
  }
}

/**
 * Opens an app portal. The OnboardingGate auto-submits the demo profile and
 * reloads the page, so we wait until the workspace tabs are visible and the
 * ML model reports ready before returning.
 */
async function enterApp(page: Page, route: string): Promise<void> {
  await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle' });

  // OnboardingGate reloads the page after auto-creating the demo profile
  await page.getByRole('tab', { name: 'Skin Analysis' }).waitFor({ state: 'visible', timeout: 60000 });

  await expect(page.getByRole('tab', { name: 'Skin Analysis' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Match Garment' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'My Wardrobe' })).toBeVisible();
  await expect(page.getByRole('tab', { name: 'Occasion Outfits' })).toBeVisible();

  await page.getByText('Model Ready').waitFor({ timeout: 180000 });
}

/**
 * Runs a skin analysis via the Ivory "Try Sample" preset and waits for results.
 */
async function runIvoryAnalysis(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Try Sample Ivory' }).click();
  await page.getByText('Your Color Profile').waitFor({ timeout: 180000 });
}

test('landing page renders and links to both app portals', async ({ page }) => {
  const ec = attachErrorCollector(page);

  await page.goto(`${BASE}/`, { waitUntil: 'networkidle' });

  await expect(page.getByRole('heading', { name: /Your AI Fashion Stylist/i })).toBeVisible();
  await expect(page.locator('a[href="/app/male"]').first()).toBeVisible();
  await expect(page.locator('a[href="/app/female"]').first()).toBeVisible();

  assertNoCriticalErrors(ec);
});

test('app portal /app/male/ loads with no stuck spinner and all four tabs', async ({ page }) => {
  const ec = attachErrorCollector(page);

  await enterApp(page, '/app/male/');

  // No infinite loading spinner left on the workspace
  await expect(page.locator('.animate-spin')).toHaveCount(0);

  assertNoCriticalErrors(ec);
});

test('app portal /app/female/ loads with no stuck spinner and all four tabs', async ({ page }) => {
  const ec = attachErrorCollector(page);

  await enterApp(page, '/app/female/');

  await expect(page.locator('.animate-spin')).toHaveCount(0);

  assertNoCriticalErrors(ec);
});

test('skin analysis: try sample produces a distinct profile, glow/avoid palettes and stats', async ({ page }) => {
  const ec = attachErrorCollector(page);

  await enterApp(page, '/app/male/');
  await expect(page.getByRole('tab', { name: 'Skin Analysis' })).toHaveAttribute('aria-selected', 'true');

  await runIvoryAnalysis(page);

  // Distinct, nuanced skin-depth result
  await expect(page.getByText(new RegExp(`^(?:${DEPTH_NAMES.join('|')})$`))).toBeVisible();

  // Palette sections
  await expect(page.getByText('Colors That Make You Glow')).toBeVisible();
  await expect(page.getByText('Colors That Wash You Out')).toBeVisible();
  await expect(page.getByText('Glow 8')).toBeVisible();

  // Telemetry / stats
  await expect(page.getByText('Processing Time')).toBeVisible();
  await expect(page.getByText('Confidence')).toBeVisible();
  await expect(page.getByText('Compute Backend')).toBeVisible();
  await expect(page.getByText('Face Detected')).toBeVisible();

  assertNoCriticalErrors(ec);
});

test('accessibility toggles: easy/large text and color-blind labels', async ({ page }) => {
  const ec = attachErrorCollector(page);

  await enterApp(page, '/app/male/');

  const html = page.locator('html');

  // Easy / Large Text
  const largeTextButton = page.locator('button[title="Easy / Large Text: OFF (click to enable)"]');
  await expect(largeTextButton).toBeVisible();
  await largeTextButton.click();
  await expect(async () => {
    return (await html.evaluate((el) => el.classList.contains('text-scale-large'))) === true;
  }).toPass({ timeout: 15000 });
  await expect(page.locator('button[title="Easy / Large Text: ON (click to disable)"]')).toBeVisible();
  await page.locator('button[title="Easy / Large Text: ON (click to disable)"]').click();
  await expect(async () => {
    return (await html.evaluate((el) => el.classList.contains('text-scale-large'))) === false;
  }).toPass({ timeout: 15000 });

  // Color-Blind Labels
  const colorBlindButton = page.locator('button[title="Color-Blind Labels: OFF (click to enable)"]');
  await expect(colorBlindButton).toBeVisible();
  await colorBlindButton.click();
  await expect(async () => {
    return (await html.getAttribute('data-color-blind-safe')) !== null;
  }).toPass({ timeout: 15000 });
  await expect(page.locator('button[title="Color-Blind Labels: ON (click to disable)"]')).toBeVisible();
  await page.locator('button[title="Color-Blind Labels: ON (click to disable)"]').click();
  await expect(async () => {
    return (await html.getAttribute('data-color-blind-safe')) === null;
  }).toPass({ timeout: 15000 });

  assertNoCriticalErrors(ec);
});

test('wardrobe: load samples, open garment preview with daylight toggle, fabric badge and store links', async ({ page }) => {
  const ec = attachErrorCollector(page);

  await enterApp(page, '/app/male/');

  await page.getByRole('tab', { name: 'My Wardrobe' }).click();
  await page.getByRole('button', { name: 'Load Sample Wardrobe' }).click();
  await page.getByText(/items • /).waitFor({ timeout: 30000 });

  const firstCard = page.locator('.group.relative').filter({ visible: true }).first();
  await expect(firstCard).toBeVisible();
  await firstCard.hover();
  await firstCard.locator('button[aria-label="Preview item with store search links"]').click();

  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(page.getByRole('group', { name: /Preview of / })).toBeVisible();

  // Fabric badge + category label
  await expect(page.getByText('Cotton blend')).toBeVisible();
  await expect(page.getByText(/Top \/ Shirt|Pant \/ Bottom|Layer|Footwear/)).toBeVisible();

  // Lighting toggle: starts in daylight, flip to evening and back
  const toggle = page.locator('button[aria-label="Preview under evening light"]');
  await expect(toggle).toBeVisible();
  await toggle.click();
  await expect(page.locator('button[aria-label="Preview under daylight"]')).toBeVisible();

  // Store search links
  await expect(page.getByRole('link', { name: 'Myntra' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ajio' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Google Images' })).toBeVisible();

  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();

  assertNoCriticalErrors(ec);
});

test('match garment: pick a color, see ranked matches with harmony scores, budget tier filter', async ({ page }) => {
  const ec = attachErrorCollector(page);

  await enterApp(page, '/app/male/');
  await page.getByRole('tab', { name: 'My Wardrobe' }).click();
  await page.getByRole('button', { name: 'Load Sample Wardrobe' }).click();
  await page.getByText(/items • /).waitFor({ timeout: 30000 });

  await runIvoryAnalysis(page);

  await page.getByRole('tab', { name: 'Match Garment' }).click();
  await expect(page.getByRole('tab', { name: 'Color Picker' })).toHaveAttribute('aria-selected', 'true');

  // Pick a shirt color through the hex picker
  const hexInput = page.getByLabel('Hex color code');
  await hexInput.fill('#C0392B');
  await hexInput.press('Enter');

  // Ranked matches against the wardrobe bottoms, each with a harmony score
  await expect(page.getByText(/\d+%/)).toBeVisible({ timeout: 30000 });

  // Budget tier filter (everyday / mid-range / luxury) toggles without crashing
  await page.getByRole('radio', { name: /Luxury/ }).click();
  await expect(page.getByText(/\d+%/)).toBeVisible();

  // Flip the category direction (shirt -> pant matching)
  await page.getByRole('tab', { name: 'Pants / Bottoms' }).click();
  await expect(page.getByRole('tab', { name: 'Pants / Bottoms' })).toHaveAttribute('aria-selected', 'true');

  assertNoCriticalErrors(ec);
});

test('occasion outfits: generate best outfits with harmony scores and explanations', async ({ page }) => {
  const ec = attachErrorCollector(page);

  await enterApp(page, '/app/male/');
  await page.getByRole('tab', { name: 'My Wardrobe' }).click();
  await page.getByRole('button', { name: 'Load Sample Wardrobe' }).click();
  await page.getByText(/items • /).waitFor({ timeout: 30000 });

  await runIvoryAnalysis(page);

  await page.getByRole('tab', { name: 'Occasion Outfits' }).click();
  await page.getByRole('tab', { name: 'Date Night' }).click();
  await expect(page.getByRole('tab', { name: 'Date Night' })).toHaveAttribute('aria-selected', 'true');

  await page.getByRole('button', { name: 'Generate Best Outfits' }).click();

  // Top 3-5 ranked outfits, each with a harmony score and stylist explanation
  await expect(page.getByText(/\d+%/)).toBeVisible({ timeout: 30000 });

  assertNoCriticalErrors(ec);
});

test('stylist chat answers real questions with personalized, non-empty replies', async ({ page }) => {
  const ec = attachErrorCollector(page);

  await enterApp(page, '/app/male/');
  await runIvoryAnalysis(page);

  await page.getByRole('button', { name: 'Ask Stylist AI' }).click();
  const dialog = page.getByRole('dialog', { name: 'Ask Stylist AI' });
  await expect(dialog).toBeVisible();

  // Welcome message is personalized to the analysis result
  await expect(page.getByRole('heading', { name: 'Ask Stylist AI' })).toBeVisible();
  await expect(page.getByText(/Ivory/)).toBeVisible({ timeout: 10000 });

  const questions = [
    'What is the dress code for an office interview?',
    'What should I wear in humid monsoon weather?',
    'What should I wear for Diwali, an Indian festive occasion?',
    'Give me budget shopping tips under ₹2,000',
  ];

  const input = page.getByLabel('Chat input');
  const send = page.getByRole('button', { name: 'Send message' });
  const messages = page.locator('div.prose p');

  let count = await messages.count();
  for (const question of questions) {
    await input.fill(question);
    await send.click();
    // A user message + an assistant reply are appended
    await expect(messages).toHaveCount(count + 2, { timeout: 25000 });
    const reply = (await messages.last().textContent()) ?? '';
    expect(reply.trim().length).toBeGreaterThan(0);
    expect(reply).not.toBe(question);
    count += 2;
  }

  assertNoCriticalErrors(ec);
});

test('SEO routes render cleanly: /colors-for-skin-tone/honey/ and /outfits/date-night/', async ({ page }) => {
  const ec = attachErrorCollector(page);

  await page.goto(`${BASE}/colors-for-skin-tone/honey/`, { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Honey Skin Depth Color Guide' })).toBeVisible();
  await expect(page.getByText(/Discover the best colors for honey/i)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Analyze Your Skin Tone' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'View Color Palette' })).toBeVisible();

  await page.goto(`${BASE}/outfits/date-night/`, { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'Date Night Outfit Guide' })).toBeVisible();
  await expect(page.getByText(/Get color recommendations, styling tips, and complete outfit formulas/i)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Generate My Outfits' })).toBeVisible();

  assertNoCriticalErrors(ec);
});
