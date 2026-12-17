import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  ActivatedRouteSnapshot,
  NavigationEnd,
  Router,
  RouterLink,
  RouterLinkActive,
  RouterOutlet,
} from '@angular/router';
import { filter } from 'rxjs';
import { AnnouncerService } from './services/announcer.service';
import { FavouritesService } from './services/favourites.service';
import { IconComponent } from './shared/icon/icon.component';
import { LogoComponent } from './shared/logo/logo.component';
import { QuickSearchComponent } from './shared/quick-search/quick-search.component';
import { ToastComponent } from './shared/toast/toast.component';

function deepest(route: ActivatedRouteSnapshot): ActivatedRouteSnapshot {
  return route.firstChild ? deepest(route.firstChild) : route;
}

/** App shell: skip link, header, main content, footer, toast and live region. */
@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    IconComponent,
    LogoComponent,
    QuickSearchComponent,
    ToastComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {
  protected readonly favourites = inject(FavouritesService);
  protected readonly announcer = inject(AnnouncerService);
  private readonly main = viewChild.required<ElementRef<HTMLElement>>('main');

  /** Pages with their own search box (home, search, 404) hide the header one. */
  protected readonly pageHasSearch = signal(true);

  constructor() {
    const router = inject(Router);
    // After moving to another page (not just a new query string), put keyboard
    // and screen-reader focus at the start of the new content.
    let previousPath: string | undefined;
    const subscription = router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.pageHasSearch.set(Boolean(deepest(router.routerState.snapshot.root).data['hasSearch']));
        const path = event.urlAfterRedirects.split(/[?#]/)[0];
        if (previousPath !== undefined && path !== previousPath) {
          this.main().nativeElement.focus({ preventScroll: true });
        }
        previousPath = path;
      });
    inject(DestroyRef).onDestroy(() => subscription.unsubscribe());
  }
}
