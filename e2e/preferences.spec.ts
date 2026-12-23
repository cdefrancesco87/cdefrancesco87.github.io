import { expect, test, type Page } from '@playwright/test';

function toggle(page: Page, group: string, option: string) {
  return page.getByRole('group', { name: group }).getByRole('button', { name: option });
}

test.describe('theme', () => {
  test('follows the system theme by default', async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: 'dark' });
    const page = await context.newPage();

    await page.goto('/');

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await context.close();
  });

  test('switches site-wide, also on a section page, and persists across reloads', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1, name: 'Chi sono' })).toBeVisible();

    await toggle(page, 'Tema', 'Scuro').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    const background = await page.evaluate(
      () => getComputedStyle(document.documentElement).backgroundColor,
    );
    expect(background).toBe('rgb(15, 17, 21)');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('applies the saved theme before the app starts, so there is no flash', async ({ page }) => {
    await page.addInitScript(() => {
      localStorage.setItem('portfolio.theme', 'dark');
    });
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

    await toggle(page, 'Lingua', 'EN').click();

    await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle('About · Claudio De Francesco');
    expect(await page.evaluate(() => (window as unknown as { marker?: boolean }).marker)).toBe(
      true,
    );
  });

  test('keeps the chosen language after a reload', async ({ page }) => {
    await page.goto('/');
    await toggle(page, 'Lingua', 'EN').click();

    await page.reload();

    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.getByRole('navigation', { name: 'Main navigation' })).toBeVisible();
  });
});
