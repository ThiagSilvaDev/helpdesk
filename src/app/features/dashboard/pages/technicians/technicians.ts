import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { appPaths } from '@app/app.paths';
import { AuthService } from '@app/core/auth/auth-service';
import { HlmSidebarImports } from '@app/shared/ui/helm/sidebar';
import { DashboardSidebarComponent } from '../../components/dashboard-sidebar/dashboard-sidebar';
import { DashboardSummaryCardsComponent } from '../../components/dashboard-summary-cards/dashboard-summary-cards';
import { UsersTableComponent } from '../../components/users-table/users-table';
import { CreateUserSheetComponent } from '../../components/create-user-sheet/create-user-sheet';
import { DashboardDataService } from '../../data-access/dashboard-data.service';
import { DashboardFacade } from '../../data-access/dashboard.facade';
import { DashboardIdentityService } from '../../data-access/dashboard-identity.service';
import { DashboardRelativeTimeService } from '../../data-access/dashboard-relative-time.service';

@Component({
  selector: 'app-technicians-page',
  imports: [
    DashboardSidebarComponent,
    DashboardSummaryCardsComponent,
    HlmSidebarImports,
    UsersTableComponent,
    CreateUserSheetComponent,
  ],
  templateUrl: './technicians.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    DashboardDataService,
    DashboardFacade,
    DashboardIdentityService,
    DashboardRelativeTimeService,
  ],
})
export class TechniciansPage {
  private readonly authService = inject(AuthService);
  protected readonly facade = inject(DashboardFacade);
  private readonly router = inject(Router);

  protected readonly activeSection = 'technicians' as const;
  protected readonly techniciansPath = appPaths.technicians;

  constructor() {
    this.facade.init();
  }

  protected async logout(): Promise<void> {
    this.authService.logout();
    await this.router.navigateByUrl(appPaths.login);
  }
}
