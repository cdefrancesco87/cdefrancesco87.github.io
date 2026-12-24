import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SiteLayout } from './site-layout';

@Component({
  imports: [SiteLayout],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ui-site-layout skipLinkLabel="Skip to content">
      <nav siteHeader aria-label="Main">nav</nav>
      <p>page</p>
      <p siteFooter>footer</p>
    </ui-site-layout>
  `,
})
class Host {}

describe('SiteLayout', () => {
  it('places header, main content and footer in their landmarks', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('header nav')?.textContent).toBe('nav');
    expect(host.querySelector('main')?.textContent.trim()).toBe('page');
    expect(host.querySelector('footer')?.textContent.trim()).toBe('footer');
  });

  it('carries the christmas decorations, hidden from screen readers', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('ui-snowfall')).not.toBeNull();
    const decorations = [...host.querySelectorAll('[data-decoration]')];
    expect(decorations.map((element) => element.getAttribute('data-decoration'))).toEqual([
      'snow-cap',
      'candy-cane',
      'candy-cane',
    ]);
    for (const decoration of decorations) {
      expect(decoration.getAttribute('aria-hidden')).toBe('true');
    }
  });

  it('slants the stripes of both candy canes the way the frame does', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    // The right cane is the left one mirrored, so its pattern turns the other way to undo the flip.
    const rotations = [...host.querySelectorAll('[data-decoration="candy-cane"] pattern')].map(
      (pattern) => pattern.getAttribute('patternTransform'),
    );
    expect(rotations).toEqual(['rotate(45)', 'rotate(-45)']);
  });

  it('paints the candy canes solid red where the stripes cannot be drawn', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    const paints = [...host.querySelectorAll('[data-decoration="candy-cane"] *')]
      .flatMap((element) => [element.getAttribute('fill'), element.getAttribute('stroke')])
      .filter((paint) => paint?.startsWith('url'));
    expect(paints.length).toBeGreaterThan(0);
    for (const paint of paints)
      expect(paint).toMatch(/^url\(#cane-stripes-(left|right)\) #c8102e$/);
  });

  it('starts with a skip link that targets the main content', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    const skipLink = host.querySelector('a');
    const main = host.querySelector('main');
    expect(skipLink?.textContent.trim()).toBe('Skip to content');
    expect(skipLink?.getAttribute('href')).toBe(`#${main?.id ?? 'missing'}`);
    expect(main?.getAttribute('tabindex')).toBe('-1');
  });

  it('moves focus to the main content when the skip link is used', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    document.body.appendChild(host);

    const event = new MouseEvent('click', { bubbles: true, cancelable: true });
    host.querySelector('a')?.dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(host.querySelector('main'));
    host.remove();
  });
});
