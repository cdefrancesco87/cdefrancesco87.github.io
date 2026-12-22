import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TimelineEntry } from './timeline-entry';

@Component({
  imports: [TimelineEntry],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ui-timeline-entry
      title="Frontend Developer"
      organisation="Acme"
      period="2022 – 2023"
      summary="SaaS platform."
      [highlights]="['Migrated 2 modules.', 'Built a component library.']"
      tagsLabel="Technologies"
      [tags]="['Angular 14–15', 'RxJS']"
    />
  `,
})
class Host {}

describe('TimelineEntry', () => {
  it('shows role, organisation, period, summary, highlights and technologies', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('h3')?.textContent).toContain('Frontend Developer');
    expect(host.querySelector('h3')?.textContent).toContain('Acme');
    expect(host.textContent).toContain('2022 – 2023');
    expect(host.textContent).toContain('SaaS platform.');
    expect(host.querySelectorAll('article > ul > li')).toHaveLength(2);
    expect(host.querySelector('ul[aria-label="Technologies"]')?.textContent).toContain('RxJS');
  });
});
