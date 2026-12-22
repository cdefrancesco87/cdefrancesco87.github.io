import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LinkCard } from './link-card';

@Component({
  imports: [LinkCard],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ui-link-card
      title="Monorepo migration"
      link="/projects/monorepo"
      meta="Nov 2022 – May 2023"
      summary="From a monolith to libraries."
      tagsLabel="Technologies"
      [tags]="['Angular 14–15', 'NgRx']"
    />
  `,
})
class Host {}

describe('LinkCard', () => {
  it('links the title to the page and shows meta, summary and tags', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    const link = host.querySelector('article h3 a');
    expect(link?.textContent.trim()).toBe('Monorepo migration');
    expect(link?.getAttribute('href')).toBe('/projects/monorepo');
    expect(host.textContent).toContain('Nov 2022 – May 2023');
    expect(host.textContent).toContain('From a monolith to libraries.');
    expect(host.querySelector('ul[aria-label="Technologies"]')?.textContent).toContain('NgRx');
  });

  it('leaves out the tag list when there are no tags', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.overrideComponent(Host, {
      set: {
        template: `<ui-link-card title="A" link="/a" summary="B" tagsLabel="T" [tags]="[]" />`,
      },
    });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();

    expect((fixture.nativeElement as HTMLElement).querySelector('ul')).toBeNull();
  });
});
