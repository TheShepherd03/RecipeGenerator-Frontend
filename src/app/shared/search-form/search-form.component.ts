import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { SearchMode } from '../../models/recipe.model';

let nextId = 0;

/**
 * Search box with a "recipe name / main ingredient" toggle. Submitting
 * navigates to /search?q=…&by=…, so the query always lives in the URL.
 */
@Component({
  selector: 'app-search-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="search-form" role="search" [attr.aria-label]="formLabel()" (submit)="submit($event)" novalidate>
      <fieldset class="segmented">
        <legend class="segmented__legend">Search by</legend>
        @for (option of options; track option.value) {
          <label class="segmented__option">
            <input
              type="radio"
              [name]="id + '-by'"
              [value]="option.value"
              [checked]="mode() === option.value"
              (change)="changeMode(option.value)"
            />
            <span>{{ option.label }}</span>
          </label>
        }
      </fieldset>

      <label class="search-form__label" [for]="id + '-q'">
        {{ mode() === 'name' ? 'Recipe to search for' : 'Ingredient to search for' }}
      </label>
      <div class="search-form__row">
        <input
          #input
          class="input"
          type="search"
          [id]="id + '-q'"
          name="q"
          maxlength="100"
          autocomplete="off"
          enterkeyhint="search"
          [placeholder]="mode() === 'name' ? 'e.g. lasagne' : 'e.g. chicken'"
          [value]="text()"
          [attr.aria-invalid]="showError() || null"
          [attr.aria-describedby]="showError() ? id + '-error' : null"
          (input)="onInput($event)"
        />
        <button type="submit" class="btn btn--primary">Search</button>
      </div>
      @if (showError()) {
        <p class="field-error" [id]="id + '-error'">Type something to search for.</p>
      }
    </form>
  `,
  styles: `
    .search-form {
      display: grid;
      gap: var(--space-2);
    }
    .search-form__label {
      font-weight: 600;
      margin-top: var(--space-2);
    }
    .search-form__row {
      display: flex;
      flex-wrap: wrap;
      gap: var(--space-2);
    }
    .search-form__row .input {
      flex: 1 1 12rem;
      min-width: 0;
    }
    .search-form__row .btn {
      flex: 0 0 auto;
    }
  `,
})
export class SearchFormComponent {
  private readonly router = inject(Router);
  private readonly inputRef = viewChild.required<ElementRef<HTMLInputElement>>('input');

  /** Initial values, e.g. from the current URL. */
  readonly query = input('');
  readonly by = input<SearchMode>('name');
  /** Re-run the search straight away when the mode changes (on /search). */
  readonly searchOnModeChange = input(false);
  readonly formLabel = input('Recipes');

  protected readonly id = `search-${nextId++}`;
  protected readonly options: readonly { value: SearchMode; label: string }[] = [
    { value: 'name', label: 'Recipe name' },
    { value: 'ingredient', label: 'Main ingredient' },
  ];

  protected readonly text = linkedSignal(() => this.query());
  protected readonly mode = linkedSignal(() => this.by());
  protected readonly showError = signal(false);

  onInput(event: Event): void {
    this.text.set((event.target as HTMLInputElement).value);
    if (this.text().trim()) {
      this.showError.set(false);
    }
  }

  changeMode(mode: SearchMode): void {
    this.mode.set(mode);
    if (this.searchOnModeChange() && this.text().trim()) {
      this.go();
    }
  }

  submit(event: Event): void {
    event.preventDefault();
    if (!this.text().trim()) {
      this.showError.set(true);
      this.inputRef().nativeElement.focus();
      return;
    }
    this.go();
  }

  private go(): void {
    void this.router.navigate(['/search'], {
      queryParams: { q: this.text().trim(), by: this.mode() },
    });
  }
}
