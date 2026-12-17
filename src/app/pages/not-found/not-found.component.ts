import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>Page not found</h1>
    <div class="empty-state">
      <p>There's nothing at this address. It may have moved, or the link may be mistyped.</p>
      <div class="button-row">
        <a routerLink="/" class="btn btn--primary">Go to the home page</a>
        <a routerLink="/search" class="btn btn--secondary">Search recipes</a>
      </div>
    </div>
  `,
})
export class NotFoundComponent {}
