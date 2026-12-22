import type { Routes } from '@angular/router';
import { NotFoundPage } from './pages/not-found/not-found-page';
import { loadRemoteRoutes } from './remotes/load-remote-routes';
import { withPageTitle } from '@portfolio/core';

/**
 * Shell routes. Each remote owns everything under its path; its name must
 * match an entry of public/federation.manifest.json.
 */
export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home/home-page').then((m) => m.HomePage) },
  { path: 'about', loadChildren: () => loadRemoteRoutes('mfeAbout') },
  { path: 'projects', loadChildren: () => loadRemoteRoutes('mfeProjects') },
  { path: 'blog', loadChildren: () => loadRemoteRoutes('mfeBlog') },
  {
    path: '**',
    component: NotFoundPage,
    data: withPageTitle({ it: 'Pagina non trovata', en: 'Page not found' }),
  },
];
