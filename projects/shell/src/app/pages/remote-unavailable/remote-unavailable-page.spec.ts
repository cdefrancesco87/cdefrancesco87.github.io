import { TestBed } from '@angular/core/testing';
import { RELOAD_PAGE, RemoteUnavailablePage } from './remote-unavailable-page';

describe('RemoteUnavailablePage', () => {
  it('explains the failure and reloads the page on retry', async () => {
    const reload = vi.fn();
    TestBed.configureTestingModule({
      imports: [RemoteUnavailablePage],
      providers: [{ provide: RELOAD_PAGE, useValue: reload }],
    });
    const fixture = TestBed.createComponent(RemoteUnavailablePage);
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;

    expect(host.querySelector('h1')?.textContent.trim()).toBe('Sezione non disponibile');
    [...host.querySelectorAll('button')]
      .find((button) => button.textContent.trim() === 'Riprova')
      ?.click();

    expect(reload).toHaveBeenCalledOnce();
  });
});
