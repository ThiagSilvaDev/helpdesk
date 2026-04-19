import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DashboardSummaryCardsComponent } from '../dashboard-summary-cards/dashboard-summary-cards';
import { TicketsTableComponent } from '../tickets-table/tickets-table';
import { UsersTableComponent } from '../users-table/users-table';
import { DashboardMetricCard, DashboardTicketRow, DashboardUserRow } from '../../models/dashboard-view-model';

@Component({
  selector: 'app-admin-dashboard',
  imports: [DashboardSummaryCardsComponent, TicketsTableComponent, UsersTableComponent],
  templateUrl: './admin-dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminDashboardComponent {
  readonly cards = input.required<DashboardMetricCard[]>();
  readonly dashboardPath = input.required<string>();
  readonly ticketRows = input.required<DashboardTicketRow[]>();
  readonly userRows = input.required<DashboardUserRow[]>();
}
