import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RecipeSummary } from '../../models/recipe.model';
import { RecipeCardComponent } from '../recipe-card/recipe-card.component';

/** A responsive list of recipe cards. */
@Component({
  selector: 'app-recipe-grid',
  imports: [RecipeCardComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="card-grid" role="list">
      @for (recipe of recipes(); track recipe.id; let i = $index) {
        <li>
          <app-recipe-card [recipe]="recipe" [priority]="i < priorityCount()" />
        </li>
      }
    </ul>
  `,
})
export class RecipeGridComponent {
  readonly recipes = input.required<readonly RecipeSummary[]>();
  /** How many leading images to load eagerly. */
  readonly priorityCount = input(0);
}
