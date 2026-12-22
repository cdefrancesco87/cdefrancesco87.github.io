import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RemoteFallback } from './remote-fallback';

@Component({
  imports: [RemoteFallback],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ui-remote-fallback
      title="Section unavailable"
      message="This section could not be loaded."
      retryLabel="Try again"
      (retry)="retries.set(retries() + 1)"
    />
  `,
})
class Host {
  readonly retries = signal(0);
}

describe('RemoteFallback', () => {
  it('explains the failure with a heading and a message', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('h1')?.textContent.trim()).toBe('Section unavailable');
    expect(host.textContent).toContain('This section could not be loaded.');
  });

  it('asks for a retry when the visitor presses the retry button', async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    [...host.querySelectorAll('button')]
      .find((button) => button.textContent.trim() === 'Try again')
      ?.click();

    expect(fixture.componentInstance.retries()).toBe(1);
  });
});
