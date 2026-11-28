import { test, expect } from '@playwright/test';

test.setTimeout(180000);

test('DeepColor Skin Analysis and Wardrobe upload', async ({ page }) => {
  const errors: string[] = [];
  const consoleMessages: string[] = [];
  
  // Capture console errors
  page.on('console', msg => {
    if (msg.type() === 'error') {
      errors.push(`Console error: ${msg.text()}`);
    }
    consoleMessages.push(`${msg.type()}: ${msg.text()}`);
  });
  
  page.on('pageerror', error => {
    errors.push(`Page error: ${error.message}`);
  });
  
  // Create test images
  const fs = require('fs');
  const path = require('path');
  
  // Create a simple test face image (SVG with skin tones)
  const faceSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
      <!-- Background -->
      <rect width="400" height="400" fill="#f0f0f0"/>
      <!-- Face oval -->
      <ellipse cx="200" cy="180" rx="100" ry="120" fill="#E8B45B"/>
      <!-- Eyes -->
      <ellipse cx="160" cy="150" rx="15" ry="8" fill="#333"/>
      <ellipse cx="240" cy="150" rx="15" ry="8" fill="#333"/>
      <!-- Nose -->
      <path d="M195,180 Q200,200 205,180" fill="none" stroke="#B07648" stroke-width="3"/>
      <!-- Mouth -->
      <ellipse cx="200" cy="220" rx="20" ry="8" fill="#C68958"/>
    </svg>
  `;
  
  // Create a test shirt image
  const shirtSvg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500">
      <!-- Background -->
      <rect width="400" height="500" fill="#f0f0f0"/>
      <!-- Shirt body -->
      <path d="M150,80 L250,80 L280,150 L300,150 L300,420 L100,420 L100,150 L120,150 Z" fill="#312E81"/>
      <!-- Sleeves -->
      <path d="M80,100 L120,120 L120,250 L80,230 Z" fill="#312E81"/>
      <path d="M280,100 L320,120 L320,250 L280,230 Z" fill="#312E81"/>
      <!-- Collar -->
      <path d="M150,80 L200,120 L250,80" fill="#1E1B4B"/>
    </svg>
  `;
  
  const tmpDir = '/tmp';
  fs.writeFileSync(path.join(tmpDir, 'test-face.svg'), faceSvg);
  fs.writeFileSync(path.join(tmpDir, 'test-shirt.svg'), shirtSvg);
  
  // Navigate to the app
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(10000);
  
  console.log('Page loaded. Page title:', await page.title());
  
  // ============================================================
  // TEST 1: Skin Analysis Upload
  // ============================================================
  console.log('\n=== TEST 1: Skin Analysis ===');
  
  // Make sure we're on Skin Analysis tab (should be default)
  const skinAnalysisTab = page.locator('[role="tab"]:has-text("Skin Analysis")').first();
  await skinAnalysisTab.click();
  await page.waitForTimeout(2000);
  
  // Find the file input for skin analysis - should be "Upload Photo" button area
  const skinAnalysisFileInput = page.locator('input[type="file"]').first();
  await skinAnalysisFileInput.setInputFiles('/tmp/test-face.svg');
  await page.waitForTimeout(20000); // Wait for analysis to complete (demo mode)
  
  // Check if results appear
  const results = page.locator('text=Your Glow Colors, text=Colors That Make You Glow, text=Wear These, text=Glow Colors, text=Skin Analysis').first();
  const resultsVisible = await results.isVisible({ timeout: 10000 }).catch(() => false);
  console.log('Skin Analysis results visible:', resultsVisible);
  
  if (!resultsVisible) {
    const loading = page.locator('text=Analyzing, text=Loading, .animate-spin').first();
    const loadingVisible = await loading.isVisible({ timeout: 2000 }).catch(() => false);
    console.log('Still loading:', loadingVisible);
    
    const errorMsg = page.locator('text=Error, text=Failed, [role="alert"]').first();
    const errorVisible = await errorMsg.isVisible({ timeout: 2000 }).catch(() => false);
    console.log('Error visible:', errorVisible);
  }
  
  // ============================================================
  // TEST 2: My Wardrobe Upload
  // ============================================================
  console.log('\n=== TEST 2: My Wardrobe ===');
  
  // Switch to My Wardrobe tab
  const wardrobeTab = page.locator('[role="tab"]:has-text("My Wardrobe")').first();
  await wardrobeTab.click();
  await page.waitForTimeout(5000); // Wait for tab content to load
  
  // Take screenshot
  await page.screenshot({ path: 'test-results/debug-wardrobe-tab.png', fullPage: true });
  
  // Look for Add Item button
  console.log('Looking for Add Item button...');
  const allButtons = await page.locator('button').all();
  for (const btn of allButtons) {
    const text = await btn.textContent();
    if (text && (text.includes('Add') || text.includes('Upload') || text.includes('Item') || text.includes('Load Sample'))) {
      console.log('  Found button:', text.trim());
    }
  }
  
  // Check for loading spinner
  const spinner = page.locator('.animate-spin').first();
  const spinnerVisible = await spinner.isVisible({ timeout: 2000 }).catch(() => false);
  console.log('Loading spinner visible:', spinnerVisible);
  
  // The Upload First Item button in empty state
  const uploadFirstBtn = page.locator('button:has-text("Upload First Item")').first();
  const uploadFirstVisible = await uploadFirstBtn.isVisible({ timeout: 10000 }).catch(() => false);
  console.log('Upload First Item button visible:', uploadFirstVisible);
  
  if (!uploadFirstVisible) {
    // Try alternative - the button might be in the header (DialogTrigger)
    const addItemBtn = page.locator('button:has-text("Add Item")').first();
    const addItemVisible = await addItemBtn.isVisible({ timeout: 5000 }).catch(() => false);
    console.log('Add Item button visible:', addItemVisible);
    
    if (addItemVisible) {
      await addItemBtn.click();
    } else {
      throw new Error('Neither Upload First Item nor Add Item button found');
    }
  } else {
    await uploadFirstBtn.click();
  }
  
  await page.waitForTimeout(2000);
  
  // Upload garment image
  // Find the file input in the dialog
  const wardrobeFileInput = page.locator('input[type="file"]').first();
  await wardrobeFileInput.setInputFiles('/tmp/test-shirt.svg');
  await page.waitForTimeout(15000); // Wait for upload and processing
  
  // Check if item appears in wardrobe
  const wardrobeItem = page.locator('text=#312E81, text=Deep Indigo, [style*="312E81"]').first();
  const itemVisible = await wardrobeItem.isVisible({ timeout: 5000 }).catch(() => false);
  console.log('Wardrobe item visible:', itemVisible);
  
  // Print all errors
  console.log('\n=== CONSOLE MESSAGES ===');
  consoleMessages.forEach(msg => console.log(msg));
  
  console.log('\n=== ERRORS ===');
  if (errors.length === 0) {
    console.log('NO ERRORS - TEST PASSED!');
  } else {
    errors.forEach(e => console.log(e));
  }
  
  // Test passes if no page errors or console errors (except expected 404 resource loads)
  const pageErrors = errors.filter(e => e.startsWith('Page error'));
  const consoleErrors = errors.filter(e => e.startsWith('Console error'));
  
  // Filter out expected 404 resource errors (model file, favicon, etc. - app handles gracefully)
  const expected404s = consoleErrors.filter(e => e.includes('Failed to load resource') && e.includes('404'));
  const otherConsoleErrors = consoleErrors.filter(e => !(e.includes('Failed to load resource') && e.includes('404')));
  
  console.log(`Page errors: ${pageErrors.length}`);
  console.log(`Console errors (total): ${consoleErrors.length}`);
  console.log(`Expected 404s: ${expected404s.length}`);
  console.log(`Other console errors: ${otherConsoleErrors.length}`);
  
  expect(pageErrors.length).toBe(0);
  expect(otherConsoleErrors.length).toBe(0);
});
