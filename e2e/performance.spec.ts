import { expect, test } from '@playwright/test';

// The micro frontend version once loaded about 400 scripts before the first
// paint (ADR 0007), then 57. This budget catches a change that brings many
// small scripts back; raise it only on purpose, with a new measurement.
const SCRIPT_BUDGET = 15;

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

// The PrimeNG theme must be applied to the components on the page.
test('the PrimeNG theme styles the site header', async ({ page }) => {
  await page.goto('/');
  const switchGroup = page.locator('.p-selectbutton').first();
  await expect(switchGroup).toBeVisible();

  const primaryColor = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--p-primary-color').trim(),
  );
  expect(primaryColor).not.toBe('');
});
