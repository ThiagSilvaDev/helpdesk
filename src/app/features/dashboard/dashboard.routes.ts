import { Routes } from '@angular/router';
import { appRoutePaths } from '@app/app.paths';
import { authGuard } from '@app/core/auth/auth.guard';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: appRoutePaths.dashboard,
    canActivate: [authGuard],
    title: 'Dashboard | Helpdesk',
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardPage),
  },
  {
    path: appRoutePaths.tickets,
    canActivate: [authGuard],
    title: 'Tickets | Helpdesk',
    loadComponent: () => import('./pages/tickets/tickets').then((m) => m.TicketsPage),
  },
];
