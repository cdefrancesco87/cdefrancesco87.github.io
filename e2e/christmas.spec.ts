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

  test('stand the candy canes on the side stripes of the frame', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-24T10:00:00'));
    await page.goto('/');

    // Each cane, left then right, measured against the side stripe it stands on.
    const canes = await page.locator('ui-site-layout .frame').evaluate((frame) => {
      const box = frame.getBoundingClientRect();
      const border = parseFloat(getComputedStyle(frame).borderLeftWidth);
      const edges = (element: Element | null) => {
        if (!element) throw new Error('candy cane part missing');
        const { left, right, top, bottom } = element.getBoundingClientRect();
        return { left, right, top, bottom };
      };
      return [...frame.querySelectorAll('[data-decoration="candy-cane"]')].map((cane, index) => ({
        top: cane.getBoundingClientRect().top + window.scrollY,
        stripe:
          index === 0
            ? { left: box.left, right: box.left + border, top: box.top, bottom: box.top + border }
            : {
                left: box.right - border,
                right: box.right,
                top: box.top,
                bottom: box.top + border,
              },
        shaft: edges(cane.querySelector('[data-cane-shaft]')),
        cuff: edges(cane.querySelector('[data-cane-cuff]')),
      }));
    });

    expect(canes).toHaveLength(2);
    for (const { top, stripe, shaft, cuff } of canes) {
      expect(top).toBeGreaterThanOrEqual(0);
      expect(Math.abs(shaft.left - stripe.left)).toBeLessThanOrEqual(0.5);
      expect(Math.abs(shaft.right - stripe.right)).toBeLessThanOrEqual(0.5);
      // Where shaft and stripe meet, snow hides the join, so their bands never need to line up.
      expect(cuff.left).toBeLessThanOrEqual(shaft.left + 0.5);
      expect(cuff.right).toBeGreaterThanOrEqual(shaft.right - 0.5);
      expect(cuff.top).toBeLessThanOrEqual(stripe.top);
      expect(cuff.bottom).toBeGreaterThanOrEqual(stripe.bottom);
    }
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
