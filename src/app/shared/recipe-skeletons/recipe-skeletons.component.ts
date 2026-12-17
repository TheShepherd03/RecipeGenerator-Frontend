import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Placeholder cards with the same size as real ones, so nothing jumps when
 * results arrive. Hidden from assistive technology: the page announces
 * loading separately. The shimmer stops with prefers-reduced-motion.
 */
@Component({
  selector: 'app-recipe-skeletons',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    <ul class="card-grid" [class.card-grid--rows]="rowsOnPhone()" [class.rows]="rowsOnPhone()" role="list">
      @for (i of items(); track i) {
        <li class="sk">
          <div class="skeleton sk__photo"></div>
          <div class="sk__body">
            <div class="skeleton sk__line"></div>
            <div class="skeleton sk__line sk__line--short"></div>
          </div>
        </li>
      }
    </ul>
  `,
  styles: `
    .sk__photo {
      aspect-ratio: 4 / 3;
      border-radius: var(--rg-radius-photo);
    }
    .sk__line {
      height: 16px;
      width: 80%;
      margin-top: 14px;
    }
    .sk__line--short {
      height: 12px;
      width: 50%;
      margin-top: 10px;
    }
    @media (max-width: 600px) {
      .sk__photo {
        aspect-ratio: 1;
        border-radius: var(--rg-radius-md);
      }
      .rows .sk {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 12px 0;
        border-top: 1px solid var(--rg-line-soft);
      }
      .rows .sk__photo {
        flex: 0 0 96px;
        height: 96px;
      }
      .rows .sk__body {
        flex: 1;
      }
      .rows .sk__line {
        margin-top: 0;
      }
    }
  `,
})
export class RecipeSkeletonsComponent {
  readonly count = input(8);
  readonly rowsOnPhone = input(false);
  readonly items = computed(() => Array.from({ length: this.count() }, (_, i) => i));
}
