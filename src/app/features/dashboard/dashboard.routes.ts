import { Routes } from '@angular/router';
import { appRoutePaths } from '@app/app.paths';
import { adminGuard } from '@app/core/auth/admin.guard';
import { authGuard } from '@app/core/auth/auth.guard';

export const DASHBOARD_ROUTES: Routes = [
  {
    path: appRoutePaths.admin,
    canActivate: [authGuard, adminGuard],
    title: 'Admin | Helpdesk',
    loadComponent: () => import('./pages/admin/admin').then((m) => m.AdminPage),
  },
  {
    path: appRoutePaths.clients,
    canActivate: [authGuard],
    title: 'Clients | Helpdesk',
    loadComponent: () => import('./pages/clients/clients').then((m) => m.ClientsPage),
  },
  {
    path: appRoutePaths.dashboard,
    canActivate: [authGuard],
    title: 'Dashboard | Helpdesk',
    loadComponent: () => import('./pages/dashboard/dashboard').then((m) => m.DashboardPage),
  },
  {
    path: appRoutePaths.technicians,
    canActivate: [authGuard],
    title: 'Technicians | Helpdesk',
    loadComponent: () => import('./pages/technicians/technicians').then((m) => m.TechniciansPage),
  },
  {
    path: appRoutePaths.tickets,
    canActivate: [authGuard],
    title: 'Tickets | Helpdesk',
    loadComponent: () => import('./pages/tickets/tickets').then((m) => m.TicketsPage),
  },
];
