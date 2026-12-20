import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { CondoStoreService } from './core/services/condo-store.service';
import { ThemeService } from './core/services/theme.service';

describe('App Shell', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('creates the app shell and renders CondoVivo brand', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('CondoVivo');
    expect(el.querySelectorAll('.nav-link').length).toBe(6);
  });

  it('switches profile between Síndico and Morador', () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(CondoStoreService);
    fixture.detectChanges();

    fixture.componentInstance.switchProfile('morador');
    fixture.detectChanges();
    expect(store.isSindico()).toBe(false);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Unidade 402');
  });

  it('toggles light/dark theme', () => {
    const fixture = TestBed.createComponent(App);
    const theme = TestBed.inject(ThemeService);
    fixture.detectChanges();
    expect(theme.theme()).toBe('light');
    theme.toggle();
    expect(theme.theme()).toBe('dark');
  });

  it('toggles and closes mobile drawer', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    expect(fixture.componentInstance.mobileNavOpen()).toBe(false);
    fixture.componentInstance.toggleMobileNav();
    expect(fixture.componentInstance.mobileNavOpen()).toBe(true);
    fixture.componentInstance.closeMobileNav();
    expect(fixture.componentInstance.mobileNavOpen()).toBe(false);
  });

  it('restores demo data', () => {
    const fixture = TestBed.createComponent(App);
    const store = TestBed.inject(CondoStoreService);
    store.registerPackage({
      unit: '901 · Bloco B',
      residentName: 'João Silva',
      carrier: 'Jadlog',
      trackingCode: 'JDL-0001',
      notes: '',
    });
    expect(store.pendingPackagesCount()).toBe(4);
    fixture.componentInstance.restoreDemoData();
    expect(store.pendingPackagesCount()).toBe(3);
  });
});
