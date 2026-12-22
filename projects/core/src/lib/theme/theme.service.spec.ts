import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { THEME_STORAGE_KEY, ThemeService } from './theme.service';

/** Minimal matchMedia double whose `matches` can be flipped by the test. */
function fakeColorSchemeQuery(prefersDark: boolean) {
  const listeners = new Set<(event: { matches: boolean }) => void>();
  const query = {
    matches: prefersDark,
    addEventListener: (_type: string, listener: (event: { matches: boolean }) => void) =>
      listeners.add(listener),
    removeEventListener: (_type: string, listener: (event: { matches: boolean }) => void) =>
      listeners.delete(listener),
    change(matches: boolean) {
      query.matches = matches;
      listeners.forEach((listener) => {
        listener({ matches });
      });
    },
  };
  // jsdom has no matchMedia.
  vi.stubGlobal('matchMedia', () => query as unknown as MediaQueryList);
  return query;
}

function createService(): ThemeService {
  const service = TestBed.inject(ThemeService);
  TestBed.tick();
  return service;
}

function htmlTheme(): string | null {
  return TestBed.inject(DOCUMENT).documentElement.getAttribute('data-theme');
}

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('follows the system by default', () => {
    fakeColorSchemeQuery(true);
    const service = createService();

    expect(service.preference()).toBe('system');
    expect(service.theme()).toBe('dark');
    expect(htmlTheme()).toBe('dark');
  });

  it('applies and persists an explicit choice', () => {
    fakeColorSchemeQuery(true);
    const service = createService();

    service.choose('light');
    TestBed.tick();

    expect(service.theme()).toBe('light');
    expect(htmlTheme()).toBe('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('restores the persisted choice', () => {
    fakeColorSchemeQuery(false);
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');

    expect(createService().theme()).toBe('dark');
  });

  it('ignores an invalid persisted value', () => {
    fakeColorSchemeQuery(false);
    localStorage.setItem(THEME_STORAGE_KEY, 'purple');

    expect(createService().preference()).toBe('system');
  });

  it('switches live when the system theme changes and the choice is system', () => {
    const query = fakeColorSchemeQuery(false);
    const service = createService();

    query.change(true);
    TestBed.tick();

    expect(service.theme()).toBe('dark');
    expect(htmlTheme()).toBe('dark');
  });

  it('keeps an explicit choice when the system theme changes', () => {
    const query = fakeColorSchemeQuery(false);
    const service = createService();
    service.choose('light');

    query.change(true);
    TestBed.tick();

    expect(service.theme()).toBe('light');
  });
});
