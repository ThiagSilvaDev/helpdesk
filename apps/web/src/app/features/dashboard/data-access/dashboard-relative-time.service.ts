import { Injectable, OnDestroy, signal } from '@angular/core';

@Injectable()
export class DashboardRelativeTimeService implements OnDestroy {
  private readonly now = signal(Date.now());
  private readonly clockIntervalId =
    typeof window === 'undefined'
      ? null
      : window.setInterval(() => {
          this.now.set(Date.now());
        }, 1000);

  formatElapsedTime(value?: string): string {
    if (!value) {
      return 'Unknown age';
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return 'Unknown age';
    }

    const elapsedMilliseconds = Math.max(0, this.now() - date.getTime());
    const totalSeconds = Math.floor(elapsedMilliseconds / 1000);
    const totalMinutes = Math.floor(elapsedMilliseconds / 60000);
    const days = Math.floor(totalMinutes / (60 * 24));
    const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
    const minutes = totalMinutes % 60;

    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    }

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }

    if (minutes === 0) {
      return `${Math.max(1, totalSeconds)}s`;
    }

    return `${minutes}m`;
  }

  formatDurationFromSeconds(value?: number): string {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      return 'Unknown duration';
    }

    const totalSeconds = Math.floor(value);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (days > 0) {
      return `${days}d ${hours}h ${minutes}m`;
    }

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }

    if (minutes > 0) {
      return `${minutes}m ${seconds}s`;
    }

    return `${seconds}s`;
  }

  ngOnDestroy(): void {
    if (this.clockIntervalId !== null) {
      clearInterval(this.clockIntervalId);
    }
  }
}
