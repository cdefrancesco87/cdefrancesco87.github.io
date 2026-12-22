import type { EnvironmentProviders } from '@angular/core';
import { providePrimeNG } from 'primeng/config';
import { portfolioPreset, portfolioThemeOptions } from './portfolio-preset';

/** PrimeNG with the portfolio theme: the one way shell and remotes configure it. */
export function providePortfolioTheme(): EnvironmentProviders {
  return providePrimeNG({ theme: { preset: portfolioPreset, options: portfolioThemeOptions } });
}
