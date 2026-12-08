import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { appPaths } from '@app/app.paths';
import { AuthService } from './auth-service';

export const loggedOutOnlyGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (!authService.isAuthenticated()) {
    return true;
  }

  return router.parseUrl(appPaths.dashboard);
};
