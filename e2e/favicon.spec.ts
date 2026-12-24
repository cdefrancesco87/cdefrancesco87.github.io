import { expect, test } from '@playwright/test';

// The site's own icon, not the framework's default: an SVG for current
// browsers, an .ico fallback and an icon for phone home screens.
test('links its own icons, and serves each of them', async ({ page, request }) => {
  await page.goto('/');

  const icons = await page
    .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')));
  expect(icons).toEqual(['favicon.ico', 'favicon.svg', 'apple-touch-icon.png']);

  const svg = await request.get('/favicon.svg');
  expect(svg.headers()['content-type']).toContain('image/svg+xml');
  expect(await svg.text()).toContain('aria-label="CD"');
  for (const path of ['/favicon.ico', '/apple-touch-icon.png']) {
    expect((await request.get(path)).status()).toBe(200);
  }
});
