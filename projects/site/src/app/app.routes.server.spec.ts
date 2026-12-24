import { RenderMode, type ServerRoute } from '@angular/ssr';
import { PROJECT_SLUGS } from '@portfolio/content';
import { snapshotArticleSlugs } from '@portfolio/feature-blog';
import { serverRoutes } from './app.routes.server';
import { SITE_FEATURES } from './data/site-features';

function route(path: string): ServerRoute | undefined {
  return serverRoutes.find((entry) => entry.path === path);
}

async function prerenderParams(path: string): Promise<Record<string, string>[]> {
  const entry = route(path);
  if (entry?.renderMode !== RenderMode.Prerender || !('getPrerenderParams' in entry)) return [];
  return entry.getPrerenderParams();
}

describe('server routes', () => {
  it('prerenders the home, about and blog pages', () => {
    for (const path of ['', 'about', 'blog']) {
      expect(route(path)?.renderMode).toBe(RenderMode.Prerender);
    }
  });

  it.runIf(!SITE_FEATURES.projects)('prerenders no project page while they are hidden', () => {
    expect(route('projects')).toBeUndefined();
    expect(route('projects/:slug')).toBeUndefined();
  });

  it.runIf(SITE_FEATURES.projects)('prerenders one page per project', async () => {
    expect(await prerenderParams('projects/:slug')).toEqual(
      PROJECT_SLUGS.map((slug) => ({ slug })),
    );
  });

  it('prerenders one page per article in the snapshot', async () => {
    expect(await prerenderParams('blog/:slug')).toEqual(
      (await snapshotArticleSlugs()).map((slug) => ({ slug })),
    );
  });

  // Unknown paths are served by 404.html, which must only start the app.
  it('renders unknown paths in the browser only', () => {
    expect(route('**')?.renderMode).toBe(RenderMode.Client);
  });
});
