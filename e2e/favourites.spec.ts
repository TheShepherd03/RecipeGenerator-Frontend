import { expect, test } from './fixtures';

test.describe('favourites', () => {
  test('saves recipes, keeps them after a reload and removes them', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: 'Main' });

    await page.goto('/favourites');
    await expect(page.getByText("You haven't saved any recipes yet.")).toBeVisible();

    await page.goto('/recipe/52772');
    await page.getByRole('button', { name: 'Save to favourites' }).click();
    await expect(page.getByRole('button', { name: 'Remove from favourites' })).toBeVisible();
    await expect(page.getByRole('status').filter({ hasText: 'saved to favourites' })).toHaveText(
      'Teriyaki Chicken Casserole saved to favourites',
    );
    await expect(nav.getByRole('link', { name: 'Favourites 1 saved' })).toBeVisible();

    await page.goto('/recipe/52771');
    await page.getByRole('button', { name: 'Save to favourites' }).click();
    await expect(nav.getByRole('link', { name: 'Favourites 2 saved' })).toBeVisible();

    await page.reload();
    await nav.getByRole('link', { name: /Favourites/ }).click();
    await expect(page).toHaveTitle('Favourites | RecipeGen');
    const cards = page.locator('app-recipe-card');
    await expect(cards).toHaveCount(2);
    await expect(cards.first()).toContainText('Spicy Arrabiata Penne');

    await page.getByRole('button', { name: 'Remove Spicy Arrabiata Penne from favourites' }).click();
    await expect(cards).toHaveCount(1);
    await page.getByRole('button', { name: 'Remove Teriyaki Chicken Casserole from favourites' }).click();
    await expect(page.getByText("You haven't saved any recipes yet.")).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Favourites', exact: true })).toBeVisible();
  });

  test('a favourite can be removed from the recipe page', async ({ page }) => {
    await page.goto('/recipe/52773');
    await page.getByRole('button', { name: 'Save to favourites' }).click();
    await page.getByRole('button', { name: 'Remove from favourites' }).click();
    await page.goto('/favourites');
    await expect(page.getByText("You haven't saved any recipes yet.")).toBeVisible();
  });
});
