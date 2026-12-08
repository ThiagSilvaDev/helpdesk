import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HlmCardImports } from '@app/shared/ui/helm/card';
import { HlmTableImports } from '@app/shared/ui/helm/table';
import { DashboardTicketRow } from '../../models/dashboard-view-model';

@Component({
  selector: 'app-tickets-table',
  imports: [HlmCardImports, HlmTableImports],
  templateUrl: './tickets-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TicketsTableComponent {
  readonly caption = input.required<string>();
  readonly description = input.required<string>();
  readonly eyebrow = input.required<string>();
  readonly rows = input.required<DashboardTicketRow[]>();
  readonly sectionId = input.required<string>();
  readonly title = input.required<string>();
}
