import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { LanguageService, readPageTitle } from '@portfolio/core';
import { PROJECTS } from '@portfolio/content';
import { routes } from './projects.routes';

async function open(url: string) {
  TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  const harness = await RouterTestingHarness.create(url);
  const host = harness.fixture.nativeElement as HTMLElement;
  return { harness, host };
}

/** Page title of the deepest active route, as the site's title strategy reads it. */
function currentPageTitle() {
  let route = TestBed.inject(Router).routerState.snapshot.root;
  while (route.firstChild) route = route.firstChild;
  return readPageTitle(route.data);
}

describe('projects routes', () => {
  it('gives every project a unique, url-safe slug', () => {
    const slugs = PROJECTS.map((project) => project.slug);

    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('lists every project with a link to its page, work first, then personal', async () => {
    const { host } = await open('/');

    expect(host.querySelector('h1')?.textContent.trim()).toBe('Progetti');
    const headings = [...host.querySelectorAll('h2')].map((heading) => heading.textContent.trim());
    expect(headings).toEqual([
      expect.stringContaining('Lavoro'),
      expect.stringContaining('Progetti personali'),
    ]);
    const hrefs = [...host.querySelectorAll('article a')].map((link) => link.getAttribute('href'));
    expect(hrefs).toEqual(PROJECTS.map((project) => `/${project.slug}`));
  });

  it('shows a project with its highlights, technologies and links', async () => {
    const { host } = await open('/portfolio');

    expect(host.querySelector('h1')?.textContent.trim()).toBe('Questo portfolio');
    expect(host.querySelectorAll('section ul li').length).toBeGreaterThan(0);
    expect(host.querySelector('ul[aria-label="Tecnologie"]')?.textContent).toContain(
      'Native Federation',
    );
    expect(
      host.querySelector('a[href="https://github.com/cdefrancesco87/cdefrancesco87.github.io"]'),
    ).not.toBeNull();
  });

  it('says so, with a way back, when the slug is unknown', async () => {
    const { host } = await open('/no-such-project');

    expect(host.querySelector('h1')?.textContent.trim()).toBe('Progetto non trovato');
    expect(host.querySelector('a[href="/"]')).not.toBeNull();
  });

  it('follows the language switch', async () => {
    const { harness, host } = await open('/portfolio');

    TestBed.inject(LanguageService).choose('en');
    await harness.fixture.whenStable();

    expect(host.querySelector('h1')?.textContent.trim()).toBe('This portfolio');
  });

  it('titles the detail page with the project, or as not found', async () => {
    const { harness } = await open('/portfolio');
    expect(currentPageTitle()).toEqual({ it: 'Questo portfolio', en: 'This portfolio' });
    await harness.navigateByUrl('/missing');
    expect(currentPageTitle()).toEqual({ it: 'Progetto non trovato', en: 'Project not found' });
  });
});
