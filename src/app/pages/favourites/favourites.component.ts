import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavouritesService } from '../../services/favourites.service';
import { IllustrationComponent } from '../../shared/empty-state/illustration.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { RecipeGridComponent } from '../../shared/recipe-grid/recipe-grid.component';
import { SurpriseButtonComponent } from '../../shared/surprise-button/surprise-button.component';

/**
 * /favourites: recipes saved in this browser. Tapping a filled heart removes
 * a recipe straight away and offers Undo in a toast.
 */
@Component({
  selector: 'app-favourites',
  imports: [RouterLink, IconComponent, IllustrationComponent, RecipeGridComponent, SurpriseButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap favourites">
      @let saved = favourites.favourites();
      @if (saved.length === 0) {
        <div class="empty favourites__empty">
          <app-illustration name="bowl-heart" [size]="156" />
          <h1 class="empty__title favourites__empty-title">No favourites yet</h1>
          <p class="empty__text">
            Tap the heart on any recipe and it'll wait for you here. Favourites are saved in this browser, so
            there's no account to set up.
          </p>
          <div class="button-row">
            <a routerLink="/search" class="btn btn--primary">Find a recipe</a>
            <app-surprise-button />
          </div>
          <p class="favourites__hint">
            <span class="icon-btn favourites__hint-heart" aria-hidden="true"><app-icon name="heart" [size]="18" /></span>
            Look for this on every recipe card and recipe page
          </p>
        </div>
      } @else {
        <div class="page-head">
          <div>
            <h1 class="favourites__title">Your favourites</h1>
            <p class="favourites__count">
              {{ saved.length }} {{ saved.length === 1 ? 'recipe' : 'recipes' }}, saved in this browser. Clearing
              your browser data removes them.
            </p>
          </div>
          <app-surprise-button />
        </div>
        <h2 class="visually-hidden">Saved recipes</h2>
        <app-recipe-grid
          class="favourites__grid"
          [recipes]="saved"
          [priorityCount]="4"
          fallbackMeta="Saved from an ingredient search"
        />
      }
    </div>
  `,
  styles: `
    .favourites {
      padding-top: 56px;
    }
    .favourites__title {
      font-size: var(--rg-text-h1);
    }
    .favourites__count {
      margin-top: 12px;
      color: var(--rg-ink-2);
      font-size: 17px;
    }
    .favourites__grid {
      display: block;
      margin-top: 40px;
    }
    .favourites__empty {
      margin-top: 40px;
    }
    .favourites__empty-title {
      font-size: 44px;
      letter-spacing: -0.03em;
    }
    .favourites__hint {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      margin-top: 28px;
      padding: 6px 16px 6px 6px;
      border: 1px solid var(--rg-line);
      border-radius: var(--rg-radius-pill);
      background: var(--rg-surface);
      color: var(--rg-ink-2);
      font-size: 14px;
      font-weight: 500;
      text-align: left;
    }
    .favourites__hint-heart {
      width: 36px;
      height: 36px;
      box-shadow: none;
      border: 1px solid var(--rg-line);
    }
    @media (max-width: 600px) {
      .favourites {
        padding-top: 28px;
      }
      .favourites__grid {
        margin-top: 24px;
      }
      .favourites__empty-title {
        font-size: 32px;
      }
      .favourites__empty .button-row > * {
        flex: 1 1 100%;
      }
    }
  `,
})
export class FavouritesComponent {
  protected readonly favourites = inject(FavouritesService);
}
