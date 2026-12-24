import { PrerenderFallback, RenderMode, type ServerRoute } from '@angular/ssr';
import { PROJECT_SLUGS } from '@portfolio/content';
import { snapshotArticleSlugs } from '@portfolio/feature-blog';
import { SITE_FEATURES } from './data/site-features';

const bySlug = (slugs: readonly string[]) => slugs.map((slug) => ({ slug }));

const projectRoutes: ServerRoute[] = [
  { path: 'projects', renderMode: RenderMode.Prerender },
  {
    path: 'projects/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: () => Promise.resolve(bySlug(PROJECT_SLUGS)),
    fallback: PrerenderFallback.Client,
  },
];

/**
 * How each route is rendered. Every known page is prerendered at build time
 * (outputMode "static": no server at runtime, GitHub Pages serves the files).
 * A slug unknown at build time, such as an article published after the last
 * deploy, is rendered in the browser from 404.html.
 */
export const serverRoutes: ServerRoute[] = [
  { path: '', renderMode: RenderMode.Prerender },
  { path: 'about', renderMode: RenderMode.Prerender },
  ...(SITE_FEATURES.projects ? projectRoutes : []),
  { path: 'blog', renderMode: RenderMode.Prerender },
  {
    path: 'blog/:slug',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: async () => bySlug(await snapshotArticleSlugs()),
    fallback: PrerenderFallback.Client,
  },
  { path: '**', renderMode: RenderMode.Client },
];
