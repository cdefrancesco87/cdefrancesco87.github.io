import type { Routes } from '@angular/router';
import { withPageTitle } from '@portfolio/core';
import { ABOUT_CONTENT } from './content/about-content';
import { AboutPage } from './pages/about/about-page';

/**
 * Routes of the about remote, exposed to the shell as './routes' and mounted
 * under /about. Also used when the remote runs standalone.
 */
export const routes: Routes = [
  { path: '', component: AboutPage, data: withPageTitle(ABOUT_CONTENT.title) },
];
