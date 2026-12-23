import { TestBed } from '@angular/core/testing';
import { LanguageService } from '@portfolio/core';
import { AboutPage } from './about-page';

async function render() {
  const fixture = TestBed.createComponent(AboutPage);
  await fixture.whenStable();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

describe('AboutPage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('shows the profile under an "About" heading', async () => {
    const { host } = await render();

    expect(host.querySelector('h1')?.textContent.trim()).toBe('Chi sono');
    expect(host.textContent).toContain('10 anni di esperienza');
  });

  it('follows the language switch', async () => {
    const { fixture, host } = await render();

    TestBed.inject(LanguageService).choose('en');
    await fixture.whenStable();

    expect(host.querySelector('h1')?.textContent.trim()).toBe('About');
    expect(host.textContent).toContain('10 years of experience');
  });

  it('lists every role, most recent first, with its period and technologies', async () => {
    const { host } = await render();
    const roles = [...host.querySelectorAll('section[aria-labelledby="experience"] h3')];

    expect(roles).toHaveLength(5);
    expect(roles[0]?.textContent).toContain('Geckosoft');
    expect(host.textContent).toContain('Nov 2024 – Ago 2026');
    expect(
      host.querySelector('section[aria-labelledby="experience"] ul[aria-label="Tecnologie"]')
        ?.textContent,
    ).toContain('Angular 17–21');
  });

  it('never names a client', async () => {
    const { host } = await render();

    expect(host.textContent.toLowerCase()).not.toContain('rivelum');
    expect(host.textContent.toLowerCase()).not.toContain('phacelia');
  });

  it('groups skills by category from the technology catalogue, without old stacks', async () => {
    const { host } = await render();
    const skills = host.querySelector('section[aria-labelledby="skills"]');

    expect(skills?.querySelectorAll('h3').length).toBe(7);
    expect(skills?.textContent).toContain('Angular Signals');
    expect(skills?.textContent).not.toContain('Joomla');
  });

  it('offers email and profiles from the person data', async () => {
    const { host } = await render();
    const hrefs = [...host.querySelectorAll('section[aria-labelledby="contacts"] a')].map((link) =>
      link.getAttribute('href'),
    );

    expect(hrefs).toEqual([
      'mailto:c.defrancesco@live.it',
      'https://www.linkedin.com/in/claudio-de-francesco-63a56a2a',
      'https://github.com/cdefrancesco87',
    ]);
  });

  it('shows the education', async () => {
    const { host } = await render();

    expect(host.querySelector('section[aria-labelledby="education"]')?.textContent).toContain(
      'Università di Pisa',
    );
  });
});
