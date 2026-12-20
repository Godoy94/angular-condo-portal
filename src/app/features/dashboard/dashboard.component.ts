import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { NoticeCategory } from '../../core/models/condo.models';
import { CondoStoreService } from '../../core/services/condo-store.service';
import { ToastService } from '../../core/services/toast.service';
import { formatCurrencyBRL, formatDateBR, formatDateTimeBR } from '../../core/utils/formatters';
import { trimmedMinLength } from '../../core/utils/validators';
import { FinanceBarChartComponent } from '../../shared/components/charts/finance-bar-chart/finance-bar-chart';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state';
import { BadgeTone, StatusBadgeComponent } from '../../shared/components/status-badge/status-badge';

const VALID_CATEGORIES: ('Todos' | NoticeCategory)[] = [
  'Todos',
  'Manutenção',
  'Segurança',
  'Assembleia',
  'Convivência',
];

@Component({
  selector: 'app-dashboard',
  imports: [
    RouterLink,
    ReactiveFormsModule,
    StatusBadgeComponent,
    EmptyStateComponent,
    FinanceBarChartComponent,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class DashboardComponent {
  readonly store = inject(CondoStoreService);
  private readonly fb = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  readonly categories = VALID_CATEGORIES;
  readonly noticeCategories: NoticeCategory[] = [
    'Manutenção',
    'Segurança',
    'Assembleia',
    'Convivência',
  ];

  readonly selectedCategory = signal<'Todos' | NoticeCategory>('Todos');
  readonly searchQuery = signal('');
  readonly showNoticeForm = signal(false);

  readonly noticeForm = this.fb.nonNullable.group({
    title: ['', [trimmedMinLength(5), Validators.maxLength(120)]],
    category: ['Manutenção' as NoticeCategory, [Validators.required]],
    content: ['', [trimmedMinLength(10), Validators.maxLength(600)]],
    pinned: [false],
  });

  readonly formatBRL = formatCurrencyBRL;
  readonly formatDate = formatDateBR;
  readonly formatDateTime = formatDateTimeBR;

  readonly upcomingReservations = computed(() =>
    this.store
      .reservations()
      .filter((r) => r.status === 'Confirmada')
      .slice(0, 4),
  );

  readonly filteredNotices = computed(() => {
    const category = this.selectedCategory();
    const query = this.searchQuery().trim().toLowerCase();
    return this.store.notices().filter((notice) => {
      const matchesCat = category === 'Todos' || notice.category === category;
      const matchesQuery =
        !query ||
        notice.title.toLowerCase().includes(query) ||
        notice.content.toLowerCase().includes(query) ||
        notice.author.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });
  });

  constructor() {
    this.route.queryParamMap.subscribe((params) => {
      const cat = params.get('categoria') as 'Todos' | NoticeCategory | null;
      if (cat && VALID_CATEGORIES.includes(cat)) {
        this.selectedCategory.set(cat);
      } else {
        this.selectedCategory.set('Todos');
      }
      this.searchQuery.set(params.get('q') ?? '');
    });
  }

  selectCategory(category: 'Todos' | NoticeCategory): void {
    this.selectedCategory.set(category);
    this.syncQueryParams();
  }

  onSearchInput(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchQuery.set(value);
    this.syncQueryParams();
  }

  toggleNoticeForm(): void {
    this.showNoticeForm.update((v) => !v);
  }

  submitNotice(): void {
    if (this.noticeForm.invalid) {
      this.noticeForm.markAllAsTouched();
      return;
    }
    const result = this.store.addNotice(this.noticeForm.getRawValue());
    if (!result.ok) {
      this.toast.show(result.error ?? 'Não foi possível publicar o aviso.', 'error');
      return;
    }
    this.noticeForm.reset({
      title: '',
      category: 'Manutenção',
      content: '',
      pinned: false,
    });
    this.showNoticeForm.set(false);
    this.toast.show('Aviso publicado no mural do condomínio.', 'success');
  }

  removeNotice(id: string): void {
    const res = this.store.deleteNotice(id);
    if (res.ok) {
      this.toast.show('Aviso removido do mural.', 'info');
    } else if (res.error) {
      this.toast.show(res.error, 'error');
    }
  }

  getAreaName(areaId: string): string {
    return this.store.getAreaById(areaId)?.name ?? areaId;
  }

  getCategoryTone(category: NoticeCategory): BadgeTone {
    switch (category) {
      case 'Manutenção':
        return 'warning';
      case 'Segurança':
        return 'danger';
      case 'Assembleia':
        return 'purple';
      case 'Convivência':
        return 'info';
    }
  }

  private syncQueryParams(): void {
    const categoria = this.selectedCategory();
    const q = this.searchQuery().trim();
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        categoria: categoria === 'Todos' ? null : categoria,
        q: q || null,
      },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
