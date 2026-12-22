import { expect, test } from '@playwright/test';

// The snapshot holds real articles (up to 5) or none yet, so these tests
// check whatever the deployed snapshot contains.
test.describe('blog', () => {
  test('lists the saved articles, or says there are none yet', async ({ page }) => {
    const response = await page.goto('/blog');
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();

    const cards = page.locator('article h3 a');
    await expect(cards.first().or(page.getByText('Nessun articolo ancora.'))).toBeVisible();
    if ((await cards.count()) > 0) {
      await expect(page.getByText(/Stai vedendo gli ultimi articoli salvati il/)).toBeVisible();
    }
  });

  test('opens every saved article from the list, with status 200 on a deep link', async ({
    page,
  }) => {
    await page.goto('/blog');
    await expect(page.getByRole('heading', { level: 1, name: 'Blog' })).toBeVisible();
    const links = await page.locator('article h3 a').evaluateAll((anchors) =>
      anchors.map((anchor) => ({
        href: anchor.getAttribute('href'),
        title: anchor.textContent.trim(),
      })),
    );

    for (const { href, title } of links) {
      const response = await page.goto(href ?? '/');
      expect(response?.status()).toBe(200);
      await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    }
  });

  test('answers an unknown article with status 404 and says it was not found', async ({ page }) => {
    const response = await page.goto('/blog/no-such-article');

    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Articolo non trovato' }),
    ).toBeVisible();
  });
});
