import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { appPaths } from '@app/app.paths';
import { AuthService } from '@app/core/auth/auth-service';
import { Router } from '@angular/router';
import { HlmSidebarImports } from '@app/shared/ui/helm/sidebar';
import { DashboardSidebarComponent } from '../../components/dashboard-sidebar/dashboard-sidebar';
import { AdminDashboardComponent } from '../../components/admin-dashboard/admin-dashboard';
import { StandardDashboardComponent } from '../../components/standard-dashboard/standard-dashboard';
import { DashboardSectionId } from '../../models/dashboard-view-model';
import { DashboardDataService } from '../../data-access/dashboard-data.service';
import { DashboardFacade } from '../../data-access/dashboard.facade';
import { DashboardIdentityService } from '../../data-access/dashboard-identity.service';
import { DashboardRelativeTimeService } from '../../data-access/dashboard-relative-time.service';

@Component({
  selector: 'app-dashboard-page',
  imports: [AdminDashboardComponent, DashboardSidebarComponent, HlmSidebarImports, StandardDashboardComponent],
  templateUrl: './dashboard.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    DashboardDataService,
    DashboardFacade,
    DashboardIdentityService,
    DashboardRelativeTimeService,
  ],
})
export class DashboardPage {
  private readonly authService = inject(AuthService);
  protected readonly facade = inject(DashboardFacade);
  private readonly router = inject(Router);
  protected readonly activeSection = signal<DashboardSectionId>('dashboard');

  protected readonly dashboardPath = appPaths.dashboard;

  constructor() {
    this.facade.init();
  }

  protected setActiveSection(section: DashboardSectionId): void {
    this.activeSection.set(section);
  }

  protected async logout(): Promise<void> {
    this.authService.logout();
    await this.router.navigateByUrl(appPaths.login);
  }
}
