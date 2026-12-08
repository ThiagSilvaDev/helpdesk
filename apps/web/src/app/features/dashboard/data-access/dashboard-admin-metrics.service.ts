import { computed, inject, Injectable, signal } from '@angular/core';
import { AdminSystemService } from '@app/api/generated/admin-system/admin-system.service';
import type {
  AdminSystemHealthResponse,
  AdminSystemMetricNamesResponse,
  AdminSystemMetricDetailResponse,
} from '@app/api/generated/models';
import { firstValueFrom } from 'rxjs';
import { DashboardRelativeTimeService } from './dashboard-relative-time.service';

type AdminMetricMeasurement = {
  label: string;
  value: string;
};

export type AdminMetricView = {
  description: string;
  measurements: AdminMetricMeasurement[];
  name: string;
  tags: string[];
};

export type AdminHealthComponentView = {
  name: string;
  status: string;
};

export type AdminHealthView = {
  components: AdminHealthComponentView[];
  status: string;
};

@Injectable()
export class DashboardAdminMetricsService {
  private static readonly PREFERRED_METRICS = [
    'process.uptime',
    'system.cpu.usage',
    'jvm.memory.used',
    'jvm.memory.max',
    'http.server.requests',
    'tomcat.sessions.active.current',
  ] as const;

  private readonly adminSystemService = inject(AdminSystemService);
  private readonly relativeTime = inject(DashboardRelativeTimeService);

  private readonly _error = signal<string | null>(null);
  private readonly _health = signal<AdminHealthView | null>(null);
  private readonly _loading = signal(false);
  private readonly _metricNames = signal<string[]>([]);
  private readonly _sampledMetrics = signal<AdminMetricView[]>([]);

  readonly error = this._error.asReadonly();
  readonly health = this._health.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly metricNames = this._metricNames.asReadonly();
  readonly sampledMetrics = this._sampledMetrics.asReadonly();
  readonly exposedMetricCount = computed(() => this.metricNames().length);
  readonly sampledMetricCount = computed(() => this.sampledMetrics().length);

  async refresh(): Promise<void> {
    this._loading.set(true);
    this._error.set(null);

    try {
      const [healthResponse, metricsIndexResponse] = await Promise.all([
        firstValueFrom(this.adminSystemService.getAdminSystemHealth()),
        firstValueFrom(this.adminSystemService.listAdminSystemMetricNames()),
      ]);

      const metricNames = this.readMetricNames(metricsIndexResponse);
      this._health.set(this.mapHealthResponse(healthResponse));
      this._metricNames.set(metricNames);

      const sampledMetricNames = this.selectMetricNames(metricNames);
      const metrics = await Promise.all(
        sampledMetricNames.map(async (metricName) => {
          try {
            const response = await firstValueFrom(
              this.adminSystemService.getAdminSystemMetric(metricName),
            );

            return this.mapMetricResponse(metricName, response);
          } catch {
            return null;
          }
        }),
      );

      this._sampledMetrics.set(
        metrics.filter((metric): metric is AdminMetricView => metric !== null),
      );
    } catch {
      this._health.set(null);
      this._metricNames.set([]);
      this._sampledMetrics.set([]);
      this._error.set(
        'System metrics could not be loaded. Verify that the backend exposes /api/admin/system/health and /api/admin/system/metrics to admin users.',
      );
    } finally {
      this._loading.set(false);
    }
  }

  private mapHealthResponse(response: AdminSystemHealthResponse): AdminHealthView {
    const entries = (response.components ?? [])
      .map((component) => ({
        name: component.name?.trim() || 'unknown',
        status: component.status?.trim() || 'UNKNOWN',
      }))
      .sort((left, right) => left.name.localeCompare(right.name));

    return {
      components: entries,
      status: response.status?.trim() || 'UNKNOWN',
    };
  }

  private mapMetricResponse(
    metricName: string,
    response: AdminSystemMetricDetailResponse,
  ): AdminMetricView {
    const description = this.formatMetricDescription(
      metricName,
      response.description?.trim() || 'No description available from the admin system API.',
    );
    const baseUnit = response.baseUnit?.trim() || undefined;
    const measurements = (response.measurements ?? [])
      .map((measurement) => this.mapMeasurement(metricName, baseUnit, measurement))
      .filter((measurement): measurement is AdminMetricMeasurement => measurement !== null);
    const tags = (response.availableTags ?? [])
      .map((tag) => this.mapTag(metricName, tag))
      .filter((tag): tag is string => tag !== null);

    return {
      description,
      measurements,
      name: this.formatMetricName(response.name?.trim() || metricName),
      tags,
    };
  }

  private mapMeasurement(
    metricName: string,
    baseUnit: string | undefined,
    measurement: NonNullable<AdminSystemMetricDetailResponse['measurements']>[number],
  ): AdminMetricMeasurement | null {
    const statistic = measurement.statistic;
    const value = measurement.value;
    if (typeof statistic !== 'string' || typeof value !== 'number' || !Number.isFinite(value)) {
      return null;
    }

    return {
      label: this.formatMeasurementLabel(metricName, statistic),
      value: this.formatMetricValue(metricName, statistic, value, baseUnit),
    };
  }

