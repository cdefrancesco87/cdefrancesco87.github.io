import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TagList } from './tag-list';

@Component({
  imports: [TagList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ui-tag-list label="Tecnologie" [tags]="['Angular 17–21', 'TypeScript']" />`,
})
class Host {}

describe('TagList', () => {
  it('lists every tag in a labelled list', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const list = (fixture.nativeElement as HTMLElement).querySelector('ul');

    expect(list?.getAttribute('aria-label')).toBe('Tecnologie');
    expect(
      [...(list?.querySelectorAll('li') ?? [])].map((item) => item.textContent.trim()),
    ).toEqual(['Angular 17–21', 'TypeScript']);
  });
});
