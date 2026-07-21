import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { Skill, SkillService } from '../../services/skill';
import { AuthService } from '../../services/auth';
import { BarterService, BarterProposalRequest } from '../../services/barter';
import { NotificationsService } from '../../services/notifications';
import { SessionService } from '../../services/session';
import { UserService } from '../../services/user';
import { ReviewService, TeacherReviewDto } from '../../services/review.service';

@Component({
  selector: 'app-skills',
  templateUrl: './skills.html',
  styleUrls: ['./skills.scss'],
  standalone: false,
})
export class SkillsComponent implements OnInit, OnDestroy {
  mode: 'all' | 'my' = 'all';
  skills: Skill[] = [];
  filteredSkills: Skill[] = [];
  currentUserSkills: Skill[] = [];

  searchTerm: string = '';
  selectedCategory: string = '';
  selectedLevel: string = '';
  selectedAvailability: string = '';

  categories: string[] = ['IT', 'Languages', 'Arts', 'Business', 'Academics', 'Music', 'Others'];
  levels: string[] = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
  availabilities: string[] = ['Available', 'Unavailable'];

  skillForm: Skill = {
    name: '',
    description: '',
    category: '',
    skillLevel: 'Beginner',
    availabilityStatus: 'Available',
  };

  isEditing = false;
  editingId: number | null = null;
  isLoading = false;

  selectedSkill: Skill | null = null;
  targetSkillForExchange: Skill | null = null;

  exchangeForm = {
    offeredSkillId: null as number | null,
    totalTimeCredits: 2,
    description: '',
  };

  successMessage = '';
  errorMessage = '';

  // Reviews State
  showReviewsModalFlag = false;
  selectedSkillForReviews: Skill | null = null;
  teacherReviews: TeacherReviewDto[] = [];
  isLoadingReviews = false;

  // Sidebar Layout Properties
  isSidebarCollapsed = false;
  activeTab = 'skills';
  
  // Dropdown States
  isProfileDropdownOpen = false;
  isNotificationsOpen = false;
  notifications: any[] = [];

  currentUser: any = {
    username: 'Antigravity User',
    email: 'user@example.com',
    profilePic: 'assets/default-avatar.svg',
  };
  unreadNotificationsCount = 0;
  private pollInterval: any;

