import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { DashboardSummaryCardsComponent } from '../dashboard-summary-cards/dashboard-summary-cards';
import { TicketsTableComponent } from '../tickets-table/tickets-table';
import { UsersTableComponent } from '../users-table/users-table';
import { CreateTicketSheetComponent } from '../create-ticket-sheet/create-ticket-sheet';
import { CreateUserSheetComponent } from '../create-user-sheet/create-user-sheet';
import { DashboardMetricCard, DashboardTicketRow, DashboardUserRow } from '../../models/dashboard-view-model';
import { DashboardFacade } from '../../data-access/dashboard.facade';

@Component({
  selector: 'app-admin-dashboard',
  imports: [DashboardSummaryCardsComponent, TicketsTableComponent, UsersTableComponent, CreateTicketSheetComponent, CreateUserSheetComponent],
  templateUrl: './admin-dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardComponent {
  protected readonly facade = inject(DashboardFacade);

  readonly cards = input.required<DashboardMetricCard[]>();
  readonly dashboardPath = input.required<string>();
  readonly ticketRows = input.required<DashboardTicketRow[]>();
  readonly userRows = input.required<DashboardUserRow[]>();
}
