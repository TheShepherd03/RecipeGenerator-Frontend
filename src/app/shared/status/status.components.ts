import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { IllustrationComponent } from '../empty-state/illustration.component';
import { IconComponent } from '../icon/icon.component';

/** Polite "loading" status with a spinner. */
@Component({
  selector: 'app-loading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="status-line" role="status">
      <span class="spinner" aria-hidden="true"></span>
      {{ label() }}
    </p>
  `,
})
export class LoadingComponent {
  readonly label = input('Loading…');
}

/**
 * Error panel: a headline that says what happened, the reason, "Try again",
 * and room for one more action (projected content).
 */
@Component({
  selector: 'app-error-state',
  imports: [IconComponent, IllustrationComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="error" [class.error--illustrated]="illustrated()" role="alert">
      @if (illustrated()) {
        <app-illustration name="offline" />
      }
      <div class="error__body">
        <p class="error__title">{{ title() }}</p>
        <p class="error__text">{{ message() }}</p>
        <div class="button-row">
          @if (retryable()) {
            <button type="button" class="btn btn--primary btn--sm" (click)="retry.emit()">
              <app-icon name="refresh" [size]="18" />
              Try again
            </button>
          }
          <ng-content />
        </div>
      </div>
    </div>
  `,
  styles: `
    .error {
      display: flex;
      flex-wrap: wrap;
      gap: var(--rg-space-6);
      align-items: flex-start;
      padding: var(--rg-space-5) var(--rg-space-6);
      border-radius: var(--rg-radius-tile);
      background: var(--rg-danger-tint);
      color: var(--rg-danger-tint-ink);
    }
    .error--illustrated {
      padding: var(--rg-space-8);
    }
    .error__body {
      flex: 1 1 280px;
      display: grid;
      gap: 6px;
      justify-items: start;
    }
    .error__title {
      font-family: var(--rg-font-display);
      font-size: 20px;
      font-weight: 700;
      color: var(--rg-danger-tint-ink);
    }
    .error__text {
      font-size: 15px;
      line-height: 1.5;
    }
    .button-row {
      margin-top: var(--rg-space-2);
    }
    @media (max-width: 600px) {
      .button-row,
      .button-row .btn {
        width: 100%;
      }
    }
  `,
})
export class ErrorStateComponent {
  readonly title = input("We couldn't load recipes");
  readonly message = input.required<string>();
  readonly retryable = input(true);
  /** Show the "offline" illustration (full-page errors). */
  readonly illustrated = input(false);
  readonly retry = output();
}
