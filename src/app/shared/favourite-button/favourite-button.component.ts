import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RecipeSummary } from '../../models/recipe.model';
import { FavouritesService } from '../../services/favourites.service';

/**
 * Saves a recipe to, or removes it from, favourites. The button names the
 * action it will take, and a polite live region announces the result.
 */
@Component({
  selector: 'app-favourite-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="btn favourite-button"
      [class.favourite-button--on]="saved()"
      (click)="toggle()"
    >
      <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width="20" height="20">
        <path
          d="M12 20.6l-1.3-1.2C5.6 14.8 2.5 12 2.5 8.6 2.5 5.8 4.7 3.6 7.4 3.6c1.6 0 3.1.7 4.1 1.9 1-1.2 2.5-1.9 4.1-1.9 2.7 0 4.9 2.2 4.9 5 0 3.4-3.1 6.2-8.2 10.8L12 20.6z"
          [attr.fill]="saved() ? 'currentColor' : 'none'"
          stroke="currentColor"
          stroke-width="2"
          stroke-linejoin="round"
        />
      </svg>
      {{ saved() ? 'Remove from favourites' : 'Save to favourites' }}
    </button>
    <span class="visually-hidden" role="status">{{ announcement() }}</span>
  `,
  styles: `
    .favourite-button {
      border: 2px solid var(--color-primary);
      background: var(--color-surface);
      color: var(--color-primary);
    }
    .favourite-button:hover {
      background: var(--color-accent-bg);
    }
    .favourite-button--on,
    .favourite-button--on:hover {
      background: var(--color-primary);
      color: var(--color-on-primary);
    }
  `,
})
export class FavouriteButtonComponent {
  private readonly favourites = inject(FavouritesService);

  readonly recipe = input.required<RecipeSummary>();
  readonly saved = computed(() => this.favourites.isFavourite(this.recipe().id));
  protected readonly announcement = signal('');

  toggle(): void {
    const recipe = this.recipe();
    const saved = this.favourites.toggle(recipe);
    this.announcement.set(
      saved ? `${recipe.name} saved to favourites` : `${recipe.name} removed from favourites`,
    );
  }
}
