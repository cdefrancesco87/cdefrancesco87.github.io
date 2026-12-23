import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { LanguageService, readPageTitle, type Language } from '@portfolio/core';
import type { Article } from './articles/article';
import type { ArticleCollection } from './articles/article-source';
import { SnapshotArticleSource } from './articles/snapshot-article-source';
import { routes } from './blog.routes';

const paragraph = (text: string) => [
  { kind: 'paragraph' as const, inlines: [{ kind: 'text' as const, text }] },
];
const bilingual: Article = {
  id: 'b',
  publishDate: '2026-12-10',
  tags: ['angular', 'career'],
  versions: {
    it: { slug: 'segnali', title: 'Segnali', excerpt: 'Sui segnali.', body: paragraph('Corpo IT') },
    en: { slug: 'signals', title: 'Signals', excerpt: 'On signals.', body: paragraph('Body EN') },
  },
};
const italianOnly: Article = {
  id: 'i',
  publishDate: '2026-11-02',
  tags: [],
  versions: {
    it: { slug: 'solo', title: 'Solo italiano', excerpt: 'Breve.', body: paragraph('Solo') },
  },
};

async function open(
  url: string,
  list: () => Promise<ArticleCollection>,
  language: Language = 'it',
) {
  TestBed.configureTestingModule({
    providers: [provideRouter(routes), { provide: SnapshotArticleSource, useValue: { list } }],
  });
  TestBed.inject(LanguageService).choose(language);
  const harness = await RouterTestingHarness.create(url);
  await harness.fixture.whenStable();
  return { harness, host: harness.fixture.nativeElement as HTMLElement };
}

const snapshot = (articles: Article[]) => () =>
  Promise.resolve({ origin: 'snapshot' as const, savedAt: '2026-12-20T08:00:00Z', articles });

function pageTitle() {
  let route = TestBed.inject(Router).routerState.snapshot.root;
  while (route.firstChild) route = route.firstChild;
  return readPageTitle(route.data);
}

describe('blog list', () => {
  it('lists articles newest first, linking to their slug, with the saved-on notice', async () => {
    const { host } = await open('/', snapshot([bilingual, italianOnly]));

    expect(host.querySelector('h1')?.textContent.trim()).toBe('Blog');
    expect(
      [...host.querySelectorAll('article h3 a')].map((link) => link.getAttribute('href')),
    ).toEqual(['/segnali', '/solo']);
    expect(host.querySelector('[role="status"]')?.textContent).toContain(
      'Stai vedendo gli ultimi articoli salvati il 20 dicembre 2026',
    );
    expect(host.textContent).toContain('Angular');
  });

  it('shows an untranslated article in Italian, labelled and marked as Italian', async () => {
    const { host } = await open('/', snapshot([bilingual, italianOnly]), 'en');

    const cards = [...host.querySelectorAll('article')];
    expect(cards[0]?.textContent).toContain('Signals');
    expect(cards[1]?.textContent).toContain('Only available in Italian');
    expect(cards[1]?.closest('[lang]')?.getAttribute('lang')).toBe('it');
  });

  it('says there are no articles yet when the list is empty', async () => {
    const { host } = await open('/', snapshot([]));

    expect(host.textContent).toContain('Nessun articolo ancora.');
  });

  it('points to projects and contacts when no articles can be loaded', async () => {
    const { host } = await open('/', () => Promise.reject(new Error('down')));
    await vi.waitFor(() => {
      expect(host.textContent).toContain('Articoli non disponibili');
    });

    expect(host.querySelector('a[href="/projects"]')).not.toBeNull();
  });
});

describe('blog article', () => {
  it("shows the article in its slug's language, marked when it differs from the interface", async () => {
    const { host } = await open('/signals', snapshot([bilingual]));

    expect(host.querySelector('h1')?.textContent.trim()).toBe('Signals');
    expect(host.querySelector('article')?.getAttribute('lang')).toBe('en');
    expect(host.textContent).toContain('Body EN');
    expect(pageTitle()).toEqual({ it: 'Signals', en: 'Signals' });
  });

  it('moves to the translated slug when the reader switches language', async () => {
    const { harness } = await open('/segnali', snapshot([bilingual]));

    TestBed.inject(LanguageService).choose('en');
    await harness.fixture.whenStable();

    await vi.waitFor(() => {
      expect(TestBed.inject(Router).url).toBe('/signals');
    });
  });

  it('stays and says so when there is no translation', async () => {
    const { harness, host } = await open('/solo', snapshot([italianOnly]));

    TestBed.inject(LanguageService).choose('en');
    await harness.fixture.whenStable();

    expect(TestBed.inject(Router).url).toBe('/solo');
    expect(host.textContent).toContain('Only available in Italian.');
  });

  it('shows not found, with its title, for an unknown slug', async () => {
    const { host } = await open('/missing', snapshot([bilingual]));

    expect(host.querySelector('h1')?.textContent.trim()).toBe('Articolo non trovato');
    expect(pageTitle()).toEqual({ it: 'Articolo non trovato', en: 'Article not found' });
  });
});
