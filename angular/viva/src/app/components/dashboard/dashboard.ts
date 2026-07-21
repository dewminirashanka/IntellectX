import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { BarterService } from '../../services/barter';
import { AuthService } from '../../services/auth';
import { NotificationsService } from '../../services/notifications';
import { WalletService } from '../../services/wallet';
import { SkillService } from '../../services/skill';
import { SessionService } from '../../services/session';
import { ResourceService } from '../../services/resource';
import { UserService } from '../../services/user';
import { MessagesService } from '../../services/messages';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss'],
  standalone: false,
})
export class DashboardComponent implements OnInit, OnDestroy {
  // Sidebar State
  activeTab = 'dashboard';
  isSidebarCollapsed = false;

  // Dropdown States
  isProfileDropdownOpen = false;
  isNotificationsOpen = false;

  // Search Query
  searchQuery = '';

  // Logged-in User
  currentUser = {
    username: 'Barterer',
    email: 'user@example.com',
    points: 0,
    reputation: 120,
    profilePic: 'assets/default-avatar.svg',
  };

  currentUserId: number | null = null;

  // Matched Partners for compatibility
  matchedPartners: any[] = [];

  // Dashboard Stats
  stats = {
    skillsOffered: 0,
    skillsWanted: 0,
    pendingRequests: 0,
    activeSessions: 0,
    completedSessions: 0,
    resourcesShared: 0,
    userPoints: 0,
    reputationScore: 120,
  };

  // Recent Activity Feed
  recentActivities: any[] = [];

  // Upcoming Exchange Sessions
  upcomingSessions: any[] = [];

  // Popular & Trending Skills (computed dynamically)
  popularSkills: any[] = [];
  trendingCategories: any[] = [];

  // Leaderboard Preview (computed dynamically)
  leaderboardUsers: any[] = [];

  // Live Notifications
  notifications: any[] = [];

  unreadNotificationsCount = 0;
  private pollInterval: any;

  // Buy Coins Modal
  isBuyModalOpen = false;
  selectedPackageCoins = 0;
  selectedPackagePrice = 0;
  isProcessingPayment = false;

