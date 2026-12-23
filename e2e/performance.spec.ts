import { expect, test } from '@playwright/test';

// Every shared package and secondary entry point is a separate module request.
// Sharing PrimeNG and its themes once made the home page load about 400 scripts
// before the first paint (ADR 0007). This budget catches a change that brings
// that back; raise it only on purpose, with a new measurement.
const SCRIPT_BUDGET = 60;

test('the home page loads within the script budget', async ({ page }) => {
  const scripts: string[] = [];
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(request.url());
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.waitForLoadState('networkidle');

  expect(scripts.length).toBeLessThanOrEqual(SCRIPT_BUDGET);
});

// PrimeNG is bundled into @portfolio/ui instead of being shared: its theme
// must still be applied to the components on the page.
test('the PrimeNG theme styles the shell components', async ({ page }) => {
  await page.goto('/');
  const switchGroup = page.locator('.p-selectbutton').first();
  await expect(switchGroup).toBeVisible();

  const primaryColor = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--p-primary-color').trim(),
  );
  expect(primaryColor).not.toBe('');
});
