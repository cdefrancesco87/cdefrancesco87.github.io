import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CollapsibleNav } from './collapsible-nav';

@Component({
  imports: [CollapsibleNav],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ui-collapsible-nav openLabel="Menu" closeLabel="Chiudi">
      <nav aria-label="Main"><a href="#one">One</a></nav>
    </ui-collapsible-nav>
    <button id="outside" type="button">outside</button>
  `,
})
class Host {}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const host = fixture.nativeElement as HTMLElement;
  const toggle = () => host.querySelector<HTMLButtonElement>('ui-collapsible-nav button');
  const panel = () => host.querySelector<HTMLElement>('[data-panel]');
  const settle = () => fixture.whenStable();
  return { host, toggle, panel, settle };
}

describe('CollapsibleNav', () => {
  it('starts closed, with a button that controls the panel', async () => {
    const { toggle, panel } = await render();

    expect(toggle()?.getAttribute('aria-expanded')).toBe('false');
    expect(toggle()?.getAttribute('aria-controls')).toBe(panel()?.id);
    expect(toggle()?.textContent).toContain('Menu');
    expect(panel()?.classList).toContain('hidden');
  });

  it('opens and closes with the button, renaming it', async () => {
    const { toggle, panel, settle } = await render();

    toggle()?.click();
    await settle();
    expect(toggle()?.getAttribute('aria-expanded')).toBe('true');
    expect(toggle()?.textContent).toContain('Chiudi');
    expect(panel()?.classList).not.toContain('hidden');

    toggle()?.click();
    await settle();
    expect(toggle()?.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes when a link in it is chosen', async () => {
    const { host, toggle, settle } = await render();
    toggle()?.click();
    await settle();

    host.querySelector<HTMLAnchorElement>('nav a')?.click();
    await settle();

    expect(toggle()?.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes on Escape and gives focus back to the button', async () => {
    const { toggle, settle } = await render();
    toggle()?.click();
    await settle();

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    await settle();

    expect(toggle()?.getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggle());
  });

  it('closes on a click outside it', async () => {
    const { host, toggle, settle } = await render();
    toggle()?.click();
    await settle();

    host.querySelector<HTMLButtonElement>('#outside')?.click();
    await settle();

    expect(toggle()?.getAttribute('aria-expanded')).toBe('false');
  });
});
