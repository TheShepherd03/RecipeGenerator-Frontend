import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { loadOnChange } from '../../core/load-state';
import { RecipeApiService } from '../../services/recipe-api.service';
import { IconComponent } from '../../shared/icon/icon.component';
import { ErrorStateComponent } from '../../shared/status/status.components';

/** /browse: every category and every cuisine (area). */
@Component({
  selector: 'app-browse',
  imports: [NgOptimizedImage, RouterLink, IconComponent, ErrorStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './browse.component.html',
  styleUrl: './browse.component.css',
})
export class BrowseComponent {
  private readonly api = inject(RecipeApiService);
  private readonly categoriesAttempt = signal(0);
  private readonly areasAttempt = signal(0);

  readonly categories = loadOnChange(
    () => this.categoriesAttempt(),
    () => this.api.categories(),
    "We couldn't load the categories.",
  );

  readonly areas = loadOnChange(
    () => this.areasAttempt(),
    // TheMealDB's "Unknown" area is a placeholder, not a cuisine.
    () => this.api.areas().pipe(map((areas) => areas.filter((area) => area.name !== 'Unknown'))),
    "We couldn't load the cuisines.",
  );

  readonly categoryCount = computed(() => {
    const state = this.categories();
    return state.status === 'success' ? state.data.length : null;
  });

  readonly areaCount = computed(() => {
    const state = this.areas();
    return state.status === 'success' ? state.data.length : null;
  });

  protected readonly tones = ['var(--rg-ph-1)', 'var(--rg-ph-2)', 'var(--rg-ph-4)', 'var(--rg-ph-3)'];

  retryCategories(): void {
    this.categoriesAttempt.update((n) => n + 1);
  }

  retryAreas(): void {
    this.areasAttempt.update((n) => n + 1);
  }
}
