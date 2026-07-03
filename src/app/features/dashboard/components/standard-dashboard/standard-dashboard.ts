import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { DashboardSummaryCardsComponent } from '../dashboard-summary-cards/dashboard-summary-cards';
import { TicketsTableComponent } from '../tickets-table/tickets-table';
import { CreateTicketSheetComponent } from '../create-ticket-sheet/create-ticket-sheet';
import { DashboardMetricCard, DashboardTicketRow } from '../../models/dashboard-view-model';
import { DashboardFacade } from '../../data-access/dashboard.facade';

@Component({
  selector: 'app-standard-dashboard',
  imports: [DashboardSummaryCardsComponent, TicketsTableComponent, CreateTicketSheetComponent],
  templateUrl: './standard-dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class StandardDashboardComponent {
  protected readonly facade = inject(DashboardFacade);

  readonly cards = input.required<DashboardMetricCard[]>();
  readonly dashboardPath = input.required<string>();
  readonly ticketRows = input.required<DashboardTicketRow[]>();
}
