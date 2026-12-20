import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'painel',
  },
  {
    path: 'painel',
    title: 'Painel Geral · CondoVivo',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
  },
  {
    path: 'reservas',
    title: 'Reservas de Espaços · CondoVivo',
    loadComponent: () =>
      import('./features/reservations/reservations.component').then(
        (m) => m.ReservationsComponent,
      ),
  },
  {
    path: 'encomendas',
    title: 'Portaria & Encomendas · CondoVivo',
    loadComponent: () =>
      import('./features/packages/packages.component').then((m) => m.PackagesComponent),
  },
  {
    path: 'ocorrencias',
    title: 'Ocorrências · CondoVivo',
    loadComponent: () =>
      import('./features/occurrences/occurrences.component').then((m) => m.OccurrencesComponent),
  },
  {
    path: 'enquetes',
    title: 'Assembleia & Enquetes · CondoVivo',
    loadComponent: () =>
      import('./features/polls/polls.component').then((m) => m.PollsComponent),
  },
  {
    path: 'financeiro',
    title: 'Prestação de Contas · CondoVivo',
    loadComponent: () =>
      import('./features/finance/finance.component').then((m) => m.FinanceComponent),
  },
  {
    path: '**',
    redirectTo: 'painel',
  },
];
