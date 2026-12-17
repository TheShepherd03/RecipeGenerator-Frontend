import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { pickOfTheDay, pickSliceOfTheDay } from '../../core/featured';
import {
  FEATURED_CATEGORIES,
  HOME_CATEGORIES,
  pickCategories,
  POPULAR_CUISINES,
  POPULAR_INGREDIENTS,
} from '../../core/home-content';
import { loadOnChange } from '../../core/load-state';
import { RecipeApiService } from '../../services/recipe-api.service';
import { IconComponent } from '../../shared/icon/icon.component';
import { RecipeGridComponent } from '../../shared/recipe-grid/recipe-grid.component';
import { RecipeSkeletonsComponent } from '../../shared/recipe-skeletons/recipe-skeletons.component';
import { SearchFormComponent } from '../../shared/search-form/search-form.component';
import { ErrorStateComponent } from '../../shared/status/status.components';
import { SurpriseButtonComponent } from '../../shared/surprise-button/surprise-button.component';

/** Photos in the hero mosaic; the rest of the day's picks fill the grid. */
export const MOSAIC_COUNT = 3;
export const FEATURED_COUNT = 4;

@Component({
  selector: 'app-home',
  imports: [
    NgOptimizedImage,
    RouterLink,
    IconComponent,
    SearchFormComponent,
    SurpriseButtonComponent,
    RecipeGridComponent,
    RecipeSkeletonsComponent,
    ErrorStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  private readonly api = inject(RecipeApiService);
  private readonly today = new Date();
  private readonly attempt = signal(0);

  protected readonly ingredients = POPULAR_INGREDIENTS;
  protected readonly cuisines = POPULAR_CUISINES;
  protected readonly tones = ['var(--rg-ph-1)', 'var(--rg-ph-2)', 'var(--rg-ph-4)', 'var(--rg-ph-3)'];

  readonly categories = loadOnChange(
    () => this.attempt(),
    () => this.api.categories(),
    "We couldn't load the recipe categories.",
  );

  readonly homeCategories = computed(() => {
    const state = this.categories();
    return state.status === 'success' ? pickCategories(state.data, HOME_CATEGORIES) : [];
  });

  /** One big category is featured each day; its recipes rotate daily too. */
  readonly featuredCategory = computed(() => {
    const state = this.categories();
    return state.status === 'success'
      ? pickOfTheDay(pickCategories(state.data, FEATURED_CATEGORIES), this.today)
      : undefined;
  });

  readonly featured = loadOnChange(
    () => this.featuredCategory()?.name,
    (name) =>
      name
        ? this.api
            .recipesByCategory(name)
            .pipe(map((recipes) => pickSliceOfTheDay(recipes, this.today, MOSAIC_COUNT + FEATURED_COUNT)))
        : null,
    "We couldn't load today's featured recipes.",
  );

  /** The first picks go to the hero mosaic, the next four to the grid. */
  readonly mosaic = computed(() => {
    const state = this.featured();
    return state.status === 'success' ? state.data.slice(0, MOSAIC_COUNT) : [];
  });

  readonly featuredGrid = computed(() => {
    const state = this.featured();
    if (state.status !== 'success') {
      return [];
    }
    const rest = state.data.slice(MOSAIC_COUNT);
    return rest.length > 0 ? rest : state.data.slice(0, FEATURED_COUNT);
  });

  retry(): void {
    this.attempt.update((n) => n + 1);
  }
}
