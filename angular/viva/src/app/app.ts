import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './services/auth';
import { NotificationsService, SystemNotification } from './services/notifications';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.scss',
  standalone: false,
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'viva';
  unreadCount = 0;
  activeToasts: Array<{ id: number; title: string; message: string; type: 'REQUEST' | 'SESSION' | 'COIN'; isFadingOut?: boolean }> = [];
  private knownNotificationIds = new Set<number>();
  private isFirstLoad = true;
  private pollInterval: any;

  constructor(
    private authService: AuthService,
    private notificationsService: NotificationsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.startPolling();
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }

  private startPolling(): void {
    this.loadUnreadCount();
    this.pollInterval = setInterval(() => {
      this.loadUnreadCount();
    }, 5000);
  }

  private stopPolling(): void {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
    }
  }

  private loadUnreadCount(): void {
    if (!this.isLoggedIn()) {
      this.unreadCount = 0;
      this.knownNotificationIds.clear();
      this.isFirstLoad = true;
      this.activeToasts = [];
      return;
    }
    const user = this.authService.getCurrentUser();
    if (user) {
      this.notificationsService.getUserNotifications(user.userId).subscribe({
        next: (data: SystemNotification[]) => {
          this.unreadCount = data.filter((n: SystemNotification) => !n.isRead).length;
          
          if (this.isFirstLoad) {
            // Store initially fetched notification IDs so we don't display old notifications as new toasts
            data.forEach(n => this.knownNotificationIds.add(n.id));
            this.isFirstLoad = false;
          } else {
            // Find newly received unread notifications
            const newUnread = data.filter(n => !n.isRead && !this.knownNotificationIds.has(n.id));
            newUnread.forEach(n => {
              this.knownNotificationIds.add(n.id);
              this.showToast(n);
            });
          }
        },
        error: (err: any) => console.error('Error loading unread notification count', err)
      });
    }
  }

  showToast(n: SystemNotification): void {
    const toast = {
      id: n.id,
      title: n.title || 'New Notification',
      message: n.message,
      type: n.type,
      isFadingOut: false
    };
    this.activeToasts.push(toast);

    // Auto dismiss after 6 seconds (fade out at 5.7s)
    setTimeout(() => {
      this.dismissToast(n.id);
    }, 5700);
  }

  dismissToast(id: number): void {
    const toast = this.activeToasts.find(t => t.id === id);
    if (toast) {
      toast.isFadingOut = true;
      // Wait for slide-out animation to complete (300ms) before removing from list
      setTimeout(() => {
        this.activeToasts = this.activeToasts.filter(t => t.id !== id);
      }, 300);
    }
  }

  viewNotifications(id: number): void {
    this.dismissToast(id);
    this.notificationsService.markAsRead(id).subscribe({
      next: () => {
        this.loadUnreadCount();
      },
      complete: () => {
        this.router.navigate(['/dashboard/notifications']);
      }
    });
  }

  getToastIcon(type: 'REQUEST' | 'SESSION' | 'COIN'): string {
    switch (type) {
      case 'REQUEST':
        return 'fa-solid fa-paper-plane';
      case 'SESSION':
        return 'fa-solid fa-calendar-check';
      case 'COIN':
        return 'fa-solid fa-coins';
      default:
        return 'fa-solid fa-bell';
    }
  }

  getToastClass(type: 'REQUEST' | 'SESSION' | 'COIN'): string {
    switch (type) {
      case 'REQUEST':
        return 'toast-request';
      case 'SESSION':
        return 'toast-session';
      case 'COIN':
        return 'toast-coin';
      default:
        return 'toast-default';
    }
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  getCurrentUsername(): string {
    const user = this.authService.getCurrentUser();
    return user ? user.username : '';
  }

  logout(): void {
    this.authService.logout();
    this.knownNotificationIds.clear();
    this.isFirstLoad = true;
    this.activeToasts = [];
    this.router.navigate(['/']);
  }
}
