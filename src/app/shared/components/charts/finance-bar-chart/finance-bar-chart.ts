import { Component, computed, input } from '@angular/core';
import { MonthlyFinancialSummary } from '../../../../core/models/condo.models';
import { formatCurrencyBRL } from '../../../../core/utils/formatters';

@Component({
  selector: 'app-finance-bar-chart',
  template: `
    <div class="chart-wrapper">
      <div class="chart-legend" aria-hidden="true">
        <span class="legend-item">
          <span class="dot dot-income"></span> Receitas
        </span>
        <span class="legend-item">
          <span class="dot dot-expense"></span> Despesas
        </span>
      </div>

      <svg
        class="chart-svg"
        [attr.viewBox]="'0 0 ' + svgWidth + ' ' + svgHeight"
        role="img"
        [attr.aria-label]="ariaLabel()"
      >
        @for (tick of gridTicks(); track tick.y) {
          <line
            [attr.x1]="padLeft"
            [attr.x2]="svgWidth - padRight"
            [attr.y1]="tick.y"
            [attr.y2]="tick.y"
            class="grid-line"
          />
          <text [attr.x]="padLeft - 8" [attr.y]="tick.y + 4" text-anchor="end" class="axis-label">
            {{ tick.label }}
          </text>
        }

        @for (bar of bars(); track bar.month) {
          <g>
            <rect
              [attr.x]="bar.incomeX"
              [attr.y]="bar.incomeY"
              [attr.width]="bar.barWidth"
              [attr.height]="bar.incomeH"
              rx="4"
              class="bar-income"
            >
              <title>{{ bar.label }} — Receitas: {{ formatBRL(bar.receitas) }}</title>
            </rect>
            <rect
              [attr.x]="bar.expenseX"
              [attr.y]="bar.expenseY"
              [attr.width]="bar.barWidth"
              [attr.height]="bar.expenseH"
              rx="4"
              class="bar-expense"
            >
              <title>{{ bar.label }} — Despesas: {{ formatBRL(bar.despesas) }}</title>
            </rect>
            <text
              [attr.x]="bar.centerX"
              [attr.y]="svgHeight - 8"
              text-anchor="middle"
              class="axis-label"
            >
              {{ bar.label }}
            </text>
          </g>
        }
      </svg>
    </div>
  `,
  styles: [
    `
      .chart-wrapper {
        width: 100%;
      }
      .chart-legend {
        display: flex;
        gap: 1rem;
        justify-content: flex-end;
        margin-bottom: 0.45rem;
        font-size: 0.8rem;
        color: var(--text-muted);
      }
      .legend-item {
        display: inline-flex;
        align-items: center;
        gap: 0.35rem;
      }
      .dot {
        width: 10px;
        height: 10px;
        border-radius: 3px;
        display: inline-block;
      }
      .dot-income {
        background: var(--primary);
      }
      .dot-expense {
        background: var(--danger);
      }
      .chart-svg {
        width: 100%;
        height: auto;
        display: block;
      }
      .grid-line {
        stroke: var(--border);
        stroke-dasharray: 3 3;
      }
      .axis-label {
        fill: var(--text-subtle);
        font-size: 11px;
      }
      .bar-income {
        fill: var(--primary);
      }
      .bar-expense {
        fill: var(--danger);
        opacity: 0.85;
      }
    `,
  ],
})
export class FinanceBarChartComponent {
  readonly data = input.required<MonthlyFinancialSummary[]>();
  readonly compact = input<boolean>(false);

  readonly svgWidth = 560;
  readonly svgHeight = 210;
  readonly padLeft = 52;
  readonly padRight = 14;
  readonly padTop = 12;
  readonly padBottom = 28;

  readonly formatBRL = formatCurrencyBRL;

  readonly maxValue = computed(() => {
    const items = this.data();
    const peak = items.reduce((acc, item) => Math.max(acc, item.receitas, item.despesas), 0);
    return peak > 0 ? Math.ceil(peak / 10000) * 10000 : 10000;
  });

  readonly ariaLabel = computed(() => {
    const count = this.data().length;
    return `Gráfico comparativo de receitas e despesas condominiais dos últimos ${count} meses`;
  });

  readonly gridTicks = computed(() => {
    const max = this.maxValue();
    const chartH = this.svgHeight - this.padTop - this.padBottom;
    return [0, 0.5, 1].map((ratio) => {
      const value = Math.round(max * ratio);
      const y = this.padTop + chartH * (1 - ratio);
      return {
        y,
        label: value === 0 ? 'R$ 0' : `${Math.round(value / 1000)}k`,
      };
    });
  });

  readonly bars = computed(() => {
    const items = this.data();
    if (!items.length) return [];
    const max = this.maxValue();
    const chartW = this.svgWidth - this.padLeft - this.padRight;
    const chartH = this.svgHeight - this.padTop - this.padBottom;
    const slotW = chartW / items.length;
    const barWidth = Math.min(22, Math.max(10, slotW * 0.28));
    const gap = 4;

    return items.map((item, idx) => {
      const centerX = this.padLeft + slotW * idx + slotW / 2;
      const incomeH = Math.max(2, (item.receitas / max) * chartH);
      const expenseH = Math.max(2, (item.despesas / max) * chartH);
      return {
        ...item,
        centerX,
        barWidth,
        incomeX: centerX - barWidth - gap / 2,
        incomeY: this.padTop + chartH - incomeH,
        incomeH,
        expenseX: centerX + gap / 2,
        expenseY: this.padTop + chartH - expenseH,
        expenseH,
      };
    });
  });
}
