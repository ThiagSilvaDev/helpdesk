import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { HlmCardImports } from '@app/shared/ui/helm/card';
import { HlmTableImports } from '@app/shared/ui/helm/table';
import { DashboardUserRow } from '../../models/dashboard-view-model';
import { HlmBadgeImports } from '@app/shared/ui/helm/badge';

@Component({
  selector: 'app-users-table',
  imports: [HlmCardImports, HlmTableImports, HlmBadgeImports],
  templateUrl: './users-table.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UsersTableComponent {
  readonly caption = input.required<string>();
  readonly description = input.required<string>();
  readonly eyebrow = input.required<string>();
  readonly rows = input.required<DashboardUserRow[]>();
  readonly sectionId = input.required<string>();
  readonly title = input.required<string>();

  protected getRoleBadgeClass(roleLabel: string): string {
    switch (roleLabel) {
      case 'Admin':
        return 'border-sky-200 bg-sky-50 text-sky-700';
      case 'Technician':
        return 'border-amber-200 bg-amber-50 text-amber-700';
      default:
        return 'border-stone-200 bg-stone-100 text-stone-700';
    }
  }

  protected getStatusBadgeClass(statusLabel: string): string {
    switch (statusLabel) {
      case 'Active':
        return 'border-emerald-200 bg-emerald-50 text-emerald-700';
      default:
        return 'border-rose-200 bg-rose-50 text-rose-700';
    }
  }
}
