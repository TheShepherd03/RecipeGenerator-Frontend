import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type IllustrationName = 'bowl' | 'bowl-heart' | 'offline';

/** 96px line illustrations for empty, no-result and error states. */
@Component({
  selector: 'app-illustration',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 96 96" focusable="false">
      @switch (name()) {
        @case ('bowl') {
          <circle cx="48" cy="48" r="46" fill="#FCE6DA" />
          <path d="M22 46h52a26 26 0 0 1-52 0z" fill="#FFFFFF" stroke="#B8401A" stroke-width="3.5" stroke-linejoin="round" />
          <path d="M18 46h60" stroke="#B8401A" stroke-width="3.5" stroke-linecap="round" />
          <path d="M42 36c0-3 3-3 3-6M52 36c0-3 3-3 3-6" fill="none" stroke="#2F6A4A" stroke-width="3" stroke-linecap="round" />
        }
        @case ('bowl-heart') {
          <circle cx="48" cy="48" r="46" fill="#FCE6DA" />
          <path d="M22 50h52a26 26 0 0 1-52 0z" fill="#FFFFFF" stroke="#B8401A" stroke-width="3.5" stroke-linejoin="round" />
          <path d="M18 50h60" stroke="#B8401A" stroke-width="3.5" stroke-linecap="round" />
          <path d="M48 42c-2-3-8-3-8 1 0 3 4 5 8 8 4-3 8-5 8-8 0-4-6-4-8-1z" fill="#F4B740" stroke="#B8401A" stroke-width="2.5" />
          <path d="M39 28c0-3 3-3 3-6M57 28c0-3 3-3 3-6" fill="none" stroke="#2F6A4A" stroke-width="3" stroke-linecap="round" />
        }
        @case ('offline') {
          <circle cx="48" cy="48" r="46" fill="#FDE8E6" />
          <path d="M30 40a26 26 0 0 1 36 0M36 47a17 17 0 0 1 24 0M42 54a8 8 0 0 1 12 0" fill="none" stroke="#B42318" stroke-width="3.5" stroke-linecap="round" />
          <circle cx="48" cy="61" r="3" fill="#B42318" />
          <path d="M30 30l36 36" stroke="#B42318" stroke-width="3.5" stroke-linecap="round" />
        }
      }
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
    }
  `,
})
export class IllustrationComponent {
  readonly name = input.required<IllustrationName>();
  readonly size = input(96);
}
