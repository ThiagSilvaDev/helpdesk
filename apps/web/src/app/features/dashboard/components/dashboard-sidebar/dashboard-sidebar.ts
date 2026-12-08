import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { appPaths } from '@app/app.paths';
import { provideIcons } from '@ng-icons/core';
import {
  lucideChevronUp,
  lucideHouse,
  lucideLogOut,
  lucideShield,
  lucideTicket,
  lucideUsers,
  lucideWrench,
  lucideHeadset
} from '@ng-icons/lucide';
import { HlmButtonImports } from '@app/shared/ui/helm/button';
import { HlmDropdownMenuImports } from '@app/shared/ui/helm/dropdown-menu';
import { HlmIconImports } from '@app/shared/ui/helm/icon';
import { HlmSidebarImports } from '@app/shared/ui/helm/sidebar';
import { NotificationBellComponent } from '../notification-bell/notification-bell';
import {
  DashboardCurrentUser,
  DashboardNavItem,
  DashboardSectionId,
} from '../../models/dashboard-view-model';

@Component({
  selector: 'app-dashboard-sidebar',
  imports: [HlmDropdownMenuImports, HlmIconImports, HlmSidebarImports, NotificationBellComponent, RouterLink],
  templateUrl: './dashboard-sidebar.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideIcons({
      lucideChevronUp,
      lucideHouse,
      lucideLogOut,
      lucideShield,
      lucideTicket,
      lucideUsers,
      lucideWrench,
      lucideHeadset,
    }),
  ],
})
export class DashboardSidebarComponent {
  protected readonly dashboardPath = appPaths.dashboard;
  readonly activeSection = input.required<DashboardSectionId>();
  readonly currentUser = input.required<DashboardCurrentUser>();
  readonly menuItems = input.required<DashboardNavItem[]>();
  readonly logoutRequested = output<void>();
  readonly sectionSelected = output<DashboardSectionId>();

  protected selectSection(section: DashboardSectionId): void {
    this.sectionSelected.emit(section);
  }

  protected requestLogout(): void {
    this.logoutRequested.emit();
  }

  protected getUserInitials(name: string): string {
    const initials = name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');

    return initials || 'U';
  }
}
