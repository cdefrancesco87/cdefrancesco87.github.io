import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LanguageService } from '@portfolio/core';
import { ARCADE_URL } from '../../data/site-features';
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

    const links = [...host.querySelectorAll('nav a')];
    expect(links.map((link) => link.getAttribute('href'))).toEqual(['/about', '/blog', ARCADE_URL]);
    expect(links.map((link) => link.querySelector('span')?.textContent.trim())).toEqual([
      '01',
      '02',
      '03',
    ]);
    expect(links[0]?.textContent).toContain('Chi sono');
    expect(links[2]?.textContent).toContain('Natale Arcade');
    expect(links[2]?.getAttribute('target')).toBe('_blank');
    expect(links[2]?.textContent).toContain('si apre in una nuova scheda');
  });

  it('follows the language switch', async () => {
    const { fixture, host } = await render();

    TestBed.inject(LanguageService).choose('en');
    await fixture.whenStable();

    expect(host.querySelector('nav a')?.textContent).toContain('About');
  });
});
