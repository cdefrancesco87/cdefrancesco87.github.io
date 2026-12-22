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
});
