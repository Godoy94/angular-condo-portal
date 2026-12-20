import { TestBed } from '@angular/core/testing';
import { PackagesComponent } from './packages.component';
import { CondoStoreService } from '../../core/services/condo-store.service';

describe('PackagesComponent', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [PackagesComponent],
    }).compileComponents();
  });

  it('registers a new package and generates a 6-digit pickup code', () => {
    const fixture = TestBed.createComponent(PackagesComponent);
    const store = TestBed.inject(CondoStoreService);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    const initial = store.packages().length;
    comp.packageForm.setValue({
      unit: '802 · Bloco A',
      residentName: 'Diego Martins',
      carrier: 'Amazon Logística',
      trackingCode: 'AMZ-887766',
      notes: 'Pacote pequeno',
    });
    comp.submitPackage();
    fixture.detectChanges();

    expect(store.packages().length).toBe(initial + 1);
    expect(store.packages()[0].pickupCode).toMatch(/^\d{6}$/);
  });

  it('filters packages by status and search term', () => {
    const fixture = TestBed.createComponent(PackagesComponent);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    comp.statusFilter.set('Aguardando retirada');
    expect(comp.filteredPackages().every((p) => p.status === 'Aguardando retirada')).toBe(true);

    comp.statusFilter.set('all');
    comp.searchQuery.set('482910');
    expect(comp.filteredPackages().length).toBe(1);
  });

  it('confirms package pickup inline', () => {
    const fixture = TestBed.createComponent(PackagesComponent);
    const store = TestBed.inject(CondoStoreService);
    fixture.detectChanges();
    const comp = fixture.componentInstance;

    const pendingBefore = store.pendingPackagesCount();
    comp.startPickup('pkg-1', 'Camila Ferreira');
    comp.confirmPickup('pkg-1');
    fixture.detectChanges();

    expect(store.pendingPackagesCount()).toBe(pendingBefore - 1);
    expect(comp.activePickupId()).toBeNull();
  });
});
