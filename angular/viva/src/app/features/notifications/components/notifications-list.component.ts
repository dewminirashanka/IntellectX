import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { NotificationsService, SystemNotification } from '../../../services/notifications';
import { AuthService } from '../../../services/auth';
import { UserService } from '../../../services/user';

@Component({
  selector: 'app-notifications-list',
  templateUrl: './notifications-list.component.html',
  styleUrls: ['./notifications-list.component.scss'],
  standalone: false
})
export class NotificationsListComponent implements OnInit, OnDestroy {
  userId: number | null = null;
  userRole: 'ADMIN' | 'STUDENT' = 'STUDENT';
  isAdminUser = false;
  notifications: SystemNotification[] = [
    {
      id: -1,
      userId: 1,
      title: 'Pending Skill Verification',
      message: 'A student has submitted a new skill "Machine Learning" for verification.',
      type: 'REQUEST',
      isRead: false,
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      isAdminAlert: true,
      receiverId: null
    },
    {
      id: -2,
      userId: 1,
      title: 'System Performance Warning',
      message: 'Database connection pool usage has exceeded 85%.',
      type: 'SESSION',
      isRead: false,
      createdAt: new Date(Date.now() - 7200000).toISOString(),
      isAdminAlert: true,
      receiverId: null
    },
    {
      id: -3,
      userId: 1,
      title: 'Session Scheduled',
      message: 'Your peer learning session on "Angular Fundamentals" is scheduled for tomorrow.',
      type: 'SESSION',
      isRead: false,
      createdAt: new Date(Date.now() - 1800000).toISOString(),
      isAdminAlert: false,
      receiverId: '1'
    },
    {
      id: -4,
      userId: 2,
      title: 'Coins Credited',
      message: 'You have received 15 skill coins for verifying your peer session.',
      type: 'COIN',
      isRead: false,
      createdAt: new Date(Date.now() - 900000).toISOString(),
      isAdminAlert: false,
      receiverId: '2'
    }
  ];
  unreadCount = 0;
  private pollInterval: any;

  // Sidebar Layout Properties
  isSidebarCollapsed = false;
  activeTab = 'notifications';
  currentUser: any = {
    username: 'Antigravity User',
    email: 'user@example.com',
    profilePic: 'assets/default-avatar.svg',
  };

  // Dropdown States
  isProfileDropdownOpen = false;
  isNotificationsOpen = false;
  searchQuery = '';

