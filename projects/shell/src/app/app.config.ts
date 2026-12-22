import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, TitleStrategy, withInMemoryScrolling } from '@angular/router';
import { portfolioPreset, portfolioThemeOptions } from '@portfolio/ui';
import { providePrimeNG } from 'primeng/config';
import { routes } from './app.routes';
import { TranslatedTitleStrategy } from './title/translated-title-strategy';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'top' })),
    { provide: TitleStrategy, useClass: TranslatedTitleStrategy },
    providePrimeNG({ theme: { preset: portfolioPreset, options: portfolioThemeOptions } }),
  ],
};
