import type { Routes } from '@angular/router';
import { HomePage } from './pages/home/home-page';
import { NotFoundPage } from './pages/not-found/not-found-page';
import { loadRemoteRoutes } from './remotes/load-remote-routes';
import { withPageTitle } from '@portfolio/core';

/**
 * Shell routes. Each remote owns everything under its path; its name must
 * match an entry of public/federation.manifest.json.
 */
export const routes: Routes = [
  // Eager: the landing page must not wait for one more chunk after start-up.
  { path: '', component: HomePage },
  { path: 'about', loadChildren: () => loadRemoteRoutes('mfeAbout') },
  { path: 'projects', loadChildren: () => loadRemoteRoutes('mfeProjects') },
  { path: 'blog', loadChildren: () => loadRemoteRoutes('mfeBlog') },
  {
    path: '**',
    component: NotFoundPage,
    data: withPageTitle({ it: 'Pagina non trovata', en: 'Page not found' }),
  },
];
