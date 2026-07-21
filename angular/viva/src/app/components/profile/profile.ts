import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { NotificationsService } from '../../services/notifications';
import { WalletService } from '../../services/wallet';
import { SkillService } from '../../services/skill';
import { SessionService } from '../../services/session';
import { ResourceService } from '../../services/resource';
import { UserService } from '../../services/user';
import { ReviewService } from '../../services/review.service';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.html',
  styleUrls: ['./profile.scss'],
  standalone: false,
})
export class ProfileComponent implements OnInit, OnDestroy {
  isSidebarCollapsed = false;
  activeTab = 'profile';
  
  // Dropdown States
  isProfileDropdownOpen = false;
  isNotificationsOpen = false;
  
  // Search Query
  searchQuery = '';
  
  // Live Notifications
  notifications: any[] = [];

  // Profile data
  user = {
    fullName: 'Barterer',
    username: 'user',
    email: 'user@example.com',
    phone: '+1 (555) 019-2834',
    dob: 'October 12, 1998',
    gender: 'Non-binary',
    address: '1600 Amphitheatre Pkwy, Mountain View, CA 94043',
    bio: 'Advanced Agentic AI pair programming specialist.',
    location: 'Silicon Valley, CA (Remote)',
    joinDate: 'June 2026',
    profilePic: 'assets/default-avatar.svg',
    coverPic: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80',
  };

  stats = {
    exchangesCompleted: 0,
    activeExchanges: 0,
    resourcesShared: 0,
    points: 0,
    reputationScore: 120,
  };

  badges: any[] = [];

  skillsOffered: any[] = [];
  skillsWanted: any[] = [];

  ratings = {
    average: 4.9,
    total: 15,
    starsPercentage: [
      { stars: 5, pct: 90 },
      { stars: 4, pct: 10 },
      { stars: 3, pct: 0 },
      { stars: 2, pct: 0 },
      { stars: 1, pct: 0 },
    ],
  };

  reviews: any[] = [];

  activities: any[] = [];

  // Edit Profile Modal
  isEditModalOpen = false;
  editForm = {
    fullName: '',
    bio: '',
    phoneNumber: '',
    location: '',
    profilePic: '',
    coverPic: ''
  };

