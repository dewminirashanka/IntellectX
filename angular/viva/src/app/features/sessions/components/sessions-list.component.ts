import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { SessionService, Session } from '../../../services/session';
import { AuthService } from '../../../services/auth';
import { SkillService, Skill } from '../../../services/skill';
import { NotificationsService } from '../../../services/notifications';
import { UserService } from '../../../services/user';
import { ReviewService } from '../../../services/review.service';

@Component({
  selector: 'app-sessions-list',
  template: `
    <div class="sessions-wrapper" (click)="closeDropdowns()">
      <!-- Left Sidebar Menu -->
      <aside class="sidebar-panel" [class.collapsed]="isSidebarCollapsed">
        <div class="sidebar-header d-flex align-items-center justify-content-between px-3 py-4">
          <div class="logo-area d-flex align-items-center gap-2">
            <img src="assets/logo.png" alt="Logo" class="logo-image" style="width: 48px; height: 48px; border-radius: 50%; object-fit: cover; margin-right: 8px;">
            <span class="logo-text fw-bold text-white fs-5" *ngIf="!isSidebarCollapsed">Intellect<span class="text-neon-purple" style="color: #9d4edd;">X</span></span>
          </div>
          <button class="btn btn-sm text-white-50 border-0 d-md-none" (click)="isSidebarCollapsed = !isSidebarCollapsed">
            <i class="fa-solid fa-bars"></i>
          </button>
        </div>

        <nav class="sidebar-nav flex-grow-1 px-2">
          <ul class="nav flex-column gap-1 list-unstyled">
            <li>
              <button class="nav-link-btn" (click)="setTab('dashboard')">
                <i class="fa-solid fa-chart-line nav-icon"></i>
                <span class="nav-text" *ngIf="!isSidebarCollapsed">Dashboard</span>
              </button>
            </li>
            <li>
              <button class="nav-link-btn" (click)="setTab('profile')">
                <i class="fa-solid fa-user nav-icon"></i>
                <span class="nav-text" *ngIf="!isSidebarCollapsed">My Profile</span>
              </button>
            </li>
            <li>
              <button class="nav-link-btn" (click)="setTab('skills')">
                <i class="fa-solid fa-lightbulb nav-icon"></i>
                <span class="nav-text" *ngIf="!isSidebarCollapsed">Skills Registry</span>
              </button>
            </li>
            <li>
              <button class="nav-link-btn" (click)="setTab('proposals')">
                <i class="fa-solid fa-envelope-open-text nav-icon"></i>
                <span class="nav-text" *ngIf="!isSidebarCollapsed">Skill Requests</span>
              </button>
            </li>
            <li>
              <button class="nav-link-btn active" (click)="setTab('sessions')">
                <i class="fa-solid fa-handshake nav-icon"></i>
                <span class="nav-text" *ngIf="!isSidebarCollapsed">Exchange Sessions</span>
              </button>
            </li>
            <li>
              <button class="nav-link-btn" routerLink="/dashboard/resources" routerLinkActive="active">
                <i class="fa-solid fa-book-open nav-icon"></i>
                <span class="nav-text" *ngIf="!isSidebarCollapsed">Knowledge Resources</span>
              </button>
            </li>
            <li>
              <button class="nav-link-btn" routerLink="/dashboard/messages" routerLinkActive="active">
                <i class="fa-solid fa-comment nav-icon"></i>
                <span class="nav-text" *ngIf="!isSidebarCollapsed">Messages</span>
              </button>
            </li>
            <li>
              <button class="nav-link-btn position-relative" routerLink="/dashboard/notifications" routerLinkActive="active">
                <i class="fa-solid fa-bell nav-icon"></i>
                <span class="position-absolute top-50 start-0 translate-middle badge rounded-pill bg-danger border border-light" style="font-size: 0.6rem; margin-left: 28px; margin-top: -8px;" *ngIf="unreadNotificationsCount > 0">
                  {{ unreadNotificationsCount }}
                </span>
                <span class="nav-text" *ngIf="!isSidebarCollapsed">Notifications</span>
              </button>
            </li>
            <li>
              <button class="nav-link-btn" (click)="setTab('points')">
                <i class="fa-solid fa-star nav-icon"></i>
                <span class="nav-text" *ngIf="!isSidebarCollapsed">Points &amp; Badges</span>
              </button>
            </li>
            <li>
              <button class="nav-link-btn" (click)="setTab('leaderboard')">
                <i class="fa-solid fa-ranking-star nav-icon"></i>
                <span class="nav-text" *ngIf="!isSidebarCollapsed">Leaderboard</span>
              </button>
            </li>
            <li>
              <button class="nav-link-btn" (click)="setTab('settings')">
                <i class="fa-solid fa-gears nav-icon"></i>
                <span class="nav-text" *ngIf="!isSidebarCollapsed">Settings</span>
              </button>
            </li>
          </ul>
        </nav>

        <div class="sidebar-footer p-3 border-top border-secondary-subtle">
          <button class="btn btn-outline-danger w-100 d-flex align-items-center justify-content-center gap-2 rounded-3" (click)="logout()">
            <i class="fa-solid fa-right-from-bracket"></i>
            <span *ngIf="!isSidebarCollapsed">Logout</span>
          </button>
        </div>
      </aside>

      <!-- Right Main Content Panel -->
      <main class="main-content-panel">
        <!-- Top Navigation Bar -->
        <header class="top-navbar d-flex align-items-center justify-content-between px-4 py-3 bg-white shadow-xs rounded-4 mb-4">
          <div class="d-flex align-items-center gap-3">
            <!-- Sidebar toggler for desktop/mobile -->
            <button class="btn btn-light rounded-circle p-2 sidebar-toggler" (click)="isSidebarCollapsed = !isSidebarCollapsed">
              <i class="fa-solid fa-bars-staggered"></i>
            </button>
            
            <!-- Search bar -->
            <div class="input-group top-search-bar d-none d-md-flex" style="width: 300px; background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.08); border-radius: 20px; padding: 2px 12px;">
              <span class="input-group-text border-0 bg-transparent text-secondary">🔍</span>
              <input
                type="text"
                class="form-control border-0 bg-transparent ps-0"
                style="color: white; box-shadow: none;"
                placeholder="Search skills, sessions, articles..."
                [(ngModel)]="searchQuery"
              />
            </div>
          </div>

          <div class="d-flex align-items-center gap-3">
            <!-- Notifications Menu -->
            <div class="position-relative notification-dropdown">
              <button class="btn btn-light rounded-circle p-2 position-relative" (click)="toggleNotifications($event)">
                <i class="fa-solid fa-bell text-secondary fs-6"></i>
                <span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" *ngIf="unreadNotificationsCount > 0">
                  {{ unreadNotificationsCount }}
                </span>
              </button>

              <!-- Notifications Dropdown List -->
              <div class="dropdown-menu-custom shadow p-3 rounded-4" [class.show]="isNotificationsOpen" (click)="$event.stopPropagation()">
                <h6 class="fw-bold mb-3 border-bottom pb-2">Notifications</h6>
                <div class="d-flex flex-column gap-2 max-h-300 overflow-y-auto">
                  @for (n of notifications; track n.id) {
                    <div class="notification-item p-2 rounded-3" [class.bg-light]="n.isNew">
                      <p class="small mb-1 text-dark" [class.fw-bold]="n.isNew">{{ n.text }}</p>
                      <span class="text-muted small-time">{{ n.time }}</span>
                    </div>
                  }
                </div>
              </div>
            </div>

            <!-- User profile details & dropdown -->
            <div class="position-relative user-dropdown">
              <button class="btn btn-light d-flex align-items-center gap-2 rounded-pill px-3 py-1.5" (click)="toggleProfileDropdown($event)">
                <img [src]="currentUser.profilePic || 'assets/default-avatar.svg'" (error)="$any($event.target).src = 'assets/default-avatar.svg'" alt="Profile" class="avatar rounded-circle border" style="width: 48px; height: 48px; object-fit: cover;" />
                <span class="fw-semibold text-dark fs-6 d-none d-sm-inline">{{ currentUser.username }}</span>
                <i class="fa-solid fa-chevron-down text-secondary font-xs"></i>
              </button>

              <!-- User dropdown list -->
              <ul class="dropdown-menu-custom shadow rounded-4 p-2" [class.show]="isProfileDropdownOpen">
                <li>
                  <button class="dropdown-item py-2 px-3 rounded-3" (click)="setTab('profile')">
                    👤 My Profile
                  </button>
                </li>
                <li>
                  <button class="dropdown-item py-2 px-3 rounded-3" (click)="setTab('settings')">
                    ⚙️ Settings
                  </button>
                </li>
                <li><hr class="dropdown-divider"></li>
                <li>
                  <button class="dropdown-item text-danger py-2 px-3 rounded-3" (click)="logout()">
                    🚪 Logout
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </header>

        <!-- Header Banner -->
        <div class="card border-0 rounded-4 shadow-sm bg-gradient-action text-white p-4 mb-4 banner-card">
          <div class="d-flex align-items-center gap-3">
            <span class="fs-1">📅</span>
            <div>
              <h2 class="fw-bold mb-1">Peer Learning Sessions</h2>
              <p class="mb-0 text-white-50">Join scheduled slots, conduct live teaching exchanges, and verify barter completions with OTPs.</p>
            </div>
          </div>
        </div>

        <!-- Action Alerts -->
        <div *ngIf="successMessage" class="alert success-alert py-3 border-0 shadow-sm rounded-3 mb-4">
          ✅ {{ successMessage }}
        </div>
        <div *ngIf="errorMessage" class="alert error-alert py-3 border-0 shadow-sm rounded-3 mb-4">
          ⚠️ {{ errorMessage }}
        </div>

        <!-- Filters Container -->
        <div class="d-flex flex-column gap-3 mb-4 border-bottom border-secondary-subtle pb-4">
          <!-- Status Filters -->
          <div class="tabs-container pb-0 border-0 mb-0">
            <button class="tab-btn" [class.active]="selectedFilter === 'pending'" (click)="selectedFilter = 'pending'">
              ⏳ Pending Confirmation
            </button>
            <button class="tab-btn" [class.active]="selectedFilter === 'confirmed'" (click)="selectedFilter = 'confirmed'">
              📅 Confirmed Slots
            </button>
            <button class="tab-btn" [class.active]="selectedFilter === 'completed'" (click)="selectedFilter = 'completed'">
              ✅ Completed History
            </button>
          </div>

          <!-- Role Filters -->
          <div class="d-flex gap-2">
            <button class="btn btn-sm rounded-pill fw-semibold px-3" 
                    [class.btn-primary]="selectedRoleFilter === 'all'" 
                    [class.btn-outline-light]="selectedRoleFilter !== 'all'"
                    (click)="selectedRoleFilter = 'all'">
              🌐 All Roles
            </button>
            <button class="btn btn-sm rounded-pill fw-semibold px-3" 
                    [class.btn-info]="selectedRoleFilter === 'teaching'" 
                    [class.btn-outline-light]="selectedRoleFilter !== 'teaching'"
                    (click)="selectedRoleFilter = 'teaching'">
              👨‍🏫 Teaching (Host)
            </button>
            <button class="btn btn-sm rounded-pill fw-semibold px-3" 
                    [class.btn-warning]="selectedRoleFilter === 'learning'" 
                    [class.btn-outline-light]="selectedRoleFilter !== 'learning'"
                    (click)="selectedRoleFilter = 'learning'">
              🎓 Learning (Participant)
            </button>
          </div>
        </div>

        <!-- My Schedule list (No tabs) -->
        <div class="sessions-grid" *ngIf="scheduleSessions.length > 0">
          <div class="session-card" [class.completed-card]="session.status === 'COMPLETED'" *ngFor="let session of scheduleSessions">
            <div class="session-header">
              <span class="badge" [class]="'status-' + session.status.toLowerCase()">
                {{ session.status === 'COMPLETED' ? '🔒 COMPLETED' : session.status }}
              </span>
              <span class="duration-badge">⏱️ {{ session.durationMinutes }} mins</span>
            </div>

            <h3>{{ session.title }}</h3>
            <p class="desc">{{ session.description || 'No description provided.' }}</p>

            <div class="meta-info">
              <div class="meta-item">🎯 <span class="label">Skill:</span> {{ session.skill?.name }}</div>
              <div class="meta-item">👤 <span class="label">Teacher:</span> {{ session.host?.username }}</div>
              <div class="meta-item" *ngIf="isHost(session) && participantNamesMap[session.id!]">🎓 <span class="label">Learner:</span> {{ participantNamesMap[session.id!] }}</div>
              <div class="meta-item">🕐 <span class="label">Scheduled:</span> {{ session.status === 'PENDING' ? 'Pending Confirmation' : (session.scheduledAt | date:'medium') }}</div>
              <div class="meta-item" *ngIf="session.meetingLink && session.status !== 'PENDING'">🔗 <span class="label">Meeting:</span> <a [href]="session.meetingLink" target="_blank" class="meeting-link">{{ session.meetingLink }}</a></div>
            </div>

            <div class="action-section">
              <!-- 1. USER IS THE TEACHER (HOST) -->
              <div *ngIf="isHost(session)" class="teacher-panel">
                <span class="panel-tag teacher-tag">👨‍🏫 You are the Teacher</span>
                
                <!-- PENDING status: Host inputs schedule and link to confirm request -->
                <div *ngIf="session.status === 'PENDING'" class="confirm-box p-3 rounded mb-3" style="background: rgba(0,0,0,0.25); border: 1px solid rgba(255,255,255,0.15);">
                  <h5 class="text-white fw-bold mb-3 fs-6">Confirm Session Request</h5>
                  <div class="mb-3">
                    <label class="form-label small text-secondary fw-semibold">Scheduled Date & Time:</label>
                    <input type="datetime-local" class="form-control form-control-sm text-dark bg-white border" style="color: #333333 !important; background: #ffffff !important;" [(ngModel)]="confirmTimes[session.id!]">
                  </div>
                  <div class="mb-3">
                    <label class="form-label small text-secondary fw-semibold">Meeting Link (Google Meet / Zoom / Teams):</label>
                    <input type="text" class="form-control form-control-sm text-dark bg-white border" style="color: #333333 !important; background: #ffffff !important;" placeholder="https://meet.google.com/abc-defg-hij" [(ngModel)]="confirmLinks[session.id!]">
                  </div>
                  <button (click)="confirmSession(session.id!)" class="btn btn-sm btn-success w-100 fw-bold py-2 rounded-3 text-white" style="box-shadow: 0 4px 10px rgba(40,167,69,0.3);" [disabled]="isLoading">
                    Confirm & Lock Learner's Coin
                  </button>
                </div>
                
                <!-- CONFIRMED status: Host sees the secret OTP -->
                <div *ngIf="session.status === 'CONFIRMED' || session.status === 'ONGOING'" class="otp-display-box mb-3">
                  <p class="otp-label mb-2 text-secondary small">Your secret OTP to give to the learner at the end of the session:</p>
                  <div class="otp-code text-center text-warning fw-bold fs-3" style="letter-spacing: 0.15em;">{{ session.sessionOtp || 'Generating...' }}</div>
                  <div class="text-center mt-2">
                    <button (click)="regenerateOtp(session.id!)" class="regen-btn btn btn-sm btn-link text-info text-decoration-none">🔄 Regenerate OTP</button>
                  </div>
                </div>

                <div *ngIf="session.status === 'COMPLETED'" class="completed-msg">
                  🎉 Session completed! 1 coin credited to your wallet.
                </div>
              </div>

              <!-- 2. USER IS THE LEARNER (PARTICIPANT) -->
              <div *ngIf="isParticipant(session) && !isHost(session)" class="learner-panel">
                <span class="panel-tag learner-tag">✍️ You are the Learner</span>
                
                <!-- PENDING status: Learner waits for Host confirmation -->
                <div *ngIf="session.status === 'PENDING'" class="alert alert-info border-0 rounded p-3 small mb-0 text-white-50" style="background: rgba(0, 242, 254, 0.1);">
                  ⏳ Waiting for Teacher to confirm this request and set Date & Time.
                </div>

                <!-- CONFIRMED status: Learner enters OTP -->
                <div *ngIf="session.status === 'CONFIRMED' || session.status === 'ONGOING'" class="otp-verification-box mb-3">
                  <label class="small text-secondary mb-2 d-block">Enter OTP code from your Teacher to complete the session:</label>
                  <div class="input-group">
                    <input type="text" placeholder="6-digit OTP" [(ngModel)]="sessionOtps[session.id!]" class="otp-input form-control text-dark bg-white border" style="color: #333333 !important; background: #ffffff !important;" maxlength="6">
                    <button (click)="verifyOtp(session.id!)" class="btn btn-primary verify-btn fw-bold" [disabled]="isLoading">Verify & Complete</button>
                  </div>
                </div>

                <div *ngIf="session.status === 'COMPLETED'" class="completed-msg">
                  ✅ Session completed! 1 coin deducted.
                </div>
              </div>

              <!-- Join Session and Dispute Buttons (For CONFIRMED/ONGOING sessions) -->
              <div *ngIf="session.status === 'CONFIRMED' || session.status === 'ONGOING'" class="d-flex gap-2 mt-3 pt-2 border-top border-secondary-subtle">
                <a *ngIf="session.meetingLink" [href]="session.meetingLink" target="_blank" class="btn btn-sm btn-success flex-grow-1 fw-bold text-white d-flex align-items-center justify-content-center gap-1 py-2 rounded-3" style="box-shadow: 0 4px 10px rgba(40,167,69,0.25);">
                  <span>🎥</span> Join Session
                </a>
                <button (click)="disputeSession(session.id!)" class="btn btn-sm btn-outline-danger fw-bold px-3 py-2 rounded-3">
                  ⚠️ Dispute
                </button>
              </div>

              <!-- DISPUTED Status Screen -->
              <div *ngIf="session.status === 'DISPUTED'" class="alert alert-danger border-0 rounded p-3 small mb-0 text-white-50 mt-2" style="background: rgba(239, 68, 68, 0.1);">
                ⚠️ This session has been disputed. Coins are frozen in escrow pending admin review.
              </div>
            </div>
          </div>
        </div>

        <div *ngIf="scheduleSessions.length === 0 && !isLoading" class="empty-state">
          <span *ngIf="selectedFilter === 'pending'">You have no pending session requests.</span>
          <span *ngIf="selectedFilter === 'confirmed'">You have no active or ongoing scheduled sessions.</span>
          <span *ngIf="selectedFilter === 'completed'">You have no completed session history.</span>
        </div>

        <!-- Loading State -->
        <div *ngIf="isLoading" class="loading mt-4">
          <div class="spinner"></div> Loading sessions data...
        </div>

        <!-- ==============================================
             MODAL: Write a Review
             ============================================== -->
        <div class="modal fade" [class.show]="showReviewModal" [style.display]="showReviewModal ? 'block' : 'none'" tabindex="-1" style="background: rgba(15, 23, 42, 0.75); backdrop-filter: blur(8px);">
          <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content border-0 shadow-lg rounded-4 overflow-hidden" *ngIf="reviewTargetSession">
              
              <!-- Modal Header -->
              <div class="modal-header bg-gradient-action text-white border-0 py-3 px-4">
                <h5 class="modal-title fw-bold">
                  <i class="fas fa-star text-warning me-2"></i> Review Your Session
                </h5>
                <button type="button" class="btn-close btn-close-white border-0 bg-transparent text-white" (click)="closeReviewModal()">
                  <i class="fas fa-times fs-5"></i>
                </button>
              </div>

              <!-- Modal Body -->
              <div class="modal-body p-4 bg-dark text-white">
                <div class="text-center mb-4">
                  <p class="text-secondary small mb-1">Session</p>
                  <h4 class="fw-bold mb-3">{{ reviewTargetSession.title }}</h4>
                  <p class="text-secondary small mb-1">Teacher</p>
                  <h5 class="fw-bold text-info">{{ reviewTargetSession.host?.username }}</h5>
                </div>

                <div class="mb-4 text-center">
                  <label class="form-label fw-bold text-secondary fs-7 d-block mb-3">HOW WOULD YOU RATE THIS TEACHER?</label>
                  <div class="d-flex justify-content-center gap-2">
                    <button *ngFor="let star of [1,2,3,4,5]" 
                            type="button" 
                            class="btn btn-lg rounded-circle border-0 d-flex align-items-center justify-content-center"
                            style="width: 50px; height: 50px; font-size: 1.5rem; transition: all 0.2s;"
                            [style.background]="reviewForm.rating >= star ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.05)'"
                            [style.color]="reviewForm.rating >= star ? '#fbbf24' : '#a9abb3'"
                            (click)="reviewForm.rating = star">
                      <i class="fas fa-star" [class.fa-regular]="reviewForm.rating < star"></i>
                    </button>
                  </div>
                </div>

                <div class="mb-4">
                  <label for="reviewText" class="form-label fw-bold text-secondary fs-7">WRITE A REVIEW (OPTIONAL)</label>
                  <textarea
                    class="form-control rounded-4"
                    id="reviewText"
                    rows="3"
                    [(ngModel)]="reviewForm.reviewText"
                    [placeholder]="'e.g. ' + (reviewTargetSession?.host?.username || 'Teacher') + ' explained Angular core concepts very clearly!'"
                    style="background: rgba(255, 255, 255, 0.05); border: 1px solid rgba(255, 255, 255, 0.1); color: white;"
                  ></textarea>
                </div>

                <!-- Actions -->
                <div class="d-flex gap-2 justify-content-end pt-3">
                  <button type="button" class="btn btn-light rounded-pill px-4 py-2 fw-semibold" (click)="closeReviewModal()">
                    Skip
                  </button>
                  <button type="button" class="btn btn-primary rounded-pill px-4 py-2 fw-bold shadow-xs" (click)="submitReview()">
                    Submit Review
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  `,
  styles: [`
    $bg-dark: #0f0c1b;
    $bg-card: rgba(22, 18, 43, 0.7);
    $border-glass: rgba(255, 255, 255, 0.08);
    $accent-neon-purple: #9d4edd;
    $accent-neon-blue: #00f2fe;
    $text-primary: #f8f9fa;
    $text-secondary: #a9abb3;
    $gradient-primary: linear-gradient(135deg, $accent-neon-blue 0%, $accent-neon-purple 100%);
    $font-family: 'Inter', sans-serif;

    .sessions-wrapper {
      display: flex;
      min-height: 100vh;
      width: 100%;
      background-color: $bg-dark;
      background-image: 
        radial-gradient(circle at 15% 15%, rgba(157, 78, 221, 0.12) 0%, transparent 45%),
        radial-gradient(circle at 85% 85%, rgba(0, 242, 254, 0.1) 0%, transparent 45%);
      background-attachment: fixed;
      color: $text-primary;
      font-family: $font-family;

      h1, h2, h3, h4, h5, h6 {
        color: $text-primary !important;
      }

      .text-dark {
        color: $text-primary !important;
      }

      .text-muted, .text-white-50, .text-secondary {
        color: $text-secondary !important;
      }

      .bg-light, .bg-light-subtle {
        background-color: rgba(255, 255, 255, 0.03) !important;
      }

      .border-light-subtle, .border-secondary-subtle {
        border-color: rgba(255, 255, 255, 0.08) !important;
      }

      .btn-light {
        background-color: rgba(255, 255, 255, 0.05) !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        color: $text-primary !important;
        
        &:hover {
          background-color: rgba(255, 255, 255, 0.12) !important;
          border-color: rgba(255, 255, 255, 0.15) !important;
          color: #ffffff !important;
        }
      }

      .btn-primary {
        background: $gradient-primary !important;
        border: none !important;
        color: #ffffff !important;
        box-shadow: 0 4px 15px rgba(157, 78, 221, 0.3) !important;
        transition: transform 0.2s ease, box-shadow 0.2s ease !important;

        &:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 20px rgba(157, 78, 221, 0.5) !important;
        }
      }

      .form-control, .form-select {
        background: rgba(255, 255, 255, 0.04) !important;
        border: 1px solid rgba(255, 255, 255, 0.12) !important;
        color: #ffffff !important;
        
        &:focus {
          border-color: $accent-neon-blue !important;
          box-shadow: 0 0 10px rgba(0, 242, 254, 0.2) !important;
          background: rgba(255, 255, 255, 0.06) !important;
        }
        
        &::placeholder {
          color: rgba(255, 255, 255, 0.35);
        }
      }
    }

    /* SIDEBAR & HEADER PANELS */
    .sidebar-panel {
      width: 280px;
      background-color: rgba(15, 12, 27, 0.85);
      border-right: 1px solid $border-glass;
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      display: flex;
      flex-direction: column;
      color: $text-primary;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      flex-shrink: 0;

      &.collapsed {
        width: 80px;
        .logo-text, .nav-text, .sidebar-footer span { display: none !important; }
        .nav-link-btn { justify-content: center; padding: 12px 0; }
      }

      @media (max-width: 991px) {
        position: fixed;
        z-index: 1000;
        height: 100vh;
        &:not(.collapsed) { width: 280px; }
        &.collapsed { width: 0; overflow: hidden; }
      }
    }

    .logo-area {
      .logo-icon { font-size: 1.5rem; }
      .logo-text { letter-spacing: -0.5px; }
    }

    .nav-link-btn {
      width: 100%;
      border: none;
      background: transparent;
      color: $text-secondary;
      padding: 12px 18px;
      display: flex;
      align-items: center;
      gap: 14px;
      border-radius: 10px;
      transition: all 0.2s ease;
      text-align: left;

      &:hover {
        background-color: rgba(157, 78, 221, 0.15);
        color: #ffffff;
      }

      &.active {
        background: $gradient-primary;
        color: white;
        box-shadow: 0 4px 15px rgba(157, 78, 221, 0.4);
      }
    }

    .nav-icon {
      font-size: 1.15rem;
      width: 20px;
      text-align: center;
    }

    .main-content-panel {
      flex-grow: 1;
      padding: 24px;
      overflow-x: hidden;
      max-width: 100%;
    }

    .top-navbar {
      position: relative;
      z-index: 1010;
      background: $bg-card !important;
      border: 1px solid $border-glass !important;
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.25) !important;
    }

    .avatar {
      border-color: $border-glass !important;
      object-fit: cover;
    }

    /* CARDS */
    .card {
      background: $bg-card;
      border: 1px solid $border-glass;
      color: $text-primary;
      backdrop-filter: blur(15px);
      -webkit-backdrop-filter: blur(15px);
    }

    .bg-gradient-action {
      background: rgba(22, 18, 43, 0.8) !important;
      border: 1px solid $border-glass;
    }

    /* Alert styles */
    .success-alert { background: rgba(16, 185, 129, 0.12) !important; color: #34d399 !important; border: 1px solid rgba(16, 185, 129, 0.2) !important; }
    .error-alert { background: rgba(239, 68, 68, 0.12) !important; color: #f87171 !important; border: 1px solid rgba(239, 68, 68, 0.2) !important; }

    /* Tabs styling */
    .tabs-container { display: flex; gap: 0.8rem; border-bottom: 1px solid rgba(255, 255, 255, 0.08); padding-bottom: 0.8rem; flex-wrap: wrap; }
    .tab-btn { padding: 0.8rem 1.6rem; border-radius: 10px; border: 1px solid transparent; background: transparent; color: $text-secondary; font-weight: 600; font-size: 0.95rem; cursor: pointer; transition: all 0.3s ease; }
    .tab-btn:hover { color: #ffffff; background: rgba(255, 255, 255, 0.03); }
    .tab-btn.active { color: #ffffff; background: $gradient-primary; box-shadow: 0 4px 15px rgba(157, 78, 221, 0.3); border-color: transparent !important; }

    /* Grid layout */
    .sessions-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 2rem; margin-top: 1.5rem; }
    .session-card { background: $bg-card; border-radius: 16px; border: 1px solid $border-glass; padding: 1.8rem; display: flex; flex-direction: column; height: 100%; transition: all 0.3s ease; }
    .session-card:hover { transform: translateY(-4px); box-shadow: 0 12px 25px rgba(157, 78, 221, 0.25) !important; border-color: rgba(157, 78, 221, 0.3) !important; }
    
    .session-card.completed-card {
      border-color: rgba(16, 185, 129, 0.45) !important;
      background: rgba(10, 20, 15, 0.6) !important;
      opacity: 0.85;
      box-shadow: 0 4px 15px rgba(16, 185, 129, 0.05) !important;
      
      &:hover {
        transform: none !important;
        box-shadow: 0 4px 20px rgba(16, 185, 129, 0.15) !important;
        border-color: rgba(16, 185, 129, 0.65) !important;
      }
    }

    .session-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .badge { padding: 6px 12px; border-radius: 99px; font-size: 0.75rem; font-weight: 700; text-transform: uppercase; }
    .status-scheduled { background: rgba(0, 242, 254, 0.15); color: #00f2fe; }
    .status-ongoing { background: rgba(245, 158, 11, 0.15); color: #fbbf24; }
    .status-completed { background: rgba(16, 185, 129, 0.15); color: #34d399; }
    .status-pending { background: rgba(245, 158, 11, 0.15); color: #fbbf24; }
    .status-confirmed { background: rgba(157, 78, 221, 0.15); color: #9d4edd; }
    .status-disputed { background: rgba(239, 68, 68, 0.15); color: #f87171; }
    .duration-badge { color: $text-secondary; font-size: 0.8rem; font-weight: 500; }

    .session-card h3 { margin: 0 0 0.8rem; font-size: 1.25rem; font-weight: 600; color: #ffffff; }
    .desc { font-size: 0.9rem; color: $text-secondary; line-height: 1.5; margin: 0 0 1.5rem; flex-grow: 1; }

    .meta-info { background: rgba(15, 23, 42, 0.4); border-radius: 12px; padding: 1rem; margin-bottom: 1.5rem; font-size: 0.85rem; }
    .meta-item { margin-bottom: 0.5rem; color: $text-primary; }
    .meta-item:last-child { margin-bottom: 0; }
    .meta-item .label { color: $text-secondary; font-weight: 500; }
    
    .meeting-link { color: $accent-neon-blue; text-decoration: none; font-weight: 600; word-break: break-all; }
    .meeting-link:hover { text-decoration: underline; }

    .action-section { margin-top: auto; border-top: 1px solid rgba(255, 255, 255, 0.05); padding-top: 1.2rem; }
    
    .panel-tag { display: inline-block; padding: 4px 10px; border-radius: 6px; font-size: 0.75rem; font-weight: 600; margin-bottom: 0.8rem; }
    .teacher-tag { background: rgba(99, 102, 241, 0.15); color: #818cf8; }
    .learner-tag { background: rgba(236, 72, 153, 0.15); color: #f472b6; }

    .otp-verification-box label { display: block; font-size: 0.8rem; color: $text-secondary; margin-bottom: 0.4rem; }
    .input-group { display: flex; gap: 0.5rem; }
    .otp-input { flex-grow: 1; padding: 0.6rem 1rem; border-radius: 8px; border: 1px solid rgba(255, 255, 255, 0.12); background: rgba(0, 0, 0, 0.2); color: #fff; font-size: 0.95rem; text-align: center; font-weight: 600; letter-spacing: 0.1em; }
    .otp-input:focus { outline: none; border-color: $accent-neon-blue; }
    
    .verify-btn { padding: 0.6rem 1.2rem; border-radius: 8px; border: none; background: $gradient-primary; color: #fff; font-weight: 600; cursor: pointer; }

    .otp-display-box { text-align: center; background: rgba(15, 23, 42, 0.6); padding: 1rem; border-radius: 12px; }
    .otp-label { margin: 0 0 0.5rem; font-size: 0.8rem; color: $text-secondary; }
    .otp-code { font-size: 2rem; font-weight: 800; color: #f59e0b; letter-spacing: 0.2em; margin-bottom: 0.5rem; }
    .regen-btn { border: none; background: transparent; color: $accent-neon-blue; font-size: 0.75rem; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 0.3rem; }
    .regen-btn:hover { text-decoration: underline; }

    .completed-msg { text-align: center; font-size: 0.9rem; color: #10b981; font-weight: 500; padding: 0.5rem; }
    
    .join-btn { width: 100%; padding: 0.75rem; border-radius: 10px; border: none; background: $gradient-primary; color: #fff; font-weight: 600; cursor: pointer; box-shadow: 0 4px 12px rgba(157, 78, 221, 0.3); transition: all 0.2s; }
    .join-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 16px rgba(157, 78, 221, 0.5); }

    /* Form container styles */
    .form-container { background: $bg-card; border-radius: 20px; border: 1px solid $border-glass; padding: 2.5rem; max-width: 700px; margin: 0 auto; }
    .form-header h3 { font-size: 1.5rem; color: #ffffff; margin: 0; }
    
    .form-group label { font-size: 0.85rem; font-weight: 500; color: $text-secondary; }
    
    .submit-btn { width: 100%; padding: 0.9rem; border-radius: 12px; border: none; background: $gradient-primary; color: #fff; font-weight: 700; font-size: 1rem; cursor: pointer; box-shadow: 0 4px 12px rgba(157, 78, 221, 0.3); transition: all 0.3s; margin-top: 1rem; }
    .submit-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(157, 78, 221, 0.5); }
    .submit-btn:disabled { opacity: 0.6; cursor: not-allowed; }

    .empty-state, .loading { text-align: center; padding: 4rem; color: $text-secondary; font-size: 0.95rem; }
    .spinner { border: 3px solid rgba(255,255,255,0.05); border-top: 3px solid $accent-neon-blue; border-radius: 50%; width: 24px; height: 24px; animation: spin 1s linear infinite; margin: 0 auto 1.5rem; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

    .fs-7 { font-size: 0.85rem !important; }

    /* DROPDOWN CUSTOM POSITIONING */
    .dropdown-menu-custom {
      position: absolute;
      top: 100%;
      right: 0;
      z-index: 1000;
      display: none;
      min-width: 240px;
      background: rgba(22, 18, 43, 0.95);
      backdrop-filter: blur(15px);
      -webkit-backdrop-filter: blur(15px);
      border: 1px solid rgba(255, 255, 255, 0.08);
      color: #f8f9fa;
      margin-top: 8px;
      transform-origin: top right;
      animation: growDown 200ms ease-in-out forwards;

      &.show {
        display: block;
      }

      .dropdown-item {
        color: #a9abb3;
        transition: all 0.2s ease;
        
        &:hover {
          background-color: rgba(157, 78, 221, 0.15);
          color: #ffffff;
        }
      }

      .dropdown-divider {
        border-color: rgba(255, 255, 255, 0.08);
      }
    }

    @keyframes growDown {
      0% { transform: scale(0.95); opacity: 0; }
      100% { transform: scale(1); opacity: 1; }
    }

    .small-time { font-size: 0.72rem; color: #a9abb3; }
    .max-h-300 { max-height: 300px; }
    .overflow-y-auto { overflow-y: auto; }
    .notification-item {
      transition: all 0.2s ease;
      &:hover {
        background-color: rgba(255, 255, 255, 0.04);
      }
    }
  `],
  standalone: false,
})
export class SessionsListComponent implements OnInit, OnDestroy {
  sessions: Session[] = [];          // My sessions (as host or participant)
  allUpcomingSessions: Session[] = []; // All upcoming sessions for Discover tab
  skills: Skill[] = [];
  participantsMap: { [sessionId: number]: number[] } = {}; // To store learner user IDs for host check
  participantNamesMap: { [sessionId: number]: string } = {}; // To store learner usernames for UI display
  sessionOtps: { [sessionId: number]: string } = {}; // Binding for OTP inputs
  confirmTimes: { [sessionId: number]: string } = {};
  confirmLinks: { [sessionId: number]: string } = {};
  currentUserId: number | null = null;
  isLoading = false;
  successMessage = '';
  errorMessage = '';
  activeTab: 'discover' | 'schedule' | 'host' = 'schedule';
  selectedFilter: 'pending' | 'confirmed' | 'completed' = 'pending';
  selectedRoleFilter: 'all' | 'teaching' | 'learning' = 'all';

