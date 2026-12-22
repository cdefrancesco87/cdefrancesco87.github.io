import { TestBed } from '@angular/core/testing';
import { PrimeNG } from 'primeng/config';
import { portfolioPreset } from './portfolio-preset';
import { providePortfolioTheme } from './provide-portfolio-theme';

describe('providePortfolioTheme', () => {
  it('configures PrimeNG with the portfolio preset and its css layer', () => {
    TestBed.configureTestingModule({ providers: [providePortfolioTheme()] });

    const theme = TestBed.inject(PrimeNG).theme() as {
      preset: unknown;
      options: { cssLayer: { name: string } };
    };
    expect(theme.preset).toBe(portfolioPreset);
    expect(theme.options.cssLayer.name).toBe('primeng');
  });
});
