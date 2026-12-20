import { TestBed } from '@angular/core/testing';
import { OccurrencesComponent } from './occurrences.component';
import { CondoStoreService } from '../../core/services/condo-store.service';

describe('OccurrencesComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [OccurrencesComponent],
    }).compileComponents();
  });

  it('opens a new occurrence via Reactive Form', () => {
    const fixture = TestBed.createComponent(OccurrencesComponent);
    const store = TestBed.inject(CondoStoreService);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    const initial = store.occurrences().length;
    comp.occurrenceForm.setValue({
      title: 'Interfone da portaria com chiado',
      category: 'Elétrica',
      priority: 'Média',
      location: 'Portaria Principal',
      description: 'O áudio do interfone apresenta ruído constante ao falar com o Bloco B.',
    });
    comp.submitOccurrence();
    expect(store.occurrences().length).toBe(initial + 1);
  });

  it('filters occurrences by status and priority', () => {
    const fixture = TestBed.createComponent(OccurrencesComponent);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.statusFilter.set('Aberta');
    expect(comp.filteredOccurrences().every((o) => o.status === 'Aberta')).toBe(true);

    comp.statusFilter.set('all');
    comp.priorityFilter.set('Alta');
    expect(comp.filteredOccurrences().every((o) => o.priority === 'Alta')).toBe(true);
  });

  it('adds follow-up comment and updates status as Síndico', () => {
    const fixture = TestBed.createComponent(OccurrencesComponent);
    const store = TestBed.inject(CondoStoreService);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.commentDrafts.set({ 'occ-2': 'Encanador agendado para amanhã.' });
    comp.addComment('occ-2');
    const occ = store.occurrences().find((o) => o.id === 'occ-2')!;
    expect(occ.comments.length).toBe(1);

    const fakeEvent = { target: { value: 'Resolvida' } } as unknown as Event;
    comp.changeStatus('occ-2', fakeEvent);
    expect(store.occurrences().find((o) => o.id === 'occ-2')?.status).toBe('Resolvida');
  });
});
