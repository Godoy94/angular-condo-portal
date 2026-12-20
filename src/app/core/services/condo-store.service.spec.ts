import { TestBed } from '@angular/core/testing';
import { CondoStoreService, STORAGE_KEY } from './condo-store.service';

describe('CondoStoreService', () => {
  let store: CondoStoreService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    store = TestBed.inject(CondoStoreService);
  });

  it('loads realistic initial seed data and KPIs', () => {
    expect(store.notices().length).toBeGreaterThanOrEqual(5);
    expect(store.commonAreas.length).toBe(5);
    expect(store.pendingPackagesCount()).toBe(3);
    expect(store.confirmedReservationsCount()).toBe(4);
    expect(store.openOccurrencesCount()).toBe(3);
    expect(store.activePollsCount()).toBe(2);
    expect(store.reserveFundBalance()).toBe(148650);
  });

  it('switches profile between Síndico and Morador', () => {
    expect(store.isSindico()).toBe(true);
    store.setProfileRole('morador');
    expect(store.isSindico()).toBe(false);
    expect(store.activeProfile().unit).toContain('402');
    store.toggleProfileRole();
    expect(store.isSindico()).toBe(true);
  });

  it('allows Síndico to publish and delete notices, but blocks Morador', () => {
    const created = store.addNotice({
      title: 'Aviso de teste importante',
      category: 'Segurança',
      content: 'Conteúdo detalhado do aviso para todos os moradores.',
      pinned: true,
    });
    expect(created.ok).toBe(true);
    expect(store.notices()[0].title).toBe('Aviso de teste importante');

    store.setProfileRole('morador');
    const blockedAdd = store.addNotice({
      title: 'Tentativa morador',
      category: 'Convivência',
      content: 'Texto longo o suficiente para passar validação.',
    });
    expect(blockedAdd.ok).toBe(false);

    const blockedDel = store.deleteNotice(created.data!.id);
    expect(blockedDel.ok).toBe(false);

    store.setProfileRole('sindico');
    const deleted = store.deleteNotice(created.data!.id);
    expect(deleted.ok).toBe(true);
  });

  it('creates a reservation and prevents double-booking same space, date and period', () => {
    const res1 = store.createReservation({
      areaId: 'churrasqueira',
      date: '2026-12-27',
      period: 'Noite',
      unit: 'Unidade 402 · Bloco A',
      residentName: 'Camila Ferreira',
      guests: 15,
      notes: 'Churrasco de fim de ano',
    });
    expect(res1.ok).toBe(true);
    expect(store.hasReservationConflict('churrasqueira', '2026-12-27', 'Noite')).toBe(true);

    const conflict = store.createReservation({
      areaId: 'churrasqueira',
      date: '2026-12-27',
      period: 'Noite',
      unit: 'Unidade 804 · Bloco B',
      residentName: 'Marcos Lima',
      guests: 10,
      notes: '',
    });
    expect(conflict.ok).toBe(false);
    expect(conflict.error).toContain('Conflito de agenda');
  });

  it('frees the slot once a reservation is cancelled', () => {
    const created = store.createReservation({
      areaId: 'coworking',
      date: '2026-12-28',
      period: 'Manhã',
      unit: 'Unidade 402 · Bloco A',
      residentName: 'Camila Ferreira',
      guests: 5,
      notes: '',
    });
    expect(created.ok).toBe(true);
    const cancelled = store.cancelReservation(created.data!.id);
    expect(cancelled.ok).toBe(true);
    expect(store.hasReservationConflict('coworking', '2026-12-28', 'Manhã')).toBe(false);
  });

  it('rejects reservation exceeding area max capacity', () => {
    const res = store.createReservation({
      areaId: 'pet-place',
      date: '2026-12-29',
      period: 'Manhã',
      unit: 'Unidade 402 · Bloco A',
      residentName: 'Camila Ferreira',
      guests: 25,
      notes: '',
    });
    expect(res.ok).toBe(false);
    expect(res.error).toContain('10');
  });

  it('registers incoming package with 6-digit pickup code and confirms pickup once', () => {
    const beforePending = store.pendingPackagesCount();
    const reg = store.registerPackage({
      unit: '601 · Bloco B',
      residentName: 'Fernanda Souza',
      carrier: 'Correios SEDEX',
      trackingCode: 'br999888777sp',
      notes: 'Caixa pequena',
    });
    expect(reg.ok).toBe(true);
    expect(reg.data!.pickupCode).toMatch(/^\d{6}$/);
    expect(reg.data!.trackingCode).toBe('BR999888777SP');
    expect(store.pendingPackagesCount()).toBe(beforePending + 1);

    const badPickup = store.confirmPackagePickup(reg.data!.id, ' ');
    expect(badPickup.ok).toBe(false);

    const okPickup = store.confirmPackagePickup(reg.data!.id, 'Fernanda Souza');
    expect(okPickup.ok).toBe(true);
    expect(okPickup.data!.status).toBe('Retirada');
    expect(okPickup.data!.pickedUpAt).toBeTruthy();
    expect(store.pendingPackagesCount()).toBe(beforePending);

    const duplicatePickup = store.confirmPackagePickup(reg.data!.id, 'Outro Morador');
    expect(duplicatePickup.ok).toBe(false);
  });

  it('handles occurrence creation, Síndico status update, and follow-up comments', () => {
    const created = store.createOccurrence({
      title: 'Portão de pedestres travando',
      category: 'Elétrica',
      priority: 'Alta',
      location: 'Entrada Principal',
      description: 'Fechadura eletromagnética não destrava no primeiro toque.',
    });
    expect(created.ok).toBe(true);

    const commentRes = store.addOccurrenceComment(created.data!.id, 'Técnico acionado hoje.');
    expect(commentRes.ok).toBe(true);
    const updatedOcc = store.occurrences().find((o) => o.id === created.data!.id);
    expect(updatedOcc?.comments.length).toBe(1);

    store.setProfileRole('morador');
    expect(store.updateOccurrenceStatus(created.data!.id, 'Resolvida').ok).toBe(false);

    store.setProfileRole('sindico');
    expect(store.updateOccurrenceStatus(created.data!.id, 'Resolvida').ok).toBe(true);
  });

  it('allows voting in active poll and prevents duplicate vote from the same unit', () => {
    store.setProfileRole('morador'); // Unidade 402 · Bloco A has not voted in poll-1
    const firstVote = store.voteInPoll('poll-1', 'opt-1a');
    expect(firstVote.ok).toBe(true);

    const duplicateVote = store.voteInPoll('poll-1', 'opt-1b');
    expect(duplicateVote.ok).toBe(false);
    expect(duplicateVote.error).toContain('já registrou voto');

    const closedVote = store.voteInPoll('poll-3', 'opt-3a');
    expect(closedVote.ok).toBe(false);
  });

  it('allows Síndico to create a new poll and blocks Morador', () => {
    store.setProfileRole('morador');
    const blocked = store.createPoll({
      title: 'Nova enquete bloqueada',
      description: 'Descrição longa para teste de permissão.',
      deadline: '2027-01-20',
      quorumTarget: 40,
      options: ['Sim', 'Não'],
    });
    expect(blocked.ok).toBe(false);

    store.setProfileRole('sindico');
    const ok = store.createPoll({
      title: 'Instalação de bicicletário coberto',
      description: 'Proposta de ampliação com 30 vagas no subsolo G1.',
      deadline: '2027-01-20',
      quorumTarget: 40,
      options: ['Aprovar', 'Rejeitar'],
    });
    expect(ok.ok).toBe(true);
    expect(ok.data!.options.length).toBe(2);
  });

  it('computes monthly financial summaries and expense category breakdown accurately', () => {
    const summaries = store.monthlySummaries();
    expect(summaries.length).toBe(6);
    const dec = summaries.find((s) => s.month === '2026-12')!;
    expect(dec.receitas).toBe(71650);
    expect(dec.despesas).toBe(66200);
    expect(dec.saldo).toBe(5450);

    const breakdown = store.getExpenseBreakdownByMonth('2026-12');
    expect(breakdown.length).toBe(5);
    const totalPct = breakdown.reduce((acc, item) => acc + item.percentage, 0);
    expect(Math.round(totalPct)).toBe(100);
  });

  it('resets demo data back to initial seed', () => {
    store.registerPackage({
      unit: '101 · Bloco A',
      residentName: 'Teste Reset',
      carrier: 'Loggi',
      trackingCode: 'TEST-1234',
      notes: '',
    });
    expect(store.pendingPackagesCount()).toBe(4);
    store.resetDemoData();
    expect(store.pendingPackagesCount()).toBe(3);
    expect(localStorage.getItem(STORAGE_KEY)).toBeTruthy();
  });
});
