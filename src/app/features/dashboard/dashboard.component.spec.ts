import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DashboardComponent } from './dashboard.component';
import { CondoStoreService } from '../../core/services/condo-store.service';

describe('DashboardComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [DashboardComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('renders 5 KPI cards and the SVG financial mini-chart', () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.kpi-card').length).toBe(5);
    expect(el.querySelector('app-finance-bar-chart svg')).toBeTruthy();
  });

  it('filters notices by category and search query', () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.selectCategory('Assembleia');
    fixture.detectChanges();
    expect(comp.filteredNotices().every((n) => n.category === 'Assembleia')).toBe(true);

    comp.selectCategory('Todos');
    comp.searchQuery.set('elevadores');
    fixture.detectChanges();
    expect(comp.filteredNotices().length).toBe(1);
    expect(comp.filteredNotices()[0].title).toContain('elevadores');
  });

  it('publishes a new notice when Síndico submits valid form', () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    const store = TestBed.inject(CondoStoreService);
    const initialCount = store.notices().length;
    fixture.detectChanges();

    const comp = fixture.componentInstance;
    comp.toggleNoticeForm();
    comp.noticeForm.setValue({
      title: 'Limpeza da piscina amanhã',
      category: 'Manutenção',
      content: 'A piscina ficará interditada das 08h às 13h para tratamento químico.',
      pinned: true,
    });
    comp.submitNotice();
    fixture.detectChanges();

    expect(store.notices().length).toBe(initialCount + 1);
    expect(comp.showNoticeForm()).toBe(false);
  });

  it('hides publish notice button in Morador mode', () => {
    const fixture = TestBed.createComponent(DashboardComponent);
    const store = TestBed.inject(CondoStoreService);
    store.setProfileRole('morador');
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Modo Morador');
    expect(el.textContent).not.toContain('+ Publicar aviso');
  });
});
