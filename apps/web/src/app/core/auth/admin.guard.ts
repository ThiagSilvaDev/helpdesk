import { computed, inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { appPaths } from '@app/app.paths';
import { AuthService } from './auth-service';
import { extractRoles, isAdminRole } from '../../features/dashboard/utils/role-utils';

export const adminGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const payload = authService.tokenPayload();
  const roles = extractRoles(payload);

  if (roles.some(isAdminRole)) {
    return true;
  }

  return router.parseUrl(appPaths.dashboard);
};
