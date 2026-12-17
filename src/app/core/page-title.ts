export const APP_NAME = 'RecipeGen';

/** "Seafood recipes" -> "Seafood recipes | RecipeGen". */
export function pageTitle(page?: string): string {
  return page ? `${page} | ${APP_NAME}` : APP_NAME;
}

/** "seafood" -> "Seafood", for names typed into the URL. */
export function capitalise(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
