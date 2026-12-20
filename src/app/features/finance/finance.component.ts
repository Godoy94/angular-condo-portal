import { Component, computed, inject, signal } from '@angular/core';
import { TransactionType } from '../../core/models/condo.models';
import { CondoStoreService } from '../../core/services/condo-store.service';
import { ToastService } from '../../core/services/toast.service';
import {
  buildTransactionsCsv,
  formatCurrencyBRL,
  formatDateBR,
  formatMonthLabel,
} from '../../core/utils/formatters';
import { CategoryBarsChartComponent } from '../../shared/components/charts/category-bars-chart/category-bars-chart';
import { FinanceBarChartComponent } from '../../shared/components/charts/finance-bar-chart/finance-bar-chart';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-finance',
  imports: [
    StatusBadgeComponent,
    EmptyStateComponent,
    FinanceBarChartComponent,
    CategoryBarsChartComponent,
  ],
  templateUrl: './finance.component.html',
  styleUrl: './finance.component.scss',
})
export class FinanceComponent {
  readonly store = inject(CondoStoreService);
  private readonly toast = inject(ToastService);

  readonly selectedMonth = signal<string>('2026-12');
  readonly selectedType = signal<'all' | TransactionType>('all');
  readonly searchQuery = signal('');

  readonly formatBRL = formatCurrencyBRL;
  readonly formatDate = formatDateBR;
  readonly formatMonth = formatMonthLabel;

  readonly currentMonthSummary = computed(() => {
    const month = this.selectedMonth();
    const summaries = this.store.monthlySummaries();
    if (month === 'all') {
      const receitas = summaries.reduce((s, m) => s + m.receitas, 0);
      const despesas = summaries.reduce((s, m) => s + m.despesas, 0);
      const avgInad =
        summaries.length > 0
          ? Math.round(
              (summaries.reduce((s, m) => s + m.inadimplenciaPct, 0) / summaries.length) * 10,
            ) / 10
          : 0;
      return {
        month: 'all',
        label: 'Acumulado (6 meses)',
        receitas,
        despesas,
        saldo: receitas - despesas,
        inadimplenciaPct: avgInad,
      };
    }
    return (
      summaries.find((s) => s.month === month) ??
      summaries[summaries.length - 1] ?? {
        month,
        label: formatMonthLabel(month),
        receitas: 0,
        despesas: 0,
        saldo: 0,
        inadimplenciaPct: 0,
      }
    );
  });

  readonly categoryBreakdown = computed(() =>
    this.store.getExpenseBreakdownByMonth(this.selectedMonth()),
  );

  readonly filteredTransactions = computed(() => {
    const month = this.selectedMonth();
    const type = this.selectedType();
    const query = this.searchQuery().trim().toLowerCase();
    return this.store.transactions().filter((tx) => {
      const matchMonth = month === 'all' || tx.month === month;
      const matchType = type === 'all' || tx.type === type;
      const matchQuery =
        !query ||
        tx.description.toLowerCase().includes(query) ||
        tx.category.toLowerCase().includes(query);
      return matchMonth && matchType && matchQuery;
    });
  });

  onMonthChange(event: Event): void {
    this.selectedMonth.set((event.target as HTMLSelectElement).value);
  }

  onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  exportCsv(): void {
    const rows = this.filteredTransactions();
    if (!rows.length) {
      this.toast.show('Não há lançamentos para exportar neste filtro.', 'error');
      return;
    }
    const csv = buildTransactionsCsv(rows);
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `condovivo-prestacao-${this.selectedMonth()}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
    this.toast.show(`Arquivo CSV exportado com ${rows.length} lançamentos.`, 'success');
  }
}
