import type { Roles } from '@app/api/generated/models';

export const ADMIN_ROLE: Roles = 'ROLE_ADMIN';
export const TECHNICIAN_ROLE: Roles = 'ROLE_TECHNICIAN';
export const USER_ROLE: Roles = 'ROLE_USER';

export const isAdminRole = (role?: Roles): role is typeof ADMIN_ROLE => role === ADMIN_ROLE;
export const isTechnicianRole = (role?: Roles): role is typeof TECHNICIAN_ROLE =>
  role === TECHNICIAN_ROLE;
export const isUserRole = (role?: Roles): role is typeof USER_ROLE => role === USER_ROLE;

export const isKnownRole = (value: unknown): value is Roles =>
  value === ADMIN_ROLE || value === USER_ROLE || value === TECHNICIAN_ROLE;

export const extractRoles = (payload: Record<string, unknown> | null | undefined): Roles[] => {
  if (!payload) return [];
  const rawRoles = payload['role'] ?? payload['roles'] ?? payload['authorities'];
  if (Array.isArray(rawRoles)) {
    return rawRoles.filter(isKnownRole);
  }
  return isKnownRole(rawRoles) ? [rawRoles] : [];
};
