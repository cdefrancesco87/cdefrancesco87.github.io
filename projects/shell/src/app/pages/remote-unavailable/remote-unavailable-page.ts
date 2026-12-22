import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  InjectionToken,
  inject,
} from '@angular/core';
import { LanguageService } from '@portfolio/core';
import { RemoteFallback } from '@portfolio/ui';
import { SHELL_TEXTS } from '../../content/shell-texts';

/**
 * Reloads the page. A full reload is the reliable retry for a remote: it
 * re-runs federation initialisation and bypasses the module cache, which
 * keeps a failed import for the rest of the page's life.
 */
export const RELOAD_PAGE = new InjectionToken<() => void>('RELOAD_PAGE', {
  factory: () => {
    const location = inject(DOCUMENT).location;
    return () => {
      location.reload();
    };
  },
});

/** Shown in place of a section whose remote could not be loaded. */
@Component({
  selector: 'app-remote-unavailable-page',
  imports: [RemoteFallback],
  template: `
    <ui-remote-fallback
      [title]="texts.remoteUnavailableTitle[language()]"
      [message]="texts.remoteUnavailableMessage[language()]"
      [retryLabel]="texts.retry[language()]"
      (retry)="reload()"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RemoteUnavailablePage {
  protected readonly texts = SHELL_TEXTS;
  protected readonly language = inject(LanguageService).language;
  protected readonly reload = inject(RELOAD_PAGE);
}
