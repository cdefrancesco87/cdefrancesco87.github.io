import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LANGUAGE_STORAGE_KEY, LanguageService } from '@portfolio/core';
import { App } from './app';
import { ARCADE_URL } from './data/site-features';

async function renderApp() {
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));
  TestBed.configureTestingModule({ imports: [App], providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(App);
  await fixture.whenStable();
  const host = fixture.nativeElement as HTMLElement;
  const toggle = (name: string) =>
    [...host.querySelectorAll<HTMLElement>('[role="button"]')].find(
      (element) => element.textContent.trim() === name,
    );
  return { fixture, host, toggle };
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders header navigation, main content and footer', async () => {
    const { host } = await renderApp();

    const navigation = host.querySelector('header nav[aria-label="Navigazione principale"]');
    const links = [...(navigation?.querySelectorAll('a:not([target])') ?? [])].map((link) =>
      link.textContent.trim(),
    );
    expect(links).toEqual(['Home', 'Chi sono', 'Blog']);
    expect(host.querySelectorAll('main')).toHaveLength(1);
    expect(host.querySelector('main router-outlet')).not.toBeNull();
    expect(host.querySelector('footer')).not.toBeNull();
  });

  it('folds the navigation behind a menu button, named per language', async () => {
    const { fixture, host } = await renderApp();
    const toggle = () => host.querySelector<HTMLButtonElement>('header ui-collapsible-nav button');

    expect(host.querySelector('ui-collapsible-nav nav')).not.toBeNull();
    expect(toggle()?.textContent.trim()).toBe('Menu');
    toggle()?.click();
    await fixture.whenStable();
    expect(toggle()?.textContent.trim()).toBe('Chiudi');

    TestBed.inject(LanguageService).choose('en');
    await fixture.whenStable();
    expect(toggle()?.textContent.trim()).toBe('Close');
  });

  it('links the christmas arcade in a new tab, named per language', async () => {
    const { fixture, host } = await renderApp();
    const arcade = () =>
      host.querySelector<HTMLAnchorElement>(`header nav a[href="${ARCADE_URL}"]`);

    expect(arcade()?.getAttribute('target')).toBe('_blank');
    expect(arcade()?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(arcade()?.textContent).toContain('Natale Arcade');
    expect(arcade()?.textContent).toContain('si apre in una nuova scheda');

    TestBed.inject(LanguageService).choose('en');
    await fixture.whenStable();
    expect(arcade()?.textContent).toContain('Xmas Arcade');
  });

  it("applies the visitor's saved language once the site has started", async () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');

    const { host } = await renderApp();

    expect(TestBed.inject(LanguageService).language()).toBe('en');
    expect(host.querySelector('header nav')?.getAttribute('aria-label')).toBe('Main navigation');
  });

  it('has santa wish happy holidays in the footer, in the language in use', async () => {
    const { fixture, host } = await renderApp();

    expect(host.querySelector('footer ui-santa-sprite')).not.toBeNull();
    expect(host.querySelector('footer')?.textContent).toContain('Buone feste!');

    TestBed.inject(LanguageService).choose('en');
    await fixture.whenStable();
    expect(host.querySelector('footer')?.textContent).toContain('Happy holidays!');
  });

  it('lists the public email and profiles in the footer', async () => {
    const { host } = await renderApp();

    const footerLinks = [...host.querySelectorAll('footer a')].map((link) =>
      link.getAttribute('href'),
    );
    expect(footerLinks).toEqual([
      'mailto:c.defrancesco@live.it',
      'https://www.linkedin.com/in/claudio-de-francesco-63a56a2a',
      'https://github.com/cdefrancesco87',
    ]);
  });

  it('switches language with the flag of the other one, and back', async () => {
    const { fixture, host } = await renderApp();
    const flag = () => host.querySelector<HTMLButtonElement>('header ui-language-flag button');

    expect(flag()?.getAttribute('aria-label')).toBe('Read in English');
    flag()?.click();
    await fixture.whenStable();

    expect(TestBed.inject(LanguageService).language()).toBe('en');
    expect(host.querySelector('header nav')?.getAttribute('aria-label')).toBe('Main navigation');
    expect(flag()?.getAttribute('aria-label')).toBe('Leggi in italiano');
    flag()?.click();
    await fixture.whenStable();
    expect(TestBed.inject(LanguageService).language()).toBe('it');
  });

  it('offers no theme switch: the site has one theme for now', async () => {
    const { host, toggle } = await renderApp();

    expect(host.querySelector('[aria-labelledby]')?.textContent ?? '').not.toContain('Tema');
    expect(toggle('Scuro')).toBeUndefined();
    expect(host.textContent).not.toContain('Tema');
  });
});
