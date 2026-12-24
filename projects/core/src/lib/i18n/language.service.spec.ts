import { DOCUMENT, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LANGUAGE_STORAGE_KEY, LanguageService } from './language.service';

function createService(): LanguageService {
  const service = TestBed.inject(LanguageService);
  TestBed.tick();
  return service;
}

describe('LanguageService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('lang');
  });

  it('uses Italian for first-time visitors', () => {
    const service = createService();

    expect(service.language()).toBe('it');
    expect(TestBed.inject(DOCUMENT).documentElement.lang).toBe('it');
  });

  it('switches language, updates <html lang> and persists the choice', () => {
    const service = createService();

    service.choose('en');
    TestBed.tick();

    expect(service.language()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(localStorage.getItem(LANGUAGE_STORAGE_KEY)).toBe('en');
  });

  // Prerendered pages are in the default language: the first render must use
  // it, so hydration finds the same text; the saved language follows after.
  it('renders first in the default language, then applies the saved one', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');
    const service = TestBed.inject(LanguageService);

    expect(service.language()).toBe('it');
    expect(service.started()).toBe(false);
    TestBed.tick();
    expect(service.language()).toBe('en');
    expect(service.started()).toBe(true);
    expect(document.documentElement.lang).toBe('en');
  });

  // The head script already set <html lang> to the saved language: assistive
  // technology must not hear the page switch to Italian and back.
  it('never sets <html lang> to the default for a visitor who chose another language', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');
    const root = document.documentElement;
    root.lang = 'en';
    const written: string[] = [];
    const lang = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'lang');
    Object.defineProperty(root, 'lang', {
      configurable: true,
      get: () => lang?.get?.call(root) as string,
      set: (value: string) => {
        written.push(value);
        lang?.set?.call(root, value);
      },
    });

    try {
      TestBed.inject(LanguageService);
      TestBed.tick();
    } finally {
      Reflect.deleteProperty(root, 'lang');
    }

    expect(written).toEqual(['en']);
  });

  it('ignores an unsupported persisted language', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'fr');

    expect(createService().language()).toBe('it');
  });

  it('keeps the default language on the server', () => {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, 'en');
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'server' }] });

    const service = createService();
    expect(service.language()).toBe('it');
    expect(service.started()).toBe(true);
  });

  it('picks the text for the current language from a translation', () => {
    const service = createService();
    const greeting = service.translate({ it: 'Ciao', en: 'Hello' });

    expect(greeting()).toBe('Ciao');
    service.choose('en');
    expect(greeting()).toBe('Hello');
  });
});
