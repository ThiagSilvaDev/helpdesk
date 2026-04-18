import { Routes } from '@angular/router';
import { appRoutePaths } from './app.paths';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: appRoutePaths.login,
  },
  {
    path: '',
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
