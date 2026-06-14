import type { Roles, TicketResponse, UserResponse } from '@app/api/generated/models';
import type {
  DashboardCurrentUser,
  DashboardTicketRow,
  DashboardUserRow,
} from '../models/dashboard-view-model';

export function formatDashboardRole(role?: Roles): string {
  if (!role) {
    return 'User';
  }

  return role
    .replace(/^ROLE_/, '')
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function formatDashboardPriority(priority?: TicketResponse['priority']): string {
  return (priority ?? 'TRIAGE')
    .toLowerCase()
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function mapDashboardTicketRow(
  ticket: TicketResponse,
  createdAt: string,
): DashboardTicketRow {
  return {
    clientName: ticket.client?.name ?? 'Unknown client',
    createdAt,
    id: ticket.id ?? 0,
    priority: formatDashboardPriority(ticket.priority),
    technicianName: ticket.technician?.name ?? 'Unassigned',
    title: ticket.title ?? 'Untitled ticket',
  };
}

export function mapDashboardUserRow(user: UserResponse): DashboardUserRow {
  return {
    email: user.email ?? 'unknown@helpdesk.local',
    id: user.id ?? 0,
    name: user.name ?? 'Unknown user',
    roleLabel: formatDashboardRole(user.role),
    statusLabel: user.active === false ? 'Inactive' : 'Active',
  };
}

export function mapDashboardCurrentUser(
  matchedUser: UserResponse | undefined,
  role?: Roles,
): DashboardCurrentUser {
  const email = matchedUser?.email ?? 'unknown@helpdesk.local';

  return {
    email,
    name: matchedUser?.name ?? email,
    roleLabel: formatDashboardRole(role),
  };
}
