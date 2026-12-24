import { expect, test, type Page } from '@playwright/test';
import { SITE_FEATURES } from '../projects/site/src/app/data/site-features';

// Prerendered pages are taken over by the app through hydration: it must reuse
// the HTML without errors (NG05xx) and then apply the visitor's preferences.
const STATIC_PAGES = [
  '/',
  '/about/',
  ...(SITE_FEATURES.projects ? ['/projects/', '/projects/portfolio/'] : []),
  '/blog/',
];

function collectHydrationErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.text().includes('NG05')) errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(String(error)));
  return errors;
}

async function started(page: Page): Promise<void> {
  await page.waitForLoadState('networkidle');
  await expect(page.locator('app-root[ng-version]')).toBeAttached();
}

test('starts without hydration errors on every static page', async ({ page }) => {
  const errors = collectHydrationErrors(page);

  for (const path of STATIC_PAGES) {
    await page.goto(path);
    await started(page);
  }

  expect(errors).toEqual([]);
});

test('a visitor who chose English sees the page in English after start-up', async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.addInitScript(() => {
    localStorage.setItem('portfolio.language', 'en');
  });

  await page.goto('/about/');
  await started(page);

  await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible();
  expect(errors).toEqual([]);
});

test('a saved dark theme is applied before the first paint', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('portfolio.theme', 'dark');
    const record = { firstFrameTheme: '' };
    Object.assign(window, { __theme: record });
    requestAnimationFrame(() => {
      record.firstFrameTheme = document.documentElement.getAttribute('data-theme') ?? '';
    });
  });

  await page.goto('/about/');
  await started(page);

  const record = await page.evaluate(
    () => (window as unknown as { __theme: { firstFrameTheme: string } }).__theme,
  );
  expect(record.firstFrameTheme).toBe('dark');
});

test.describe('an unknown path', () => {
  test.use({ javaScriptEnabled: false });

  // 404.html must start the app, never show a prerendered page such as the home.
  test('answers 404 without showing the content of another page', async ({ page }) => {
    const response = await page.goto('/does-not-exist');

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: 'Claudio De Francesco' })).toHaveCount(
      0,
    );
  });
});

test('starts with the defaults when storage is blocked', async ({ page }) => {
  const errors = collectHydrationErrors(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Storage is blocked', 'SecurityError');
      },
    });
  });

  await page.goto('/');
  await started(page);

  await expect(page.getByRole('heading', { level: 1, name: 'Claudio De Francesco' })).toBeVisible();
  expect(errors).toEqual([]);
});