  constructor(
    private skillService: SkillService,
    private authService: AuthService,
    private barterService: BarterService,
    private notificationsService: NotificationsService,
    private sessionService: SessionService,
    private userService: UserService,
    private reviewService: ReviewService,
    private router: Router,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.mode = params['mode'] === 'my' ? 'my' : 'all';
      this.applyFilter();
    });
    this.loadSkills();
    const user = this.authService.getCurrentUser();
    if (user) {
      this.currentUser.username = user.username;
      this.currentUser.email = user.email;
      this.loadUserProfile(user.userId);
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
      },
      error: (err) => console.error('Error loading user profile in Skills registry', err)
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

  loadSkills(): void {
    this.isLoading = true;
    this.skillService.getSkills().subscribe({
      next: (data) => {
        this.skills = data;
        this.cacheCurrentUserSkills();
        this.applyFilter();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load skills from the server. Ensure the backend is active.';
        this.isLoading = false;
        this.clearAlertsAfterDelay();
        this.cdr.detectChanges();
      },
    });
  }

  cacheCurrentUserSkills(): void {
    const currentUser = this.authService.getCurrentUser();
    if (currentUser) {
      this.currentUserSkills = this.skills.filter(
        (skill) => skill.user && String(skill.user.id) === String(currentUser.userId)
      );
    } else {
      this.currentUserSkills = [];
    }
  }

  applyFilter(): void {
    this.filteredSkills = this.skills.filter((skill) => {
      const isOwner = this.isSkillOwner(skill);
      
      if (this.mode === 'my') {
        if (!isOwner) {
          return false;
        }
      } else {
        // 'all' mode: show approved peer skills
        if (!isOwner) {
          if (skill.status !== 'APPROVED' || skill.availabilityStatus !== 'Available') {
            return false;
          }
        } else {
          // Hide rejected skills even if they are own skills
          if (skill.status === 'REJECTED') {
            return false;
          }
        }
      }

      const matchesSearch =
        skill.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        (skill.description && skill.description.toLowerCase().includes(this.searchTerm.toLowerCase()));
      const matchesCategory = !this.selectedCategory || skill.category === this.selectedCategory;
      const matchesLevel = !this.selectedLevel || skill.skillLevel === this.selectedLevel;
      const matchesAvailability = !this.selectedAvailability || skill.availabilityStatus === this.selectedAvailability;
      return matchesSearch && matchesCategory && matchesLevel && matchesAvailability;
    });
  }

  setMode(mode: 'all' | 'my'): void {
    this.mode = mode;
    this.applyFilter();
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { mode: this.mode },
      queryParamsHandling: 'merge'
    });
  }

  isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  getCurrentUserId(): number | null {
    const user = this.authService.getCurrentUser();
    return user ? user.userId : null;
  }

  isSkillOwner(skill: Skill): boolean {
    const userId = this.getCurrentUserId();
    return !!(userId && skill.user && String(skill.user.id) === String(userId));
  }

  openAddModal(): void {
    this.resetForm();
    this.isEditing = false;
    this.showModal('addEditSkillModal');
  }

  openEditModal(skill: Skill, event: Event): void {
    event.stopPropagation();
    this.isEditing = true;
    this.editingId = skill.id || null;
    this.skillForm = {
      name: skill.name,
      description: skill.description || '',
      category: skill.category,
      skillLevel: skill.skillLevel || 'Beginner',
      availabilityStatus: skill.availabilityStatus || 'Available',
    };
    this.showModal('addEditSkillModal');
  }

  openDetailsModal(skill: Skill): void {
    this.selectedSkill = skill;
    this.showModal('skillDetailsModal');
  }

  openExchangeModal(skill: Skill, event: Event): void {
    event.stopPropagation();
    this.targetSkillForExchange = skill;
    this.exchangeForm = {
      offeredSkillId: this.currentUserSkills.length > 0 ? (this.currentUserSkills[0].id || null) : null,
      totalTimeCredits: 2,
      description: `Hi ${skill.user?.username || 'there'}, I would love to exchange my skill for your "${skill.name}"!`,
    };
    this.showModal('exchangeModal');
  }

  openReviewsModal(skill: Skill, event: Event): void {
    event.stopPropagation();
    if (!skill.user || !skill.user.id) return;
    this.selectedSkillForReviews = skill;
    this.showReviewsModalFlag = true;
    this.isLoadingReviews = true;
    this.teacherReviews = [];
    this.cdr.detectChanges();

    this.reviewService.getReviewsForTeacher(skill.user.id).subscribe({
      next: (reviews) => {
        this.teacherReviews = reviews;
        this.isLoadingReviews = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load reviews', err);
        this.isLoadingReviews = false;
        this.cdr.detectChanges();
      }
    });
  }

  closeReviewsModal(): void {
    this.showReviewsModalFlag = false;
    this.selectedSkillForReviews = null;
    this.teacherReviews = [];
    this.cdr.detectChanges();
  }

  onSubmitSkill(): void {
    if (!this.skillForm.name || !this.skillForm.category) {
      this.errorMessage = 'Skill Name and Category are required fields.';
      this.clearAlertsAfterDelay();
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const currentUserId = this.getCurrentUserId();
    if (currentUserId) {
      const currentUser = this.authService.getCurrentUser();
      if (currentUser) {
        this.skillForm.user = {
          id: currentUser.userId,
          username: currentUser.username,
          email: currentUser.email,
        };
      }
    }

    if (this.isEditing && this.editingId !== null) {
      this.skillService.updateSkill(this.editingId, this.skillForm).subscribe({
        next: (updated) => {
          this.successMessage = `Skill "${updated.name}" updated successfully!`;
          this.loadSkills();
          this.hideModal('addEditSkillModal');
          this.clearAlertsAfterDelay();
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to update skill details.';
          this.isLoading = false;
          this.clearAlertsAfterDelay();
          this.cdr.detectChanges();
        },
      });
    } else {
      this.skillService.createSkill(this.skillForm).subscribe({
        next: (created) => {
          this.successMessage = `Skill "${created.name}" listed successfully!`;
          this.loadSkills();
          this.hideModal('addEditSkillModal');
          this.clearAlertsAfterDelay();
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Failed to add skill. Please check your network.';
          this.isLoading = false;
          this.clearAlertsAfterDelay();
          this.cdr.detectChanges();
        },
      });
    }
  }

  deleteSkill(id: number | undefined, event: Event): void {
    event.stopPropagation();
    if (!id) return;

    if (confirm('Are you sure you want to delete this skill listing? This action cannot be undone.')) {
      this.isLoading = true;
      this.successMessage = '';
      this.errorMessage = '';

      this.skillService.deleteSkill(id).subscribe({
        next: () => {
          this.successMessage = 'Skill listing deleted successfully!';
          this.loadSkills();
          this.clearAlertsAfterDelay();
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.errorMessage = 'Failed to delete skill. Check dependency associations.';
          this.isLoading = false;
          this.clearAlertsAfterDelay();
          this.cdr.detectChanges();
        },
      });
    }
  }

  submitExchangeRequest(): void {
    if (!this.targetSkillForExchange || !this.targetSkillForExchange.user?.id) {
      return;
    }

    const currentUserId = this.getCurrentUserId();
    if (!currentUserId) {
      this.errorMessage = 'Please sign in to request this skill service.';
      this.clearAlertsAfterDelay();
      return;
    }

    this.isLoading = true;
    this.sessionService.requestSession(currentUserId, this.targetSkillForExchange.id!, this.exchangeForm.description).subscribe({
      next: (res) => {
        this.successMessage = 'Session request sent successfully! Wait for teacher confirmation.';
        this.hideModal('exchangeModal');
        this.loadSkills();
        this.clearAlertsAfterDelay();
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to submit session request.';
        this.isLoading = false;
        this.clearAlertsAfterDelay();
        this.cdr.detectChanges();
      },
    });
  }

  resetForm(): void {
    this.isEditing = false;
    this.editingId = null;
    this.skillForm = {
      name: '',
      description: '',
      category: '',
      skillLevel: 'Beginner',
      availabilityStatus: 'Available',
    };
  }

  private clearAlertsAfterDelay(): void {
    setTimeout(() => {
      this.successMessage = '';
      this.errorMessage = '';
    }, 5000);
  }

  private showModal(id: string): void {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.add('show');
      modal.style.display = 'block';
      document.body.classList.add('modal-open');
      const backdrop = document.createElement('div');
      backdrop.className = 'modal-backdrop fade show';
      backdrop.id = `${id}-backdrop`;
      document.body.appendChild(backdrop);
    }
  }

  hideModal(id: string): void {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.remove('show');
      modal.style.display = 'none';
      document.body.classList.remove('modal-open');
      const backdrop = document.getElementById(`${id}-backdrop`);
      if (backdrop) {
        backdrop.remove();
      }
    }
  }


}
