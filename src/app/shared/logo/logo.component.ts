import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Steaming-bowl mark and the RecipeGen wordmark. */
@Component({
  selector: 'app-logo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (mark()) {
      <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <path d="M4 15h24a12 12 0 0 1-24 0z" fill="#B8401A" />
        <path
          d="M12 11c0-2 2-2 2-4.5M18 11c0-2 2-2 2-4.5"
          fill="none"
          stroke="#F4B740"
          stroke-width="2.4"
          stroke-linecap="round"
        />
      </svg>
    }
    <span class="wordmark">Recipe<span class="wordmark__gen">Gen</span></span>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      gap: 10px;
    }
    .wordmark {
      font-family: var(--rg-font-display);
      font-size: 24px;
      font-weight: 800;
      line-height: 1;
      letter-spacing: -0.02em;
      color: var(--rg-ink);
    }
    .wordmark__gen {
      color: var(--rg-primary);
    }
    :host(.logo--small) .wordmark {
      font-size: 18px;
    }
    /* Leaves room for three header icons on 320px screens. */
    @media (max-width: 374px) {
      :host {
        gap: 6px;
      }
      .wordmark {
        font-size: 20px;
      }
    }
  `,
})
export class LogoComponent {
  readonly mark = input(true);
}
