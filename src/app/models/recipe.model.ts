/** Types of the RecipeGen API contract (see the backend README). */

export interface RecipeSummary {
  id: string;
  name: string;
  image: string | null;
  /**
   * Only set when the source knows it: name searches and recipes have both,
   * category lists the category, cuisine lists the cuisine, and ingredient
   * searches neither. Optional so older saved favourites still load.
   */
  category?: string | null;
  area?: string | null;
}

export interface Ingredient {
  name: string;
  /** Free text such as "1/2 cup"; empty when there is none. */
  measure: string;
}

export interface Recipe extends RecipeSummary {
  category: string | null;
  /** Cuisine, e.g. "Japanese". */
  area: string | null;
  tags: string[];
  ingredients: Ingredient[];
  steps: string[];
  youtubeUrl: string | null;
  sourceUrl: string | null;
}

export interface Category {
  name: string;
  image: string | null;
  description: string;
}

export interface Area {
  name: string;
}

export const SEARCH_MODES = ['name', 'ingredient'] as const;
export type SearchMode = (typeof SEARCH_MODES)[number];

export function isSearchMode(value: unknown): value is SearchMode {
  return (SEARCH_MODES as readonly unknown[]).includes(value);
}

export type BrowseKind = 'category' | 'area';

export function isBrowseKind(value: unknown): value is BrowseKind {
  return value === 'category' || value === 'area';
}

/** "Vegetarian · Italian", or "" when neither is known. */
export function recipeMeta(recipe: Pick<RecipeSummary, 'category' | 'area'>): string {
  return [recipe.category, recipe.area].filter(Boolean).join(' · ');
}
