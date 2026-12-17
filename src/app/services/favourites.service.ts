import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { RecipeSummary } from '../models/recipe.model';

export const FAVOURITES_STORAGE_KEY = 'recipegen.favourites';

function isRecipeSummary(value: unknown): value is RecipeSummary {
  const item = value as Partial<RecipeSummary> | null;
  return (
    typeof item === 'object' &&
    item !== null &&
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    (typeof item.image === 'string' || item.image === null)
  );
}

/** Reads the saved list, ignoring anything malformed or unavailable. */
function readFavourites(): RecipeSummary[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(FAVOURITES_STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isRecipeSummary) : [];
  } catch {
    return [];
  }
}

/**
 * Favourite recipes, kept in localStorage so they survive reloads without an
 * account. Newest first. Other tabs stay in sync through the storage event.
 */
@Injectable({ providedIn: 'root' })
export class FavouritesService {
  private readonly items = signal<RecipeSummary[]>(readFavourites());
  private readonly ids = computed(() => new Set(this.items().map((recipe) => recipe.id)));

  readonly favourites = this.items.asReadonly();
  readonly count = computed(() => this.items().length);

  constructor() {
    const onStorage = (event: StorageEvent) => {
      if (event.key === FAVOURITES_STORAGE_KEY || event.key === null) {
        this.items.set(readFavourites());
      }
    };
    window.addEventListener('storage', onStorage);
    inject(DestroyRef).onDestroy(() => window.removeEventListener('storage', onStorage));
  }

  isFavourite(id: string): boolean {
    return this.ids().has(id);
  }

  add(recipe: RecipeSummary): void {
    if (this.isFavourite(recipe.id)) {
      return;
    }
    const { id, name, image } = recipe;
    this.save([{ id, name, image }, ...this.items()]);
  }

  remove(id: string): void {
    this.save(this.items().filter((recipe) => recipe.id !== id));
  }

  /** Adds or removes the recipe; returns true when it is now a favourite. */
  toggle(recipe: RecipeSummary): boolean {
    if (this.isFavourite(recipe.id)) {
      this.remove(recipe.id);
      return false;
    }
    this.add(recipe);
    return true;
  }

  private save(items: RecipeSummary[]): void {
    this.items.set(items);
    try {
      localStorage.setItem(FAVOURITES_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage full or blocked (private mode): keep the in-memory list.
    }
  }
}
