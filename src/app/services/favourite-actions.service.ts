import { inject, Injectable } from '@angular/core';
import { RecipeSummary } from '../models/recipe.model';
import { AnnouncerService } from './announcer.service';
import { FavouritesService } from './favourites.service';
import { ToastService } from './toast.service';

/**
 * Saving and removing favourites from the UI. Removing never asks for
 * confirmation; it shows a six-second toast with Undo instead.
 */
@Injectable({ providedIn: 'root' })
export class FavouriteActionsService {
  private readonly favourites = inject(FavouritesService);
  private readonly toasts = inject(ToastService);
  private readonly announcer = inject(AnnouncerService);

  toggle(recipe: RecipeSummary): void {
    if (this.favourites.isFavourite(recipe.id)) {
      this.remove(recipe.id);
    } else {
      this.favourites.add(recipe);
      this.announcer.announce(`Saved ${recipe.name} to favourites.`);
    }
  }

  remove(id: string): void {
    const removed = this.favourites.remove(id);
    if (!removed) {
      return;
    }
    this.toasts.show({
      message: `Removed ${removed.recipe.name} from favourites.`,
      actionLabel: 'Undo',
      action: () => {
        this.favourites.restore(removed);
        this.announcer.announce(`${removed.recipe.name} is back in your favourites.`);
      },
    });
  }
}
