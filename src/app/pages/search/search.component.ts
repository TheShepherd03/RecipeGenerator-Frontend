import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FALLBACK_INGREDIENTS, POPULAR_INGREDIENTS } from '../../core/home-content';
import { loadOnChange } from '../../core/load-state';
import { isSearchMode, SearchMode } from '../../models/recipe.model';
import { RecipeApiService } from '../../services/recipe-api.service';
import { IllustrationComponent } from '../../shared/empty-state/illustration.component';
import { IconComponent } from '../../shared/icon/icon.component';
import { RecipeGridComponent } from '../../shared/recipe-grid/recipe-grid.component';
import { RecipeSkeletonsComponent } from '../../shared/recipe-skeletons/recipe-skeletons.component';
import { SearchFormComponent } from '../../shared/search-form/search-form.component';
import { ErrorStateComponent } from '../../shared/status/status.components';

/** /search?q=…&by=name|ingredient. The URL is the single source of truth. */
@Component({
  selector: 'app-search',
  imports: [
    RouterLink,
    IconComponent,
    IllustrationComponent,
    SearchFormComponent,
    RecipeGridComponent,
    RecipeSkeletonsComponent,
    ErrorStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './search.component.html',
  styleUrl: './search.component.css',
})
export class SearchComponent {
  private readonly api = inject(RecipeApiService);
  private readonly attempt = signal(0);

  /** Query parameters, bound by the router. */
  readonly q = input<string | undefined>();
  readonly by = input<string | undefined>();

  protected readonly popular = POPULAR_INGREDIENTS;
  protected readonly fallbackIngredients = FALLBACK_INGREDIENTS;

  readonly term = computed(() => (this.q() ?? '').trim().slice(0, 100));
  readonly mode = computed<SearchMode>(() => {
    const by = this.by();
    return isSearchMode(by) ? by : 'name';
  });
  readonly otherMode = computed<SearchMode>(() => (this.mode() === 'name' ? 'ingredient' : 'name'));

  /** "Recipes with chicken" / "Recipes called “curry”". */
  readonly heading = computed(() =>
    this.mode() === 'ingredient' ? `Recipes with ${this.term()}` : `Recipes called “${this.term()}”`,
  );

  readonly results = loadOnChange(
    () => ({ term: this.term(), mode: this.mode(), attempt: this.attempt() }),
    ({ term, mode }) => (term ? this.api.search(term, mode) : null),
    'The search failed.',
  );

  readonly count = computed(() => {
    const state = this.results();
    return state.status === 'success' ? state.data.length : 0;
  });

  /** "12 recipes use chicken as a main ingredient." / "5 recipes found". */
  readonly summary = computed(() => {
    const count = this.count();
    const recipes = `${count} ${count === 1 ? 'recipe' : 'recipes'}`;
    return this.mode() === 'ingredient'
      ? `${recipes} ${count === 1 ? 'uses' : 'use'} ${this.term()} as a main ingredient.`
      : `${recipes} found`;
  });

  /** Read out by screen readers when a search finishes. */
  readonly announcement = computed(() => {
    const state = this.results();
    if (state.status !== 'success') {
      return '';
    }
    return this.count() === 0
      ? `No recipes found for ${this.term()}`
      : `${this.count()} ${this.count() === 1 ? 'recipe' : 'recipes'} found for ${this.term()}`;
  });

  retry(): void {
    this.attempt.update((n) => n + 1);
  }
}