  // Sidebar Layout Properties
  isSidebarCollapsed = false;
  currentUser: any = {
    username: 'Barter Member',
    email: 'member@example.com',
    profilePic: 'assets/default-avatar.svg',
  };
  unreadNotificationsCount = 0;
  isProfileDropdownOpen = false;
  isNotificationsOpen = false;
  notifications: any[] = [];
  searchQuery = '';
  private pollInterval: any;

  // State for scheduling a new session
  newSession = {
    title: '',
    description: '',
    skillId: null as number | null,
    scheduledAt: '',
    durationMinutes: 30,
    maxParticipants: 1,
    meetingLink: ''
  };

  // Review Modal State
  showReviewModal = false;
  reviewTargetSession: Session | null = null;
  reviewForm = {
    rating: 5,
    reviewText: ''
  };
  checkedReviewSessionIds = new Set<number>();

  constructor(
    private sessionService: SessionService,
    private skillService: SkillService,
    private authService: AuthService,
    private notificationsService: NotificationsService,
    private reviewService: ReviewService,
    private router: Router,
    private route: ActivatedRoute,
    private userService: UserService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      if (params['tab']) {
        this.activeTab = params['tab'];
      }
    });

    const user = this.authService.getCurrentUser();
    if (user) {
      this.currentUserId = user.userId;
      this.currentUser.username = user.username;
      this.currentUser.email = user.email;
      this.loadUserProfile(user.userId);
      this.loadNotificationsCount(user.userId);
      this.pollInterval = setInterval(() => {
        this.loadNotificationsCount(user.userId);
        this.loadSessions(true); // Poll sessions silently to sync completion status real-time
      }, 5000);
    }
    this.loadSessions();
    this.loadSkills();
  }

  ngOnDestroy(): void {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
    }
  }

  loadUserProfile(userId: number): void {
    this.userService.getUserById(userId).subscribe({
      next: (user) => {
        if (user) {
          this.currentUser.username = user.username;
          this.currentUser.email = user.email;
          this.currentUser.profilePic = user.profileImageUrl || 'assets/default-avatar.svg';
          this.cdr.detectChanges();
        }
      },
      error: (err) => console.error('Error fetching user profile', err)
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

  setLocalTab(tab: 'discover' | 'schedule' | 'host'): void {
    this.activeTab = tab;
    this.errorMessage = '';
    this.successMessage = '';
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

  loadSessions(silent = false): void {
    if (!silent) {
      this.isLoading = true;
      this.cdr.detectChanges();
    }
    // Load all upcoming sessions for the Discover tab
    this.sessionService.getUpcomingSessions().subscribe({
      next: (data) => {
        console.log('[Sessions] Upcoming sessions from API:', data.length, data);
        this.allUpcomingSessions = data;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('[Sessions] Failed to load upcoming sessions:', err);
        if (!silent) {
          this.errorMessage = 'Failed to load upcoming sessions.';
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      },
    });

    if (!this.currentUserId) {
      if (!silent) {
        this.isLoading = false;
        this.cdr.detectChanges();
      }
      return;
    }

    // Load only sessions the current user is involved in (Teacher or Learner)
    this.sessionService.getSessionsByUser(this.currentUserId).subscribe({
      next: (data) => {
        this.sessions = data;
        this.loadParticipantsForSessions(silent);
        this.cdr.detectChanges();
        if (silent) {
           this.checkForUnreviewedCompletedSessions();
        }
      },
      error: () => {
        if (!silent) {
          this.errorMessage = 'Failed to load your sessions.';
          this.isLoading = false;
          this.cdr.detectChanges();
        }
      },
    });
  }

  checkForUnreviewedCompletedSessions(): void {
    if (this.showReviewModal || !this.currentUserId) return;
    
    // Find completed sessions where the user is a learner
    const completedLearnerSessions = this.sessions.filter(
      s => s.status === 'COMPLETED' && this.isParticipant(s) && !this.isHost(s)
    );

    for (const session of completedLearnerSessions) {
      if (session.id && !this.checkedReviewSessionIds.has(session.id)) {
        this.checkedReviewSessionIds.add(session.id);
        this.reviewService.checkSessionReview(session.id).subscribe({
          next: (res) => {
            if (!res.hasReview && !this.showReviewModal) {
              this.openReviewModal(session);
            }
          }
        });
      }
    }
  }

  openReviewModal(session: Session): void {
    this.reviewTargetSession = session;
    this.reviewForm = { rating: 5, reviewText: '' };
    this.showReviewModal = true;
    this.cdr.detectChanges();
  }

  closeReviewModal(): void {
    this.showReviewModal = false;
    this.reviewTargetSession = null;
    this.cdr.detectChanges();
  }

  submitReview(): void {
    if (!this.reviewTargetSession || !this.currentUserId || !this.reviewTargetSession.host) return;

    const payload = {
      sessionId: this.reviewTargetSession.id,
      teacherId: this.reviewTargetSession.host.id,
      studentId: this.currentUserId,
      rating: this.reviewForm.rating,
      reviewText: this.reviewForm.reviewText
    };

    this.reviewService.createReview(payload).subscribe({
      next: () => {
        this.successMessage = 'Review submitted successfully! Thank you.';
        this.closeReviewModal();
      },
      error: (err) => {
        this.errorMessage = 'Failed to submit review.';
        this.closeReviewModal();
      }
    });
  }

  loadSkills(): void {
    this.skillService.getSkills().subscribe({
      next: (data) => {
        this.skills = data;
        this.cdr.detectChanges();
      },
      error: () => {
        console.error('Failed to load skills.');
      }
    });
  }

  loadParticipantsForSessions(silent = false): void {
    let requestsLeft = this.sessions.length;
    if (requestsLeft === 0) {
      if (!silent) {
        this.isLoading = false;
        this.cdr.detectChanges();
      }
      return;
    }

    this.sessions.forEach((session) => {
      if (!session || !session.id) {
        requestsLeft--;
        if (requestsLeft === 0 && !silent) {
          this.isLoading = false;
        }
        return;
      }

      this.sessionService.getParticipants(session.id).subscribe({
        next: (parts) => {
          try {
            this.participantsMap[session.id!] = (parts || []).map((p) => p?.user?.id || 0);
            if (parts && parts.length > 0 && parts[0].user) {
              this.participantNamesMap[session.id!] = parts[0].user.username;
            }
          } catch (e) {
            console.error('Error mapping participants', e);
          }
          requestsLeft--;
          if (requestsLeft === 0 && !silent) {
            this.isLoading = false;
          }
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Error loading participants for session', session.id, err);
          requestsLeft--;
          if (requestsLeft === 0 && !silent) {
            this.isLoading = false;
          }
          this.cdr.detectChanges();
        },
      });
    });
  }

  get discoverSessions(): Session[] {
    // Show upcoming sessions that are SCHEDULED and the user hasn't joined yet
    const filtered = this.allUpcomingSessions.filter(
      (session) =>
        session.status === 'SCHEDULED' &&
        !this.isParticipantById(session.id!)
    );
    console.log('[Discover] allUpcomingSessions:', this.allUpcomingSessions.length,
      '| currentUserId:', this.currentUserId,
      '| filtered:', filtered.length);
    return filtered;
  }

  get scheduleSessions(): Session[] {
    let filtered = this.sessions;

    if (this.selectedFilter === 'pending') {
      filtered = filtered.filter(s => s.status === 'PENDING');
    } else if (this.selectedFilter === 'confirmed') {
      filtered = filtered.filter(s => s.status === 'CONFIRMED' || s.status === 'ONGOING' || s.status === 'DISPUTED');
    } else if (this.selectedFilter === 'completed') {
      filtered = filtered.filter(s => s.status === 'COMPLETED');
    }

    if (this.selectedRoleFilter === 'teaching') {
      filtered = filtered.filter(s => this.isHost(s));
    } else if (this.selectedRoleFilter === 'learning') {
      filtered = filtered.filter(s => this.isParticipant(s) && !this.isHost(s));
    }

    return filtered;
  }

  isParticipantById(sessionId: number): boolean {
    const ids = this.participantsMap[sessionId];
    return !!(this.currentUserId && ids && ids.map(id => String(id)).includes(String(this.currentUserId)));
  }

  isHost(session: Session): boolean {
    return !!(this.currentUserId && session.host && String(session.host.id) === String(this.currentUserId));
  }

  isParticipant(session: Session): boolean {
    const ids = this.participantsMap[session.id!];
    return !!(this.currentUserId && ids && ids.map(id => String(id)).includes(String(this.currentUserId)));
  }

  joinSession(sessionId: number): void {
    if (!this.currentUserId) {
      alert('Please sign in to join sessions.');
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.detectChanges();

    this.sessionService.joinSession(sessionId, this.currentUserId).subscribe({
      next: () => {
        this.successMessage = 'Successfully joined session! 1 coin will be processed upon verification.';
        this.loadSessions();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to join session. Check your coin balance.';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  regenerateOtp(sessionId: number): void {
    this.sessionService.generateSessionOtp(sessionId).subscribe({
      next: (res) => {
        this.successMessage = 'Session OTP regenerated. Code: ' + res.otp;
        this.loadSessions();
      },
      error: (err) => {
        this.errorMessage = 'Failed to regenerate OTP.';
        this.cdr.detectChanges();
      }
    });
  }

  verifyOtp(sessionId: number): void {
    const code = this.sessionOtps[sessionId];
    if (!code || code.length !== 6) {
      alert('Please enter a valid 6-digit OTP code.');
      return;
    }

    if (!this.currentUserId) return;

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.detectChanges();

    this.sessionService.verifyOtp(sessionId, code, this.currentUserId).subscribe({
      next: () => {
        this.successMessage = 'OTP verified! Barter session completed and 1 coin credited to your wallet.';
        this.loadSessions();
        const session = this.sessions.find(s => s.id === sessionId);
        if (session) {
          this.openReviewModal(session);
        }
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'OTP verification failed. Check the code and try again.';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }

  confirmSession(sessionId: number): void {
    const time = this.confirmTimes[sessionId];
    let link = this.confirmLinks[sessionId];
    if (!time) {
      alert('Please select a Date & Time for the session.');
      return;
    }
    if (!link) {
      alert('Please provide a meeting link (Google Meet, Zoom, MS Teams).');
      return;
    }

    // Extract the first valid URL if the user pasted a full Zoom/Teams invite text
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const matches = link.match(urlRegex);
    if (matches && matches.length > 0) {
      link = matches[0];
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.detectChanges();

    // Standardize datetime format for backend parser (e.g. YYYY-MM-DDThh:mm:ss)
    let scheduledTime = time;
    try {
      // Handle both datetime-local and typed formats
      const d = new Date(time);
      if (!isNaN(d.getTime())) {
        const pad = (n: number) => n.toString().padStart(2, '0');
        scheduledTime = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
      }
    } catch (e) {
      console.warn("Date parsing fallback failed", e);
    }

    this.sessionService.confirmSession(sessionId, scheduledTime, link).subscribe({
      next: (res) => {
        this.successMessage = 'Session request confirmed! Student coins have been locked.';
        this.loadSessions();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || (typeof err.error === 'string' ? err.error : 'Failed to confirm session. Check date format or student coin balance.');
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  disputeSession(sessionId: number): void {
    if (!this.currentUserId) return;

    const reason = prompt('Please enter the reason for freezing/disputing the coins for this session (this will be sent to the Admin):');
    if (reason === null) {
      return; // User clicked Cancel
    }
    if (!reason.trim()) {
      alert('You must provide a reason to freeze/dispute the coins.');
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.detectChanges();

    this.sessionService.disputeSession(sessionId, this.currentUserId, reason.trim()).subscribe({
      next: (res) => {
        this.successMessage = 'Session disputed and frozen. Admin review pending.';
        this.loadSessions();
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to dispute session.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  createSession(): void {
    if (!this.currentUserId) {
      this.errorMessage = 'You must be logged in to host a session.';
      return;
    }
    if (!this.newSession.title || !this.newSession.skillId || !this.newSession.scheduledAt) {
      this.errorMessage = 'Please fill in all required fields (Title, Skill, and Scheduled Time).';
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
    this.cdr.detectChanges();

    // Standardize datetime format for backend parser
    let scheduledTime = this.newSession.scheduledAt;
    if (scheduledTime.length === 16) {
      scheduledTime += ':00';
    }

    const payload = {
      hostId: this.currentUserId,
      skillId: Number(this.newSession.skillId),
      title: this.newSession.title,
      description: this.newSession.description,
      scheduledAt: scheduledTime,
      durationMinutes: this.newSession.durationMinutes,
      maxParticipants: this.newSession.maxParticipants,
      meetingLink: this.newSession.meetingLink
    };

    this.sessionService.createSession(payload).subscribe({
      next: (session) => {
        this.successMessage = `Session "${session.title}" scheduled successfully!`;
        this.setLocalTab('schedule');
        this.loadSessions();
        // Reset form
        this.newSession = {
          title: '',
          description: '',
          skillId: null,
          scheduledAt: '',
          durationMinutes: 30,
          maxParticipants: 1,
          meetingLink: ''
        };
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to schedule session. Please check details.';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }
}
