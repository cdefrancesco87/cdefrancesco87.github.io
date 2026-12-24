import { TestBed } from '@angular/core/testing';
import { Snowfall } from './snowfall';

async function render(count?: number) {
  const fixture = TestBed.createComponent(Snowfall);
  if (count !== undefined) fixture.componentRef.setInput('count', count);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('Snowfall', () => {
  it('is decoration only: hidden from screen readers', async () => {
    const host = await render();

    expect(host.getAttribute('aria-hidden')).toBe('true');
  });

  it('draws the number of flakes asked for, 48 by default', async () => {
    expect((await render()).querySelectorAll('[data-flake]')).toHaveLength(48);
    expect((await render(10)).querySelectorAll('[data-flake]')).toHaveLength(10);
  });

  // Prerendered HTML and the app must draw the same flakes, or hydration fails.
  it('draws the same flakes every time', async () => {
    const styles = async () =>
      [...(await render(12)).querySelectorAll('[data-flake]')].map((flake) =>
        flake.getAttribute('style'),
      );

    expect(await styles()).toEqual(await styles());
    expect(new Set(await styles()).size).toBe(12);
  });
});