  // Change Password Modal
  isPasswordModalOpen = false;
  passwordForm = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  };

  unreadNotificationsCount = 0;
  private pollInterval: any;

  constructor(
    private authService: AuthService,
    private notificationsService: NotificationsService,
    private walletService: WalletService,
    private skillService: SkillService,
    private sessionService: SessionService,
    private resourceService: ResourceService,
    private userService: UserService,
    private reviewService: ReviewService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const sessionUser = this.authService.getCurrentUser();
    if (sessionUser) {
      const userId = sessionUser.userId;
      this.user.username = sessionUser.username;
      this.user.email = sessionUser.email;
      
      this.loadNotificationsCount(userId);
      this.loadProfileStats(userId);
      
      this.pollInterval = setInterval(() => {
        this.loadNotificationsCount(userId);
      }, 5000);
    }
  }

  ngOnDestroy(): void {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
    }
  }

  loadProfileStats(userId: number): void {
    // 1. Load profile details
    this.userService.getUserById(userId).subscribe({
      next: (profile) => {
        this.user.bio = profile.bio || 'No bio written yet. Introduce yourself!';
        this.user.phone = profile.phoneNumber || 'Not provided';
        this.user.profilePic = profile.profileImageUrl || 'assets/default-avatar.svg';
        if (profile.coverImageUrl) {
          this.user.coverPic = profile.coverImageUrl;
        }

        const savedName = localStorage.getItem(`fullName_${userId}`);
        this.user.fullName = savedName || (profile.username.charAt(0).toUpperCase() + profile.username.slice(1) + ' User');

        const savedLocation = localStorage.getItem(`location_${userId}`);
        this.user.location = savedLocation || 'General (Remote)';

        this.stats.reputationScore = profile.reputationScore || 100;
        
        // Load badges list dynamically
        this.loadBadgesList(userId, profile.reputationScore);
      },
      error: (err) => console.error('Error loading profile details', err)
    });

    // 2. Load wallet balance
    this.walletService.getWallet(userId).subscribe({
      next: (wallet) => {
        this.stats.points = wallet.balanceCoins;
      },
      error: (err) => console.error('Error loading profile wallet info', err)
    });

    // 3. Load skills lists
    this.skillService.getSkills().subscribe({
      next: (skills) => {
        const myOffered = skills.filter(s => s.user && String(s.user.id) === String(userId) && s.availabilityStatus === 'Available');
        this.skillsOffered = myOffered.map(s => ({
          name: s.name,
          level: s.skillLevel || 'Expert'
        }));
        
        const otherSkills = skills.filter(s => s.user && String(s.user.id) !== String(userId));
        this.skillsWanted = otherSkills.slice(0, 3).map((s, idx) => ({
          name: s.name,
          priority: idx === 0 ? 'High' : idx === 1 ? 'Medium' : 'Low'
        }));
      },
      error: (err) => console.error('Error loading profile skills info', err)
    });

    // 4. Load user sessions
    this.sessionService.getSessionsByUser(userId).subscribe({
      next: (sessions) => {
        this.stats.activeExchanges = sessions.filter(s => s.status === 'SCHEDULED' || s.status === 'ONGOING').length;
        this.stats.exchangesCompleted = sessions.filter(s => s.status === 'COMPLETED').length;

        // Map past sessions to profile activity list
        const mappedActivities = sessions.slice(0, 3).map(s => ({
          type: s.status === 'COMPLETED' ? 'exchange' : 'resource',
          action: s.status === 'COMPLETED'
            ? `Completed barter session: "${s.title}"`
            : `Scheduled learning session: "${s.title}"`,
          date: 'Scheduled: ' + new Date(s.scheduledAt).toLocaleDateString(),
          icon: s.status === 'COMPLETED' ? 'fa-handshake' : 'fa-clock',
          colorClass: s.status === 'COMPLETED' ? 'text-success' : 'text-primary'
        }));
        
        if (mappedActivities.length > 0) {
          this.activities = mappedActivities;
        } else {
          this.activities = [
            { type: 'exchange', action: 'No exchange sessions recorded yet. Start swapping!', date: 'Today', icon: 'fa-handshake', colorClass: 'text-secondary' }
          ];
        }
      },
      error: (err) => console.error('Error loading profile sessions info', err)
    });

    // 5. Load resources count
    this.resourceService.getAllResources().subscribe({
      next: (resources) => {
        this.stats.resourcesShared = resources.filter(r => r.uploader && String(r.uploader.id) === String(userId)).length;
      },
      error: (err) => console.error('Error loading profile resources info', err)
    });

    // 6. Load actual reviews and calculate ratings
    this.reviewService.getReviewsForTeacher(userId).subscribe({
      next: (reviewsList) => {
        if (reviewsList && reviewsList.length > 0) {
          this.reviews = reviewsList.map(r => ({
            reviewer: r.studentName || 'Learner',
            rating: r.rating,
            date: r.createdAt ? new Date(r.createdAt).toLocaleDateString() : 'Recent',
            text: r.reviewText
          }));

          // Calculate average and percentages
          const totalReviews = reviewsList.length;
          let sum = 0;
          const starsCount = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
          
          reviewsList.forEach(r => {
            sum += r.rating;
            if (starsCount[r.rating as keyof typeof starsCount] !== undefined) {
              starsCount[r.rating as keyof typeof starsCount]++;
            }
          });

          const average = sum / totalReviews;
          this.ratings.average = parseFloat(average.toFixed(1));
          this.ratings.total = totalReviews;

          this.ratings.starsPercentage = [
            { stars: 5, pct: Math.round((starsCount[5] / totalReviews) * 100) },
            { stars: 4, pct: Math.round((starsCount[4] / totalReviews) * 100) },
            { stars: 3, pct: Math.round((starsCount[3] / totalReviews) * 100) },
            { stars: 2, pct: Math.round((starsCount[2] / totalReviews) * 100) },
            { stars: 1, pct: Math.round((starsCount[1] / totalReviews) * 100) },
          ];
        } else {
          this.reviews = [];
          this.ratings = {
            average: 0.0,
            total: 0,
            starsPercentage: [
              { stars: 5, pct: 0 },
              { stars: 4, pct: 0 },
              { stars: 3, pct: 0 },
              { stars: 2, pct: 0 },
              { stars: 1, pct: 0 },
            ]
          };
        }
      },
      error: (err) => console.error('Error loading profile reviews', err)
    });
  }

  loadBadgesList(userId: number, repScore: number): void {
    forkJoin([
      this.sessionService.getSessionsByUser(userId).pipe(catchError(() => of([]))),
      this.resourceService.getAllResources().pipe(catchError(() => of([])))
    ]).subscribe({
      next: ([sessions, resources]) => {
        const completedSessions = sessions.filter(s => s.status === 'COMPLETED').length;
        const sharedResources = resources.filter(r => r.uploader && String(r.uploader.id) === String(userId)).length;
        
        const tempBadges = [];
        if (completedSessions >= 1) {
          tempBadges.push({ name: 'First Barter', icon: '🚀', desc: 'Completed your first skill exchange session' });
        }
        if (sharedResources >= 5) {
          tempBadges.push({ name: 'Knowledge Giver', icon: '📚', desc: 'Shared 5+ high-quality knowledge resources' });
        }
        if (completedSessions >= 10) {
          tempBadges.push({ name: 'Helping Hand', icon: '🤝', desc: 'Completed 10+ successful skill exchanges' });
        }
        if (repScore >= 120) {
          tempBadges.push({ name: 'Top Rated Star', icon: '⭐', desc: 'Maintained an average rating above 4.8' });
        }
        if (repScore >= 200) {
          tempBadges.push({ name: 'Super Mentor', icon: '🎓', desc: 'Reach a reputation score of 200' });
        }
        if (completedSessions >= 50) {
          tempBadges.push({ name: 'Master Barterer', icon: 'fa-trophy', desc: 'Complete 50+ exchange sessions' });
        }
        
        if (tempBadges.length > 0) {
          this.badges = tempBadges;
        } else {
          this.badges = [
            { name: 'Novice Barterer', icon: '🌱', desc: 'Register new skills and start exchanging to earn badges!' }
          ];
        }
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

  onEditProfile(): void {
    this.editForm = {
      fullName: this.user.fullName,
      bio: this.user.bio,
      phoneNumber: this.user.phone,
      location: this.user.location,
      profilePic: this.user.profilePic,
      coverPic: this.user.coverPic
    };
    this.isEditModalOpen = true;
  }

  onSaveProfile(): void {
    const sessionUser = this.authService.getCurrentUser();
    if (sessionUser) {
      const userId = sessionUser.userId;
      this.userService.updateProfile({
        bio: this.editForm.bio,
        phoneNumber: this.editForm.phoneNumber,
        profileImageUrl: this.editForm.profilePic,
        coverImageUrl: this.editForm.coverPic
      }).subscribe({
        next: (updatedProfile) => {
          this.user.bio = updatedProfile.bio || '';
          this.user.phone = updatedProfile.phoneNumber || '';
          if (updatedProfile.profileImageUrl) {
            this.user.profilePic = updatedProfile.profileImageUrl;
          }
          if (updatedProfile.coverImageUrl) {
            this.user.coverPic = updatedProfile.coverImageUrl;
          }

          this.user.fullName = this.editForm.fullName;
          this.user.location = this.editForm.location;

          localStorage.setItem(`fullName_${userId}`, this.editForm.fullName);
          localStorage.setItem(`location_${userId}`, this.editForm.location);

          this.isEditModalOpen = false;
          alert('Profile details updated successfully!');
        },
        error: (err) => {
          console.error('Error updating profile in DB', err);
          alert('Failed to update profile. Please try again.');
        }
      });
    }
  }

  onCloseModal(): void {
    this.isEditModalOpen = false;
  }

  onChangePassword(): void {
    this.passwordForm = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    };
    this.isPasswordModalOpen = true;
  }

  onClosePasswordModal(): void {
    this.isPasswordModalOpen = false;
  }

  onSubmitPasswordChange(): void {
    if (!this.passwordForm.currentPassword || !this.passwordForm.newPassword || !this.passwordForm.confirmPassword) {
      alert('All password fields are required.');
      return;
    }

    if (this.passwordForm.newPassword !== this.passwordForm.confirmPassword) {
      alert('New passwords do not match.');
      return;
    }

    if (this.passwordForm.newPassword.length < 6) {
      alert('Password must be at least 6 characters long.');
      return;
    }

    this.userService.changePassword({
      currentPassword: this.passwordForm.currentPassword,
      newPassword: this.passwordForm.newPassword
    }).subscribe({
      next: (res) => {
        alert(res.message || 'Password changed successfully!');
        this.isPasswordModalOpen = false;
      },
      error: (err) => {
        console.error('Password change error:', err);
        const errMsg = err.error?.message || 'Failed to change password. Please verify your current password.';
        alert(errMsg);
      }
    });
  }

  onManageSkills(): void {
    this.router.navigate(['/skills']);
  }

  onViewHistory(): void {
    this.router.navigate(['/sessions']);
  }

  onViewResources(): void {
    this.router.navigate(['/dashboard/resources']);
  }

  setTab(tab: string): void {
    this.activeTab = tab;
    if (tab === 'dashboard') {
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

  onProfileFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // Allow up to 5MB, we will compress it
        alert('File size exceeds 5MB limit.');
        return;
      }
      this.compressImage(file, 300, 300, 0.7).then(compressedBase64 => {
        this.editForm.profilePic = compressedBase64;
      });
    }
  }

  onCoverFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5MB limit.');
        return;
      }
      this.compressImage(file, 1200, 400, 0.7).then(compressedBase64 => {
        this.editForm.coverPic = compressedBase64;
      });
    }
  }

  private compressImage(file: File, maxWidth: number, maxHeight: number, quality: number): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = event => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > maxWidth) {
              height = Math.round((height * maxWidth) / width);
              width = maxWidth;
            }
          } else {
            if (height > maxHeight) {
              width = Math.round((width * maxHeight) / height);
              height = maxHeight;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
             ctx.drawImage(img, 0, 0, width, height);
             // Always compress to JPEG to save space
             resolve(canvas.toDataURL('image/jpeg', quality));
          } else {
             resolve(img.src);
          }
        };
        img.onerror = error => reject(error);
      };
      reader.onerror = error => reject(error);
    });
  }
}
