import { computed, inject, Injectable } from '@angular/core';
import { appPaths } from '@app/app.paths';
import type { UserResponse } from '@app/api/generated/models';
import {
  DashboardMetricCard,
  DashboardNavItem,
  DashboardTicketRow,
} from '../models/dashboard-view-model';
import { isAdminRole, isTechnicianRole, isUserRole, USER_ROLE } from '../utils/role-utils';
import {
  mapDashboardCurrentUser,
  mapDashboardTicketRow,
  mapDashboardUserRow,
} from '../utils/dashboard-formatters';
import { DashboardDataService } from './dashboard-data.service';
import { DashboardIdentityService } from './dashboard-identity.service';
import { DashboardRelativeTimeService } from './dashboard-relative-time.service';

@Injectable()
export class DashboardFacade {
  private readonly data = inject(DashboardDataService);
  private readonly identity = inject(DashboardIdentityService);
  private readonly relativeTime = inject(DashboardRelativeTimeService);

  readonly currentUser = computed(() =>
    mapDashboardCurrentUser(this.currentUserRecord(), this.currentUserRole()),
  );

  readonly isAdmin = computed(() => this.identity.roles().some(isAdminRole));

  readonly isStaff = computed(() =>
    this.identity.roles().some((r) => isAdminRole(r) || isTechnicianRole(r)),
  );

  readonly currentUserId = computed(() => this.identity.claims().userId);

  readonly adminCount = computed(
    () =>
      this.data.users().filter((user) => user.active !== false && isAdminRole(user.role)).length,
  );

  readonly clientCount = computed(
    () => this.data.users().filter((user) => user.active !== false && isUserRole(user.role)).length,
  );

  readonly technicianCount = computed(
    () =>
      this.data.users().filter((user) => user.active !== false && isTechnicianRole(user.role))
        .length,
  );

  readonly ticketRows = computed<DashboardTicketRow[]>(() =>
    this.data
      .tickets()
      .map((ticket) =>
        mapDashboardTicketRow(ticket, this.relativeTime.formatElapsedTime(ticket.createdAt)),
      ),
  );

  readonly userRows = computed(() => this.data.users().map(mapDashboardUserRow));
  readonly clientRows = computed(() =>
    this.data
      .users()
      .filter((user) => isUserRole(user.role))
      .map(mapDashboardUserRow),
  );
  readonly technicianRows = computed(() =>
    this.data
      .users()
      .filter((user) => isTechnicianRole(user.role))
      .map(mapDashboardUserRow),
  );

  private totalTickets = computed(() => this.ticketRows().length);
  readonly totalUsers = computed(() => this.userRows().length);

  readonly menuItems = computed<DashboardNavItem[]>(() => {
    const items: DashboardNavItem[] = [
      {
        icon: 'lucideTicket',
        id: 'tickets',
        path: appPaths.tickets,
        title: 'Tickets',
      },
      {
        icon: 'lucideWrench',
        id: 'technicians',
        path: appPaths.technicians,
        title: 'Technicians',
      },
      {
        icon: 'lucideUsers',
        id: 'clients',
        path: appPaths.clients,
        title: 'Clients',
      },
    ];

    if (this.isAdmin()) {
      items.push({
        icon: 'lucideShield',
        id: 'admin',
        path: appPaths.admin,
        title: 'Admin',
      });
    }

    return items;
  });

  readonly summaryCards = computed<DashboardMetricCard[]>(() => {
    const cards: DashboardMetricCard[] = [
      {
        description: 'All tickets.',
        id: 'tickets',
        title: 'Tickets',
        value: this.totalTickets(),
      },
      {
        description: 'Technicians count.',
        id: 'technicians',
        title: 'Technicians',
        value: this.technicianCount(),
      },
      {
        description: 'Users count.',
        id: 'clients',
        title: 'Clients',
        value: this.clientCount(),
      },
    ];
    return cards;
  });

  init(): void {
    this.data.init();
  }

  refresh(): void {
    this.data.refresh();
  }

  private readonly currentUserRecord = computed<UserResponse | undefined>(() => {
    const claims = this.identity.claims();
    return this.data
      .users()
      .find((user) => claims.userId !== undefined && user.id === claims.userId);
  });

  private readonly currentUserRole = computed(
    () => this.identity.roles()[0] ?? this.currentUserRecord()?.role ?? USER_ROLE,
  );
}
