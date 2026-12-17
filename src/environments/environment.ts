/**
 * Production environment.
 *
 * PRODUCTION_API_URL is the single place to change the backend address used by
 * `ng build` (the default, production configuration). It is a placeholder until
 * the RecipeGen API is deployed: replace it with the deployed URL, ending in /api.
 */
export const PRODUCTION_API_URL = 'https://recipegen-api.vercel.app/api';

export const environment = {
  production: true,
  apiUrl: PRODUCTION_API_URL,
};
