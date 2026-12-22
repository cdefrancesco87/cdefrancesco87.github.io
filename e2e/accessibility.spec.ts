import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

// Quality gate: zero serious or critical violations, targeting WCAG 2.2 AA,
// on every page in both themes.
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const BLOCKING_IMPACTS = new Set(['serious', 'critical']);
const PAGES = [
  { path: '/', heading: 'Claudio De Francesco' },
  { path: '/about', heading: 'Chi sono' },
  { path: '/projects', heading: 'Progetti' },
  { path: '/projects/portfolio', heading: 'Questo portfolio' },
  { path: '/projects/no-such-project', heading: 'Progetto non trovato' },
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

      const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
      const blocking = results.violations
        .filter((violation) => BLOCKING_IMPACTS.has(violation.impact ?? ''))
        .map(
          (violation) =>
            `${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`,
        );

      expect(blocking).toEqual([]);
    });
  }
}
