import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CondoStoreService } from './core/services/condo-store.service';
import { ThemeService } from './core/services/theme.service';
import { ToastService } from './core/services/toast.service';
import { StatusBadgeComponent } from './shared/components/status-badge/status-badge';
import { ToastContainerComponent } from './shared/components/toast-container/toast-container';

interface NavItem {
  path: string;
  label: string;
  icon: string;
  badgeKey?: 'packages' | 'occurrences' | 'polls';
}

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, StatusBadgeComponent, ToastContainerComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  readonly store = inject(CondoStoreService);
  readonly themeService = inject(ThemeService);
  private readonly toast = inject(ToastService);

  readonly mobileNavOpen = signal(false);

  readonly navItems: NavItem[] = [
    { path: '/painel', label: 'Painel Geral', icon: '🏢' },
    { path: '/reservas', label: 'Reservas', icon: '📅' },
    { path: '/encomendas', label: 'Portaria & Encomendas', icon: '📦', badgeKey: 'packages' },
    { path: '/ocorrencias', label: 'Ocorrências', icon: '🛠️', badgeKey: 'occurrences' },
    { path: '/enquetes', label: 'Assembleia & Enquetes', icon: '🗳️', badgeKey: 'polls' },
    { path: '/financeiro', label: 'Prestação de Contas', icon: '📊' },
  ];

  getBadgeCount(key?: NavItem['badgeKey']): number {
    if (key === 'packages') return this.store.pendingPackagesCount();
    if (key === 'occurrences') return this.store.openOccurrencesCount();
    if (key === 'polls') return this.store.activePollsCount();
    return 0;
  }

  toggleMobileNav(): void {
    this.mobileNavOpen.update((open) => !open);
  }

  closeMobileNav(): void {
    this.mobileNavOpen.set(false);
  }

  switchProfile(role: 'sindico' | 'morador'): void {
    if (this.store.profileRole() === role) return;
    this.store.setProfileRole(role);
    const label = role === 'sindico' ? 'Síndico (administração)' : 'Morador (Unidade 402 · Bloco A)';
    this.toast.show(`Perfil alterado para ${label}.`, 'info');
  }

  restoreDemoData(): void {
    this.store.resetDemoData();
    this.toast.show('Dados de demonstração restaurados com sucesso.', 'success');
  }
}
