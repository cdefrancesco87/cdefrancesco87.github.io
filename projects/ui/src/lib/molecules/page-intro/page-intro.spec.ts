import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PageIntro } from './page-intro';

@Component({
  imports: [PageIntro],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ui-page-intro title="Not found" lead="It moved." />`,
})
class Host {}

describe('PageIntro', () => {
  it('renders the page heading and its lead paragraph', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('header h1')?.textContent.trim()).toBe('Not found');
    expect(host.querySelector('header p')?.textContent.trim()).toBe('It moved.');
  });
});
