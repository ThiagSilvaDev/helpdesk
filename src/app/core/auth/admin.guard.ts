import { computed, inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { appPaths } from '@app/app.paths';
import { AuthService } from './auth-service';
import { isAdminRole, isKnownRole } from '../../features/dashboard/utils/role-utils';

export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const payload = authService.tokenPayload();
  const role = payload?.['role'];

  if (isKnownRole(role) && isAdminRole(role)) {
    return true;
  }

  return router.parseUrl(appPaths.dashboard);
};
