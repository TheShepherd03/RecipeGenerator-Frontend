import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RecipeSummary } from '../../models/recipe.model';
import { RecipeCardComponent } from '../recipe-card/recipe-card.component';

/** A responsive grid of recipe cards (compact rows on phones if asked). */
@Component({
  selector: 'app-recipe-grid',
  imports: [RecipeCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul
      class="card-grid"
      [class.card-grid--rows]="rowsOnPhone()"
      [class.card-grid--scroll]="scrollOnPhone()"
      role="list"
    >
      @for (recipe of recipes(); track recipe.id; let i = $index) {
        <li>
          <app-recipe-card
            [recipe]="recipe"
            [tone]="i"
            [priority]="i < priorityCount()"
            [rowOnPhone]="rowsOnPhone()"
            [fallbackMeta]="fallbackMeta()"
          />
        </li>
      }
    </ul>
  `,
})
export class RecipeGridComponent {
  readonly recipes = input.required<readonly RecipeSummary[]>();
  /** How many leading photos to load eagerly. */
  readonly priorityCount = input(0);
  readonly rowsOnPhone = input(false);
  /** One row that scrolls sideways under 600px. */
  readonly scrollOnPhone = input(false);
  readonly fallbackMeta = input('');
}
