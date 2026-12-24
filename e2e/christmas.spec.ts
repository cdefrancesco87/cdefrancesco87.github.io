import { expect, test } from '@playwright/test';

// The decorations come and go with the visitor's own date, without a rebuild:
// the head script marks the season on <html> and only that shows them.
test.describe('christmas decorations', () => {
  test('show from 1 December to 6 January: snow, frame and santa', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-24T10:00:00'));
    await page.goto('/');

    await expect(page.locator('html')).toHaveAttribute('data-season', 'christmas');
    await expect(page.locator('ui-snowfall')).toBeVisible();
    await expect(page.locator('[data-decoration="snow-cap"]')).toBeVisible();
    await expect(page.locator('footer ui-santa-sprite')).toBeVisible();
    await expect(page.getByText('Buone feste!')).toBeVisible();
  });

  test('stay hidden the rest of the year', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-03-15T10:00:00'));
    await page.goto('/');

    await expect(page.locator('html')).not.toHaveAttribute('data-season', /.+/);
    await expect(page.locator('ui-snowfall')).toBeHidden();
    await expect(page.locator('[data-decoration="snow-cap"]')).toBeHidden();
    await expect(page.locator('footer ui-santa-sprite')).toBeHidden();
    await expect(page.getByText('Buone feste!')).toBeHidden();
  });

  test('hold still for visitors who reduce motion', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-24T10:00:00'));
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    const animations = await page
      .locator('[data-flake], [data-waving-arm]')
      .evaluateAll((elements) =>
        elements.map((element) => getComputedStyle(element).animationName),
      );
    expect(animations.length).toBeGreaterThan(0);
    expect(new Set(animations)).toEqual(new Set(['none']));
  });

  test('never make the page scroll sideways on a phone', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-24T10:00:00'));
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
});
