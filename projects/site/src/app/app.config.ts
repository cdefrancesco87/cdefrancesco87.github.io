import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideRouter, TitleStrategy, withInMemoryScrolling } from '@angular/router';
import { FIXED_THEME } from '@portfolio/core';
import { providePortfolioTheme } from '@portfolio/ui';
import { routes } from './app.routes';
import { withFullPageLoadOnNavigationError } from './navigation/full-page-load-on-error';
import { TranslatedTitleStrategy } from './title/translated-title-strategy';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withInMemoryScrolling({ scrollPositionRestoration: 'top' }),
      withFullPageLoadOnNavigationError(),
    ),
    { provide: TitleStrategy, useClass: TranslatedTitleStrategy },
    providePortfolioTheme(),
    // One theme for now; keep it in step with FIXED_THEME in apply-saved-preferences.js.
    { provide: FIXED_THEME, useValue: 'dark' },
    // Pages are prerendered: reuse their HTML, and replay clicks made before start-up.
    provideClientHydration(withEventReplay()),
  ],
};
