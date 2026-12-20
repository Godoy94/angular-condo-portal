import { Injectable, computed, effect, signal } from '@angular/core';
import {
  COMMON_AREAS,
  MONTHLY_INADIMPLENCIA,
  PROFILES,
  createInitialState,
} from '../data/seed-data';
import {
  ActionResult,
  ActiveProfile,
  CommonArea,
  CondoPackage,
  CondoState,
  ExpenseCategory,
  FinancialTransaction,
  MonthlyFinancialSummary,
  Notice,
  NoticeCategory,
  Occurrence,
  OccurrenceCategory,
  OccurrencePriority,
  OccurrenceStatus,
  Poll,
  Reservation,
  ReservationPeriod,
  UserRole,
} from '../models/condo.models';
import { formatMonthLabel, generatePickupCode } from '../utils/formatters';

export const STORAGE_KEY = 'condovivo_state_v1';

export interface CreateNoticeInput {
  title: string;
  category: NoticeCategory;
  content: string;
  pinned?: boolean;
}

export interface CreateReservationInput {
  areaId: string;
  date: string;
  period: ReservationPeriod;
  unit: string;
  residentName: string;
  guests: number;
  notes: string;
}

export interface CreatePackageInput {
  unit: string;
  residentName: string;
  carrier: string;
  trackingCode: string;
  notes: string;
}

export interface CreateOccurrenceInput {
  title: string;
  category: OccurrenceCategory;
  priority: OccurrencePriority;
  location: string;
  description: string;
}

export interface CreatePollInput {
  title: string;
  description: string;
  deadline: string;
  quorumTarget: number;
  options: string[];
}

const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Folha & Portaria',
  'Água & Energia',
  'Manutenção',
  'Limpeza',
  'Fundo de Reserva',
];

@Injectable({ providedIn: 'root' })
export class CondoStoreService {
  readonly commonAreas: readonly CommonArea[] = COMMON_AREAS;
  private readonly _state = signal<CondoState>(this.loadState());

  readonly profileRole = computed<UserRole>(() => this._state().profileRole);
  readonly activeProfile = computed<ActiveProfile>(() => PROFILES[this._state().profileRole]);
  readonly isSindico = computed<boolean>(() => this._state().profileRole === 'sindico');

