import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { recipeMeta, RecipeSummary } from '../../models/recipe.model';
import { FavouriteActionsService } from '../../services/favourite-actions.service';
import { FavouritesService } from '../../services/favourites.service';
import { IconComponent } from '../icon/icon.component';

/**
 * A recipe photo, title and meta line. The title link stretches over the
 * whole card; the heart is a separate button layered on top, so there is
 * never a button inside a link.
 */
@Component({
  selector: 'app-recipe-card',
  imports: [NgOptimizedImage, RouterLink, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class.row-on-phone]': 'rowOnPhone()' },
  templateUrl: './recipe-card.component.html',
  styleUrl: './recipe-card.component.css',
})
export class RecipeCardComponent {
  private readonly favourites = inject(FavouritesService);
  private readonly actions = inject(FavouriteActionsService);

  readonly recipe = input.required<RecipeSummary>();
  /** Load the photo eagerly with high priority (first cards on a page). */
  readonly priority = input(false);
  /** Placeholder tint (0-3) shown until the photo loads. */
  readonly tone = input(0);
  /** Becomes a compact list row under 600px (search and browse results). */
  readonly rowOnPhone = input(false);
  /** Shown when neither category nor cuisine is known. */
  readonly fallbackMeta = input('');

  readonly meta = computed(() => recipeMeta(this.recipe()) || this.fallbackMeta());
  readonly saved = computed(() => this.favourites.isFavourite(this.recipe().id));
  readonly placeholder = computed(() => `var(--rg-ph-${(this.tone() % 4) + 1})`);

  toggleFavourite(): void {
    this.actions.toggle(this.recipe());
  }
}
