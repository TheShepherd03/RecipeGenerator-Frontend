import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { loadOnChange } from '../../core/load-state';
import { pageTitle } from '../../core/page-title';
import { Recipe } from '../../models/recipe.model';
import { FavouriteActionsService } from '../../services/favourite-actions.service';
import { FavouritesService } from '../../services/favourites.service';
import { RecipeApiService } from '../../services/recipe-api.service';
import { IllustrationComponent } from '../../shared/empty-state/illustration.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { RecipeGridComponent } from '../../shared/recipe-grid/recipe-grid.component';
import { ErrorStateComponent, LoadingComponent } from '../../shared/status/status.components';

export const MORE_COUNT = 4;

/** /recipe/:id. The page title follows the recipe once it has loaded. */
@Component({
  selector: 'app-recipe-detail',
  imports: [
    NgOptimizedImage,
    RouterLink,
    IconComponent,
    IllustrationComponent,
    RecipeGridComponent,
    LoadingComponent,
    ErrorStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './recipe-detail.component.html',
  styleUrl: './recipe-detail.component.css',
})
export class RecipeDetailComponent {
  private readonly api = inject(RecipeApiService);
  private readonly favourites = inject(FavouritesService);
  private readonly actions = inject(FavouriteActionsService);
  private readonly document = inject(DOCUMENT);
  private readonly attempt = signal(0);

  /** Route parameter, bound by the router. */
  readonly id = input.required<string>();

  readonly recipe = loadOnChange(
    () => ({ id: this.id(), attempt: this.attempt() }),
    ({ id }) => this.api.recipe(id),
    "We couldn't load this recipe.",
  );

  private readonly loaded = computed<Recipe | null>(() => {
    const state = this.recipe();
    return state.status === 'success' ? state.data : null;
  });

  readonly saved = computed(() => {
    const recipe = this.loaded();
    return recipe ? this.favourites.isFavourite(recipe.id) : false;
  });

  /** "More Vegetarian recipes": others from the same category. */
  readonly more = loadOnChange(
    () => {
      const recipe = this.loaded();
      return recipe?.category ? { id: recipe.id, category: recipe.category } : null;
    },
    (params) =>
      params
        ? this.api
            .recipesByCategory(params.category)
            .pipe(map((recipes) => recipes.filter((r) => r.id !== params.id).slice(0, MORE_COUNT)))
        : null,
    "We couldn't load more recipes.",
  );

  constructor() {
    const title = inject(Title);
    effect(() => {
      const state = this.recipe();
      if (state.status === 'success') {
        title.setTitle(pageTitle(state.data.name));
      } else if (state.status === 'error' && state.notFound) {
        title.setTitle(pageTitle('Recipe not found'));
      } else {
        title.setTitle(pageTitle('Recipe'));
      }
    });
  }

  toggleSaved(recipe: Recipe): void {
    this.actions.toggle(recipe);
  }

  /** In-page jump links (Ingredients / Method on phones, Back to ingredients). */
  jump(sectionId: string): void {
    const section = this.document.getElementById(sectionId);
    if (!section) {
      return;
    }
    const reduceMotion = this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches;
    section.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    section.focus({ preventScroll: true });
  }

  retry(): void {
    this.attempt.update((n) => n + 1);
  }
}
