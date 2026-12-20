import { Component, computed, input } from '@angular/core';

export type BadgeTone = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'neutral';

@Component({
  selector: 'app-status-badge',
  template: `<span class="badge" [class]="toneClass()">{{ label() }}</span>`,
  styles: [
    `
      .badge {
        display: inline-flex;
        align-items: center;
        gap: 0.3rem;
        padding: 0.2rem 0.6rem;
        border-radius: 999px;
        font-size: 0.75rem;
        font-weight: 600;
        white-space: nowrap;
      }
      .tone-primary {
        background: var(--primary-soft);
        color: var(--primary-text);
      }
      .tone-success {
        background: var(--success-soft);
        color: var(--success-text);
      }
      .tone-warning {
        background: var(--warning-soft);
        color: var(--warning-text);
      }
      .tone-danger {
        background: var(--danger-soft);
        color: var(--danger-text);
      }
      .tone-info {
        background: var(--info-soft);
        color: var(--info-text);
      }
      .tone-purple {
        background: var(--purple-soft);
        color: var(--purple-text);
      }
      .tone-neutral {
        background: var(--surface-alt);
        color: var(--text-muted);
        border: 1px solid var(--border);
      }
    `,
  ],
})
export class StatusBadgeComponent {
  readonly label = input.required<string>();
  readonly tone = input<BadgeTone>('neutral');
  readonly toneClass = computed(() => `tone-${this.tone()}`);
}
