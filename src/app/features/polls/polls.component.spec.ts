import { TestBed } from '@angular/core/testing';
import { PollsComponent } from './polls.component';
import { CondoStoreService } from '../../core/services/condo-store.service';

describe('PollsComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [PollsComponent],
    }).compileComponents();
  });

  it('renders active and closed polls and filters by status', () => {
    const fixture = TestBed.createComponent(PollsComponent);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    expect(comp.filteredPolls().length).toBe(3);
    comp.statusFilter.set('Ativa');
    expect(comp.filteredPolls().length).toBe(2);
    comp.statusFilter.set('Encerrada');
    expect(comp.filteredPolls().length).toBe(1);
  });

  it('allows active unit to vote once and computes percentages', () => {
    const fixture = TestBed.createComponent(PollsComponent);
    const store = TestBed.inject(CondoStoreService);
    store.setProfileRole('morador');
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    const pollBefore = store.polls().find((p) => p.id === 'poll-1')!;
    const votesBefore = comp.getTotalVotes(pollBefore);

    comp.vote('poll-1', 'opt-1a');
    const pollAfter = store.polls().find((p) => p.id === 'poll-1')!;
    expect(comp.getTotalVotes(pollAfter)).toBe(votesBefore + 1);
    expect(comp.getVotedOptionId(pollAfter)).toBe('opt-1a');

    // Duplicate vote should not increment
    comp.vote('poll-1', 'opt-1b');
    const pollAfterDup = store.polls().find((p) => p.id === 'poll-1')!;
    expect(comp.getTotalVotes(pollAfterDup)).toBe(votesBefore + 1);
  });

  it('allows Síndico to create a new poll via Reactive Form', () => {
    const fixture = TestBed.createComponent(PollsComponent);
    const store = TestBed.inject(CondoStoreService);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    const before = store.polls().length;
    comp.toggleCreateForm();
    comp.pollForm.setValue({
      title: 'Instalação de bicicletário coberto',
      description: 'Ampliação do bicicletário no G1 com 30 vagas numeradas.',
      deadline: '2027-01-20',
      quorumTarget: 40,
      option1: 'Aprovar projeto',
      option2: 'Adiar projeto',
      option3: '',
    });
    comp.submitPoll();
    expect(store.polls().length).toBe(before + 1);
    expect(comp.showCreateForm()).toBe(false);
  });
});
