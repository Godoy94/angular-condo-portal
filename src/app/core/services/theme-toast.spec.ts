import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';
import { ToastService } from './toast.service';

describe('ThemeService & ToastService', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
  });

  it('ThemeService defaults to light and toggles to dark', () => {
    const service = TestBed.inject(ThemeService);
    expect(service.theme()).toBe('light');
    service.toggle();
    expect(service.theme()).toBe('dark');
    service.setTheme('light');
    expect(service.theme()).toBe('light');
  });

  it('ToastService adds and dismisses messages', () => {
    const service = TestBed.inject(ToastService);
    service.show('Operação concluída', 'success', 0);
    expect(service.toasts().length).toBe(1);
    expect(service.toasts()[0].text).toBe('Operação concluída');
    service.dismiss(service.toasts()[0].id);
    expect(service.toasts().length).toBe(0);
  });
});
