import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  OccurrenceCategory,
  OccurrencePriority,
  OccurrenceStatus,
} from '../../core/models/condo.models';
import { CondoStoreService } from '../../core/services/condo-store.service';
import { ToastService } from '../../core/services/toast.service';
import { formatDateTimeBR } from '../../core/utils/formatters';
import { trimmedMinLength } from '../../core/utils/validators';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state';
import { BadgeTone, StatusBadgeComponent } from '../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-occurrences',
  imports: [ReactiveFormsModule, StatusBadgeComponent, EmptyStateComponent],
  templateUrl: './occurrences.component.html',
  styleUrl: './occurrences.component.scss',
})
export class OccurrencesComponent {
  readonly store = inject(CondoStoreService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly categories: OccurrenceCategory[] = [
    'Hidráulica',
    'Elétrica',
    'Elevador',
    'Limpeza',
    'Convivência',
  ];
  readonly priorities: OccurrencePriority[] = ['Baixa', 'Média', 'Alta'];
  readonly statuses: OccurrenceStatus[] = ['Aberta', 'Em andamento', 'Resolvida'];

  readonly statusFilter = signal<'all' | OccurrenceStatus>('all');
  readonly priorityFilter = signal<'all' | OccurrencePriority>('all');
  readonly commentDrafts = signal<Record<string, string>>({});

  readonly occurrenceForm = this.fb.nonNullable.group({
    title: ['', [trimmedMinLength(5), Validators.maxLength(110)]],
    category: ['Hidráulica' as OccurrenceCategory, [Validators.required]],
    priority: ['Média' as OccurrencePriority, [Validators.required]],
    location: ['', [trimmedMinLength(3), Validators.maxLength(100)]],
    description: ['', [trimmedMinLength(10), Validators.maxLength(500)]],
  });

  readonly formatDateTime = formatDateTimeBR;

  readonly filteredOccurrences = computed(() => {
    const status = this.statusFilter();
    const priority = this.priorityFilter();
    return this.store.occurrences().filter((o) => {
      const matchStatus = status === 'all' || o.status === status;
      const matchPriority = priority === 'all' || o.priority === priority;
      return matchStatus && matchPriority;
    });
  });

  submitOccurrence(): void {
    if (this.occurrenceForm.invalid) {
      this.occurrenceForm.markAllAsTouched();
      return;
    }
    const result = this.store.createOccurrence(this.occurrenceForm.getRawValue());
    if (result.ok) {
      this.occurrenceForm.reset({
        title: '',
        category: 'Hidráulica',
        priority: 'Média',
        location: '',
        description: '',
      });
      this.toast.show('Ocorrência registrada e encaminhada para a administração.', 'success');
    }
  }

  changeStatus(id: string, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as OccurrenceStatus;
    const res = this.store.updateOccurrenceStatus(id, status);
    if (!res.ok) {
      this.toast.show(res.error ?? 'Sem permissão para alterar status.', 'error');
      return;
    }
    this.toast.show(`Status atualizado para "${status}".`, 'success');
  }

  getCommentDraft(id: string): string {
    return this.commentDrafts()[id] ?? '';
  }

  onCommentInput(id: string, event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.commentDrafts.update((map) => ({ ...map, [id]: value }));
  }

  addComment(id: string): void {
    const text = this.getCommentDraft(id);
    const res = this.store.addOccurrenceComment(id, text);
    if (!res.ok) {
      this.toast.show(res.error ?? 'Digite um comentário válido.', 'error');
      return;
    }
    this.commentDrafts.update((map) => ({ ...map, [id]: '' }));
    this.toast.show('Comentário adicionado à ocorrência.', 'info');
  }

  getPriorityTone(priority: OccurrencePriority): BadgeTone {
    if (priority === 'Alta') return 'danger';
    if (priority === 'Média') return 'warning';
    return 'info';
  }

  getStatusTone(status: OccurrenceStatus): BadgeTone {
    if (status === 'Resolvida') return 'success';
    if (status === 'Em andamento') return 'primary';
    return 'warning';
  }
}
