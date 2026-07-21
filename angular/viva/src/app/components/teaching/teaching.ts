import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { SessionService, Session } from '../../services/session';
import { SkillService, Skill } from '../../services/skill';
import { WalletService } from '../../services/wallet';
import { UserService } from '../../services/user';
import { NotificationsService } from '../../services/notifications';

@Component({
  selector: 'app-teaching',
  templateUrl: './teaching.html',
  styleUrls: ['./teaching.scss'],
  standalone: false,
})
export class TeachingComponent implements OnInit, OnDestroy {
  isSidebarCollapsed = false;
  activeTab = 'teaching';
  currentUser: any = {
    username: 'Antigravity User',
    email: 'user@example.com',
    profilePic: 'assets/default-avatar.svg',
  };
  teachingSkills: Skill[] = [];
  teachingSessions: Session[] = [];
  
  // Statistical details (loaded dynamically)
  stats = {
    hoursTaught: 0,
    rating: 5.0,
    activeSessions: 0,
    coinsEarned: 0,
  };

  unreadNotificationsCount = 0;
  private pollInterval: any;

  constructor(
    private authService: AuthService,
    private skillService: SkillService,
    private sessionService: SessionService,
    private walletService: WalletService,
    private userService: UserService,
    private notificationsService: NotificationsService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.currentUser.username = user.username;
      this.currentUser.email = user.email;
      
      console.log('TeachingComponent: Current user from auth:', user);
      this.loadUserProfile(user.userId);

      // Load current user's teaching skills (make sure comparison is type-safe)
      this.skillService.getSkills().subscribe({
        next: (skills) => {
          console.log('TeachingComponent: All skills loaded:', skills);
          this.teachingSkills = skills.filter(s => s.user && String(s.user.id) === String(user.userId));
          console.log('TeachingComponent: Filtered teaching skills:', this.teachingSkills);
          this.cdr.detectChanges();
        },
        error: (err) => console.error('TeachingComponent: Error loading skills:', err)
      });

      // Load user's hosting sessions
      this.sessionService.getSessionsByHost(user.userId).subscribe({
        next: (sessions) => {
          console.log('TeachingComponent: Hosted sessions loaded:', sessions);
          this.teachingSessions = sessions;
          
          // Calculate teaching stats dynamically
          const completed = sessions.filter(s => s.status === 'COMPLETED');
          const totalMinutes = completed.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
          this.stats.hoursTaught = Math.round((totalMinutes / 60) * 10) / 10;
          this.stats.activeSessions = sessions.filter(s => s.status === 'SCHEDULED' || s.status === 'ONGOING').length;
          console.log('TeachingComponent: Calculated stats:', {
            hoursTaught: this.stats.hoursTaught,
            activeSessions: this.stats.activeSessions
          });
          this.cdr.detectChanges();
        },
        error: (err) => console.error('TeachingComponent: Error loading hosted sessions:', err)
      });

      // Load teaching-specific coins earned (only BARTER_REWARD transactions)
      this.walletService.getWalletHistory().subscribe({
        next: (transactions) => {
          console.log('TeachingComponent: Transactions loaded:', transactions);
          const teachingEarnings = transactions
            .filter(tx => tx.type === 'BARTER_REWARD' && tx.toWallet?.user && String(tx.toWallet.user.id) === String(user.userId))
            .reduce((sum, tx) => sum + tx.amount, 0);
          this.stats.coinsEarned = Math.round(teachingEarnings);
          console.log('TeachingComponent: Teaching coins earned:', this.stats.coinsEarned);
          this.cdr.detectChanges();
        },
        error: (err) => console.error('TeachingComponent: Error loading transactions:', err)
      });

      this.loadNotificationsCount(user.userId);
      this.pollInterval = setInterval(() => {
        this.loadNotificationsCount(user.userId);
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
        this.stats.rating = Math.round((4.0 + (profile.reputationScore / 500)) * 10) / 10;
        if (this.stats.rating > 5.0) this.stats.rating = 5.0;
        this.cdr.detectChanges();
      }
    });
  }

  private loadNotificationsCount(userId: number): void {
    this.notificationsService.getUserNotifications(userId).subscribe({
      next: (data) => {
        this.unreadNotificationsCount = data.filter(n => !n.isRead).length;
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error fetching notifications count', err)
    });
  }

  setTab(tab: string): void {
    if (tab === 'profile') {
      this.router.navigate(['/profile']);
    } else if (tab === 'dashboard') {
      this.router.navigate(['/dashboard']);
    } else if (tab === 'skills') {
      this.router.navigate(['/skills'], { queryParams: { mode: 'my' } });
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

  onCreateSession(): void {
    this.router.navigate(['/sessions']);
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
