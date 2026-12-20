import { TestBed } from '@angular/core/testing';
import { ReservationsComponent } from './reservations.component';
import { CondoStoreService } from '../../core/services/condo-store.service';

describe('ReservationsComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [ReservationsComponent],
    }).compileComponents();
  });

  it('renders all 5 common areas in the catalog', () => {
    const fixture = TestBed.createComponent(ReservationsComponent);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.area-card').length).toBe(5);
    expect(el.textContent).toContain('Salão de Festas');
    expect(el.textContent).toContain('Pet Place');
  });

  it('validates guest count against selected space capacity', () => {
    const fixture = TestBed.createComponent(ReservationsComponent);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.pickAreaForBooking('pet-place'); // max 10
    comp.bookingForm.controls.guests.setValue(25);
    comp.bookingForm.controls.guests.markAsTouched();
    comp.bookingForm.controls.guests.updateValueAndValidity();
    expect(comp.bookingForm.controls.guests.errors?.['maxCapacity']).toBeTruthy();
  });

  it('books an area and surfaces conflict error on double-booking', () => {
    const fixture = TestBed.createComponent(ReservationsComponent);
    const store = TestBed.inject(CondoStoreService);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    const before = store.reservations().length;
    comp.bookingForm.setValue({
      areaId: 'quadra',
      date: '2026-12-27',
      period: 'Manhã',
      unit: 'Unidade 402 · Bloco A',
      residentName: 'Camila Ferreira',
      guests: 10,
      notes: 'Jogo de vôlei',
    });
    comp.submitBooking();
    expect(store.reservations().length).toBe(before + 1);
    expect(comp.conflictError()).toBeNull();

    // Try double-booking same slot
    comp.submitBooking();
    expect(comp.conflictError()).toContain('Conflito de agenda');
  });

  it('filters reservations by status and cancels a booking', () => {
    const fixture = TestBed.createComponent(ReservationsComponent);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.filterStatus.set('Cancelada');
    expect(comp.filteredReservations().length).toBe(1);

    comp.filterStatus.set('Confirmada');
    const firstId = comp.filteredReservations()[0].id;
    comp.cancelBooking(firstId);
    expect(comp.filteredReservations().some((r) => r.id === firstId)).toBe(false);
  });
});
