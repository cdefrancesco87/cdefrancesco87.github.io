import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { portfolioPreset, portfolioThemeOptions } from '@portfolio/ui';
import { providePrimeNG } from 'primeng/config';
import { routes } from './app.routes';

/** Standalone start only: inside the site, the shell provides all of this. */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    providePrimeNG({ theme: { preset: portfolioPreset, options: portfolioThemeOptions } }),
  ],
};
