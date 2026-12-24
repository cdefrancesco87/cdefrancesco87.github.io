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

// The PrimeNG theme must be in place for PrimeNG components, also in the
// prerendered HTML, before any script runs. No page shows one right now (the
// theme switch is gone for the time being), so its variables are checked.
async function expectThemedPage(page: Page): Promise<void> {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

  const primaryColor = await page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue('--p-primary-color').trim(),
  );
  expect(primaryColor).not.toBe('');
}

test('the PrimeNG theme is applied to the site', async ({ page }) => {
  await expectThemedPage(page);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('the prerendered page already carries the PrimeNG theme', async ({ page }) => {
    await expectThemedPage(page);
  });
});
