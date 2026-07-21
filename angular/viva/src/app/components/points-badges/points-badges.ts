import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { WalletService, WalletInfo, CoinTransaction } from '../../services/wallet';
import { NotificationsService } from '../../services/notifications';
import { SessionService } from '../../services/session';
import { ResourceService } from '../../services/resource';
import { UserService } from '../../services/user';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-points-badges',
  templateUrl: './points-badges.html',
  styleUrls: ['./points-badges.scss'],
  standalone: false,
})
export class PointsBadgesComponent implements OnInit, OnDestroy {
  isSidebarCollapsed = false;
  activeTab = 'points';
  isProfileDropdownOpen = false;
  isNotificationsOpen = false;
  searchQuery = '';

  wallet: WalletInfo | null = null;
  transactions: CoinTransaction[] = [];
  isLoading = false;
  errorMessage = '';

  currentUser = {
    username: 'User',
    email: 'user@example.com',
    profilePic: 'assets/default-avatar.svg',
  };

  unreadNotificationsCount = 0;
  private pollInterval: any;

  // Badge list with progress details (computed dynamically on init)
  badges: any[] = [];

  notifications: any[] = [];

  constructor(
    private authService: AuthService,
    private walletService: WalletService,
    private notificationsService: NotificationsService,
    private sessionService: SessionService,
    private resourceService: ResourceService,
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.isLoading = true;
    const sessionUser = this.authService.getCurrentUser();
    if (sessionUser) {
      this.currentUser.username = sessionUser.username;
      this.currentUser.email = sessionUser.email;
      this.loadUserProfile(sessionUser.userId);
      this.loadWalletAndHistory();
      this.loadBadgeProgress(sessionUser.userId);
      this.loadNotificationsCount(sessionUser.userId);
      
      this.pollInterval = setInterval(() => {
        this.loadNotificationsCount(sessionUser.userId);
      }, 5000);
    } else {
      this.isLoading = false;
      this.errorMessage = 'Sign in to access your points and badges.';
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
      error: (err) => console.error('Error loading user profile image', err)
    });
  }

  loadBadgeProgress(userId: number): void {
    forkJoin([
      this.sessionService.getSessionsByUser(userId).pipe(catchError(() => of([]))),
      this.resourceService.getAllResources().pipe(catchError(() => of([]))),
      this.userService.getUserById(userId).pipe(catchError(() => of({ reputationScore: 100 })))
    ]).subscribe({
      next: ([sessions, resources, profile]) => {
        const completedSessions = sessions.filter(s => s.status === 'COMPLETED').length;
        const sharedResources = resources.filter(r => r.uploader?.id === userId).length;
        const repScore = profile.reputationScore || 100;

        this.badges = [
          { name: 'First Barter', icon: '🚀', desc: 'Completed your first skill exchange session', criteria: '1 Completed Session', progress: completedSessions >= 1 ? 100 : 0, earned: completedSessions >= 1, date: completedSessions >= 1 ? 'Earned' : '', tier: 'Bronze' },
          { name: 'Knowledge Giver', icon: '📚', desc: 'Shared 5+ high-quality knowledge resources', criteria: '5 Shared Resources', progress: Math.min(100, Math.round((sharedResources / 5) * 100)), earned: sharedResources >= 5, date: sharedResources >= 5 ? 'Earned' : '', tier: 'Silver' },
          { name: 'Helping Hand', icon: '🤝', desc: 'Completed 10+ successful skill exchanges', criteria: '10 Completed Sessions', progress: Math.min(100, Math.round((completedSessions / 10) * 100)), earned: completedSessions >= 10, date: completedSessions >= 10 ? 'Earned' : '', tier: 'Silver' },
          { name: 'Top Rated Star', icon: '⭐', desc: 'Maintained an average rating above 4.8', criteria: 'Average rating >= 4.8', progress: repScore >= 120 ? 100 : Math.round((repScore / 120) * 100), earned: repScore >= 120, date: repScore >= 120 ? 'Earned' : '', tier: 'Gold' },
          { name: 'Super Mentor', icon: '🎓', desc: 'Reach a reputation score of 200', criteria: '200 Reputation Score', progress: Math.min(100, Math.round((repScore / 200) * 100)), earned: repScore >= 200, date: repScore >= 200 ? 'Earned' : '', tier: 'Gold' },
          { name: 'Master Barterer', icon: 'fa-trophy', desc: 'Complete 50+ exchange sessions', criteria: '50 Completed Sessions', progress: Math.min(100, Math.round((completedSessions / 50) * 100)), earned: completedSessions >= 50, date: completedSessions >= 50 ? 'Earned' : '', tier: 'Platinum' }
        ];
      }
    });
  }

  loadWalletAndHistory(): void {
    this.walletService.getMyWallet().subscribe({
      next: (data) => {
        this.wallet = data;
        this.loadHistory();
      },
      error: (err) => {
        console.error('Failed to load wallet details', err);
        // Fallback wallet if backend call fails during dev/testing
        this.wallet = {
          id: 1,
          balanceCoins: 0,
          lockedCoins: 0,
          totalEarned: 0,
          totalSpent: 0,
          dailyNonTeachingEarnings: 0
        };
        this.loadHistory();
      }
    });
  }

  loadHistory(): void {
    this.walletService.getWalletHistory().subscribe({
      next: (data) => {
        this.transactions = data;
        this.isLoading = false;
      },
      error: () => {
        this.transactions = [];
        this.isLoading = false;
      }
    });
  }

  private loadNotificationsCount(userId: number): void {
    this.notificationsService.getUserNotifications(userId).subscribe({
      next: (data) => {
        this.unreadNotificationsCount = data.filter(n => !n.isRead).length;
        this.notifications = data.map(n => ({
          id: n.id,
          text: n.message,
          time: this.formatTime(n.createdAt),
          type: n.type.toLowerCase(),
          isNew: !n.isRead
        }));
      },
      error: (err) => console.error('Error fetching notifications count', err)
    });
  }

  private formatTime(dateStr: string): string {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      const diffMs = now.getTime() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHours = Math.floor(diffMins / 60);
      if (diffHours < 24) return `${diffHours}h ago`;
      return date.toLocaleDateString();
    } catch (e) {
      return dateStr;
    }
  }

  // Claim Daily reward action
  claimDailyReward(): void {
    if (this.wallet) {
      if (this.wallet.dailyNonTeachingEarnings >= 2.0) {
        alert('You have reached your daily limit for non-teaching earnings (2.0 coins)! Please complete teaching sessions to earn more.');
        return;
      }
      this.wallet.balanceCoins += 0.5;
      this.wallet.totalEarned += 0.5;
      this.wallet.dailyNonTeachingEarnings += 0.5;
      
      // Add transaction logic or trigger API call if there is a claim endpoint
      // For now we will update local state and display alert
      alert('0.5 Daily check-in coins successfully claimed!');
    }
  }

  isReceived(tx: CoinTransaction): boolean {
    if (!this.wallet) return false;
    if (!tx.fromWallet) return true; // System rewards
    return tx.toWallet.id === this.wallet.id;
  }

  // Sidebar Toggles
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

  // Sidebar navigation routing
  setTab(tab: string): void {
    this.activeTab = tab;
    if (tab === 'dashboard') {
      this.router.navigate(['/dashboard']);
    } else if (tab === 'profile') {
      this.router.navigate(['/profile']);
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
