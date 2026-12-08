import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { appPaths } from '@app/app.paths';
import { AuthService } from '@app/core/auth/auth-service';
import { HlmButtonImports } from '@app/shared/ui/helm/button';
import { HlmCardImports } from '@app/shared/ui/helm/card';
import { HlmSidebarImports } from '@app/shared/ui/helm/sidebar';
import { DashboardSidebarComponent } from '../../components/dashboard-sidebar/dashboard-sidebar';
import { DashboardDataService } from '../../data-access/dashboard-data.service';
import { DashboardAdminMetricsService } from '../../data-access/dashboard-admin-metrics.service';
import { DashboardFacade } from '../../data-access/dashboard.facade';
import { DashboardIdentityService } from '../../data-access/dashboard-identity.service';
import { DashboardRelativeTimeService } from '../../data-access/dashboard-relative-time.service';

@Component({
  selector: 'app-admin-page',
  imports: [DashboardSidebarComponent, HlmButtonImports, HlmCardImports, HlmSidebarImports],
  templateUrl: './admin.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    DashboardDataService,
    DashboardAdminMetricsService,
    DashboardFacade,
    DashboardIdentityService,
    DashboardRelativeTimeService,
  ],
})
export class AdminPage {
  private readonly authService = inject(AuthService);
  protected readonly facade = inject(DashboardFacade);
  protected readonly metrics = inject(DashboardAdminMetricsService);
  private readonly router = inject(Router);

  protected readonly activeSection = 'admin' as const;

  constructor() {
    this.facade.init();
    void this.metrics.refresh();
  }

  protected async logout(): Promise<void> {
    this.authService.logout();
    await this.router.navigateByUrl(appPaths.login);
  }

  protected async refreshMetrics(): Promise<void> {
    await this.metrics.refresh();
  }

  protected getHealthStatusClass(status: string): string {
    switch (status) {
      case 'UP':
        return 'border-emerald-200 bg-emerald-50 text-emerald-700';
      case 'DOWN':
      case 'OUT_OF_SERVICE':
        return 'border-rose-200 bg-rose-50 text-rose-700';
      default:
        return 'border-amber-200 bg-amber-50 text-amber-700';
    }
  }
}
