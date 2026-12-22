import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RichText } from './rich-text';
import type { RichTextBlock } from './rich-text-nodes';

@Component({
  imports: [RichText],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ui-rich-text [blocks]="blocks" newTabLabel="new tab" />`,
})
class Host {
  blocks: readonly RichTextBlock[] = [];
}

async function render(blocks: readonly RichTextBlock[]) {
  const fixture = TestBed.createComponent(Host);
  fixture.componentInstance.blocks = blocks;
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
}

describe('RichText', () => {
  it('renders headings, paragraphs and emphasis with semantic elements', async () => {
    const host = await render([
      { kind: 'heading', level: 2, inlines: [{ kind: 'text', text: 'Why signals' }] },
      {
        kind: 'paragraph',
        inlines: [
          { kind: 'text', text: 'Use ' },
          { kind: 'text', text: 'computed', code: true },
          { kind: 'text', text: ' wisely', bold: true, italic: true },
        ],
      },
      { kind: 'heading', level: 3, inlines: [{ kind: 'text', text: 'Details' }] },
    ]);

    expect(host.querySelector('h2')?.textContent).toBe('Why signals');
    expect(host.querySelector('h3')?.textContent).toBe('Details');
    expect(host.querySelector('p code')?.textContent).toBe('computed');
    expect(host.querySelector('p strong em')?.textContent).toBe(' wisely');
  });

  it('adds no space between adjacent spans', async () => {
    const host = await render([
      {
        kind: 'paragraph',
        inlines: [
          { kind: 'text', text: 'comput' },
          { kind: 'text', text: 'ed', bold: true },
          { kind: 'link', href: 'https://a.dev', spans: [{ kind: 'text', text: '!' }] },
        ],
      },
    ]);

    expect(host.querySelector('p')?.textContent).toBe('computed! (new tab)');
  });

  it('renders text as text, never as markup', async () => {
    const host = await render([
      { kind: 'paragraph', inlines: [{ kind: 'text', text: '<img src=x onerror=alert(1)>' }] },
    ]);

    expect(host.querySelector('img')).toBeNull();
    expect(host.querySelector('p')?.textContent).toBe('<img src=x onerror=alert(1)>');
  });

  it('renders nested lists, quotes, rules and images', async () => {
    const host = await render([
      {
        kind: 'list',
        ordered: true,
        items: [
          [{ kind: 'paragraph', inlines: [{ kind: 'text', text: 'one' }] }],
          [
            {
              kind: 'list',
              ordered: false,
              items: [[{ kind: 'paragraph', inlines: [{ kind: 'text', text: 'nested' }] }]],
            },
          ],
        ],
      },
      {
        kind: 'quote',
        blocks: [{ kind: 'paragraph', inlines: [{ kind: 'text', text: 'quoted' }] }],
      },
      { kind: 'rule' },
      { kind: 'image', src: '/cover.jpg', alt: 'A chart', width: 800, height: 400 },
    ]);

    expect(host.querySelectorAll('ol > li')).toHaveLength(2);
    expect(host.querySelector('ol ul li')?.textContent).toContain('nested');
    expect(host.querySelector('blockquote')?.textContent).toContain('quoted');
    expect(host.querySelector('hr')).not.toBeNull();
    const image = host.querySelector('img');
    expect(image?.getAttribute('alt')).toBe('A chart');
    expect(image?.getAttribute('loading')).toBe('lazy');
    expect(image?.getAttribute('width')).toBe('800');
  });

  it('opens links in a new tab safely', async () => {
    const host = await render([
      {
        kind: 'paragraph',
        inlines: [
          { kind: 'link', href: 'https://angular.dev', spans: [{ kind: 'text', text: 'docs' }] },
        ],
      },
    ]);
    const link = host.querySelector('a');

    expect(link?.getAttribute('href')).toBe('https://angular.dev');
    expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
    expect(link?.textContent).toContain('docs');
    expect(link?.querySelector('.sr-only')?.textContent).toContain('new tab');
  });
});
