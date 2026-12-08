import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { appPaths } from '@app/app.paths';
import { AuthService } from './auth-service';

export const authGuard: CanActivateFn = (_route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree([appPaths.login], {
    queryParams: { returnUrl: state.url },
  });
};
