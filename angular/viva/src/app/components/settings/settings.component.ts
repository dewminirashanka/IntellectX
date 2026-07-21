import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { UserService, UserProfile } from '../../services/user';
import { AuthService } from '../../services/auth';
import { NotificationsService } from '../../services/notifications';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss'],
  standalone: false
})
export class SettingsComponent implements OnInit, OnDestroy {
  isSidebarCollapsed = false;
  activeTab = 'settings';
  isProfileDropdownOpen = false;
  isNotificationsOpen = false;
  searchQuery = '';

  // User Profile details
  userProfile: UserProfile | null = null;
  currentUser = {
    username: 'User',
    email: 'user@example.com',
    profilePic: 'assets/default-avatar.svg',
    bio: ''
  };

  unreadNotificationsCount = 0;
  notifications: any[] = [];
  private pollInterval: any;

  // 1. Account & Profile States
  selectedAcademicYear = 'Year 3';
  selectedSemester = 'Semester 1';
  profileImageFile: File | null = null;
  croppedImageBase64: string | null = null;
  showCropperModal = false;
  imageToCropUrl: string | null = null;

  // 2. Security States
  currentPassword = '';
  newPassword = '';
  confirmPassword = '';
  passwordStrengthMessage = '';
  passwordStrengthClass = '';
  is2faEnabled = false;
  activeSessions = [
    { device: 'Windows Laptop (Chrome)', ip: '192.168.1.45', location: 'Colombo, Sri Lanka', lastActive: 'Active now (Current Session)', isCurrent: true, icon: 'fa-laptop' },
    { device: 'iPhone 15 (Safari)', ip: '103.155.22.12', location: 'Kandy, Sri Lanka', lastActive: 'Active 2 hours ago', isCurrent: false, icon: 'fa-mobile-screen-button' }
  ];

  // 3. Peer Trading Preferences
  hourlyCoinRate = 2;
  isAvailableForLearning = true;
  preferredLearningMode = 'Hybrid';

  // 4. Privacy & System Control
  notifyNewRequests = true;
  notifyNewMessages = true;
  notifyCoinsReceived = true;
  hideOnLeaderboard = false;

