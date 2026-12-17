import {
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  inject,
  input,
  linkedSignal,
  signal,
  viewChild,
} from '@angular/core';
import { Router } from '@angular/router';
import { SearchMode } from '../../models/recipe.model';
import { IconComponent } from '../icon/icon.component';

let nextId = 0;

export const MIN_QUERY_LENGTH = 2;

const COPY: Record<SearchMode, { label: string; placeholder: string }> = {
  name: { label: 'Search recipes by dish name', placeholder: 'Try “lasagne”, “curry” or “pie”' },
  ingredient: {
    label: 'Search recipes by main ingredient',
    placeholder: 'Try “chicken”, “salmon” or “eggs”',
  },
};

/**
 * Search box with a "Dish name / Main ingredient" toggle. The label and
 * placeholder follow the mode. Submitting navigates to /search?q=…&by=…, so
 * the query always lives in the URL.
 */
@Component({
  selector: 'app-search-form',
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './search-form.component.html',
  styleUrl: './search-form.component.css',
  host: { '[class]': "'search-form--' + variant()" },
})
export class SearchFormComponent {
  private readonly router = inject(Router);
  private readonly inputRef = viewChild.required<ElementRef<HTMLInputElement>>('input');

  /** Initial values, e.g. from the current URL. */
  readonly query = input('');
  readonly by = input<SearchMode>('name');
  /** "hero" on the home page, "bar" above search results. */
  readonly variant = input<'hero' | 'bar'>('hero');
  /** Re-run the search straight away when the mode changes (on /search). */
  readonly searchOnModeChange = input(false);

  protected readonly id = `search-${nextId++}`;
  protected readonly modes: readonly { value: SearchMode; label: string }[] = [
    { value: 'name', label: 'Dish name' },
    { value: 'ingredient', label: 'Main ingredient' },
  ];

  protected readonly text = linkedSignal(() => this.query());
  protected readonly mode = linkedSignal(() => this.by());
  protected readonly copy = computed(() => COPY[this.mode()]);
  protected readonly showHint = signal(false);

  onInput(event: Event): void {
    this.text.set((event.target as HTMLInputElement).value);
    if (this.text().trim().length >= MIN_QUERY_LENGTH) {
      this.showHint.set(false);
    }
  }

  clear(): void {
    this.text.set('');
    this.showHint.set(false);
    this.inputRef().nativeElement.focus();
  }

  changeMode(mode: SearchMode): void {
    if (mode === this.mode()) {
      return;
    }
    this.mode.set(mode);
    if (this.searchOnModeChange() && this.text().trim().length >= MIN_QUERY_LENGTH) {
      this.go();
    }
  }

  submit(event: Event): void {
    event.preventDefault();
    if (this.text().trim().length < MIN_QUERY_LENGTH) {
      this.showHint.set(true);
      this.inputRef().nativeElement.focus();
      return;
    }
    this.go();
  }

  private go(): void {
    void this.router.navigate(['/search'], {
      queryParams: { q: this.text().trim(), by: this.mode() },
    });
  }
}
