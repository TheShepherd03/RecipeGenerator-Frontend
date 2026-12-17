import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { loadOnChange } from '../../core/load-state';
import { isSearchMode, SearchMode } from '../../models/recipe.model';
import { RecipeApiService } from '../../services/recipe-api.service';
import { RecipeGridComponent } from '../../shared/recipe-grid/recipe-grid.component';
import { SearchFormComponent } from '../../shared/search-form/search-form.component';
import { ErrorStateComponent, LoadingComponent } from '../../shared/status/status.components';

/** /search?q=…&by=name|ingredient. The URL is the single source of truth. */
@Component({
  selector: 'app-search',
  imports: [SearchFormComponent, RecipeGridComponent, LoadingComponent, ErrorStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './search.component.html',
})
export class SearchComponent {
  private readonly api = inject(RecipeApiService);
  private readonly attempt = signal(0);

  /** Query parameters, bound by the router. */
  readonly q = input<string | undefined>();
  readonly by = input<string | undefined>();

  readonly term = computed(() => (this.q() ?? '').trim().slice(0, 100));
  readonly mode = computed<SearchMode>(() => {
    const by = this.by();
    return isSearchMode(by) ? by : 'name';
  });
  readonly modeLabel = computed(() => (this.mode() === 'name' ? 'name' : 'main ingredient'));

  readonly results = loadOnChange(
    () => ({ term: this.term(), mode: this.mode(), attempt: this.attempt() }),
    ({ term, mode }) => (term ? this.api.search(term, mode) : null),
    'The search failed.',
  );

  /** Read out by screen readers when a search finishes. */
  readonly announcement = computed(() => {
    const state = this.results();
    if (state.status !== 'success') {
      return '';
    }
    const count = state.data.length;
    return count === 0
      ? `No recipes found for ${this.term()}`
      : `${count} ${count === 1 ? 'recipe' : 'recipes'} found for ${this.term()}`;
  });

  retry(): void {
    this.attempt.update((n) => n + 1);
  }
}
