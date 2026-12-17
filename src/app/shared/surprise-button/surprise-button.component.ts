import { ChangeDetectionStrategy, Component, DestroyRef, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { toUserMessage } from '../../core/http-error';
import { RecipeApiService } from '../../services/recipe-api.service';
import { IconComponent } from '../icon/icon.component';

/** Saffron "Surprise me": opens a random recipe. */
@Component({
  selector: 'app-surprise-button',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="btn btn--surprise"
      [attr.aria-disabled]="picking() || null"
      (click)="surprise()"
    >
      @if (picking()) {
        <span class="spinner spinner--ink" aria-hidden="true"></span>
        Picking a recipe…
      } @else {
        <app-icon name="shuffle" [strokeWidth]="2.2" />
        <span
          >{{ label() }}@if (phoneSuffix()) {<span class="phone-suffix">{{ phoneSuffix() }}</span>}</span
        >
      }
    </button>
    @if (error(); as message) {
      <p class="field-hint" role="alert">{{ message }}</p>
    }
  `,
  styles: `
    :host {
      display: inline-grid;
      gap: 4px;
    }
    .phone-suffix {
      display: none;
    }
    @media (max-width: 600px) {
      :host(.block-on-phone) {
        display: block;
        width: 100%;
      }
      :host(.block-on-phone) .btn {
        width: 100%;
        padding: 0 14px;
        font-size: 15px;
      }
      .phone-suffix {
        display: inline;
      }
    }
    .spinner--ink {
      border-color: rgba(36, 26, 20, 0.25);
      border-top-color: var(--rg-ink);
    }
  `,
})
export class SurpriseButtonComponent {
  private readonly api = inject(RecipeApiService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);

  readonly label = input('Surprise me');
  /** Extra words shown on phones, where the button is full width. */
  readonly phoneSuffix = input('');
  readonly picking = signal(false);
  readonly error = signal<string | null>(null);

  surprise(): void {
    if (this.picking()) {
      return;
    }
    this.picking.set(true);
    this.error.set(null);
    this.api
      .random()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (recipe) => void this.router.navigate(['/recipe', recipe.id]),
        error: (error: unknown) => {
          this.picking.set(false);
          this.error.set(toUserMessage(error, "We couldn't pick a random recipe."));
        },
      });
  }
}
