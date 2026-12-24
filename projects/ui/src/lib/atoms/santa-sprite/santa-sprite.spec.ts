import { TestBed } from '@angular/core/testing';
import { SantaSprite } from './santa-sprite';

describe('SantaSprite', () => {
  it('draws a pixel-art santa, hidden from screen readers', async () => {
    const fixture = TestBed.createComponent(SantaSprite);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.getAttribute('aria-hidden')).toBe('true');
    expect(host.querySelector('svg')?.getAttribute('shape-rendering')).toBe('crispEdges');
    expect(host.querySelector('svg [data-waving-arm]')).not.toBeNull();
  });
});
