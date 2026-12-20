import { TestBed } from '@angular/core/testing';
import { CondoStoreService, STORAGE_KEY } from './condo-store.service';
import { formatDateBR, formatDateTimeBR, formatMonthLabel } from '../utils/formatters';

describe('CondoStoreService persistence & edge cases', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('hydrates persisted state from localStorage on startup', () => {
    TestBed.configureTestingModule({});
    const first = TestBed.inject(CondoStoreService);
    first.setProfileRole('morador');
    TestBed.flushEffects();
    const raw = localStorage.getItem(STORAGE_KEY);
    expect(raw).toBeTruthy();

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const second = TestBed.inject(CondoStoreService);
    expect(second.profileRole()).toBe('morador');
  });

  it('falls back to seed data if localStorage contains corrupted JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{invalid json');
    TestBed.configureTestingModule({});
    const store = TestBed.inject(CondoStoreService);
    expect(store.notices().length).toBeGreaterThanOrEqual(5);
  });

  it('returns error when cancelling non-existent reservation', () => {
    TestBed.configureTestingModule({});
    const store = TestBed.inject(CondoStoreService);
    expect(store.cancelReservation('res-unknown').ok).toBe(false);
  });

  it('returns error when creating reservation for unknown area', () => {
    TestBed.configureTestingModule({});
    const store = TestBed.inject(CondoStoreService);
    const res = store.createReservation({
      areaId: 'invalid-area',
      date: '2026-12-28',
      period: 'Manhã',
      unit: '402',
      residentName: 'Camila',
      guests: 5,
      notes: '',
    });
    expect(res.ok).toBe(false);
  });

  it('returns error when confirming pickup for unknown package', () => {
    TestBed.configureTestingModule({});
    const store = TestBed.inject(CondoStoreService);
    expect(store.confirmPackagePickup('pkg-missing', 'Camila').ok).toBe(false);
  });

  it('rejects short occurrence comment and unknown occurrence status update', () => {
    TestBed.configureTestingModule({});
    const store = TestBed.inject(CondoStoreService);
    expect(store.addOccurrenceComment('occ-1', 'ok').ok).toBe(false);
    expect(store.updateOccurrenceStatus('occ-missing', 'Resolvida').ok).toBe(false);
  });

  it('rejects invalid poll option or poll with fewer than 2 options', () => {
    TestBed.configureTestingModule({});
    const store = TestBed.inject(CondoStoreService);
    store.setProfileRole('morador');
    expect(store.voteInPoll('poll-1', 'opt-nonexistent').ok).toBe(false);
    expect(store.voteInPoll('poll-missing', 'opt-1a').ok).toBe(false);

    store.setProfileRole('sindico');
    const badPoll = store.createPoll({
      title: 'Enquete inválida',
      description: 'Menos de duas opções.',
      deadline: '2027-01-10',
      quorumTarget: 30,
      options: ['Apenas uma'],
    });
    expect(badPoll.ok).toBe(false);
  });

  it('handles invalid date strings gracefully in formatters', () => {
    expect(formatDateBR('not-a-date')).toBe('not-a-date');
    expect(formatDateTimeBR('not-a-date')).toBe('not-a-date');
    expect(formatMonthLabel('2026-99')).toBe('99/26');
  });
});