  readonly notices = computed<Notice[]>(() =>
    [...this._state().notices].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    }),
  );

  readonly reservations = computed<Reservation[]>(() =>
    [...this._state().reservations].sort((a, b) => a.date.localeCompare(b.date)),
  );

  readonly packages = computed<CondoPackage[]>(() =>
    [...this._state().packages].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt)),
  );

  readonly occurrences = computed<Occurrence[]>(() =>
    [...this._state().occurrences].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  );

  readonly polls = computed<Poll[]>(() =>
    [...this._state().polls].sort((a, b) => {
      if (a.status !== b.status) return a.status === 'Ativa' ? -1 : 1;
      return b.createdAt.localeCompare(a.createdAt);
    }),
  );

  readonly transactions = computed<FinancialTransaction[]>(() =>
    [...this._state().transactions].sort((a, b) => b.date.localeCompare(a.date)),
  );

  readonly reserveFundBalance = computed<number>(() => this._state().reserveFundBalance);

  // Dashboard KPIs
  readonly pendingPackagesCount = computed(
    () => this._state().packages.filter((p) => p.status === 'Aguardando retirada').length,
  );

  readonly confirmedReservationsCount = computed(
    () => this._state().reservations.filter((r) => r.status === 'Confirmada').length,
  );

  readonly openOccurrencesCount = computed(
    () => this._state().occurrences.filter((o) => o.status !== 'Resolvida').length,
  );

  readonly activePollsCount = computed(
    () => this._state().polls.filter((p) => p.status === 'Ativa').length,
  );

  readonly availableMonths = computed<string[]>(() => {
    const months = new Set(this._state().transactions.map((t) => t.month));
    return [...months].sort();
  });

  readonly monthlySummaries = computed<MonthlyFinancialSummary[]>(() => {
    const txs = this._state().transactions;
    return this.availableMonths().map((month) => {
      const monthTxs = txs.filter((t) => t.month === month);
      const receitas = monthTxs
        .filter((t) => t.type === 'Receita')
        .reduce((acc, t) => acc + t.amount, 0);
      const despesas = monthTxs
        .filter((t) => t.type === 'Despesa')
        .reduce((acc, t) => acc + t.amount, 0);
      return {
        month,
        label: formatMonthLabel(month),
        receitas,
        despesas,
        saldo: receitas - despesas,
        inadimplenciaPct: MONTHLY_INADIMPLENCIA[month] ?? 3.0,
      };
    });
  });

  constructor() {
    effect(() => {
      const snapshot = this._state();
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
      } catch {
        // ignore storage quota errors
      }
    });
  }

  getAreaById(areaId: string): CommonArea | undefined {
    return this.commonAreas.find((area) => area.id === areaId);
  }

  setProfileRole(role: UserRole): void {
    this._state.update((state) => ({ ...state, profileRole: role }));
  }

  toggleProfileRole(): void {
    this.setProfileRole(this.profileRole() === 'sindico' ? 'morador' : 'sindico');
  }

  resetDemoData(): void {
    const fresh = createInitialState();
    this._state.set(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
  }

  // Notices
  addNotice(input: CreateNoticeInput): ActionResult<Notice> {
    if (!this.isSindico()) {
      return { ok: false, error: 'Apenas o síndico pode publicar avisos oficiais no mural.' };
    }
    const title = input.title.trim();
    const content = input.content.trim();
    if (title.length < 5 || content.length < 10) {
      return { ok: false, error: 'Preencha título e conteúdo válidos para o aviso.' };
    }
    const notice: Notice = {
      id: `not-${Date.now()}`,
      title,
      category: input.category,
      content,
      author: `${this.activeProfile().name} (${this.activeProfile().roleLabel})`,
      createdAt: new Date().toISOString(),
      pinned: Boolean(input.pinned),
    };
    this._state.update((state) => ({
      ...state,
      notices: [notice, ...state.notices],
    }));
    return { ok: true, data: notice };
  }

  deleteNotice(id: string): ActionResult {
    if (!this.isSindico()) {
      return { ok: false, error: 'Apenas o síndico pode remover avisos do mural.' };
    }
    this._state.update((state) => ({
      ...state,
      notices: state.notices.filter((n) => n.id !== id),
    }));
    return { ok: true };
  }

  // Reservations
  hasReservationConflict(areaId: string, date: string, period: ReservationPeriod): boolean {
    return this._state().reservations.some(
      (r) =>
        r.status === 'Confirmada' &&
        r.areaId === areaId &&
        r.date === date &&
        r.period === period,
    );
  }

  createReservation(input: CreateReservationInput): ActionResult<Reservation> {
    const area = this.getAreaById(input.areaId);
    if (!area) {
      return { ok: false, error: 'Espaço comum inválido.' };
    }
    if (input.guests < 1 || input.guests > area.capacity) {
      return {
        ok: false,
        error: `Número de convidados deve ser entre 1 e ${area.capacity} para ${area.name}.`,
      };
    }
    if (this.hasReservationConflict(input.areaId, input.date, input.period)) {
      return {
        ok: false,
        error: `Conflito de agenda: ${area.name} já está reservado em ${input.date} no período da ${input.period}.`,
      };
    }
    const reservation: Reservation = {
      id: `res-${Date.now()}`,
      areaId: input.areaId,
      date: input.date,
      period: input.period,
      unit: input.unit.trim(),
      residentName: input.residentName.trim(),
      guests: input.guests,
      notes: input.notes.trim(),
      status: 'Confirmada',
      createdAt: new Date().toISOString(),
    };
    this._state.update((state) => ({
      ...state,
      reservations: [reservation, ...state.reservations],
    }));
    return { ok: true, data: reservation };
  }

  cancelReservation(id: string): ActionResult {
    const exists = this._state().reservations.some((r) => r.id === id);
    if (!exists) {
      return { ok: false, error: 'Reserva não encontrada.' };
    }
    this._state.update((state) => ({
      ...state,
      reservations: state.reservations.map((r) =>
        r.id === id ? { ...r, status: 'Cancelada' } : r,
      ),
    }));
    return { ok: true };
  }

  // Packages
  registerPackage(input: CreatePackageInput): ActionResult<CondoPackage> {
    const existingCodes = this._state().packages.map((p) => p.pickupCode);
    const pkg: CondoPackage = {
      id: `pkg-${Date.now()}`,
      unit: input.unit.trim(),
      residentName: input.residentName.trim(),
      carrier: input.carrier.trim(),
      trackingCode: input.trackingCode.trim().toUpperCase(),
      pickupCode: generatePickupCode(existingCodes),
      notes: input.notes.trim(),
      status: 'Aguardando retirada',
      receivedAt: new Date().toISOString(),
    };
    this._state.update((state) => ({
      ...state,
      packages: [pkg, ...state.packages],
    }));
    return { ok: true, data: pkg };
  }

  confirmPackagePickup(id: string, pickedUpBy: string): ActionResult<CondoPackage> {
    const name = pickedUpBy.trim();
    if (name.length < 2) {
      return { ok: false, error: 'Informe quem realizou a retirada da encomenda.' };
    }
    const target = this._state().packages.find((p) => p.id === id);
    if (!target) {
      return { ok: false, error: 'Encomenda não encontrada.' };
    }
    if (target.status === 'Retirada') {
      return { ok: false, error: 'Esta encomenda já foi retirada.' };
    }
    const updated: CondoPackage = {
      ...target,
      status: 'Retirada',
      pickedUpBy: name,
      pickedUpAt: new Date().toISOString(),
    };
    this._state.update((state) => ({
      ...state,
      packages: state.packages.map((p) => (p.id === id ? updated : p)),
    }));
    return { ok: true, data: updated };
  }

  // Occurrences
  createOccurrence(input: CreateOccurrenceInput): ActionResult<Occurrence> {
    const profile = this.activeProfile();
    const occurrence: Occurrence = {
      id: `occ-${Date.now()}`,
      title: input.title.trim(),
      category: input.category,
      priority: input.priority,
      location: input.location.trim(),
      description: input.description.trim(),
      reportedBy: profile.name,
      unit: profile.unit,
      status: 'Aberta',
      createdAt: new Date().toISOString(),
      comments: [],
    };
    this._state.update((state) => ({
      ...state,
      occurrences: [occurrence, ...state.occurrences],
    }));
    return { ok: true, data: occurrence };
  }

  updateOccurrenceStatus(id: string, status: OccurrenceStatus): ActionResult {
    if (!this.isSindico()) {
      return {
        ok: false,
        error: 'Apenas o síndico pode alterar o status das ocorrências.',
      };
    }
    const exists = this._state().occurrences.some((o) => o.id === id);
    if (!exists) {
      return { ok: false, error: 'Ocorrência não encontrada.' };
    }
    this._state.update((state) => ({
      ...state,
      occurrences: state.occurrences.map((o) => (o.id === id ? { ...o, status } : o)),
    }));
    return { ok: true };
  }

  addOccurrenceComment(id: string, text: string): ActionResult {
    const trimmed = text.trim();
    if (trimmed.length < 3) {
      return { ok: false, error: 'Digite um comentário com pelo menos 3 caracteres.' };
    }
    const profile = this.activeProfile();
    this._state.update((state) => ({
      ...state,
      occurrences: state.occurrences.map((o) =>
        o.id === id
          ? {
              ...o,
              comments: [
                ...o.comments,
                {
                  id: `cmt-${Date.now()}`,
                  author: profile.name,
                  role: profile.role,
                  text: trimmed,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : o,
      ),
    }));
    return { ok: true };
  }

  // Polls
  voteInPoll(pollId: string, optionId: string): ActionResult<Poll> {
    const unit = this.activeProfile().unit;
    const poll = this._state().polls.find((p) => p.id === pollId);
    if (!poll) {
      return { ok: false, error: 'Enquete não encontrada.' };
    }
    if (poll.status !== 'Ativa') {
      return { ok: false, error: 'Esta enquete já está encerrada.' };
    }
    if (poll.votedUnits[unit]) {
      return { ok: false, error: `A ${unit} já registrou voto nesta enquete.` };
    }
    const optionExists = poll.options.some((o) => o.id === optionId);
    if (!optionExists) {
      return { ok: false, error: 'Opção de voto inválida.' };
    }

    const updatedPoll: Poll = {
      ...poll,
      options: poll.options.map((o) => (o.id === optionId ? { ...o, votes: o.votes + 1 } : o)),
      votedUnits: { ...poll.votedUnits, [unit]: optionId },
    };

    this._state.update((state) => ({
      ...state,
      polls: state.polls.map((p) => (p.id === pollId ? updatedPoll : p)),
    }));
    return { ok: true, data: updatedPoll };
  }

  createPoll(input: CreatePollInput): ActionResult<Poll> {
    if (!this.isSindico()) {
      return { ok: false, error: 'Apenas o síndico pode abrir novas enquetes.' };
    }
    const cleanOptions = input.options.map((o) => o.trim()).filter((o) => o.length > 0);
    if (cleanOptions.length < 2) {
      return { ok: false, error: 'Informe pelo menos 2 opções de resposta.' };
    }
    const poll: Poll = {
      id: `poll-${Date.now()}`,
      title: input.title.trim(),
      description: input.description.trim(),
      status: 'Ativa',
      deadline: input.deadline,
      quorumTarget: Math.max(10, Math.min(80, input.quorumTarget)),
      totalUnits: 80,
      options: cleanOptions.map((label, idx) => ({
        id: `opt-${Date.now()}-${idx}`,
        label,
        votes: 0,
      })),
      votedUnits: {},
      createdAt: new Date().toISOString(),
    };
    this._state.update((state) => ({
      ...state,
      polls: [poll, ...state.polls],
    }));
    return { ok: true, data: poll };
  }

  // Finance helpers
  getExpenseBreakdownByMonth(month: string): { category: ExpenseCategory; amount: number; percentage: number }[] {
    const expenses = this._state().transactions.filter(
      (t) => t.type === 'Despesa' && (month === 'all' || t.month === month),
    );
    const total = expenses.reduce((sum, t) => sum + t.amount, 0);
    return EXPENSE_CATEGORIES.map((category) => {
      const amount = expenses
        .filter((t) => t.category === category)
        .reduce((sum, t) => sum + t.amount, 0);
      return {
        category,
        amount,
        percentage: total > 0 ? Math.round((amount / total) * 1000) / 10 : 0,
      };
    });
  }

  private loadState(): CondoState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CondoState>;
        if (
          parsed &&
          Array.isArray(parsed.notices) &&
          Array.isArray(parsed.reservations) &&
          Array.isArray(parsed.packages) &&
          Array.isArray(parsed.occurrences) &&
          Array.isArray(parsed.polls) &&
          Array.isArray(parsed.transactions)
        ) {
          return {
            ...createInitialState(),
            ...parsed,
          };
        }
      }
    } catch {
      // fallback to initial seed
    }
    return createInitialState();
  }
}
