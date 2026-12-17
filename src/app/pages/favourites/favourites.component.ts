import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavouritesService } from '../../services/favourites.service';
import { RecipeCardComponent } from '../../shared/recipe-card/recipe-card.component';

/** /favourites: recipes saved in this browser. */
@Component({
  selector: 'app-favourites',
  imports: [RouterLink, RecipeCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Favourites</h1>
    @let saved = favourites.favourites();
    @if (saved.length === 0) {
      <div class="empty-state">
        <p>You haven't saved any recipes yet. Open a recipe and choose <strong>Save to favourites</strong>.</p>
        <div class="button-row">
          <a routerLink="/search" class="btn btn--primary">Search recipes</a>
          <a routerLink="/browse" class="btn btn--secondary">Browse</a>
        </div>
      </div>
    } @else {
      <p class="muted">
        {{ saved.length }} saved {{ saved.length === 1 ? 'recipe' : 'recipes' }}, stored in this browser only.
      </p>
      <ul class="card-grid" role="list">
        @for (recipe of saved; track recipe.id) {
          <li>
            <app-recipe-card [recipe]="recipe">
              <button type="button" class="btn btn--ghost remove" (click)="favourites.remove(recipe.id)">
                Remove<span class="visually-hidden"> {{ recipe.name }} from favourites</span>
              </button>
            </app-recipe-card>
          </li>
        }
      </ul>
    }
  `,
  styles: `
    .remove {
      margin: 0 var(--space-3) var(--space-3);
    }
  `,
})
export class FavouritesComponent {
  protected readonly favourites = inject(FavouritesService);
}
