import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  OnInit,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NotificationsService } from '@app/api/generated/notifications/notifications.service';
import type { NotificationResponse } from '@app/api/generated/models';
import { provideIcons } from '@ng-icons/core';
import { lucideBell } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@app/shared/ui/helm/badge';
import { HlmButtonImports } from '@app/shared/ui/helm/button';
import { HlmDropdownMenuImports } from '@app/shared/ui/helm/dropdown-menu';
import { HlmIconImports } from '@app/shared/ui/helm/icon';
import { interval } from 'rxjs';
import { startWith, switchMap } from 'rxjs/operators';

@Component({
  selector: 'app-notification-bell',
  imports: [HlmBadgeImports, HlmButtonImports, HlmDropdownMenuImports, HlmIconImports],
  templateUrl: './notification-bell.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [provideIcons({ lucideBell })],
})
export class NotificationBellComponent implements OnInit {
  private readonly notificationsService = inject(NotificationsService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly notifications = signal<NotificationResponse[]>([]);
  protected readonly unreadCount = signal(0);
  protected readonly permissionGranted = signal(false);

  private previousCount = 0;

  ngOnInit(): void {
    this.requestPermission();
    this.pollNotifications();
  }

  protected markAllRead(): void {
    this.notificationsService
      .markAllNotificationsRead()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.unreadCount.set(0);
        this.notifications.update((items) =>
          items.map((n) => ({ ...n, read: true, readAt: new Date().toISOString() })),
        );
      });
  }

  protected markRead(id: number): void {
    this.notificationsService
      .markNotificationRead(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.notifications.update((items) =>
          items.map((n) => (n.id === id ? { ...n, read: true, readAt: new Date().toISOString() } : n)),
        );
        this.unreadCount.update((c) => Math.max(0, c - 1));
      });
  }

  private requestPermission(): void {
    if (!('Notification' in window)) {
      return;
    }

    if (Notification.permission === 'granted') {
      this.permissionGranted.set(true);
      return;
    }

    if (Notification.permission !== 'denied') {
      Notification.requestPermission().then((result) => {
        this.permissionGranted.set(result === 'granted');
      });
    }
  }

  private pollNotifications(): void {
    interval(30_000)
      .pipe(
        startWith(0),
        switchMap(() => this.notificationsService.listNotifications({ unreadOnly: true, size: 5, page: 0 })),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response) => {
        const items = response.content ?? [];
        this.notifications.set(items);
        this.unreadCount.set(items.length);

        if (items.length > this.previousCount && this.permissionGranted()) {
          const latest = items[0];
          if (latest) {
            this.showBrowserNotification(latest);
          }
        }

        this.previousCount = items.length;
      });
  }

  private showBrowserNotification(notification: NotificationResponse): void {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
      return;
    }

    new Notification(notification.title ?? 'Helpdesk', {
      body: notification.message ?? '',
      icon: '/favicon.ico',
    });
  }
}
