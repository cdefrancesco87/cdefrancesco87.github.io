import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { SITE_FEATURES } from '../projects/site/src/app/data/site-features';

// Quality gate: zero serious or critical violations, targeting WCAG 2.2 AA,
// on every page in both themes.
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const BLOCKING_IMPACTS = new Set(['serious', 'critical']);
const PAGES = [
  { path: '/', heading: 'Claudio De Francesco' },
  { path: '/about', heading: 'Chi sono' },
  ...(SITE_FEATURES.projects
    ? [
        { path: '/projects', heading: 'Progetti' },
        { path: '/projects/portfolio', heading: 'Questo portfolio' },
        { path: '/projects/no-such-project', heading: 'Progetto non trovato' },
      ]
    : []),
  { path: '/blog', heading: 'Blog' },
  { path: '/does-not-exist', heading: 'Pagina non trovata' },
];

for (const theme of ['light', 'dark'] as const) {
  for (const { path, heading } of PAGES) {
    test(`${path} has no serious or critical violations in the ${theme} theme`, async ({
      page,
    }) => {
      await page.addInitScript((value) => {
        localStorage.setItem('portfolio.theme', value);
      }, theme);
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      // The prerendered page is visible before the app starts. Measure once it
      // has started and its colour transitions are over, so axe sees the final
      // colours, not a frame halfway through a transition. Endless animations,
      // like the christmas snow, never end: only the others are waited for.
      await page.waitForLoadState('networkidle');
      await page.waitForFunction(() =>
        document
          .getAnimations()
          .every((animation) => animation.effect?.getTiming().iterations === Infinity),
      );

      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      const blocking = results.violations
        .filter((violation) => BLOCKING_IMPACTS.has(violation.impact ?? ''))
        .map(
          (violation) =>
            `${violation.id}: ${violation.nodes
              .map((node) => `${node.target.join(' ')} (${node.any[0]?.message ?? ''})`)
              .join(', ')}`,
        );

      expect(blocking).toEqual([]);
    });
  }
}
