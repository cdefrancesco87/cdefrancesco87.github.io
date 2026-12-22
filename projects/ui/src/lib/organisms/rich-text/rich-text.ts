import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import type { RichTextBlock } from './rich-text-nodes';

/**
 * Renders rich text from the closed node set in rich-text-nodes.ts. Every
 * value is interpolated, so text can never become markup: no innerHTML, no
 * bypassSecurityTrustHtml.
 */
@Component({
  selector: 'ui-rich-text',
  imports: [NgTemplateOutlet],
  templateUrl: './rich-text.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RichText {
  readonly blocks = input.required<readonly RichTextBlock[]>();
  /** Screen-reader note for links, which open in a new tab. */
  readonly newTabLabel = input('opens in a new tab');
}
