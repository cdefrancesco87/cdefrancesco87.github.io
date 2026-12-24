import { expect, test } from '@playwright/test';

test.describe('theme', () => {
  test('stays dark with a light system and a saved light choice, with no switch', async ({
    browser,
  }) => {
    const context = await browser.newContext({ colorScheme: 'light' });
    const page = await context.newPage();
    await page.addInitScript(() => {
      localStorage.setItem('portfolio.theme', 'light');
    });

    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1, name: 'Chi sono' })).toBeVisible();

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const background = await page.evaluate(
      () => getComputedStyle(document.documentElement).backgroundColor,
    );
    expect(background).toBe('rgb(15, 17, 21)');
    await expect(page.getByRole('group', { name: 'Tema' })).toHaveCount(0);
    await context.close();
  });

  test('is dark before the app starts, so there is no flash', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.route('**/main-*.js', (route) => route.abort());

    await page.goto('/');

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});

test.describe('language', () => {
  test('switches the whole site, including the section, without a reload', async ({ page }) => {
    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1, name: 'Chi sono' })).toBeVisible();
    await page.evaluate(() => {
      (window as unknown as { marker: boolean }).marker = true;
    });

    await page.getByRole('button', { name: 'Read in English' }).click();

    await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle('About · Claudio De Francesco');
    expect(await page.evaluate(() => (window as unknown as { marker?: boolean }).marker)).toBe(
      true,
    );
  });

  test('keeps the chosen language after a reload', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Read in English' }).click();

    await page.reload();

    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    // On a phone the navigation is folded away, so it is found by its label, not its role.
    await expect(page.locator('nav[aria-label="Main navigation"]')).toBeAttached();
    await expect(page.getByRole('button', { name: 'Leggi in italiano' })).toBeVisible();
  });
});
