import { expect, test } from './fixtures';

test.describe('favourites', () => {
  test('saves recipes, keeps them after a reload, and removes them with Undo', async ({ page }) => {
    const nav = page.getByRole('navigation', { name: 'Main' });

    await page.goto('/favourites');
    await expect(page.getByRole('heading', { level: 1, name: 'No favourites yet' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Find a recipe' })).toBeVisible();

    await page.goto('/recipe/52772');
    const save = page.locator('.recipe__save');
    await save.click();
    await expect(save).toHaveAttribute('aria-pressed', 'true');
    await expect(save).toHaveText('Saved');
    await expect(page.getByRole('status').filter({ hasText: 'Saved Teriyaki' })).toHaveText(
      'Saved Teriyaki Chicken Casserole to favourites.',
    );
    await expect(nav.getByRole('link', { name: 'Favourites 1 saved' })).toBeVisible();

    // Save from an ingredient search: no category to show.
    await page.goto('/search?q=penne&by=ingredient');
    await page.getByRole('button', { name: 'Save Spicy Arrabiata Penne to favourites' }).click();
    await expect(nav.getByRole('link', { name: 'Favourites 2 saved' })).toBeVisible();

    await page.reload();
    await nav.getByRole('link', { name: /Favourites/ }).click();
    await expect(page).toHaveTitle('Favourites | RecipeGen');
    await expect(page.getByRole('heading', { level: 1, name: 'Your favourites' })).toBeVisible();
    const cards = page.locator('app-recipe-card');
    await expect(cards).toHaveCount(2);
    await expect(cards.first()).toContainText('Spicy Arrabiata Penne');
    await expect(cards.first()).toContainText('Saved from an ingredient search');
    await expect(cards.nth(1)).toContainText('Chicken · Japanese');

    // Removing is immediate, with a six-second Undo.
    await page.getByRole('button', { name: 'Save Spicy Arrabiata Penne to favourites' }).click();
    await expect(cards).toHaveCount(1);
    const toast = page.locator('app-toast');
    await expect(toast).toContainText('Removed Spicy Arrabiata Penne from favourites.');
    await toast.getByRole('button', { name: 'Undo' }).click();
    await expect(cards).toHaveCount(2);
    await expect(cards.first()).toContainText('Spicy Arrabiata Penne');

    await page.getByRole('button', { name: 'Save Spicy Arrabiata Penne to favourites' }).click();
    await page.getByRole('button', { name: 'Save Teriyaki Chicken Casserole to favourites' }).click();
    await expect(page.getByRole('heading', { level: 1, name: 'No favourites yet' })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Favourites', exact: true })).toBeVisible();
  });

  test('the Undo toast goes away after six seconds', async ({ page }) => {
    await page.clock.install();
    await page.goto('/recipe/52773');
    await page.locator('.recipe__save').click();
    await page.locator('.recipe__save').click();
    const toast = page.locator('app-toast');
    await expect(toast).toContainText('Removed');
    await page.mouse.move(0, 0);
    await page.clock.runFor(6100);
    await expect(toast.getByRole('button', { name: 'Undo' })).toHaveCount(0);

    await page.goto('/favourites');
    await expect(page.getByRole('heading', { level: 1, name: 'No favourites yet' })).toBeVisible();
  });
});
