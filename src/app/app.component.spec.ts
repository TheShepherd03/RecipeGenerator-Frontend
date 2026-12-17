import { TestBed } from '@angular/core/testing';
import { Title } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { clearFavourites, provideTestEnvironment, SUMMARIES, text } from '../testing/test-helpers';
import { AppComponent } from './app.component';
import { FavouritesService } from './services/favourites.service';
import { FavouriteActionsService } from './services/favourite-actions.service';

describe('AppComponent', () => {
  beforeEach(() => {
    clearFavourites();
    TestBed.configureTestingModule({ providers: provideTestEnvironment() });
  });
  afterEach(() => clearFavourites());

  const visibleLinks = (root: Element) =>
    [...root.querySelectorAll<HTMLAnchorElement>('a')].filter((a) => a.getClientRects().length > 0);

  it('has a skip link, main navigation and a favourites count', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    await TestBed.inject(Router).navigateByUrl('/');
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    document.body.appendChild(element);

    expect(text(element.querySelector('.skip-link'))).toBe('Skip to main content');
    expect(element.querySelector('a[aria-label="RecipeGen home"]')).not.toBeNull();
    const nav = element.querySelector('nav[aria-label="Main"]')!;
    expect(visibleLinks(nav).map((a) => text(a))).toEqual(['Search', 'Browse', 'Favourites']);
    // The home page has its own search box, so the header has none.
    expect(element.querySelector('app-quick-search')).toBeNull();
    expect(element.querySelector('.badge')).toBeNull();

    TestBed.inject(FavouritesService).add(SUMMARIES[0]);
    await fixture.whenStable();
    expect(text(element.querySelector('.badge'))).toBe('1 saved');
    element.remove();
  });

  it('shows a header search on pages without their own, which searches dish names', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const router = TestBed.inject(Router);
    await router.navigateByUrl('/favourites');
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    const input = element.querySelector<HTMLInputElement>('header input[type="search"]')!;
    expect(input).not.toBeNull();
    input.value = 'pie';
    input.dispatchEvent(new Event('input'));
    input.form!.requestSubmit();
    await fixture.whenStable();
    expect(router.url).toBe('/search?q=pie&by=name');
  });

  it('marks the current page and shows a 404 page for unknown URLs', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    await TestBed.inject(Router).navigateByUrl('/no/such/page');
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(text(element.querySelector('main h1'))).toBe('This page is off the menu');
    expect(TestBed.inject(Title).getTitle()).toBe('Page not found | RecipeGen');

    await TestBed.inject(Router).navigateByUrl('/browse');
    await fixture.whenStable();
    expect(text(element.querySelector('nav[aria-label="Main"] [aria-current="page"]'))).toBe('Browse');
    expect(document.activeElement).toBe(element.querySelector('main'));
  });

  it('shows the Undo toast and moves focus to it when its trigger disappears', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const element = fixture.nativeElement as HTMLElement;
    document.body.appendChild(element);
    TestBed.inject(FavouritesService).add(SUMMARIES[0]);
    (document.activeElement as HTMLElement | null)?.blur();

    TestBed.inject(FavouriteActionsService).toggle(SUMMARIES[0]);
    await fixture.whenStable();

    const toast = element.querySelector('app-toast [role="status"]')!;
    expect(text(toast)).toBe('Removed Teriyaki Chicken Casserole from favourites. Undo');
    expect(document.activeElement).toBe(toast.querySelector('button'));
    toast.querySelector<HTMLButtonElement>('button')!.click();
    await fixture.whenStable();
    expect(TestBed.inject(FavouritesService).count()).toBe(1);
    element.remove();
  });

  it('redirects the old /home URL to the home page', async () => {
    TestBed.createComponent(AppComponent);
    await TestBed.inject(Router).navigateByUrl('/home');
    expect(TestBed.inject(Router).url).toBe('/');
  });
});
