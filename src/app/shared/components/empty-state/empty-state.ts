import { Component, input } from '@angular/core';

@Component({
  selector: 'app-empty-state',
  template: `
    <div class="empty-box" role="status">
      <div class="empty-icon" aria-hidden="true">{{ icon() }}</div>
      <h3 class="empty-title">{{ title() }}</h3>
      @if (description()) {
        <p class="empty-desc">{{ description() }}</p>
      }
    </div>
  `,
  styles: [
    `
      .empty-box {
        text-align: center;
        padding: 2.25rem 1.25rem;
        border: 1px dashed var(--border-strong);
        border-radius: var(--radius-md);
        background: var(--surface-alt);
      }
      .empty-icon {
        font-size: 1.85rem;
        margin-bottom: 0.5rem;
      }
      .empty-title {
        font-size: 1rem;
        font-weight: 600;
        color: var(--text);
      }
      .empty-desc {
        margin-top: 0.3rem;
        font-size: 0.875rem;
        color: var(--text-subtle);
      }
    `,
  ],
})
export class EmptyStateComponent {
  readonly icon = input<string>('📭');
  readonly title = input.required<string>();
  readonly description = input<string>('');
}
