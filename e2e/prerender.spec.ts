import { expect, test } from '@playwright/test';
import { SITE_FEATURES } from '../projects/site/src/app/data/site-features';

// Every static page ships its content in the HTML (prerendered at build time,
// see app.routes.server.ts), so it is visible as soon as the HTML arrives,
// before any JavaScript runs.
const PAGES = [
  { path: '/', heading: 'Claudio De Francesco', title: 'Claudio De Francesco' },
  { path: '/about/', heading: 'Chi sono', title: 'Chi sono · Claudio De Francesco' },
  ...(SITE_FEATURES.projects
    ? [
        { path: '/projects/', heading: 'Progetti', title: 'Progetti · Claudio De Francesco' },
        {
          path: '/projects/portfolio/',
          heading: 'Questo portfolio',
          title: 'Questo portfolio · Claudio De Francesco',
        },
      ]
    : []),
  { path: '/blog/', heading: 'Blog', title: 'Blog · Claudio De Francesco' },
];

// Shown by the blog while its articles load; never part of a finished page.
const BLOG_LOADING = 'Caricamento degli articoli';

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  for (const { path, heading, title } of PAGES) {
    test(`${path} already shows its content and title`, async ({ page }) => {
      await page.goto(path);

      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      await expect(page).toHaveTitle(title);
    });
  }

  test('/blog/ ships its articles, not the loading placeholder', async ({ page }) => {
    await page.goto('/blog/');

    await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
    await expect(page.getByText(BLOG_LOADING)).toHaveCount(0);
  });
});

// Samples the page at every animation frame, that is before every paint, and
// counts the frames in which the main heading is missing. When Angular starts
// it takes over the prerendered markup: that must happen without a blank frame.
// Sampling starts once the HTML is parsed, when the app's module scripts run;
// before that the browser may paint the page as it arrives, header first.
test.describe('when the app starts', () => {
  for (const { path } of PAGES) {
    test(`${path} never paints a frame without its heading`, async ({ page }) => {
      await page.addInitScript(() => {
        const record = { frames: 0, missing: 0 };
        Object.assign(window, { __frames: record });
        const sample = (): void => {
          if (document.readyState !== 'loading') {
            record.frames++;
            if (!document.querySelector('app-root h1')) record.missing++;
          }
          requestAnimationFrame(sample);
        };
        requestAnimationFrame(sample);
      });

      await page.goto(path);
      await page.waitForLoadState('networkidle');
      // The app has started: the markup now comes from Angular.
      await expect(page.locator('app-root[ng-version]')).toBeAttached();

      const frames = await page.evaluate(
        () => (window as unknown as { __frames: { frames: number; missing: number } }).__frames,
      );
      expect(frames.frames).toBeGreaterThan(0);
      expect(frames.missing).toBe(0);
    });
  }
});

test('the blog never shows its loading placeholder while the app starts', async ({ page }) => {
  await page.addInitScript((loading) => {
    const record = { frames: 0, loading: 0 };
    Object.assign(window, { __frames: record });
    const sample = (): void => {
      if (document.readyState !== 'loading') {
        record.frames++;
        if (document.querySelector('main')?.textContent.includes(loading)) record.loading++;
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  }, BLOG_LOADING);

  await page.goto('/blog/');
  await page.waitForLoadState('networkidle');
  await expect(page.locator('app-root[ng-version]')).toBeAttached();

  const frames = await page.evaluate(
    () => (window as unknown as { __frames: { frames: number; loading: number } }).__frames,
  );
  expect(frames.frames).toBeGreaterThan(0);
  expect(frames.loading).toBe(0);
});
