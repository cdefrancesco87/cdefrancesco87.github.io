import type { Route, Routes } from '@angular/router';
import { withPageTitle } from '@portfolio/core';
import { SITE_FEATURES } from './data/site-features';
import { HomePage } from './pages/home/home-page';
import { NotFoundPage } from './pages/not-found/not-found-page';

function projectsRoute(): Route {
  return {
    path: 'projects',
    loadChildren: () => import('@portfolio/feature-projects').then((m) => m.routes),
  };
}

/**
 * Site routes. Each section is a library that owns everything under its path
 * and is loaded only when visited; sections never import each other.
 */
export const routes: Routes = [
  // Eager: the landing page must not wait for one more chunk after start-up.
  { path: '', component: HomePage },
  { path: 'about', loadChildren: () => import('@portfolio/feature-about').then((m) => m.routes) },
  // Hidden for now: /projects then answers "page not found".
  ...(SITE_FEATURES.projects ? [projectsRoute()] : []),
  { path: 'blog', loadChildren: () => import('@portfolio/feature-blog').then((m) => m.routes) },
  {
    path: '**',
    component: NotFoundPage,
    data: withPageTitle({ it: 'Pagina non trovata', en: 'Page not found' }),
  },
];
