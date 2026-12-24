import { expect, test, type Page } from '@playwright/test';
import { SITE_FEATURES } from '../projects/site/src/app/data/site-features';

/** The main navigation; on a phone it folds behind the menu button, which is opened first. */
async function mainNavigation(page: Page) {
  const menu = page.getByRole('button', { name: 'Menu' });
  if (await menu.isVisible()) await menu.click();
  return page.getByRole('navigation', { name: 'Navigazione principale' });
}

test.describe('navigation between sections', () => {
  test('goes from the home page to the about section and back', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Claudio De Francesco' }),
    ).toBeVisible();

    await page
      .getByRole('navigation', { name: 'Indice' })
      .getByRole('link', { name: /Chi sono/ })
      .click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Chi sono' })).toBeVisible();
    await expect(page).toHaveTitle('Chi sono · Claudio De Francesco');

    await (await mainNavigation(page)).getByRole('link', { name: 'Home' }).click();
    await expect(
      page.getByRole('heading', { level: 1, name: 'Claudio De Francesco' }),
    ).toBeVisible();
  });

  test('lays the page out in a column up to 1024 px wide on a large screen', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    const header = await page.locator('header').first().boundingBox();
    expect(header?.width).toBeGreaterThan(900);
    expect(header?.width).toBeLessThanOrEqual(1024);
  });

  test('opens a deep link directly with status 200 and survives a refresh', async ({ page }) => {
    const response = await page.goto('/about');
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1, name: 'Chi sono' })).toBeVisible();

    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: 'Chi sono' })).toBeVisible();
  });

  test('answers an unknown path with status 404 and the not-found page', async ({ page }) => {
    const response = await page.goto('/does-not-exist');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: 'Pagina non trovata' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Torna alla home' })).toHaveAttribute('href', '/');
  });
});

test.describe('menu on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('hides the navigation behind a menu button that opens and closes it', async ({ page }) => {
    await page.goto('/');
    const menu = page.getByRole('button', { name: 'Menu' });
    const about = page
      .getByRole('navigation', { name: 'Navigazione principale' })
      .getByRole('link', { name: 'Chi sono' });

    await expect(about).toBeHidden();
    await menu.click();
    await expect(page.getByRole('button', { name: 'Chiudi' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    await expect(about).toBeVisible();

    await about.click();
    await expect(page).toHaveURL(/\/about$/);
    await expect(about).toBeHidden();
  });

  test('closes on Escape and gives focus back to the button', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();

    await page.keyboard.press('Escape');

    await expect(page.getByRole('button', { name: 'Menu' })).toBeFocused();
    await expect(page.getByRole('button', { name: 'Menu' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });
});

test.describe('menu on a large screen', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('shows the navigation inline, with no menu button', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
    await expect(
      page
        .getByRole('navigation', { name: 'Navigazione principale' })
        .getByRole('link', { name: 'Chi sono' }),
    ).toBeVisible();
  });
});

test.describe('projects while hidden', () => {
  test.skip(SITE_FEATURES.projects, 'projects are shown');

  test('an old link to a project shows the not-found page', async ({ page }) => {
    const response = await page.goto('/projects/portfolio');

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: 'Pagina non trovata' })).toBeVisible();
    await expect(
      page.getByRole('navigation', { name: 'Navigazione principale' }).getByRole('link', {
        name: 'Progetti',
      }),
    ).toHaveCount(0);
  });
});

test.describe('projects', () => {
  test.skip(!SITE_FEATURES.projects, 'projects are hidden for now');

  test('goes from the list to a project and back', async ({ page }) => {
    await page.goto('/projects');
    await page.getByRole('link', { name: 'Questo portfolio' }).click();

    await expect(page).toHaveURL(/\/projects\/portfolio$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Questo portfolio' })).toBeVisible();
    await expect(page).toHaveTitle('Questo portfolio · Claudio De Francesco');

    await page.getByRole('link', { name: /Tutti i progetti/ }).click();
    await expect(page).toHaveURL(/\/projects$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Progetti' })).toBeVisible();
  });

  test('opens a project deep link with status 200', async ({ page }) => {
    const response = await page.goto('/projects/modular-monorepo-migration');

    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Migrazione a un monorepo Angular modulare' }),
    ).toBeVisible();
  });

  test('answers an unknown project with status 404 and a way back', async ({ page }) => {
    const response = await page.goto('/projects/no-such-project');

    expect(response?.status()).toBe(404);
    await expect(
      page.getByRole('heading', { level: 1, name: 'Progetto non trovato' }),
    ).toBeVisible();
    await expect(page).toHaveTitle('Progetto non trovato · Claudio De Francesco');
    await expect(page.getByRole('link', { name: /Tutti i progetti/ })).toHaveAttribute(
      'href',
      '/projects',
    );
  });
});

test.describe('keyboard', () => {
  test('the skip link moves focus to the main content without leaving the page', async ({
    page,
  }) => {
    await page.goto('/about');
    await expect(page.getByRole('heading', { level: 1, name: 'Chi sono' })).toBeVisible();

    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Vai al contenuto' })).toBeFocused();
    await page.keyboard.press('Enter');

    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole('main')).toBeFocused();
  });
});

test.describe('section failure', () => {
  // After a redeploy an open tab asks for section chunks that no longer exist.
  test('a section whose code fails to load opens with a full page load', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', { level: 1, name: 'Claudio De Francesco' }),
    ).toBeVisible();
    let failed = false;
    await page.route('**/*.js', (route) => {
      if (failed) return route.continue();
      failed = true;
      return route.abort();
    });

    await (await mainNavigation(page)).getByRole('link', { name: 'Chi sono' }).click();

    await expect(page).toHaveURL(/\/about$/);
    await expect(page.getByRole('heading', { level: 1, name: 'Chi sono' })).toBeVisible();
    expect(failed).toBe(true);
  });
});
