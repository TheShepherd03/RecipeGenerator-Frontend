import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { IconComponent } from '../icon/icon.component';

let nextId = 0;

/** A single search box for dish names (header, 404 page). */
@Component({
  selector: 'app-quick-search',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <form class="quick" [class.quick--compact]="compact()" role="search" [attr.aria-label]="label()" (submit)="submit($event)">
      <label class="visually-hidden" [for]="id">{{ label() }}</label>
      <div class="field">
        <app-icon class="field__icon" name="search" [size]="compact() ? 18 : 20" />
        <input
          class="input"
          type="search"
          [id]="id"
          maxlength="100"
          autocomplete="off"
          enterkeyhint="search"
          [placeholder]="placeholder()"
          [value]="text()"
          (input)="text.set($any($event.target).value)"
        />
      </div>
      @if (!compact()) {
        <button type="submit" class="btn btn--primary">Search</button>
      }
    </form>
  `,
  styles: `
    .quick {
      display: flex;
      gap: var(--rg-space-2);
    }
    .quick--compact .input {
      min-height: var(--rg-tap);
      padding-left: 42px;
      border-radius: var(--rg-radius-pill);
      font-size: 16px;
    }
    .quick--compact .field__icon {
      left: 14px;
    }
  `,
})
export class QuickSearchComponent {
  private readonly router = inject(Router);

  readonly label = input('Search recipes by dish name');
  readonly placeholder = input('Search recipes');
  /** Pill-shaped, no button (submit with Enter): used in the header. */
  readonly compact = input(false);

  protected readonly id = `quick-search-${nextId++}`;
  protected readonly text = signal('');

  submit(event: Event): void {
    event.preventDefault();
    const q = this.text().trim();
    void this.router.navigate(['/search'], q ? { queryParams: { q, by: 'name' } } : {});
  }
}
