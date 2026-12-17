import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  viewChild,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { FavouritesService } from './services/favourites.service';

/** App shell: skip link, header navigation, main content and footer. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  protected readonly favourites = inject(FavouritesService);
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  protected readonly links = [
    { path: '/', label: 'Home', exact: true },
    { path: '/search', label: 'Search', exact: false },
    { path: '/browse', label: 'Browse', exact: false },
  ];

  constructor() {
    // After moving to another page (not just a new query string), put keyboard
    // and screen-reader focus at the start of the new content.
    let previousPath: string | undefined;
    const subscription = inject(Router)
      .events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        const path = event.urlAfterRedirects.split(/[?#]/)[0];
        if (previousPath !== undefined && path !== previousPath) {
          this.main().nativeElement.focus({ preventScroll: true });
        }
        previousPath = path;
      });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }
}