  constructor(
    private barterService: BarterService,
    private authService: AuthService,
    private notificationsService: NotificationsService,
    private walletService: WalletService,
    private skillService: SkillService,
    private sessionService: SessionService,
    private resourceService: ResourceService,
    private userService: UserService,
    private messagesService: MessagesService,
    private router: Router,
    private route: ActivatedRoute
  ) { }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['tab']) {
        this.activeTab = params['tab'];
      }
    });

    const user = this.authService.getCurrentUser();
    if (user) {
      this.currentUser.username = user.username;
      this.currentUser.email = user.email;
      this.currentUserId = user.userId;

      this.loadUserProfile(user.userId);
      this.loadNotificationsCount(user.userId);
      this.loadDashboardData(user.userId);

      this.pollInterval = setInterval(() => {
        this.loadNotificationsCount(user.userId);
        this.loadWalletData(user.userId);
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
        this.stats.reputationScore = profile.reputationScore || 120;
        this.currentUser.reputation = profile.reputationScore || 120;
      },
      error: (err) => console.error('Error loading user profile', err)
    });
  }

  loadDashboardData(userId: number): void {
    // Load Wallet
    this.loadWalletData(userId);

    // Load Skills stats, popular, and trending category calculations
    this.skillService.getSkills().subscribe({
      next: (skills) => {
        const myOffered = skills.filter(s => s.user?.id === userId && s.availabilityStatus === 'Available');
        this.stats.skillsOffered = myOffered.length;
        this.stats.skillsWanted = skills.filter(s => s.user?.id !== userId).length;

        // name , category for trending calculations
        const skillCounts: { [name: string]: { name: string, category: string, count: number } } = {};
        const catCounts: { [name: string]: number } = {};

        skills.forEach(s => {
          const name = s.name;
          if (!skillCounts[name]) {
            skillCounts[name] = { name: name, category: s.category || 'General', count: 0 };
          }
          skillCounts[name].count++;

          const cat = s.category || 'General';
          catCounts[cat] = (catCounts[cat] || 0) + 1;
        });

        // Top 4 popular skills
        this.popularSkills = Object.values(skillCounts)
          .sort((a, b) => b.count - a.count)
          .slice(0, 4)
          .map(ps => ({
            name: ps.name,
            category: ps.category,
            requestCount: ps.count
          }));

        // Top trending categories
        const total = skills.length || 1;
        const colorClasses = ['bg-primary', 'bg-warning', 'bg-success', 'bg-info', 'bg-danger'];

        this.trendingCategories = Object.entries(catCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 3)
          .map(([name, count], index) => {
            const pct = Math.round((count / total) * 100);

            // display category mapping
            let displayName = name;
            if (name.toLowerCase().includes('it') || name.toLowerCase().includes('tech') || name.toLowerCase().includes('develop')) {
              displayName = 'Information Technology';
            } else if (name.toLowerCase().includes('art') || name.toLowerCase().includes('design')) {
              displayName = 'Creative Arts & Design';
            } else if (name.toLowerCase().includes('lang') || name.toLowerCase().includes('linguistic')) {
              displayName = 'Languages & Linguistics';
            }

            return {
              name: displayName,
              percentage: pct,
              barWidth: `${pct}%`,
              colorClass: colorClasses[index % colorClasses.length]
            };
          });
      },
      error: (err) => console.error('Error loading skills stats', err)
    });

    //  Load Sessions list
    this.sessionService.getSessionsByUser(userId).subscribe({
      next: (sessions) => {
        this.stats.activeSessions = sessions.filter(s => s.status === 'SCHEDULED' || s.status === 'ONGOING' || s.status === 'CONFIRMED').length;
        this.stats.completedSessions = sessions.filter(s => s.status === 'COMPLETED').length;

        // scheduled sessions nearest first
        const upcoming = sessions
          .filter(s => s.status === 'SCHEDULED' || s.status === 'CONFIRMED' || s.status === 'ONGOING')
          .sort((a, b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());

        const upcomingSlice = upcoming.slice(0, 5);
        this.upcomingSessions = upcomingSlice.map(s => ({
          id: s.id || 0,
          title: s.title,
          partner: s.host?.id === userId ? 'Loading...' : s.host?.username || 'Teacher',
          dateTime: this.formatDateTime(s.scheduledAt),
          status: s.status,
          meetingLink: s.meetingLink
        }));

        // participant names if user is host
        upcomingSlice.forEach((s, idx) => {
          if (s.host?.id === userId && s.id) {
            this.sessionService.getParticipants(s.id).subscribe({
              next: (parts) => {
                if (parts && parts.length > 0) {
                  this.upcomingSessions[idx].partner = parts.map(p => p.user?.username).join(', ');
                } else {
                  this.upcomingSessions[idx].partner = 'Learner';
                }
              },
              error: () => {
                this.upcomingSessions[idx].partner = 'Learner';
              }
            });
          }
        });
      },
      error: (err) => console.error('Error loading sessions stats', err)
    });

    //Load Resources count
    this.resourceService.getAllResources().subscribe({
      next: (resources) => {
        this.stats.resourcesShared = resources.filter(r => r.uploader?.id === userId).length;
      },
      error: (err) => console.error('Error loading resources stats', err)
    });

    // Matched Suggested Partners
    this.barterService.getMatchedUsers(userId).subscribe({
      next: (matches: any[]) => {
        this.matchedPartners = matches.map((m, idx) => ({
          id: m.id || idx + 1,
          partnerUsername: m.senderName || m.username || 'Barterer',
          category: m.category || 'General',
          matchedSkillName: m.offeredSkill || (m.skills?.[0]?.name) || 'Exchange'
        }));
        this.stats.pendingRequests = matches.length;
      },
      error: (err) => console.error('Error loading matched partners', err)
    });

    // recent activity
    this.loadActivities(userId);

    // leaderboard
    this.loadLeaderboardPreview();
  }

  loadWalletData(userId: number): void {
    this.walletService.getWallet(userId).subscribe({
      next: (wallet) => {
        this.stats.userPoints = wallet.balanceCoins;
        this.currentUser.points = wallet.balanceCoins;
      },
      error: (err) => console.error('Error loading wallet details', err)
    });
  }

  loadLeaderboardPreview(): void {
    this.messagesService.getChatUsers().subscribe({
      next: (users) => {
        if (!users || users.length === 0) return;

        // Fetch wallet details for all users in parallel
        const walletRequests = users.map(u =>
          this.walletService.getWallet(u.id).pipe(
            catchError(() => of({ balanceCoins: 0 }))
          )
        );

        forkJoin(walletRequests).subscribe({
          next: (wallets) => {
            const mappedUsers = users.map((u, i) => ({
              rank: 0,
              name: u.username === this.currentUser.username ? `${u.username} (You)` : u.username,
              points: Math.round(wallets[i].balanceCoins),
              badgeIcon: 'fa-award'
            }));

            // Sort and rank
            mappedUsers.sort((a, b) => b.points - a.points);
            mappedUsers.forEach((user, index) => {
              user.rank = index + 1;
              user.badgeIcon = index === 0 ? 'fa-trophy' : index === 1 ? 'fa-medal' : index === 2 ? 'fa-medal' : 'fa-award';
            });

            this.leaderboardUsers = mappedUsers.slice(0, 4);
          }
        });
      }
    });
  }

  loadActivities(userId: number): void {
    this.walletService.getWalletHistory().subscribe({
      next: (txs) => {
        const txActivities = txs.map(tx => ({
          id: `tx-${tx.id}`,
          type: 'points',
          text: `Points transaction: processed ${tx.amount} coins (${tx.type.split('_').join(' ')})`,
          timeObj: new Date(tx.transactionDate),
          time: this.formatTime(tx.transactionDate),
          icon: 'fa-star',
          colorClass: 'text-info'
        }));

        this.sessionService.getSessionsByUser(userId).subscribe({
          next: (sessions) => {
            const sessionActivities = sessions.map(s => ({
              id: `sess-${s.id}`,
              type: s.status === 'COMPLETED' ? 'complete' : 'request',
              text: s.status === 'COMPLETED'
                ? `Completed barter session: "${s.title}"`
                : `Scheduled barter session: "${s.title}"`,
              timeObj: new Date(s.scheduledAt),
              time: this.formatTime(s.scheduledAt),
              icon: s.status === 'COMPLETED' ? 'fa-check-circle' : 'fa-handshake',
              colorClass: s.status === 'COMPLETED' ? 'text-success' : 'text-primary'
            }));

            // Combine list, sort newest first, slice top 4
            const combined = [...txActivities, ...sessionActivities]
              .sort((a, b) => b.timeObj.getTime() - a.timeObj.getTime())
              .slice(0, 4);

            this.recentActivities = combined.map(act => ({
              id: act.id,
              type: act.type,
              text: act.text,
              time: act.time,
              icon: act.icon,
              colorClass: act.colorClass
            }));
          }
        });
      }
    });
  }

  formatDateTime(dateStr: string): string {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString() + ' at ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return dateStr;
    }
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
      error: (err) => console.error('Error fetching notifications', err)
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

  // Quick Action methods
  goToSessions(): void {
    this.router.navigate(['/sessions']);
  }

  onAddSkill(): void {
    this.router.navigate(['/skills']);
  }

  onRequestExchange(): void {
    this.router.navigate(['/skills']);
  }

  onUploadResource(): void {
    this.router.navigate(['/dashboard/resources']);
  }

  onSendMessage(): void {
    this.router.navigate(['/dashboard/messages']);
  }

  // Compatibility method
  sendProposal(partnerId: number): void {
    alert('Redirecting to Skill Hub to find compatible exchanges and swap proposals.');
    this.router.navigate(['/skills']);
  }

  // Dropdown toggles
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

  // Tab switching
  setTab(tab: string): void {
    this.activeTab = tab;
    if (tab === 'profile') {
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

  // Buy Coins Logic
  openBuyModal(coins: number, price: number): void {
    this.selectedPackageCoins = coins;
    this.selectedPackagePrice = price;
    this.isBuyModalOpen = true;
  }

  closeBuyModal(): void {
    this.isBuyModalOpen = false;
    this.isProcessingPayment = false;
  }

  processPayment(): void {
    if (!this.currentUserId) return;
    this.isProcessingPayment = true;

    // Simulate payment delay
    setTimeout(() => {
      this.walletService.buyCoins(this.currentUserId!, this.selectedPackageCoins, 'mock_card').subscribe({
        next: () => {
          this.isProcessingPayment = false;
          this.closeBuyModal();
          alert(`Successfully purchased ${this.selectedPackageCoins} coins!`);
          this.loadWalletData(this.currentUserId!);
          this.loadNotificationsCount(this.currentUserId!);
        },
        error: (err) => {
          this.isProcessingPayment = false;
          console.error('Payment failed', err);
          alert('Payment failed. Please try again.');
        }
      });
    }, 1500); // 1.5 second mock delay
  }
}
