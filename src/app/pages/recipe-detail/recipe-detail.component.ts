import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, inject, input, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { loadOnChange } from '../../core/load-state';
import { pageTitle } from '../../core/page-title';
import { RecipeApiService } from '../../services/recipe-api.service';
import { FavouriteButtonComponent } from '../../shared/favourite-button/favourite-button.component';
import { ErrorStateComponent, LoadingComponent } from '../../shared/status/status.components';

/** /recipe/:id. The page title follows the recipe once it has loaded. */
@Component({
  selector: 'app-recipe-detail',
  imports: [NgOptimizedImage, RouterLink, FavouriteButtonComponent, LoadingComponent, ErrorStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './recipe-detail.component.html',
  styleUrl: './recipe-detail.component.css',
})
export class RecipeDetailComponent {
  private readonly api = inject(RecipeApiService);
  private readonly attempt = signal(0);

  /** Route parameter, bound by the router. */
  readonly id = input.required<string>();

  readonly recipe = loadOnChange(
    () => ({ id: this.id(), attempt: this.attempt() }),
    ({ id }) => this.api.recipe(id),
    "We couldn't load this recipe.",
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

  retry(): void {
    this.attempt.update((n) => n + 1);
  }
}
