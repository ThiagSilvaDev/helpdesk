import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HlmCardImports } from '@app/shared/ui/helm/card';
import { DashboardMetricCard } from '../../models/dashboard-view-model';

@Component({
  selector: 'app-dashboard-summary-cards',
  imports: [HlmCardImports],
  templateUrl: './dashboard-summary-cards.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DashboardSummaryCardsComponent {
  readonly cards = input.required<DashboardMetricCard[]>();
}
