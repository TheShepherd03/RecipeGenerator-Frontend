import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

/** Polite "loading" status with a spinner. */
@Component({
  selector: 'app-loading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="status" role="status">
      <span class="spinner" aria-hidden="true"></span>
      {{ label() }}
    </p>
  `,
})
export class LoadingComponent {
  readonly label = input('Loading…');
}

/** Error message with an optional "Try again" button. */
@Component({
  selector: 'app-error-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="notice notice--error" role="alert">
      <p>{{ message() }}</p>
      @if (retryable()) {
        <button type="button" class="btn btn--secondary" (click)="retry.emit()">Try again</button>
      }
    </div>
  `,
})
export class ErrorStateComponent {
  readonly message = input.required<string>();
  readonly retryable = input(true);
  readonly retry = output();
}
