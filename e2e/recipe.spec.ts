import { expect, test } from './fixtures';

test.describe('recipe detail', () => {
  test('shows the full recipe', async ({ page }) => {
    await page.goto('/recipe/52772');

    await expect(page.getByRole('heading', { level: 1, name: 'Teriyaki Chicken Casserole' })).toBeVisible();
    await expect(page).toHaveTitle('Teriyaki Chicken Casserole | RecipeGen');
    await expect(page.getByRole('img', { name: 'Teriyaki Chicken Casserole' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Category: Chicken' })).toHaveAttribute('href', '/browse/category/Chicken');
    await expect(page.getByRole('link', { name: 'Cuisine: Japanese' })).toHaveAttribute('href', '/browse/area/Japanese');
    await expect(page.getByText('Tags: Meat · Casserole')).toBeVisible();

    const ingredients = page.getByRole('region', { name: /Ingredients/ }).getByRole('listitem');
    await expect(ingredients).toHaveText(['3/4 cup soy sauce', '1/2 cup water', '2 chicken breasts']);

    const steps = page.locator('ol.steps > li');
    await expect(steps).toHaveCount(3);
    await expect(steps.first().locator('.step__text')).toHaveText('Preheat oven to 350° F.');
    // Steps use 18px text on desktop.
    const size = await steps.first().locator('.step__text').evaluate((el) => getComputedStyle(el).fontSize);
    expect(size).toBe('18px');

    const youtube = page.getByRole('link', { name: /Watch on YouTube/ });
    await expect(youtube).toHaveAttribute('href', 'https://www.youtube.com/watch?v=4aZr5hZXP_s');
    await expect(youtube).toHaveAttribute('target', '_blank');
    await expect(page.getByRole('link', { name: /Original recipe/ })).toHaveCount(0);
  });

  test('"Surprise me" opens a random recipe, with more from its category', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Surprise me' }).click();
    await expect(page).toHaveURL('/recipe/52771');
    await expect(page.getByRole('heading', { level: 1, name: 'Spicy Arrabiata Penne' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Original recipe/ })).toHaveAttribute(
      'href',
      'https://www.example.com/arrabiata',
    );
  });

  test('shows a not-found page for an unknown recipe', async ({ page }) => {
    await page.goto('/recipe/1');
    await expect(page.getByRole('heading', { level: 1, name: 'Recipe not found' })).toBeVisible();
    await expect(page).toHaveTitle('Recipe not found | RecipeGen');
  });
});

test.describe('404', () => {
  test('unknown URLs show the not-found page with a search box', async ({ page }) => {
    await page.goto('/this/does/not/exist');
    await expect(page.getByRole('heading', { level: 1, name: 'This page is off the menu' })).toBeVisible();
    await expect(page).toHaveTitle('Page not found | RecipeGen');

    await page.getByRole('searchbox', { name: 'Search recipes by dish name' }).fill('penne');
    await page.getByRole('button', { name: 'Search', exact: true }).click();
    await expect(page).toHaveURL('/search?q=penne&by=name');

    await page.goto('/this/does/not/exist');
    await page.getByRole('link', { name: 'Go to the home page' }).click();
    await expect(page).toHaveURL('/');
  });
});
