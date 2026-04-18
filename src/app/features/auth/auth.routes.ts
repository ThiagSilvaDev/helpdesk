import { Routes } from '@angular/router';
import { appRoutePaths } from '../../app.paths';
import { loggedOutOnlyGuard } from '../../core/auth/logged-out-only.guard';

export const AUTH_ROUTES: Routes = [
  {
    path: appRoutePaths.login,
    canActivate: [loggedOutOnlyGuard],
    title: 'Login | Helpdesk',
    loadComponent: () => import('./pages/login/login').then((m) => m.LoginPage),
  },
];