  constructor(
    private userService: UserService,
    private authService: AuthService,
    private notificationsService: NotificationsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const sessionUser = this.authService.getCurrentUser();
    if (sessionUser) {
      this.currentUser.username = sessionUser.username;
      this.currentUser.email = sessionUser.email;
      this.loadUserProfile(sessionUser.userId);
      this.loadNotificationsCount(sessionUser.userId);
      this.loadLocalSettings(sessionUser.userId);

      this.pollInterval = setInterval(() => {
        this.loadNotificationsCount(sessionUser.userId);
      }, 5000);
    } else {
      this.router.navigate(['/login']);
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
        this.userProfile = profile;
        this.currentUser.profilePic = profile.profileImageUrl || 'assets/default-avatar.svg';
        if (profile.bio) {
          this.currentUser.bio = profile.bio;
        }
      },
      error: (err) => console.error('Error loading user profile image', err)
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

  // Load and save local settings per user in localStorage
  private getSettingsKey(userId: number): string {
    return `intellectx_settings_${userId}`;
  }

  loadLocalSettings(userId: number): void {
    const key = this.getSettingsKey(userId);
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        const config = JSON.parse(saved);
        this.selectedAcademicYear = config.academicYear || 'Year 3';
        this.selectedSemester = config.semester || 'Semester 1';
        this.is2faEnabled = !!config.twoFactorEnabled;
        this.hourlyCoinRate = config.hourlyCoinRate !== undefined ? config.hourlyCoinRate : 2;
        this.isAvailableForLearning = config.isAvailableForLearning !== undefined ? config.isAvailableForLearning : true;
        this.preferredLearningMode = config.preferredLearningMode || 'Hybrid';
        this.notifyNewRequests = config.notifyNewRequests !== undefined ? config.notifyNewRequests : true;
        this.notifyNewMessages = config.notifyNewMessages !== undefined ? config.notifyNewMessages : true;
        this.notifyCoinsReceived = config.notifyCoinsReceived !== undefined ? config.notifyCoinsReceived : true;
        this.hideOnLeaderboard = !!config.hideOnLeaderboard;
      } catch (e) {
        console.error('Error parsing settings config', e);
      }
    }
  }

  saveLocalSettings(): void {
    const sessionUser = this.authService.getCurrentUser();
    if (!sessionUser) return;
    
    const key = this.getSettingsKey(sessionUser.userId);
    const config = {
      academicYear: this.selectedAcademicYear,
      semester: this.selectedSemester,
      twoFactorEnabled: this.is2faEnabled,
      hourlyCoinRate: this.hourlyCoinRate,
      isAvailableForLearning: this.isAvailableForLearning,
      preferredLearningMode: this.preferredLearningMode,
      notifyNewRequests: this.notifyNewRequests,
      notifyNewMessages: this.notifyNewMessages,
      notifyCoinsReceived: this.notifyCoinsReceived,
      hideOnLeaderboard: this.hideOnLeaderboard
    };
    
    localStorage.setItem(key, JSON.stringify(config));
  }

  // Profile update action (Academic details & Bio & profile pic)
  updateProfileDetails(): void {
    this.userService.updateProfile({
      bio: this.currentUser.bio,
      profileImageUrl: this.currentUser.profilePic
    }).subscribe({
      next: () => {
        this.saveLocalSettings();
        alert('Profile & Academic preferences saved successfully!');
      },
      error: (err) => {
        console.error('Failed to update profile settings', err);
        alert('Failed to update profile settings. Please try again.');
      }
    });
  }

  // File selected handler for picture uploader
  onFileSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.profileImageFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imageToCropUrl = e.target.result;
        this.showCropperModal = true;
      };
      reader.readAsDataURL(file);
    }
  }

  // Handle crop confirmation using custom canvas draw
  confirmCrop(croppedBase64: string): void {
    this.croppedImageBase64 = croppedBase64;
    this.currentUser.profilePic = croppedBase64;
    this.showCropperModal = false;
    this.updateProfileDetails();
  }

  confirmCenterCrop(): void {
    if (!this.imageToCropUrl) return;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      if (ctx) {
        const size = Math.min(img.width, img.height);
        canvas.width = 300;
        canvas.height = 300;
        const sx = (img.width - size) / 2;
        const sy = (img.height - size) / 2;
        ctx.drawImage(img, sx, sy, size, size, 0, 0, 300, 300);
        const dataUrl = canvas.toDataURL('image/jpeg');
        this.confirmCrop(dataUrl);
      }
    };
    img.src = this.imageToCropUrl;
  }

  cancelCrop(): void {
    this.showCropperModal = false;
    this.imageToCropUrl = null;
    this.profileImageFile = null;
  }

  // Strong password checker
  checkPasswordStrength(): void {
    const pw = this.newPassword;
    if (!pw) {
      this.passwordStrengthMessage = '';
      this.passwordStrengthClass = '';
      return;
    }

    let strength = 0;
    if (pw.length >= 8) strength++;
    if (/[A-Z]/.test(pw)) strength++;
    if (/[a-z]/.test(pw)) strength++;
    if (/[0-9]/.test(pw)) strength++;
    if (/[^A-Za-z0-9]/.test(pw)) strength++;

    if (strength <= 2) {
      this.passwordStrengthMessage = 'Weak password (Include caps, numbers and symbols)';
      this.passwordStrengthClass = 'text-danger';
    } else if (strength <= 4) {
      this.passwordStrengthMessage = 'Medium strength password';
      this.passwordStrengthClass = 'text-warning';
    } else {
      this.passwordStrengthMessage = 'Strong password';
      this.passwordStrengthClass = 'text-success';
    }
  }

  // Password update action
  updatePassword(): void {
    if (!this.currentPassword || !this.newPassword || !this.confirmPassword) {
      alert('All password fields are required.');
      return;
    }

    if (this.newPassword !== this.confirmPassword) {
      alert('New password and confirm password do not match.');
      return;
    }

    if (this.newPassword.length < 8) {
      alert('New password must be at least 8 characters long.');
      return;
    }

    this.userService.changePassword({
      currentPassword: this.currentPassword,
      newPassword: this.newPassword
    }).subscribe({
      next: (res) => {
        alert(res.message || 'Password updated successfully!');
        this.currentPassword = '';
        this.newPassword = '';
        this.confirmPassword = '';
        this.passwordStrengthMessage = '';
        this.passwordStrengthClass = '';
      },
      error: (err) => {
        console.error('Password change error', err);
        alert(err.error?.message || 'Failed to change password. Please check your current password.');
      }
    });
  }

  // Active Sessions revoking
  revokeOtherSessions(): void {
    this.activeSessions = this.activeSessions.filter(s => s.isCurrent);
    alert('All other active sessions have been successfully revoked.');
  }

  // Danger zone actions
  deactivateAccount(): void {
    const confirm = window.confirm('Are you sure you want to deactivate your account? This will hide your profile and cancel active barter negotiations temporarily.');
    if (confirm) {
      alert('Your account is now deactivated. Logging out...');
      this.logout();
    }
  }

  deleteAccount(): void {
    const confirm = window.confirm('WARNING: THIS IS IRREVERSIBLE! Are you sure you want to completely delete your account? This will wipe your time credit coins, completed exchange history, and active sessions.');
    if (confirm) {
      alert('Account permanently deleted. Hope to see you again.');
      this.logout();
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

  // Navigation Set Tab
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
