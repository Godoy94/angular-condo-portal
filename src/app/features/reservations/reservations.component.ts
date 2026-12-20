import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ReservationPeriod, ReservationStatus } from '../../core/models/condo.models';
import { CondoStoreService } from '../../core/services/condo-store.service';
import { ToastService } from '../../core/services/toast.service';
import { formatCurrencyBRL, formatDateBR } from '../../core/utils/formatters';
import { maxCapacityValidator, minDateValidator, trimmedMinLength } from '../../core/utils/validators';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-reservations',
  imports: [ReactiveFormsModule, StatusBadgeComponent, EmptyStateComponent],
  templateUrl: './reservations.component.html',
  styleUrl: './reservations.component.scss',
})
export class ReservationsComponent {
  readonly store = inject(CondoStoreService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly periods: ReservationPeriod[] = ['Manhã', 'Tarde', 'Noite'];
  readonly filterAreaId = signal<string>('all');
  readonly filterStatus = signal<'all' | ReservationStatus>('all');
  readonly conflictError = signal<string | null>(null);

  readonly formatBRL = formatCurrencyBRL;
  readonly formatDate = formatDateBR;

  readonly selectedAreaId = signal<string>(this.store.commonAreas[0].id);

  readonly selectedArea = computed(
    () => this.store.getAreaById(this.selectedAreaId()) ?? this.store.commonAreas[0],
  );

  readonly bookingForm = this.fb.nonNullable.group({
    areaId: [this.store.commonAreas[0].id, [Validators.required]],
    date: ['2026-12-26', [Validators.required, minDateValidator('2026-12-20')]],
    period: ['Tarde' as ReservationPeriod, [Validators.required]],
    unit: [this.store.activeProfile().unit, [trimmedMinLength(3)]],
    residentName: [this.store.activeProfile().name, [trimmedMinLength(3)]],
    guests: [
      10,
      [Validators.required, maxCapacityValidator(() => this.selectedArea().capacity)],
    ],
    notes: ['', [Validators.maxLength(240)]],
  });

  readonly filteredReservations = computed(() => {
    const areaId = this.filterAreaId();
    const status = this.filterStatus();
    return this.store.reservations().filter((r) => {
      const matchArea = areaId === 'all' || r.areaId === areaId;
      const matchStatus = status === 'all' || r.status === status;
      return matchArea && matchStatus;
    });
  });

  onAreaChange(areaId: string): void {
    this.selectedAreaId.set(areaId);
    this.bookingForm.controls.guests.updateValueAndValidity();
    this.conflictError.set(null);
  }

  pickAreaForBooking(areaId: string): void {
    this.bookingForm.controls.areaId.setValue(areaId);
    this.onAreaChange(areaId);
  }

  submitBooking(): void {
    this.conflictError.set(null);
    this.bookingForm.controls.guests.updateValueAndValidity();
    if (this.bookingForm.invalid) {
      this.bookingForm.markAllAsTouched();
      return;
    }

    const raw = this.bookingForm.getRawValue();
    const result = this.store.createReservation({
      ...raw,
      guests: Number(raw.guests),
    });

    if (!result.ok) {
      this.conflictError.set(result.error ?? 'Não foi possível confirmar a reserva.');
      this.toast.show(result.error ?? 'Conflito na reserva.', 'error');
      return;
    }

    this.bookingForm.patchValue({ notes: '' });
    this.toast.show(`Reserva de ${this.selectedArea().name} confirmada!`, 'success');
  }

  cancelBooking(id: string): void {
    const res = this.store.cancelReservation(id);
    if (res.ok) {
      this.toast.show('Reserva cancelada e horário liberado na agenda.', 'info');
    }
  }

  getAreaName(areaId: string): string {
    return this.store.getAreaById(areaId)?.name ?? areaId;
  }
}