  private mapTag(
    metricName: string,
    tag: NonNullable<AdminSystemMetricDetailResponse['availableTags']>[number],
  ): string | null {
    const name = tag.tag;
    const values = tag.values;
    if (typeof name !== 'string' || !Array.isArray(values) || values.length === 0) {
      return null;
    }

    const normalizedValues = values.filter((value): value is string => typeof value === 'string');
    if (normalizedValues.length === 0) {
      return null;
    }

    if (metricName === 'http.server.requests') {
      return this.formatHttpRequestTagSummary(name, normalizedValues.length);
    }

    return `${name}: ${normalizedValues.join(', ')}`;
  }

  private formatMetricName(metricName: string): string {
    if (metricName === 'http.server.requests') {
      return 'HTTP server requests';
    }

    return metricName;
  }

  private formatMetricDescription(metricName: string, description: string): string {
    if (metricName === 'http.server.requests') {
      return `${description} This is an aggregate across all request tags exposed by the backend.`;
    }

    return description;
  }

  private formatMeasurementLabel(metricName: string, statistic: string): string {
    if (metricName !== 'http.server.requests') {
      return statistic;
    }

    switch (statistic.toUpperCase()) {
      case 'COUNT':
        return 'Requests';
      case 'TOTAL_TIME':
        return 'Total time';
      case 'MAX':
        return 'Slowest request';
      case 'VALUE':
        return 'Value';
      default:
        return statistic
          .toLowerCase()
          .replaceAll('_', ' ')
          .replace(/\b\w/g, (character) => character.toUpperCase());
    }
  }

  private formatHttpRequestTagSummary(tagName: string, valueCount: number): string {
    const formattedName = tagName
      .replaceAll('_', ' ')
      .replace(/\b\w/g, (character) => character.toUpperCase());

    return `${formattedName}: ${valueCount} available value${valueCount === 1 ? '' : 's'}`;
  }

  private readMetricNames(response: AdminSystemMetricNamesResponse): string[] {
    return (response.names ?? [])
      .filter((name): name is string => typeof name === 'string')
      .sort((left, right) => left.localeCompare(right));
  }

  private selectMetricNames(names: string[]): string[] {
    const available = new Set(names);
    const selected: string[] = DashboardAdminMetricsService.PREFERRED_METRICS.filter((name) =>
      available.has(name),
    );

    if (selected.length >= 6) {
      return selected;
    }

    for (const name of names) {
      if (!selected.includes(name)) {
        selected.push(name);
      }

      if (selected.length >= 6) {
        break;
      }
    }

    return selected;
  }

  private formatMetricValue(
    metricName: string,
    statistic: string,
    value: number,
    baseUnit?: string,
  ): string {
    if (metricName === 'process.uptime') {
      return this.relativeTime.formatDurationFromSeconds(value);
    }

    if (metricName === 'http.server.requests') {
      return this.formatHttpRequestMeasurementValue(statistic, value, baseUnit);
    }

    if (baseUnit === 'bytes') {
      return this.formatBytes(value);
    }

    if (baseUnit === 'seconds') {
      return `${this.formatNumber(value)} s`;
    }

    if (
      (metricName.includes('usage') || metricName.includes('ratio')) &&
      value >= 0 &&
      value <= 1
    ) {
      return `${this.formatNumber(value * 100)}%`;
    }

    if (baseUnit && baseUnit.trim()) {
      return `${this.formatNumber(value)} ${baseUnit}`;
    }

    return this.formatNumber(value);
  }

  private formatHttpRequestMeasurementValue(
    statistic: string,
    value: number,
    baseUnit?: string,
  ): string {
    if (statistic.toUpperCase() === 'COUNT') {
      return this.formatNumber(value);
    }

    if (baseUnit === 'seconds') {
      return this.formatDurationSeconds(value);
    }

    if (baseUnit && baseUnit.trim()) {
      return `${this.formatNumber(value)} ${baseUnit}`;
    }

    return this.formatNumber(value);
  }

  private formatDurationSeconds(value: number): string {
    if (value < 1) {
      return `${this.formatNumber(value * 1000)} ms`;
    }

    if (value < 60) {
      return `${this.formatNumber(value)} s`;
    }

    return this.relativeTime.formatDurationFromSeconds(value);
  }

  private formatBytes(value: number): string {
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let normalizedValue = value;
    let unitIndex = 0;

    while (normalizedValue >= 1024 && unitIndex < units.length - 1) {
      normalizedValue /= 1024;
      unitIndex += 1;
    }

    return `${this.formatNumber(normalizedValue)} ${units[unitIndex]}`;
  }

  private formatNumber(value: number): string {
    return new Intl.NumberFormat(undefined, {
      maximumFractionDigits: 2,
    }).format(value);
  }
}
