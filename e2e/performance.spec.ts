import { expect, test, type Page } from '@playwright/test';

// The micro frontend version once loaded about 400 scripts before the first
// paint (ADR 0007), then 57; the prerendered single app loads 7. This budget
// (the measured value plus 20%) catches a change that brings many small
// scripts back; raise it only on purpose, with a new measurement.
const SCRIPT_BUDGET = 8;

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

// The PrimeNG theme must be applied to the components on the page, also in the
// prerendered HTML, before any script runs.
async function expectThemedHeader(page: Page): Promise<void> {
  await page.goto('/');
  const switchGroup = page.locator('.p-selectbutton').first();
  await expect(switchGroup).toBeVisible();

  const primaryColor = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--p-primary-color').trim(),
  );
  expect(primaryColor).not.toBe('');
}

test('the PrimeNG theme styles the site header', async ({ page }) => {
  await expectThemedHeader(page);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered page already carries the PrimeNG theme', async ({ page }) => {
    await expectThemedHeader(page);
  });
});
