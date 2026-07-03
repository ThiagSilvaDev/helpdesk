import { inject, Injectable, signal } from '@angular/core';
import { StaffTicketsService } from '@app/api/generated/staff-tickets/staff-tickets.service';
import { UserTicketsService } from '@app/api/generated/user-tickets/user-tickets.service';
import { UsersService } from '@app/api/generated/users/users.service';
import type {
  ListAuthenticatedUserTicketsParams,
  TicketResponse,
  UserResponse,
} from '@app/api/generated/models';
import { firstValueFrom } from 'rxjs';
import { ADMIN_ROLE, TECHNICIAN_ROLE } from '../utils/role-utils';
import { DashboardIdentityService } from './dashboard-identity.service';

@Injectable()
export class DashboardDataService {
  private static readonly DEFAULT_PAGEABLE: ListAuthenticatedUserTicketsParams = {
    page: 0,
    size: 100,
    sort: ['desc'],
  };

  private readonly staffTicketsService = inject(StaffTicketsService);
  private readonly userTicketsService = inject(UserTicketsService);
  private readonly usersService = inject(UsersService);
  private readonly identity = inject(DashboardIdentityService);
  private readonly _tickets = signal<TicketResponse[]>([]);
  private readonly _users = signal<UserResponse[]>([]);
  private readonly initialized = signal(false);

  readonly tickets = this._tickets.asReadonly();
  readonly users = this._users.asReadonly();

  init(): void {
    if (this.initialized()) {
      return;
    }

    this.initialized.set(true);
    void this.loadUsers();
    void this.loadTickets();
  }

  refresh(): void {
    void this.loadUsers();
    void this.loadTickets();
  }

  private async loadUsers(): Promise<void> {
    try {
      const response = await firstValueFrom(
        this.usersService.listUsers({
          page: 0,
          size: 100,
          sort: ['name,asc'],
        }),
      );

      const content = Array.isArray(response.content) ? response.content : [];
      this._users.set(content.filter(this.isUserResponse));
    } catch {
      this._users.set([]);
    }
  }

  private async loadTickets(): Promise<void> {
    try {
      const isStaff = this.isStaffRole();
      const response = isStaff
        ? await firstValueFrom(
            this.staffTicketsService.listTicketsForStaff({
              page: DashboardDataService.DEFAULT_PAGEABLE.page,
              size: DashboardDataService.DEFAULT_PAGEABLE.size,
              sort: DashboardDataService.DEFAULT_PAGEABLE.sort,
            }),
          )
        : await firstValueFrom(
            this.userTicketsService.listAuthenticatedUserTickets(
              DashboardDataService.DEFAULT_PAGEABLE,
            ),
          );

      const content = Array.isArray(response.content) ? response.content : [];
      const tickets = content.filter(this.isTicketResponse);
      this._tickets.set(tickets);
    } catch {
      this._tickets.set([]);
    }
  }

  private isUserResponse(value: unknown): value is UserResponse {
    return typeof value === 'object' && value !== null;
  }

  private isTicketResponse(value: unknown): value is TicketResponse {
    return typeof value === 'object' && value !== null;
  }

  private isStaffRole(): boolean {
    const roles = this.identity.roles();
    return roles.includes(ADMIN_ROLE) || roles.includes(TECHNICIAN_ROLE);
  }
}
