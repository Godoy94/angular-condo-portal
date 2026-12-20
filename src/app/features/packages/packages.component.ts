import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { PackageStatus } from '../../core/models/condo.models';
import { CondoStoreService } from '../../core/services/condo-store.service';
import { ToastService } from '../../core/services/toast.service';
import { formatDateTimeBR } from '../../core/utils/formatters';
import { trimmedMinLength } from '../../core/utils/validators';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-packages',
  imports: [ReactiveFormsModule, StatusBadgeComponent, EmptyStateComponent],
  templateUrl: './packages.component.html',
  styleUrl: './packages.component.scss',
})
export class PackagesComponent {
  readonly store = inject(CondoStoreService);
  private readonly fb = inject(FormBuilder);
  private readonly toast = inject(ToastService);

  readonly statusFilter = signal<'all' | PackageStatus>('all');
  readonly searchQuery = signal('');
  readonly activePickupId = signal<string | null>(null);
  readonly pickupName = signal('');

  readonly carriers = [
    'Mercado Livre',
    'Amazon Logística',
    'Correios SEDEX',
    'Jadlog',
    'Loggi',
    'Shopee Express',
    'Outra transportadora',
  ];

  readonly packageForm = this.fb.nonNullable.group({
    unit: ['', [trimmedMinLength(2)]],
    residentName: ['', [trimmedMinLength(3)]],
    carrier: ['Mercado Livre', [Validators.required]],
    trackingCode: ['', [trimmedMinLength(4)]],
    notes: ['', [Validators.maxLength(160)]],
  });

  readonly formatDateTime = formatDateTimeBR;

  readonly filteredPackages = computed(() => {
    const status = this.statusFilter();
    const query = this.searchQuery().trim().toLowerCase();
    return this.store.packages().filter((pkg) => {
      const matchStatus = status === 'all' || pkg.status === status;
      const matchQuery =
        !query ||
        pkg.unit.toLowerCase().includes(query) ||
        pkg.residentName.toLowerCase().includes(query) ||
        pkg.pickupCode.toLowerCase().includes(query) ||
        pkg.trackingCode.toLowerCase().includes(query) ||
        pkg.carrier.toLowerCase().includes(query);
      return matchStatus && matchQuery;
    });
  });

  onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  onPickupNameInput(event: Event): void {
    this.pickupName.set((event.target as HTMLInputElement).value);
  }

  submitPackage(): void {
    if (this.packageForm.invalid) {
      this.packageForm.markAllAsTouched();
      return;
    }
    const result = this.store.registerPackage(this.packageForm.getRawValue());
    if (result.ok && result.data) {
      this.packageForm.reset({
        unit: '',
        residentName: '',
        carrier: 'Mercado Livre',
        trackingCode: '',
        notes: '',
      });
      this.toast.show(
        `Encomenda registrada! Código de retirada: ${result.data.pickupCode}`,
        'success',
      );
    }
  }

  startPickup(id: string, defaultName: string): void {
    this.activePickupId.set(id);
    this.pickupName.set(defaultName);
  }

  cancelPickup(): void {
    this.activePickupId.set(null);
    this.pickupName.set('');
  }

  confirmPickup(id: string): void {
    const result = this.store.confirmPackagePickup(id, this.pickupName());
    if (!result.ok) {
      this.toast.show(result.error ?? 'Erro ao confirmar retirada.', 'error');
      return;
    }
    this.activePickupId.set(null);
    this.pickupName.set('');
    this.toast.show('Retirada confirmada e registrada no histórico da portaria.', 'success');
  }
}
