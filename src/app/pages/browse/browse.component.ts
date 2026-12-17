import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { loadOnChange } from '../../core/load-state';
import { RecipeApiService } from '../../services/recipe-api.service';
import { ErrorStateComponent, LoadingComponent } from '../../shared/status/status.components';

/** /browse: every category and every cuisine (area). */
@Component({
  selector: 'app-browse',
  imports: [NgOptimizedImage, RouterLink, LoadingComponent, ErrorStateComponent],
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
    () => this.api.areas(),
    "We couldn't load the cuisines.",
  );

  retryCategories(): void {
    this.categoriesAttempt.update((n) => n + 1);
  }

  retryAreas(): void {
    this.areasAttempt.update((n) => n + 1);
  }
}
