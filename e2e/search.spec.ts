import { expect, test } from './fixtures';

test.describe('search', () => {
  test('searches by name from the home page and keeps the query in the URL', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Discover recipes | RecipeGen');

    await page.getByRole('searchbox', { name: 'Recipe to search for' }).fill('teriyaki');
    await page.getByRole('button', { name: 'Search', exact: true }).click();

    await expect(page).toHaveURL('/search?q=teriyaki&by=name');
    await expect(page).toHaveTitle('“teriyaki” – Search | RecipeGen');
    await expect(page.getByRole('heading', { name: '2 recipes with name “teriyaki”' })).toBeVisible();
    await expect(page.locator('app-recipe-card')).toHaveCount(2);

    // A reload (or a shared link) shows the same results.
    await page.reload();
    await expect(page.getByRole('heading', { name: '2 recipes with name “teriyaki”' })).toBeVisible();
    await expect(page.getByRole('searchbox', { name: 'Recipe to search for' })).toHaveValue('teriyaki');
  });

  test('switches to main ingredient and re-runs the search', async ({ page, api }) => {
    await page.goto('/search?q=salmon');
    await expect(page.getByRole('heading', { name: '1 recipe with name “salmon”' })).toBeVisible();

    await page.getByRole('radio', { name: 'Main ingredient' }).check();
    await expect(page).toHaveURL('/search?q=salmon&by=ingredient');
    await expect(page.getByRole('heading', { name: '1 recipe with main ingredient “salmon”' })).toBeVisible();
    expect(api.calls).toContain('/recipes/search?q=salmon&by=ingredient');
  });

  test('shows an empty state', async ({ page }) => {
    await page.goto('/search?q=unicorn&by=ingredient');
    await expect(page.getByRole('heading', { name: 'No recipes found for “unicorn”' })).toBeVisible();
    await expect(page.getByText('Try a single ingredient')).toBeVisible();
  });

  test('shows an error with a working retry', async ({ page, api }) => {
    api.failWith = 502;
    await page.goto('/search?q=penne');
    const alert = page.getByRole('alert');
    await expect(alert).toContainText("TheMealDB, where our recipes come from, isn't responding");

    api.failWith = null;
    await alert.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByRole('heading', { name: '1 recipe with name “penne”' })).toBeVisible();
  });

  test('asks for a search term instead of submitting an empty search', async ({ page, api }) => {
    await page.goto('/search');
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(page.getByText('Type something to search for.')).toBeVisible();
    await expect(page.getByRole('searchbox', { name: 'Recipe to search for' })).toBeFocused();
    expect(api.calls.filter((call) => call.startsWith('/recipes/search'))).toEqual([]);
  });
});

test.describe('browse', () => {
  test('opens a category from the home page and a cuisine from the browse page', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'Seafood' }).click();
    await expect(page).toHaveURL('/browse/category/Seafood');
    await expect(page.getByRole('heading', { level: 1, name: 'Seafood recipes' })).toBeVisible();
    await expect(page.locator('app-recipe-card')).toHaveCount(1);

    await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Browse' }).click();
    await page.getByRole('link', { name: 'Japanese' }).click();
    await expect(page).toHaveTitle('Japanese cuisine | RecipeGen');
    await expect(page.locator('app-recipe-card')).toHaveCount(2);
  });

  test('handles cuisines without recipes and unknown categories', async ({ page }) => {
    await page.goto('/browse');
    await page.getByRole('link', { name: 'Antiguan, Barbudan' }).click();
    await expect(page.getByText('There are no Antiguan, Barbudan recipes yet.')).toBeVisible();

    await page.goto('/browse/category/Nope');
    await expect(page.getByRole('heading', { level: 1, name: 'Category not found' })).toBeVisible();
  });
});
