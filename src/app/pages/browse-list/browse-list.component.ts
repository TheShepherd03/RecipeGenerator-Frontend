import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { loadOnChange } from '../../core/load-state';
import { capitalise, pageTitle } from '../../core/page-title';
import { isBrowseKind } from '../../models/recipe.model';
import { RecipeApiService } from '../../services/recipe-api.service';
import { RecipeGridComponent } from '../../shared/recipe-grid/recipe-grid.component';
import { IllustrationComponent } from '../../shared/empty-state/illustration.component';
import { RecipeSkeletonsComponent } from '../../shared/recipe-skeletons/recipe-skeletons.component';
import { ErrorStateComponent } from '../../shared/status/status.components';

/** /browse/category/:name and /browse/area/:name. */
@Component({
  selector: 'app-browse-list',
  imports: [RouterLink, IllustrationComponent, RecipeGridComponent, RecipeSkeletonsComponent, ErrorStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './browse-list.component.html',
  styleUrl: './browse-list.component.css',
})
export class BrowseListComponent {
  private readonly api = inject(RecipeApiService);
  private readonly attempt = signal(0);

  /** Route parameters, bound by the router. */
  readonly kind = input.required<string>();
  readonly name = input.required<string>();

  readonly isCategory = computed(() => this.kind() === 'category');
  readonly displayName = computed(() => capitalise(this.name()));
  readonly heading = computed(() => `${this.displayName()} recipes`);
  readonly kindLabel = computed(() => (this.isCategory() ? 'category' : 'cuisine'));

  readonly recipes = loadOnChange(
    () => ({ kind: this.kind(), name: this.name(), attempt: this.attempt() }),
    ({ kind, name }) => {
      if (!isBrowseKind(kind)) {
        return null;
      }
      return kind === 'category' ? this.api.recipesByCategory(name) : this.api.recipesByArea(name);
    },
    "We couldn't load these recipes.",
  );

  constructor() {
    // The route title covers the normal case; an unknown name gets its own.
    const title = inject(Title);
    effect(() => {
      const state = this.recipes();
      if (state.status === 'error' && state.notFound) {
        title.setTitle(pageTitle(`${this.isCategory() ? 'Category' : 'Cuisine'} not found`));
      }
    });
  }

  retry(): void {
    this.attempt.update((n) => n + 1);
  }
}
