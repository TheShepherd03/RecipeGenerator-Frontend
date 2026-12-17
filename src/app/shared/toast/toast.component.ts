import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { ToastService } from '../../services/toast.service';

/**
 * Renders the current toast. The live region is always in the page so the
 * message is announced; when the control that caused the toast has vanished
 * (e.g. a removed favourite's heart), focus moves to the toast's action.
 */
@Component({
  selector: 'app-toast',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toast-region" role="status" aria-live="polite">
      @if (toasts.toast(); as toast) {
        <div
          class="toast"
          (mouseenter)="toasts.pause()"
          (mouseleave)="toasts.resume()"
          (focusin)="toasts.pause()"
          (focusout)="toasts.resume()"
        >
          <p class="toast__message">{{ toast.message }}</p>
          @if (toast.actionLabel) {
            <button #action type="button" class="toast__action" (click)="toasts.act()">
              {{ toast.actionLabel }}
            </button>
          }
        </div>
      }
    </div>
  `,
  styles: `
    .toast-region {
      position: fixed;
      left: 50%;
      bottom: 24px;
      z-index: 20;
      width: max-content;
      max-width: calc(100vw - 32px);
      transform: translateX(-50%);
    }
    .toast {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 8px 8px 8px 20px;
      border-radius: 16px;
      background: var(--rg-ink);
      color: #ffffff;
      box-shadow: var(--rg-shadow-toast);
    }
    .toast__message {
      font-size: 15px;
      font-weight: 600;
    }
    .toast__action {
      flex: 0 0 auto;
      min-height: var(--rg-tap);
      padding: 0 16px;
      border: 0;
      border-radius: 10px;
      background: var(--rg-accent);
      color: var(--rg-ink);
      font-weight: 700;
      cursor: pointer;
    }
    .toast__action:hover {
      background: var(--rg-accent-hover);
    }
    .toast__action:focus-visible {
      outline-color: #ffffff;
    }
  `,
})
export class ToastComponent {
  protected readonly toasts = inject(ToastService);
  private readonly action = viewChild<ElementRef<HTMLButtonElement>>('action');

  constructor() {
    afterRenderEffect(() => {
      const button = this.action()?.nativeElement;
      const active = document.activeElement;
      if (button && (!active || active === document.body)) {
        button.focus();
      }
    });
  }
}
