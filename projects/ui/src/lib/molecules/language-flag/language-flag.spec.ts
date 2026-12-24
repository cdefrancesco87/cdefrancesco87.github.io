import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LanguageFlag, type FlagLanguage } from './language-flag';

@Component({
  imports: [LanguageFlag],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ui-language-flag
    [target]="target()"
    [label]="label()"
    (pressed)="presses = presses + 1"
  />`,
})
class Host {
  readonly target = signal<FlagLanguage>('en');
  readonly label = signal('Read in English');
  presses = 0;
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const host = fixture.nativeElement as HTMLElement;
  const button = () => host.querySelector<HTMLButtonElement>('button');
  return { fixture, host, button };
}

describe('LanguageFlag', () => {
  it('is a button named, and marked, in the language it switches to', async () => {
    const { button } = await render();

    expect(button()?.getAttribute('type')).toBe('button');
    expect(button()?.getAttribute('aria-label')).toBe('Read in English');
    expect(button()?.getAttribute('lang')).toBe('en');
  });

  it("shows the target language's flag, hidden from screen readers, and the label as a tooltip", async () => {
    const { fixture, host } = await render();

    expect(host.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    expect(host.querySelector('svg')?.getAttribute('data-flag')).toBe('gb');
    expect(host.querySelector('[data-tooltip]')?.textContent.trim()).toBe('Read in English');

    fixture.componentInstance.target.set('it');
    await fixture.whenStable();
    expect(host.querySelector('svg')?.getAttribute('data-flag')).toBe('it');
  });

  it('tells when it is pressed', async () => {
    const { fixture, button } = await render();

    button()?.click();

    expect(fixture.componentInstance.presses).toBe(1);
  });
});
