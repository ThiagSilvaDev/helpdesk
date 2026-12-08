import { Routes } from '@angular/router';
import { appRoutePaths } from './app.paths';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: appRoutePaths.dashboard,
  },
  {
    path: '',
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: '',
    loadChildren: () =>
      import('./features/dashboard/dashboard.routes').then((m) => m.DASHBOARD_ROUTES),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
