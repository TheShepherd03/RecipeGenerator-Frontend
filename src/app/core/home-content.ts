import { Category } from '../models/recipe.model';

/** Ingredients with plenty of recipes, offered as one-tap searches. */
export const POPULAR_INGREDIENTS = ['Chicken', 'Salmon', 'Eggs', 'Rice', 'Chickpeas'];

/** Shown when a search finds nothing. */
export const FALLBACK_INGREDIENTS = ['Chicken', 'Beef', 'Rice', 'Garlic'];

/** Cuisines with plenty of recipes, for the home page band. */
export const POPULAR_CUISINES = [
  'Italian',
  'Mexican',
  'Indian',
  'Japanese',
  'Moroccan',
  'Thai',
  'Jamaican',
  'Greek',
];

/** Category circles on the home page, in this order. */
export const HOME_CATEGORIES = [
  'Beef',
  'Chicken',
  'Dessert',
  'Seafood',
  'Vegetarian',
  'Pasta',
  'Breakfast',
  'Lamb',
];

/** Big categories, so the featured rows are always full. */
export const FEATURED_CATEGORIES = [
  'Beef',
  'Chicken',
  'Dessert',
  'Lamb',
  'Pasta',
  'Pork',
  'Seafood',
  'Vegetarian',
];

/** The named categories, in the order given; all of them if none match. */
export function pickCategories(categories: readonly Category[], names: readonly string[]): Category[] {
  const picked = names
    .map((name) => categories.find((category) => category.name === name))
    .filter((category): category is Category => category !== undefined);
  return picked.length > 0 ? picked : [...categories];
}
