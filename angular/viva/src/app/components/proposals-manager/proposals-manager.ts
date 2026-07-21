import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { BarterService } from '../../services/barter';
import { AuthService } from '../../services/auth';
import { SessionService } from '../../services/session';
import { NotificationsService } from '../../services/notifications';
import { UserService } from '../../services/user';

@Component({
  selector: 'app-proposals-manager',
  templateUrl: 'proposals-manager.html',
  styleUrls: ['proposals-manager.scss'],
  standalone: false,
})
export class ProposalsManagerComponent implements OnInit, OnDestroy {
  receivedProposals: any[] = [];
  ongoingContracts: any[] = [];
  currentUserId: number = 1;

  // Sidebar Layout Properties
  isSidebarCollapsed = false;
  activeTab = 'proposals';

  // Dropdown States
  isProfileDropdownOpen = false;
  isNotificationsOpen = false;
  notifications: any[] = [];

  unreadNotificationsCount = 0;
  searchQuery = '';
  currentUser: any = {
    username: 'Antigravity User',
    email: 'user@example.com',
    profilePic: 'assets/default-avatar.svg',
  };
  private pollInterval: any;

  constructor(
    private barterService: BarterService,
    private authService: AuthService,
    private notificationsService: NotificationsService,
    private userService: UserService,
    private sessionService: SessionService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.currentUserId = user.userId;
      this.currentUser.username = user.username;
      this.currentUser.email = user.email;
      this.loadUserProfile(user.userId);
      this.loadNotificationsCount(user.userId);
      this.pollInterval = setInterval(() => {
        this.loadNotificationsCount(user.userId);
      }, 5000);
    }
    this.loadProposalsAndContracts();
  }

  ngOnDestroy(): void {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
    }
  }

  loadProposalsAndContracts(): void {
    if (!this.currentUserId) return;

    this.sessionService.getSessionsByUser(this.currentUserId).subscribe({
      next: (sessions) => {
        // Filter pending sessions hosted by the user (these are received proposals/requests!)
        const pendingHosted = sessions.filter(s => s.status === 'PENDING' && String(s.host?.id) === String(this.currentUserId));
        
        // Map these pending sessions to look like proposals:
        this.receivedProposals = [];
        pendingHosted.forEach(session => {
          // Fetch participants to get the sender/learner name
          this.sessionService.getParticipants(session.id!).subscribe({
            next: (parts) => {
              const learnerName = parts.length > 0 && parts[0].user ? parts[0].user.username : 'Learner';
              this.receivedProposals.push({
                id: session.id,
                senderName: learnerName,
                totalTimeCredits: 1.0,
                description: session.description || 'No description provided.',
                offeredSkill: session.skill?.name || 'Skill'
              });
              this.cdr.detectChanges();
            }
          });
        });

        // Filter ongoing/confirmed/disputed/completed sessions where the user is a host or learner
        const activeSessions = sessions.filter(s => s.status === 'CONFIRMED' || s.status === 'ONGOING' || s.status === 'DISPUTED');
        
        // Map active sessions to look like contracts:
        this.ongoingContracts = activeSessions.map(session => {
          const isHost = String(session.host?.id) === String(this.currentUserId);
          
          return {
            id: session.id,
            partnerName: isHost ? 'Learner' : (session.host?.username || 'Teacher'),
            matchedSkillName: session.skill?.name || 'Skill',
            status: session.status,
            isHost: isHost
          };
        });

        // Let's populate the correct partner names asynchronously for contracts where user is host
        this.ongoingContracts.forEach(contract => {
          if (contract.partnerName === 'Learner') {
            this.sessionService.getParticipants(contract.id).subscribe({
              next: (parts) => {
                if (parts.length > 0 && parts[0].user) {
                  contract.partnerName = parts[0].user.username;
                  this.cdr.detectChanges();
                }
              }
            });
          }
        });
        
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching sessions:', err);
      }
    });
  }

  loadUserProfile(userId: number): void {
    this.userService.getUserById(userId).subscribe({
      next: (profile) => {
        this.currentUser.profilePic = profile.profileImageUrl || 'assets/default-avatar.svg';
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Error loading user profile in Proposals manager', err)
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
        this.cdr.detectChanges();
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

  acceptRequest(sessionId: number, credits: number): void {
    this.router.navigate(['/sessions'], { queryParams: { tab: 'schedule' } });
  }

  completeContract(contractId: number): void {
    if (confirm('Are you sure you want to mark this session as completed?')) {
      this.sessionService.completeSession(contractId).subscribe({
        next: (res) => {
          alert('Session marked as completed successfully!');
          this.loadProposalsAndContracts();
        },
        error: (err) => {
          console.error('Error completing session:', err);
          alert(err.error?.message || 'Failed to complete session.');
        }
      });
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
