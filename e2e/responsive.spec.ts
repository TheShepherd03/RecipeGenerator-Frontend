import { Page } from '@playwright/test';
import { expect, test } from './fixtures';

async function expectNoHorizontalScroll(page: Page): Promise<void> {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

/** Every visible link and button in `scope` is at least 44px tall. */
async function expectTouchTargets(page: Page, scope: string): Promise<void> {
  const small = await page.locator(`${scope} :is(a, button)`).evaluateAll((elements) =>
    elements
      .filter((el) => el.getClientRects().length > 0 && !el.closest('.visually-hidden'))
      .map((el) => ({ text: el.textContent?.trim(), height: el.getBoundingClientRect().height }))
      .filter((target) => target.height < 44),
  );
  expect(small).toEqual([]);
}

test.describe('small screens (320px)', () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test('key pages fit without horizontal scrolling and keep 44px targets', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('a.circle')).toHaveCount(3);
    await expect(page.locator('app-recipe-card').first()).toBeVisible();
    await expectNoHorizontalScroll(page);
    await expectTouchTargets(page, 'header');
    await expectTouchTargets(page, '.hero');
    // Icon-only header: the labels are there for screen readers only.
    await expect(page.getByRole('link', { name: 'Browse' }).locator('.site-nav__label')).not.toBeInViewport();

    // 16px or more stops iOS from zooming into the field.
    const fontSize = await page
      .getByRole('searchbox', { name: 'Search recipes by dish name' })
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(fontSize).toBeGreaterThanOrEqual(16);

    await page.goto('/search?q=teriyaki');
    await expect(page.locator('app-recipe-card')).toHaveCount(2);
    await expectNoHorizontalScroll(page);
    await expectTouchTargets(page, 'main');

    await page.goto('/recipe/52773');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expectNoHorizontalScroll(page);
    await expectTouchTargets(page, '.recipe__info');
    await expectTouchTargets(page, '.recipe__jump');

    await page.goto('/browse');
    await expect(page.locator('a.area')).toHaveCount(3);
    await expectNoHorizontalScroll(page);

    await page.goto('/this/does/not/exist');
    await expect(page.getByRole('heading', { name: 'This page is off the menu' })).toBeVisible();
    await expectNoHorizontalScroll(page);

    await page.goto('/favourites');
    await expect(page.getByRole('heading', { name: 'No favourites yet' })).toBeVisible();
    await expectNoHorizontalScroll(page);
  });
});

test.describe('motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the loading shimmer stops when reduced motion is requested', async ({ page, api }) => {
    api.delayMs = 2000;
    await page.goto('/search?q=teriyaki');
    const skeleton = page.locator('.skeleton').first();
    await expect(skeleton).toBeVisible();
    expect(await skeleton.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  });
});

test.describe('keyboard', () => {
  test('the skip link moves focus to the main content', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to main content' });
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();
    await expect(page).toHaveURL('/');
  });
});
