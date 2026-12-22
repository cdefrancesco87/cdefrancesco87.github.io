import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LinkList, type ListLink } from './link-list';

@Component({
  imports: [LinkList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ui-link-list label="Contatti" [links]="links" />`,
})
class Host {
  readonly links: ListLink[] = [
    { label: 'Email', href: 'mailto:ada@example.com' },
    { label: 'GitHub', href: 'https://github.com/ada', external: true },
  ];
}

async function links() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const host = fixture.nativeElement as HTMLElement;
  return { host, anchors: [...host.querySelectorAll('a')] };
}

describe('LinkList', () => {
  it('renders each link in a labelled list', async () => {
    const { host, anchors } = await links();

    expect(host.querySelector('ul')?.getAttribute('aria-label')).toBe('Contatti');
    expect(anchors.map((anchor) => anchor.getAttribute('href'))).toEqual([
      'mailto:ada@example.com',
      'https://github.com/ada',
    ]);
  });

  it('opens external links in a new tab safely and says so to screen readers', async () => {
    const { anchors } = await links();
    const [email, github] = anchors;

    expect(email.getAttribute('target')).toBeNull();
    expect(github.getAttribute('target')).toBe('_blank');
    expect(github.getAttribute('rel')).toBe('noopener noreferrer');
    expect(github.querySelector('.sr-only')).not.toBeNull();
  });
});
