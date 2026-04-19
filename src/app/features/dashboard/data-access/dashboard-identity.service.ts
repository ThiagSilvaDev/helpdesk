import { computed, inject, Injectable } from '@angular/core';
import type { Roles } from '@app/api/models';
import { AuthService } from '@app/core/auth/auth-service';
import { isKnownRole } from '../utils/role-utils';

export type DashboardUserClaims = {
  userId?: number;
};

@Injectable()
export class DashboardIdentityService {
  private readonly authService = inject(AuthService);

  readonly identity = computed<{ claims: DashboardUserClaims; roles: Roles[] }>(() => {
    const payload = this.authService.tokenPayload();
    if (!payload) {
      return {
        claims: {},
        roles: [],
      };
    }

    return {
      claims: {
        userId: this.readUserId(payload),
      },
      roles: this.readRoles(payload),
    };
  });

  readonly claims = computed<DashboardUserClaims>(() => this.identity().claims);
  readonly roles = computed<Roles[]>(() => this.identity().roles);

  private readUserId(payload: Record<string, unknown>): number | undefined {
    const sub = payload['sub'];
    return typeof sub === 'string' && /^\d+$/.test(sub) ? Number(sub) : undefined;
  }

  private readRoles(payload: Record<string, unknown>): Roles[] {
    const role = payload['role'];
    return isKnownRole(role) ? [role] : [];
  }
}
