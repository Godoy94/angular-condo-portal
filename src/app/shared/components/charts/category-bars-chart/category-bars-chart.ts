import { Component, computed, input } from '@angular/core';
import { ExpenseCategory } from '../../../../core/models/condo.models';
import { formatCurrencyBRL } from '../../../../core/utils/formatters';

export interface CategoryBreakdownItem {
  category: ExpenseCategory;
  amount: number;
  percentage: number;
}

const COLORS = ['#0f766e', '#2563eb', '#d97706', '#7c3aed', '#059669'];

@Component({
  selector: 'app-category-bars-chart',
  template: `
    <div class="cat-chart" role="img" [attr.aria-label]="ariaLabel()">
      @for (row of rows(); track row.category) {
        <div class="cat-row">
          <div class="cat-meta">
            <span class="cat-name">{{ row.category }}</span>
            <span class="cat-val">
              {{ formatBRL(row.amount) }}
              <span class="cat-pct">({{ row.percentage }}%)</span>
            </span>
          </div>
          <svg class="cat-svg" viewBox="0 0 300 10" aria-hidden="true">
            <rect x="0" y="0" width="300" height="10" rx="5" class="bar-track" />
            <rect
              x="0"
              y="0"
              [attr.width]="row.barW"
              height="10"
              rx="5"
              [attr.fill]="row.color"
            />
          </svg>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .cat-chart {
        display: flex;
        flex-direction: column;
        gap: 0.9rem;
      }
      .cat-row {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
      }
      .cat-meta {
        display: flex;
        justify-content: space-between;
        gap: 0.5rem;
        font-size: 0.85rem;
      }
      .cat-name {
        font-weight: 600;
        color: var(--text);
      }
      .cat-val {
        font-weight: 600;
        color: var(--text);
      }
      .cat-pct {
        font-weight: 400;
        color: var(--text-subtle);
      }
      .cat-svg {
        width: 100%;
        height: 10px;
        display: block;
      }
      .bar-track {
        fill: var(--surface-alt);
      }
    `,
  ],
})
export class CategoryBarsChartComponent {
  readonly items = input.required<CategoryBreakdownItem[]>();
  readonly formatBRL = formatCurrencyBRL;

  readonly ariaLabel = computed(
    () => `Distribuição de despesas condominiais em ${this.items().length} categorias`,
  );

  readonly rows = computed(() =>
    this.items().map((item, idx) => ({
      ...item,
      color: COLORS[idx % COLORS.length],
      barW: Math.max(4, Math.min(300, (item.percentage / 100) * 300)),
    })),
  );
}
