import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LanguageService } from '@portfolio/core';
import { HomePage } from './home-page';

async function render() {
  TestBed.configureTestingModule({ imports: [HomePage], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(HomePage);
  await fixture.whenStable();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

describe('HomePage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('introduces Claudio with his name as the page heading', async () => {
    const { host } = await render();

    expect(host.querySelector('h1')?.textContent.trim()).toBe('Claudio De Francesco');
    expect(host.textContent).toContain('Frontend Engineer · Angular');
  });

  it('links each index entry to its section', async () => {
    const { host } = await render();

    const link = host.querySelector('nav a');
    expect(link?.getAttribute('href')).toBe('/about');
    expect(link?.textContent).toContain('Chi sono');
  });

  it('follows the language switch', async () => {
    const { fixture, host } = await render();

    TestBed.inject(LanguageService).choose('en');
    await fixture.whenStable();

    expect(host.querySelector('nav a')?.textContent).toContain('About');
  });
});
