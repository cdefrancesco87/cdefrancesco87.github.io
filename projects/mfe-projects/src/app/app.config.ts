import { provideStandaloneRemote } from '@portfolio/core';
import { providePortfolioTheme } from '@portfolio/ui';
import { routes } from './app.routes';

/**
 * Standalone start only: inside the site, the shell provides all of this.
 * bootstrapApplication checks it against ApplicationConfig.
 */
export const appConfig = {
  providers: [provideStandaloneRemote(routes), providePortfolioTheme()],
};
