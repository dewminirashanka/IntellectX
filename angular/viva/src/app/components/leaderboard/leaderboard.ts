import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { WalletService } from '../../services/wallet';
import { NotificationsService } from '../../services/notifications';
import { MessagesService } from '../../services/messages';
import { SessionService } from '../../services/session';
import { SkillService } from '../../services/skill';
import { UserService } from '../../services/user';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Component({
  selector: 'app-leaderboard',
  templateUrl: './leaderboard.html',
  styleUrls: ['./leaderboard.scss'],
  standalone: false,
})
export class LeaderboardComponent implements OnInit, OnDestroy {
  isSidebarCollapsed = false;
  activeTab = 'leaderboard';
  isProfileDropdownOpen = false;
  isNotificationsOpen = false;
  isLoading = false;
  searchQuery = '';

  currentUser = {
    username: 'User',
    email: 'user@example.com',
    profilePic: 'assets/default-avatar.svg',
    points: 0,
    rank: 1
  };

  unreadNotificationsCount = 0;
  private pollInterval: any;
  notifications: any[] = [];

  // Filter state
  activeFilter = 'allTime';
  activeCategory = 'All';

  categories = ['All', 'IT', 'Languages', 'Arts', 'Business', 'General'];

  // Leaderboard base user data
  leaderboardUsers: any[] = [];
  filteredUsers: any[] = [];

  constructor(
    private authService: AuthService,
    private walletService: WalletService,
    private notificationsService: NotificationsService,
    private messagesService: MessagesService,
    private sessionService: SessionService,
    private skillService: SkillService,
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const sessionUser = this.authService.getCurrentUser();
    if (sessionUser) {
      this.currentUser.username = sessionUser.username;
      this.currentUser.email = sessionUser.email;
      
      this.loadUserProfile(sessionUser.userId);
      this.loadLeaderboard();
      this.loadNotificationsCount(sessionUser.userId);

      this.pollInterval = setInterval(() => {
        this.loadNotificationsCount(sessionUser.userId);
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
      error: (err) => console.error('Error loading user profile image', err)
    });
  }

  loadLeaderboard(): void {
    this.isLoading = true;
    this.messagesService.getChatUsers().subscribe({
      next: (users) => {
        if (!users || users.length === 0) {
          this.leaderboardUsers = [];
          this.filteredUsers = [];
          this.isLoading = false;
          return;
        }

        // Fetch wallet details for all users in parallel
        const walletRequests = users.map(u => 
          this.walletService.getWallet(u.id).pipe(
            catchError(() => of({ balanceCoins: 0 }))
          )
        );
        
        // Fetch sessions for all users in parallel to get completed count
        const sessionsRequests = users.map(u =>
          this.sessionService.getSessionsByUser(u.id).pipe(
            catchError(() => of([]))
          )
        );

        // Fetch skills for all users in parallel to get category
        const skillsRequests = users.map(u =>
          this.skillService.getSkills().pipe(
            map(skills => skills.filter(s => s.user?.id === u.id)),
            catchError(() => of([]))
          )
        );

        forkJoin([
          forkJoin(walletRequests),
          forkJoin(sessionsRequests),
          forkJoin(skillsRequests)
        ]).subscribe({
          next: ([wallets, sessionsList, skillsList]) => {
            const tempUsers = users.map((u, i) => {
              const walletObj = wallets[i];
              const userSessions = sessionsList[i];
              const userSkills = skillsList[i];
              const completedCount = userSessions.filter(s => s.status === 'COMPLETED').length;
              
              // Calculate badges count
              let badgesCount = 1; // Base badge for registration
              if (completedCount >= 1) badgesCount++;
              if (completedCount >= 10) badgesCount++;
              if (completedCount >= 50) badgesCount++;
              
              const points = Math.round(walletObj.balanceCoins);
              const category = userSkills.length > 0 ? userSkills[0].category : 'General';
              
              // Map categories to list values if needed
              let displayCategory = 'General';
              if (category.toLowerCase().includes('it') || category.toLowerCase().includes('tech') || category.toLowerCase().includes('boot') || category.toLowerCase().includes('develop')) {
                displayCategory = 'IT';
              } else if (category.toLowerCase().includes('lang') || category.toLowerCase().includes('english') || category.toLowerCase().includes('sinhala')) {
                displayCategory = 'Languages';
              } else if (category.toLowerCase().includes('art') || category.toLowerCase().includes('paint')) {
                displayCategory = 'Arts';
              } else if (category.toLowerCase().includes('business') || category.toLowerCase().includes('grow')) {
                displayCategory = 'Business';
              }
              
              const isSelf = u.username === this.currentUser.username;

              return {
                rank: 0, // calculated after sorting
                name: isSelf ? `${u.username} (You)` : u.username,
                points: points,
                completedExchanges: completedCount,
                badgesCount: badgesCount,
                category: displayCategory,
                avatar: u.profileImageUrl || 'assets/default-avatar.svg',
                reputation: 100 + (completedCount * 5),
                awardIcon: 'fa-award'
              };
            });

            // Sort by points descending
            tempUsers.sort((a, b) => b.points - a.points);
            
            // Assign ranks and award icons
            tempUsers.forEach((user, index) => {
              user.rank = index + 1;
              if (index === 0) user.awardIcon = 'fa-trophy';
              else if (index === 1) user.awardIcon = 'fa-medal';
              else if (index === 2) user.awardIcon = 'fa-medal';
              else user.awardIcon = 'fa-award';
            });

            this.leaderboardUsers = tempUsers;
            
            // Update current user rank and points
            const self = this.leaderboardUsers.find(u => u.name.includes('(You)'));
            if (self) {
              this.currentUser.rank = self.rank;
              this.currentUser.points = self.points;
            }

            this.filterLeaderboard();
            this.isLoading = false;
          },
          error: (err) => {
            console.error('Error loading leaderboard dependencies', err);
            this.isLoading = false;
          }
        });
      },
      error: (err) => {
        console.error('Error loading chat users for leaderboard', err);
        this.isLoading = false;
      }
    });
  }

  setFilter(filter: string): void {
    this.activeFilter = filter;
    this.filterLeaderboard();
  }

  setCategory(category: string): void {
    this.activeCategory = category;
    this.filterLeaderboard();
  }

  filterLeaderboard(): void {
    let users = [...this.leaderboardUsers];
    
    if (this.activeCategory !== 'All') {
      users = users.filter(u => u.category === this.activeCategory);
    }

    if (this.activeFilter === 'monthly') {
      users = users.map((u, i) => ({
        ...u,
        points: Math.round(u.points * (0.65 - (i * 0.015)))
      })).sort((a, b) => b.points - a.points);
    } else if (this.activeFilter === 'weekly') {
      users = users.map((u, i) => ({
        ...u,
        points: Math.round(u.points * (0.25 - (i * 0.01)))
      })).sort((a, b) => b.points - a.points);
    }

    users.forEach((user, index) => {
      user.rank = index + 1;
      if (index === 0) user.awardIcon = 'fa-trophy';
      else if (index === 1) user.awardIcon = 'fa-medal';
      else if (index === 2) user.awardIcon = 'fa-medal';
      else user.awardIcon = 'fa-award';
    });

    this.filteredUsers = users;
  }

  getTopThree() {
    return this.filteredUsers.slice(0, 3);
  }

  getRemainingUsers() {
    return this.filteredUsers.slice(3);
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
