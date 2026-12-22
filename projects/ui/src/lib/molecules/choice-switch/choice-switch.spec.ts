import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ChoiceSwitch, type ChoiceOption } from './choice-switch';

@Component({
  imports: [ChoiceSwitch],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<ui-choice-switch label="Theme" [options]="options" [(value)]="value" />`,
})
class Host {
  readonly options: ChoiceOption<string>[] = [
    { value: 'light', label: 'Light' },
    { value: 'dark', label: 'Dark' },
  ];
  readonly value = signal('light');
}

async function render() {
  const fixture = TestBed.createComponent(Host);
  await fixture.whenStable();
  const host = fixture.nativeElement as HTMLElement;
  const button = (name: string) =>
    [...host.querySelectorAll<HTMLElement>('[role="button"]')].find(
      (element) => element.textContent.trim() === name,
    );
  return { fixture, host, button };
}

describe('ChoiceSwitch', () => {
  it('exposes the options as a labelled group of toggle buttons', async () => {
    const { host, button } = await render();

    const group = host.querySelector('[role="group"]');
    const labelId = group?.getAttribute('aria-labelledby') ?? 'missing';
    expect(host.querySelector(`#${labelId}`)?.textContent.trim()).toBe('Theme');
    expect(button('Light')?.getAttribute('aria-pressed')).toBe('true');
    expect(button('Dark')?.getAttribute('aria-pressed')).toBe('false');
  });

  it('updates the bound value when another option is chosen', async () => {
    const { fixture, button } = await render();

    button('Dark')?.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.value()).toBe('dark');
    expect(button('Dark')?.getAttribute('aria-pressed')).toBe('true');
  });

  it('keeps a choice when the selected option is clicked again', async () => {
    const { fixture, button } = await render();

    button('Light')?.click();
    await fixture.whenStable();

    expect(fixture.componentInstance.value()).toBe('light');
  });
});
