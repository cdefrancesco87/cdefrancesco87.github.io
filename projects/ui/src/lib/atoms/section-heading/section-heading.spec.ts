import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SectionHeading } from './section-heading';

@Component({
  imports: [SectionHeading],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ui-section-heading number="02" headingId="skills">Competenze</ui-section-heading>`,
})
class Host {}

describe('SectionHeading', () => {
  it('renders a level-2 heading with its number, linkable by id', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const heading = (fixture.nativeElement as HTMLElement).querySelector('h2');

    expect(heading?.id).toBe('skills');
    expect(heading?.textContent).toContain('Competenze');
    expect(heading?.textContent).toContain('02');
  });
});
