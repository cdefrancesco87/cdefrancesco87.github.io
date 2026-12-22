import type { ActivatedRouteSnapshot, ResolveFn, Routes } from '@angular/router';
import { PAGE_TITLE_KEY, withPageTitle, type Translation } from '@portfolio/core';
import { PROJECTS_TEXTS } from './data/projects-texts';
import { ProjectDetailPage } from './pages/project-detail/project-detail-page';
import { ProjectListPage } from './pages/project-list/project-list-page';
import { findProject } from './pages/project-view';

/** Page title of a project page: the project's title, or "not found". */
export const projectPageTitle: ResolveFn<Translation> = (route: ActivatedRouteSnapshot) =>
  findProject(route.paramMap.get('slug'))?.title ?? PROJECTS_TEXTS.notFound;

/**
 * Routes of the projects remote, exposed to the shell as './routes' and
 * mounted under /projects. Also used when the remote runs standalone.
 */
export const routes: Routes = [
  { path: '', component: ProjectListPage, data: withPageTitle(PROJECTS_TEXTS.title) },
  {
    path: ':slug',
    component: ProjectDetailPage,
    resolve: { [PAGE_TITLE_KEY]: projectPageTitle },
  },
];
