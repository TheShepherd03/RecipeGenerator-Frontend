import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RecipeSummary } from '../../models/recipe.model';

/** A recipe photo and title linking to its detail page. */
@Component({
  selector: 'app-recipe-card',
  imports: [NgOptimizedImage, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <article class="recipe-card">
      <a class="recipe-card__link" [routerLink]="['/recipe', recipe().id]">
        @if (recipe().image; as image) {
          <img
            class="recipe-card__image"
            [ngSrc]="image"
            width="350"
            height="350"
            ngSrcset="250w, 350w, 500w"
            sizes="(max-width: 30rem) 50vw, 16rem"
            alt=""
            [priority]="priority()"
          />
        } @else {
          <div class="recipe-card__image recipe-card__placeholder" aria-hidden="true">🍽</div>
        }
        <h3 class="recipe-card__title">{{ recipe().name }}</h3>
      </a>
      <ng-content />
    </article>
  `,
  styles: `
    :host {
      display: block;
      height: 100%;
    }
    .recipe-card {
      display: flex;
      flex-direction: column;
      height: 100%;
      background: var(--color-surface);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      overflow: hidden;
    }
    .recipe-card__link {
      display: flex;
      flex-direction: column;
      flex: 1;
      color: inherit;
      text-decoration: none;
    }
    .recipe-card__link:hover .recipe-card__title {
      text-decoration: underline;
    }
    .recipe-card__image {
      display: block;
      width: 100%;
      height: auto;
      aspect-ratio: 1;
      object-fit: cover;
      background: var(--color-muted-bg);
    }
    .recipe-card__placeholder {
      display: grid;
      place-items: center;
      font-size: 2.5rem;
    }
    .recipe-card__title {
      margin: 0;
      padding: var(--space-3);
      font-size: var(--text-base);
      line-height: 1.35;
      overflow-wrap: anywhere;
    }
  `,
})
export class RecipeCardComponent {
  readonly recipe = input.required<RecipeSummary>();
  /** Load eagerly with high priority (for the first cards above the fold). */
  readonly priority = input(false);
}
