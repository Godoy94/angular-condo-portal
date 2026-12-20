import { TestBed } from '@angular/core/testing';
import { FinanceComponent } from './finance.component';

describe('FinanceComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [FinanceComponent],
    }).compileComponents();
  });

  it('renders KPI summary and both accessible SVG charts', () => {
    const fixture = TestBed.createComponent(FinanceComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.kpi-card').length).toBe(4);
    expect(el.querySelector('app-finance-bar-chart svg')).toBeTruthy();
    expect(el.querySelector('app-category-bars-chart svg')).toBeTruthy();
  });

  it('filters transactions by month, type and search term', () => {
    const fixture = TestBed.createComponent(FinanceComponent);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.selectedMonth.set('2026-12');
    expect(comp.filteredTransactions().length).toBe(7);

    comp.selectedType.set('Receita');
    expect(comp.filteredTransactions().length).toBe(2);

    comp.selectedType.set('all');
    comp.searchQuery.set('Sabesp');
    expect(comp.filteredTransactions().length).toBe(1);
  });

  it('computes 6-month cumulative summary when month is all', () => {
    const fixture = TestBed.createComponent(FinanceComponent);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.selectedMonth.set('all');
    const summary = comp.currentMonthSummary();
    expect(summary.label).toContain('6 meses');
    expect(summary.receitas).toBeGreaterThan(350000);
    expect(summary.saldo).toBe(summary.receitas - summary.despesas);
  });
});
