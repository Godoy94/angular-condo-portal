import { TestBed } from '@angular/core/testing';
import { StatusBadgeComponent } from './status-badge/status-badge';
import { EmptyStateComponent } from './empty-state/empty-state';
import { ToastContainerComponent } from './toast-container/toast-container';
import { FinanceBarChartComponent } from './charts/finance-bar-chart/finance-bar-chart';
import { CategoryBarsChartComponent } from './charts/category-bars-chart/category-bars-chart';
import { ToastService } from '../../core/services/toast.service';

describe('Shared UI & Chart Components', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        StatusBadgeComponent,
        EmptyStateComponent,
        ToastContainerComponent,
        FinanceBarChartComponent,
        CategoryBarsChartComponent,
      ],
    }).compileComponents();
  });

  it('StatusBadgeComponent renders label and applies tone class', () => {
    const fixture = TestBed.createComponent(StatusBadgeComponent);
    fixture.componentRef.setInput('label', 'Confirmada');
    fixture.componentRef.setInput('tone', 'success');
    fixture.detectChanges();
    const span = fixture.nativeElement.querySelector('.badge') as HTMLElement;
    expect(span.textContent?.trim()).toBe('Confirmada');
    expect(span.classList.contains('tone-success')).toBe(true);
  });

  it('StatusBadgeComponent defaults to neutral tone', () => {
    const fixture = TestBed.createComponent(StatusBadgeComponent);
    fixture.componentRef.setInput('label', 'Padrão');
    fixture.detectChanges();
    const span = fixture.nativeElement.querySelector('.badge') as HTMLElement;
    expect(span.classList.contains('tone-neutral')).toBe(true);
  });

  it('EmptyStateComponent renders icon, title, and description', () => {
    const fixture = TestBed.createComponent(EmptyStateComponent);
    fixture.componentRef.setInput('icon', '📦');
    fixture.componentRef.setInput('title', 'Sem itens');
    fixture.componentRef.setInput('description', 'Nenhum registro encontrado.');
    fixture.detectChanges();
    const text = (fixture.nativeElement as HTMLElement).textContent;
    expect(text).toContain('📦');
    expect(text).toContain('Sem itens');
    expect(text).toContain('Nenhum registro encontrado.');
  });

  it('ToastContainerComponent renders active toasts and dismisses on click', () => {
    const fixture = TestBed.createComponent(ToastContainerComponent);
    const toastService = TestBed.inject(ToastService);
    toastService.show('Aviso salvo!', 'success', 0);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Aviso salvo!');
    const closeBtn = el.querySelector('.toast-close') as HTMLButtonElement;
    closeBtn.click();
    fixture.detectChanges();
    expect(toastService.toasts().length).toBe(0);
  });

  it('FinanceBarChartComponent renders two bars per month and accessible aria-label', () => {
    const fixture = TestBed.createComponent(FinanceBarChartComponent);
    fixture.componentRef.setInput('data', [
      { month: '2026-11', label: 'Nov/26', receitas: 60000, despesas: 50000, saldo: 10000, inadimplenciaPct: 3.1 },
      { month: '2026-12', label: 'Dez/26', receitas: 70000, despesas: 62000, saldo: 8000, inadimplenciaPct: 2.8 },
    ]);
    fixture.detectChanges();
    const svg = fixture.nativeElement.querySelector('svg') as SVGElement;
    expect(svg.getAttribute('aria-label')).toContain('2 meses');
    expect(svg.querySelectorAll('.bar-income').length).toBe(2);
    expect(svg.querySelectorAll('.bar-expense').length).toBe(2);
  });

  it('FinanceBarChartComponent handles empty dataset gracefully', () => {
    const fixture = TestBed.createComponent(FinanceBarChartComponent);
    fixture.componentRef.setInput('data', []);
    fixture.detectChanges();
    expect(fixture.componentInstance.bars().length).toBe(0);
  });

  it('CategoryBarsChartComponent renders all expense categories with percentages', () => {
    const fixture = TestBed.createComponent(CategoryBarsChartComponent);
    fixture.componentRef.setInput('items', [
      { category: 'Folha & Portaria', amount: 30000, percentage: 50 },
      { category: 'Água & Energia', amount: 15000, percentage: 25 },
      { category: 'Manutenção', amount: 15000, percentage: 25 },
    ]);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.cat-row').length).toBe(3);
    expect(el.textContent).toContain('Folha & Portaria');
    expect(el.textContent).toContain('50%');
  });
});
