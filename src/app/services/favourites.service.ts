import { computed, DestroyRef, inject, Injectable, signal } from '@angular/core';
import { RecipeSummary } from '../models/recipe.model';

export const FAVOURITES_STORAGE_KEY = 'recipegen.favourites';

function optionalText(value: unknown): boolean {
  return value === undefined || value === null || typeof value === 'string';
}

function isRecipeSummary(value: unknown): value is RecipeSummary {
  const item = value as Partial<RecipeSummary> | null;
  return (
    typeof item === 'object' &&
    item !== null &&
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    (typeof item.image === 'string' || item.image === null) &&
    optionalText(item.category) &&
    optionalText(item.area)
  );
}

/** Only the fields a favourite needs, with unknown meta as null. */
function toFavourite({ id, name, image, category, area }: RecipeSummary): RecipeSummary {
  return { id, name, image, category: category ?? null, area: area ?? null };
}

/** Reads the saved list, ignoring anything malformed or unavailable. */
function readFavourites(): RecipeSummary[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(FAVOURITES_STORAGE_KEY) ?? '[]');
    return Array.isArray(parsed) ? parsed.filter(isRecipeSummary).map(toFavourite) : [];
  } catch {
    return [];
  }
}

export interface RemovedFavourite {
  recipe: RecipeSummary;
  index: number;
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
    this.save([toFavourite(recipe), ...this.items()]);
  }

  /** Removes the recipe and says where it was, so it can be put back. */
  remove(id: string): RemovedFavourite | null {
    const index = this.items().findIndex((recipe) => recipe.id === id);
    if (index === -1) {
      return null;
    }
    const recipe = this.items()[index];
    this.save(this.items().filter((item) => item.id !== id));
    return { recipe, index };
  }

  /** Puts a removed favourite back in its old position (Undo). */
  restore({ recipe, index }: RemovedFavourite): void {
    if (this.isFavourite(recipe.id)) {
      return;
    }
    const items = [...this.items()];
    items.splice(Math.min(index, items.length), 0, toFavourite(recipe));
    this.save(items);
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
