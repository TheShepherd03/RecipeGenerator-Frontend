import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { QuickSearchComponent } from '../../shared/quick-search/quick-search.component';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink, QuickSearchComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap not-found">
      <p class="not-found__code" aria-hidden="true">404</p>
      <div class="not-found__text">
        <p class="eyebrow">Error 404</p>
        <h1 class="not-found__title">This page is off the menu</h1>
        <p class="not-found__lead">
          The link may be old, or the recipe is no longer in TheMealDB. Try searching for it instead.
        </p>
        <app-quick-search class="not-found__search" placeholder="Search by dish name" />
        <p class="not-found__links">
          <a routerLink="/">Go to the home page</a>
          <a routerLink="/browse">Browse categories</a>
        </p>
      </div>
    </div>
  `,
  styles: `
    .not-found {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: center;
      gap: 24px 64px;
      padding-top: 88px;
    }
    .not-found__code {
      color: var(--rg-ph-1);
      font-family: var(--rg-font-display);
      font-size: 180px;
      font-weight: 800;
      line-height: 1;
      letter-spacing: -0.05em;
    }
    .not-found__text {
      flex: 0 1 520px;
      min-width: 0;
    }
    .not-found__title {
      margin-top: 12px;
      font-size: var(--rg-text-h1-page);
    }
    .not-found__lead {
      margin-top: 20px;
      color: var(--rg-ink-2);
      font-size: 18px;
      line-height: 1.55;
    }
    .not-found__search {
      display: block;
      margin-top: 28px;
    }
    .not-found__links {
      display: flex;
      flex-wrap: wrap;
      gap: 0 20px;
      margin-top: 16px;
      font-weight: 600;
    }
    .not-found__links a {
      display: inline-flex;
      align-items: center;
      min-height: var(--rg-tap);
    }
    @media (max-width: 600px) {
      .not-found {
        justify-content: flex-start;
        padding-top: 32px;
      }
      .not-found__code {
        font-size: 96px;
      }
    }
  `,
})
export class NotFoundComponent {}
