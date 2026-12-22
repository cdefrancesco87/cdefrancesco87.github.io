import { expect, test } from '@playwright/test';

// The shell must render even when the federation manifest cannot be loaded:
// only the pages that need a remote may degrade, never the whole site.
test('the shell renders when the federation manifest is unreachable', async ({ page }) => {
  await page.route('**/federation.manifest.json', (route) => route.fulfill({ status: 404 }));

  await page.goto('/');

  await expect(page.getByRole('main')).toBeAttached();
});