  constructor(
    private notificationsService: NotificationsService,
    private authService: AuthService,
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.userId = user.userId;
      this.userRole = this.authService.getUserRole();
      this.isAdminUser = this.authService.isAdmin();
      this.currentUser.username = user.username;
      this.currentUser.email = user.email;

      // Allow admin users to stay on this page to verify filtering
      // if (this.isAdminUser) {
      //   this.router.navigate(['/admin']);
      //   return;
      // }

      this.loadUserProfile(user.userId);
      this.loadNotifications();
      // Poll notifications every 5 seconds
      this.pollInterval = setInterval(() => {
        this.loadNotifications(true);
      }, 5000);
    }
  }

  ngOnDestroy(): void {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
    }
  }

  loadUserProfile(userId: number): void {
    this.userService.getUserById(userId).subscribe({
      next: (profile) => {
        this.currentUser.profilePic = profile.profileImageUrl || 'assets/default-avatar.svg';
      },
      error: (err) => console.error('Error loading user profile', err)
    });
  }

  get filteredNotifications(): SystemNotification[] {
    const currentUserIdStr = this.userId !== null ? String(this.userId) : '';
    return this.notifications.filter((n) => {
      if (this.userRole === 'ADMIN') {
        return n.isAdminAlert === true;
      } else if (this.userRole === 'STUDENT') {
        return n.isAdminAlert === false && n.receiverId === currentUserIdStr;
      }
      return false;
    });
  }

  updateUnreadCount(): void {
    this.unreadCount = this.filteredNotifications.filter(n => !n.isRead).length;
  }

  loadNotifications(silent = false): void {
    if (this.userId === null) return;
    this.notificationsService.getUserNotifications(this.userId).subscribe({
      next: (data: SystemNotification[]) => {
        // Map backend notifications to include isAdminAlert and receiverId properties
        const mappedBackend = data.map(n => {
          const isAdminAlert = n.isAdminAlert !== undefined ? n.isAdminAlert : (this.userRole === 'ADMIN');
          const receiverId = n.receiverId !== undefined ? n.receiverId : (this.userRole === 'STUDENT' ? String(this.userId) : null);
          return {
            ...n,
            isAdminAlert,
            receiverId
          };
        });

        // Keep dummy notifications and append backend notifications
        const dummyNotifications = this.notifications.filter(n => n.id < 0);
        this.notifications = [...dummyNotifications, ...mappedBackend];
        this.updateUnreadCount();
      },
      error: (err: any) => {
        console.error('Failed to load notifications', err);
        this.updateUnreadCount();
      }
    });
  }

  markAsRead(notification: SystemNotification): void {
    if (notification.isRead) return;

    if (notification.id < 0) {
      notification.isRead = true;
      this.updateUnreadCount();
      return;
    }

    this.notificationsService.markAsRead(notification.id).subscribe({
      next: () => {
        notification.isRead = true;
        this.updateUnreadCount();
      },
      error: (err: any) => {
        console.error('Failed to mark notification as read', err);
      }
    });
  }

  markAllAsRead(): void {
    if (this.userId === null || this.unreadCount === 0) return;

    // Mark dummy notifications as read
    this.filteredNotifications.forEach((n) => {
      if (n.id < 0) {
        n.isRead = true;
      }
    });

    this.notificationsService.markAllAsRead(this.userId).subscribe({
      next: () => {
        this.notifications.forEach((n: SystemNotification) => {
          if (n.id >= 0) {
            n.isRead = true;
          }
        });
        this.updateUnreadCount();
      },
      error: (err: any) => {
        console.error('Failed to mark all notifications as read', err);
        this.updateUnreadCount();
      }
    });
  }

  getNotificationIcon(type: 'REQUEST' | 'SESSION' | 'COIN'): string {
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

  getNotificationBadgeClass(type: 'REQUEST' | 'SESSION' | 'COIN'): string {
    switch (type) {
      case 'REQUEST':
        return 'badge-request';
      case 'SESSION':
        return 'badge-session';
      case 'COIN':
        return 'badge-coin';
      default:
        return 'badge-default';
    }
  }

  toggleProfileDropdown(event: Event): void {
    event.stopPropagation();
    this.isProfileDropdownOpen = !this.isProfileDropdownOpen;
    this.isNotificationsOpen = false;
  }

  toggleNotifications(event: Event): void {
    event.stopPropagation();
    this.isNotificationsOpen = !this.isNotificationsOpen;
    this.isProfileDropdownOpen = false;
  }

  closeDropdowns(): void {
    this.isProfileDropdownOpen = false;
    this.isNotificationsOpen = false;
  }

  setTab(tab: string): void {
    if (tab === 'profile') {
      this.router.navigate(['/profile']);
    } else if (tab === 'dashboard') {
      this.router.navigate(['/dashboard']);
    } else if (tab === 'skills') {
      this.router.navigate(['/skills']);
    } else if (tab === 'proposals') {
      this.router.navigate(['/proposals']);
    } else if (tab === 'sessions') {
      this.router.navigate(['/sessions']);
    } else if (tab === 'resources') {
      this.router.navigate(['/dashboard/resources']);
    } else if (tab === 'qa') {
      this.router.navigate(['/dashboard/qa']);
    } else if (tab === 'points') {
      this.router.navigate(['/points']);
    } else if (tab === 'leaderboard') {
      this.router.navigate(['/leaderboard']);
    } else if (tab === 'settings') {
      this.router.navigate(['/settings']);
    } else if (tab === 'admin') {
      this.router.navigate(['/admin']);
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
