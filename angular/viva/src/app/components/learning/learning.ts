import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { SessionService, Session } from '../../services/session';
import { SkillService, Skill } from '../../services/skill';
import { WalletService } from '../../services/wallet';
import { UserService } from '../../services/user';
import { NotificationsService } from '../../services/notifications';

@Component({
  selector: 'app-learning',
  templateUrl: './learning.html',
  styleUrls: ['./learning.scss'],
  standalone: false,
})
export class LearningComponent implements OnInit, OnDestroy {
  isSidebarCollapsed = false;
  activeTab = 'learning';
  currentUser: any = {
    username: 'Antigravity User',
    email: 'user@example.com',
    profilePic: 'assets/default-avatar.svg',
  };
  learningSessions: Session[] = [];
  allSkills: Skill[] = [];
  
  // Statistical details (loaded dynamically)
  stats = {
    hoursLearned: 0,
    completedSessions: 0,
    upcomingSessions: 0,
    pointsSpent: 0,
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
      
      this.loadUserProfile(user.userId);

      // Load sessions user has joined (filter out where host is the user)
      this.sessionService.getSessionsByUser(user.userId).subscribe({
        next: (sessions) => {
          const enrolled = sessions.filter(s => s.host?.id !== user.userId);
          this.learningSessions = enrolled;
          
          // Calculate dynamic statistics
          const completed = enrolled.filter(s => s.status === 'COMPLETED');
          const totalMinutes = completed.reduce((sum, s) => sum + (s.durationMinutes || 0), 0);
          this.stats.hoursLearned = Math.round((totalMinutes / 60) * 10) / 10;
          this.stats.completedSessions = completed.length;
          this.stats.upcomingSessions = enrolled.filter(s => s.status === 'SCHEDULED' || s.status === 'ONGOING').length;
          this.cdr.detectChanges();
        }
      });

      // Load all approved skills (courses) in the entire system
      this.skillService.getSkills().subscribe({
        next: (skills) => {
          this.allSkills = skills.filter(s => s.status === 'APPROVED');
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Failed to load system skills', err)
      });

      // Load learning-specific points spent (only BARTER_REWARD transactions where user is sender/learner)
      this.walletService.getWalletHistory().subscribe({
        next: (transactions) => {
          const learningSpent = transactions
            .filter(tx => tx.type === 'BARTER_REWARD' && tx.fromWallet?.user && String(tx.fromWallet.user.id) === String(user.userId))
            .reduce((sum, tx) => sum + tx.amount, 0);
          this.stats.pointsSpent = Math.round(learningSpent);
          this.cdr.detectChanges();
        },
        error: (err) => console.error('Failed to load transaction history', err)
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
      this.router.navigate(['/skills'], { queryParams: { mode: 'all' } });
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

  onBrowseSkills(): void {
    this.router.navigate(['/skills'], { queryParams: { mode: 'all' } });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
