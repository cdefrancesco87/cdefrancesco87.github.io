import type { Routes } from '@angular/router';
import { withPageTitle } from '@portfolio/core';
import { ABOUT_CONTENT } from './data/about-content';
import { AboutPage } from './pages/about/about-page';

/**
 * Routes of the about section, mounted by the site under /about.
 */
export const routes: Routes = [
  { path: '', component: AboutPage, data: withPageTitle(ABOUT_CONTENT.title) },
];
