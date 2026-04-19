import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DashboardSummaryCardsComponent } from '../dashboard-summary-cards/dashboard-summary-cards';
import { TicketsTableComponent } from '../tickets-table/tickets-table';
import { DashboardMetricCard, DashboardTicketRow } from '../../models/dashboard-view-model';

@Component({
  selector: 'app-standard-dashboard',
  imports: [DashboardSummaryCardsComponent, TicketsTableComponent],
  templateUrl: './standard-dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StandardDashboardComponent {
  readonly cards = input.required<DashboardMetricCard[]>();
  readonly dashboardPath = input.required<string>();
  readonly ticketRows = input.required<DashboardTicketRow[]>();
}
