import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { provideRouter, Router, TitleStrategy } from '@angular/router';
import { LanguageService, withPageTitle } from '@portfolio/core';
import { TranslatedTitleStrategy } from './translated-title-strategy';

@Component({ template: '', changeDetection: ChangeDetectionStrategy.OnPush })
class Page {}

describe('TranslatedTitleStrategy', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: Page },
          { path: 'about', component: Page, data: withPageTitle({ it: 'Chi sono', en: 'About' }) },
        ]),
        { provide: TitleStrategy, useClass: TranslatedTitleStrategy },
      ],
    });
  });

  it('shows the page title in the current language, followed by the site name', async () => {
    await TestBed.inject(Router).navigateByUrl('/about');
    TestBed.tick();

    expect(TestBed.inject(Title).getTitle()).toBe('Chi sono · Claudio De Francesco');
  });

  it('uses only the site name on the home page', async () => {
    await TestBed.inject(Router).navigateByUrl('/');
    TestBed.tick();

    expect(TestBed.inject(Title).getTitle()).toBe('Claudio De Francesco');
  });

  it('updates the title when the language changes', async () => {
    await TestBed.inject(Router).navigateByUrl('/about');

    TestBed.inject(LanguageService).choose('en');
    TestBed.tick();

    expect(TestBed.inject(Title).getTitle()).toBe('About · Claudio De Francesco');
  });
});
