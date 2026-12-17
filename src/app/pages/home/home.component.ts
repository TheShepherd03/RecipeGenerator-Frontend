import { NgOptimizedImage } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { pickOfTheDay, pickSliceOfTheDay } from '../../core/featured';
import { toUserMessage } from '../../core/http-error';
import { loadOnChange } from '../../core/load-state';
import { RecipeApiService } from '../../services/recipe-api.service';
import { RecipeGridComponent } from '../../shared/recipe-grid/recipe-grid.component';
import { SearchFormComponent } from '../../shared/search-form/search-form.component';
import { ErrorStateComponent, LoadingComponent } from '../../shared/status/status.components';

export const FEATURED_COUNT = 4;

@Component({
  selector: 'app-home',
  imports: [
    NgOptimizedImage,
    RouterLink,
    SearchFormComponent,
    RecipeGridComponent,
    LoadingComponent,
    ErrorStateComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  private readonly api = inject(RecipeApiService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly today = new Date();
  private readonly attempt = signal(0);

  readonly categories = loadOnChange(
    () => this.attempt(),
    () => this.api.categories(),
    "We couldn't load the recipe categories.",
  );

  /** One category is featured each day; its recipes rotate daily too. */
  readonly featuredCategory = computed(() => {
    const state = this.categories();
    return state.status === 'success' ? pickOfTheDay(state.data, this.today) : undefined;
  });

  readonly featured = loadOnChange(
    () => this.featuredCategory()?.name,
    (name) =>
      name
        ? this.api
            .recipesByCategory(name)
            .pipe(map((recipes) => pickSliceOfTheDay(recipes, this.today, FEATURED_COUNT)))
        : null,
    "We couldn't load today's featured recipes.",
  );

  readonly surprising = signal(false);
  readonly surpriseError = signal<string | null>(null);

  retry(): void {
    this.attempt.update((n) => n + 1);
  }

  surprise(): void {
    if (this.surprising()) {
      return;
    }
    this.surprising.set(true);
    this.surpriseError.set(null);
    this.api
      .random()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (recipe) => void this.router.navigate(['/recipe', recipe.id]),
        error: (error: unknown) => {
          this.surprising.set(false);
          this.surpriseError.set(toUserMessage(error, "We couldn't pick a random recipe."));
        },
      });
  }
}
