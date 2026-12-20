import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Poll, PollStatus } from '../../core/models/condo.models';
import { CondoStoreService } from '../../core/services/condo-store.service';
import { ToastService } from '../../core/services/toast.service';
import { formatDateBR } from '../../core/utils/formatters';
import { minDateValidator, trimmedMinLength } from '../../core/utils/validators';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-polls',
  imports: [ReactiveFormsModule, StatusBadgeComponent, EmptyStateComponent],
  templateUrl: './polls.component.html',
  styleUrl: './polls.component.scss',
})
export class PollsComponent {
  readonly store = inject(CondoStoreService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly statusFilter = signal<'all' | PollStatus>('all');
  readonly showCreateForm = signal(false);

  readonly pollForm = this.fb.nonNullable.group({
    title: ['', [trimmedMinLength(6), Validators.maxLength(120)]],
    description: ['', [trimmedMinLength(10), Validators.maxLength(400)]],
    deadline: ['2027-01-15', [Validators.required, minDateValidator('2026-12-20')]],
    quorumTarget: [40, [Validators.required, Validators.min(10), Validators.max(80)]],
    option1: ['', [trimmedMinLength(2)]],
    option2: ['', [trimmedMinLength(2)]],
    option3: [''],
  });

  readonly formatDate = formatDateBR;

  readonly filteredPolls = computed(() => {
    const status = this.statusFilter();
    return this.store.polls().filter((p) => status === 'all' || p.status === status);
  });

  toggleCreateForm(): void {
    this.showCreateForm.update((v) => !v);
  }

  getTotalVotes(poll: Poll): number {
    return poll.options.reduce((sum, opt) => sum + opt.votes, 0);
  }

  getOptionPercent(poll: Poll, votes: number): number {
    const total = this.getTotalVotes(poll);
    if (total === 0) return 0;
    return Math.round((votes / total) * 100);
  }

  getQuorumPercent(poll: Poll): number {
    const total = this.getTotalVotes(poll);
    if (poll.quorumTarget <= 0) return 100;
    return Math.min(100, Math.round((total / poll.quorumTarget) * 100));
  }

  getVotedOptionId(poll: Poll): string | undefined {
    return poll.votedUnits[this.store.activeProfile().unit];
  }

  vote(pollId: string, optionId: string): void {
    const res = this.store.voteInPoll(pollId, optionId);
    if (!res.ok) {
      this.toast.show(res.error ?? 'Não foi possível registrar seu voto.', 'error');
      return;
    }
    this.toast.show(`Voto registrado pela ${this.store.activeProfile().unit}!`, 'success');
  }

  submitPoll(): void {
    if (this.pollForm.invalid) {
      this.pollForm.markAllAsTouched();
      return;
    }
    const raw = this.pollForm.getRawValue();
    const res = this.store.createPoll({
      title: raw.title,
      description: raw.description,
      deadline: raw.deadline,
      quorumTarget: Number(raw.quorumTarget),
      options: [raw.option1, raw.option2, raw.option3].filter((o) => o.trim().length > 0),
    });
    if (!res.ok) {
      this.toast.show(res.error ?? 'Erro ao criar enquete.', 'error');
      return;
    }
    this.pollForm.reset({
      title: '',
      description: '',
      deadline: '2027-01-15',
      quorumTarget: 40,
      option1: '',
      option2: '',
      option3: '',
    });
    this.showCreateForm.set(false);
    this.toast.show('Nova enquete publicada para votação dos moradores!', 'success');
  }
}
