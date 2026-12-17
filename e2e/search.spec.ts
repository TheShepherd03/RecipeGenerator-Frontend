import { expect, test } from './fixtures';

test.describe('search', () => {
  test('searches by dish name from the home page and keeps the query in the URL', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle('Discover recipes | RecipeGen');

    await page.getByRole('searchbox', { name: 'Search recipes by dish name' }).fill('teriyaki');
    await page.getByRole('button', { name: 'Search', exact: true }).click();

    await expect(page).toHaveURL('/search?q=teriyaki&by=name');
    await expect(page).toHaveTitle('“teriyaki” – Search | RecipeGen');
    await expect(page.getByRole('heading', { level: 1, name: 'Recipes called “teriyaki”' })).toBeVisible();
    await expect(page.getByText('2 recipes found', { exact: true })).toBeVisible();
    const cards = page.locator('app-recipe-card');
    await expect(cards).toHaveCount(2);
    // Name results know their category and cuisine.
    await expect(cards.first()).toContainText('Chicken · Japanese');

    // A reload (or a shared link) shows the same results.
    await page.reload();
    await expect(page.getByRole('heading', { level: 1, name: 'Recipes called “teriyaki”' })).toBeVisible();
    await expect(page.getByRole('searchbox', { name: 'Search recipes by dish name' })).toHaveValue('teriyaki');
  });

  test('switches to main ingredient and re-runs the search', async ({ page, api }) => {
    await page.goto('/search?q=salmon');
    await expect(page.getByRole('heading', { level: 1, name: 'Recipes called “salmon”' })).toBeVisible();

    await page.getByRole('button', { name: 'Main ingredient' }).click();
    await expect(page).toHaveURL('/search?q=salmon&by=ingredient');
    await expect(page.getByRole('button', { name: 'Main ingredient' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('heading', { level: 1, name: 'Recipes with salmon' })).toBeVisible();
    await expect(page.getByText('1 recipe uses salmon as a main ingredient.')).toBeVisible();
    await expect(page.getByRole('searchbox', { name: 'Search recipes by main ingredient' })).toBeVisible();
    expect(api.calls).toContain('/recipes/search?q=salmon&by=ingredient');

    // Ingredient results show name and photo only, plus a way back.
    await expect(page.locator('.card__meta')).toHaveCount(0);
    await page.getByRole('link', { name: 'Search by dish name' }).click();
    await expect(page).toHaveURL('/search?q=salmon&by=name');
  });

  test('shows a no-results state that suggests the other mode', async ({ page }) => {
    await page.goto('/search?q=unicorn&by=ingredient');
    await expect(page.getByRole('heading', { level: 1, name: 'No ingredient matches “unicorn”' })).toBeVisible();
    await page.getByRole('link', { name: 'Search dish names instead' }).click();
    await expect(page).toHaveURL('/search?q=unicorn&by=name');
    await expect(page.getByRole('heading', { level: 1, name: 'No dish called “unicorn”' })).toBeVisible();
  });

  test('shows an error that keeps the query, with a working retry', async ({ page, api }) => {
    api.failWith = 502;
    await page.goto('/search?q=penne');
    const alert = page.getByRole('alert');
    await expect(alert).toContainText("We couldn't load recipes");
    await expect(alert).toContainText("TheMealDB, where our recipes come from, isn't responding");
    await expect(page.getByRole('searchbox', { name: 'Search recipes by dish name' })).toHaveValue('penne');

    api.failWith = null;
    await alert.getByRole('button', { name: 'Try again' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'Recipes called “penne”' })).toBeVisible();
  });

  test('asks for at least two letters instead of searching', async ({ page, api }) => {
    await page.goto('/search');
    const box = page.getByRole('searchbox', { name: 'Search recipes by dish name' });
    await box.fill('a');
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(page.getByText('Type at least 2 letters to search.')).toBeVisible();
    await expect(box).toBeFocused();
    expect(api.calls.filter((call) => call.startsWith('/recipes/search'))).toEqual([]);
  });
});

test.describe('browse', () => {
  test('opens a category from the home page and a cuisine from the browse page', async ({ page }) => {
    await page.goto('/');
    await page.locator('a.circle', { hasText: 'Seafood' }).click();
    await expect(page).toHaveURL('/browse/category/Seafood');
    await expect(page.getByRole('heading', { level: 1, name: 'Seafood recipes' })).toBeVisible();
    await expect(page.locator('app-recipe-card')).toHaveCount(1);

    await page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Browse' }).click();
    await page.getByRole('link', { name: 'Japanese', exact: true }).click();
    await expect(page).toHaveTitle('Japanese recipes | RecipeGen');
    await expect(page.locator('app-recipe-card')).toHaveCount(2);
  });

  test('hides the "Unknown" cuisine and handles empty and unknown lists', async ({ page }) => {
    await page.goto('/browse');
    await expect(page.locator('a.area')).toHaveCount(3);
    await expect(page.getByRole('link', { name: 'Unknown' })).toHaveCount(0);
    await page.getByRole('link', { name: 'Antiguan, Barbudan' }).click();
    await expect(page.getByText('No Antiguan, Barbudan recipes yet')).toBeVisible();

    await page.goto('/browse/category/Nope');
    await expect(page.getByRole('heading', { level: 1, name: 'Category not found' })).toBeVisible();
  });
});
