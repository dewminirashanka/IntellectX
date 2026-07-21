import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ResourceService, Resource } from '../../../services/resource';
import { AuthService } from '../../../services/auth';
import { NotificationsService } from '../../../services/notifications';
import { UserService } from '../../../services/user';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-knowledge-commons-list',
  template: `
    <div class="resources-wrapper" (click)="closeDropdowns()">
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
              <button class="nav-link-btn" (click)="setTab('sessions')">
                <i class="fa-solid fa-handshake nav-icon"></i>
                <span class="nav-text" *ngIf="!isSidebarCollapsed">Exchange Sessions</span>
              </button>
            </li>
            <li>
              <button class="nav-link-btn active" routerLink="/dashboard/resources" routerLinkActive="active">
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
                <span class="nav-text" *ngIf="!isSidebarCollapsed">Points & Badges</span>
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
                placeholder="Search resources..."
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
                  } @empty {
                    <div class="text-muted small text-center py-2">No notifications</div>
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

        <!-- Hero Header -->
        <div class="hero-section card border-0 rounded-4 p-4 mb-4 bg-gradient-action flex-row align-items-center justify-content-between gap-3">
          <div class="hero-content">
            <h2>📚 Knowledge Commons</h2>
            <p class="subtitle text-white-50">
              Share learning resources, study guides, and research. Earn up to 2 coins daily for uploads under Coin Inflation Control.
            </p>
          </div>
          <div class="reward-info-card card p-3 border border-warning border-opacity-25" style="background: rgba(245, 158, 11, 0.05); max-width: 300px;">
            <div class="reward-badge mb-2">🔥 Inflation Guard Active</div>
            <p class="reward-text small text-secondary-emphasis">Uploads reward <strong>+1 Coin</strong> (max 2 daily non-teaching coins).</p>
          </div>
        </div>

        <!-- Action Alerts -->
        <div *ngIf="successMessage" class="alert success-alert py-3 border-0 shadow-sm rounded-3 mb-4">
          ✅ {{ successMessage }}
        </div>
        <div *ngIf="errorMessage" class="alert error-alert py-3 border-0 shadow-sm rounded-3 mb-4">
          ⚠️ {{ errorMessage }}
        </div>

        <div class="main-layout row g-4">
          <!-- Upload Form Column -->
          <div class="col-xl-4 col-lg-5 form-column">
            <div class="glass-card card p-4 rounded-4 shadow-sm border border-light-subtle h-100">
              <h3 class="fw-bold text-white mb-2">Publish New Resource</h3>
              <p class="form-desc text-secondary small mb-4">Share PDF, DOCX, or PPTX resources to help your peers.</p>

              <form (ngSubmit)="onUploadSubmit()" #uploadForm="ngForm" class="upload-form">
                <div class="form-group mb-3">
                  <label for="title" class="form-label fw-bold text-secondary fs-7">RESOURCE TITLE</label>
                  <input 
                    type="text" 
                    id="title" 
                    name="title" 
                    [(ngModel)]="uploadTitle" 
                    required 
                    #titleModel="ngModel"
                    placeholder="e.g. Advanced Database normalization guide" 
                    class="form-control form-control-lg border-2 rounded-3"
                  />
                  <div *ngIf="titleModel.invalid && titleModel.touched" class="validation-msg text-danger small mt-1">
                    Title is required.
                  </div>
                </div>

                <div class="form-group mb-4">
                  <label class="form-label fw-bold text-secondary fs-7">SELECT DOCUMENT FILE</label>
                  <div 
                    class="file-drop-zone rounded-3" 
                    [class.drag-over]="isDragging"
                    (dragover)="onDragOver($event)"
                    (dragleave)="onDragLeave()"
                    (drop)="onFileDrop($event)"
                    (click)="fileInput.click()"
                  >
                    <input 
                      type="file" 
                      #fileInput 
                      (change)="onFileSelected($event)" 
                      accept=".pdf,.doc,.docx,.ppt,.pptx" 
                      style="display: none;"
                    />
                    <div class="drop-zone-content">
                      <span class="upload-icon">{{ selectedFile ? '📄' : '📤' }}</span>
                      <span class="file-info-text text-white">
                        {{ selectedFile ? selectedFile.name : 'Drag & drop file here or click to browse' }}
                      </span>
                      <span class="file-size-text" *ngIf="selectedFile">
                        ({{ getFileSizeString(selectedFile.size) }})
                      </span>
                      <span class="formats-text" *ngIf="!selectedFile">
                        Supported formats: PDF, DOC, DOCX, PPT, PPTX
                      </span>
                    </div>
                  </div>
                  <div *ngIf="fileError" class="validation-msg text-danger small mt-1">{{ fileError }}</div>
                </div>

                <button 
                  type="submit" 
                  class="btn btn-primary w-100 py-3 fw-bold rounded-3" 
                  [disabled]="isLoading || !uploadTitle || !selectedFile"
                >
                  <span class="spinner-small" *ngIf="isLoading"></span>
                  {{ isLoading ? 'Uploading File...' : 'Upload & Earn Reward' }}
                </button>
              </form>
            </div>
          </div>

          <!-- Resources List Column -->
          <div class="col-xl-8 col-lg-7 gallery-column">
            <div class="section-title-bar d-flex justify-content-between align-items-center mb-3">
              <h3 class="fw-bold text-white mb-0">Shared Document Registry</h3>
              <span class="resource-count badge bg-light border text-secondary px-3 py-2 rounded-pill fw-semibold">{{ getFilteredResources().length }} resources available</span>
            </div>

            <div *ngIf="isLoadingResources" class="loading-state card p-5 border border-dashed rounded-4 text-center">
              <div class="spinner border-top-primary mb-3"></div>
              <p class="text-secondary mb-0">Fetching shared documents...</p>
            </div>

            <div *ngIf="!isLoadingResources && getFilteredResources().length === 0" class="empty-state card p-5 border border-dashed rounded-4 text-center">
              <span class="empty-icon fs-1 mb-2">📁</span>
              <h4 class="fw-bold text-white mb-2">No resources shared yet</h4>
              <p class="text-secondary mb-0">Be the first to upload a study guide and kickstart the commons!</p>
            </div>

            <div class="resources-grid d-flex flex-column gap-3" *ngIf="!isLoadingResources && getFilteredResources().length > 0">
              <div class="resource-card card p-3 rounded-4 d-flex flex-row align-items-center justify-content-between gap-3 border" *ngFor="let resource of getFilteredResources()">
                <div class="card-left d-flex align-items-center gap-3">
                  <div class="file-icon-badge" [class]="getFileTypeClass(resource.fileUrl)">
                    {{ getFileTypeIcon(resource.fileUrl) }}
                  </div>
                  <div class="card-center">
                    <h4 class="resource-title text-truncate text-white mb-1" style="max-width: 320px;" [title]="resource.title">{{ resource.title }}</h4>
                    <div class="resource-meta font-xs text-secondary d-flex align-items-center gap-2">
                      <span>👤 By: <strong>{{ resource.uploader.username }}</strong></span>
                      <span class="meta-item-separator">•</span>
                      <span>📅 {{ resource.uploadedAt | date:'mediumDate' }}</span>
                    </div>
                  </div>
                </div>

                <div class="card-right">
                  <a 
                    [href]="getDownloadUrl(resource.fileUrl)" 
                    download 
                    target="_blank" 
                    class="btn btn-outline-primary btn-download"
                    title="Download resource"
                  >
                    📥 Download
                  </a>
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

    .resources-wrapper {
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

      .btn-outline-primary {
        border-color: $accent-neon-blue !important;
        color: $accent-neon-blue !important;
        background: transparent !important;
        transition: all 0.2s ease !important;

        &:hover {
          background: $gradient-primary !important;
          color: #ffffff !important;
          border-color: transparent !important;
          box-shadow: 0 4px 15px rgba(157, 78, 221, 0.3) !important;
        }
      }

      .form-control {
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
      border: 1px solid $border-glass;
      color: $text-primary;
      margin-top: 8px;
      transform-origin: top right;
      animation: growDown 200ms ease-in-out forwards;

      &.show {
        display: block;
      }

      .dropdown-item {
        color: $text-secondary;
        transition: all 0.2s ease;
        background: transparent;
        border: none;
        width: 100%;
        text-align: left;
        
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

    .notification-item {
      color: $text-secondary;
      transition: all 0.2s ease;
      
      &:hover {
        background-color: rgba(157, 78, 221, 0.1) !important;
      }
    }
    .small-time { font-size: 0.72rem; color: $text-secondary; }
    .max-h-300 { max-height: 300px; }
    .overflow-y-auto { overflow-y: auto; }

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

    .reward-badge {
      display: inline-block;
      padding: 4px 8px;
      background: rgba(245, 158, 11, 0.15) !important;
      color: #fbbf24 !important;
      border: 1px solid rgba(245, 158, 11, 0.25) !important;
      border-radius: 6px;
      font-size: 0.75rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    /* Alerts */
    .success-alert { background: rgba(16, 185, 129, 0.12) !important; color: #34d399 !important; border: 1px solid rgba(16, 185, 129, 0.2) !important; }
    .error-alert { background: rgba(245, 158, 11, 0.12) !important; color: #fbbf24 !important; border: 1px solid rgba(245, 158, 11, 0.25) !important; }

    /* File Drop Zone */
    .file-drop-zone {
      border: 2px dashed rgba(255, 255, 255, 0.2);
      border-radius: 12px;
      padding: 1.8rem 1rem;
      text-align: center;
      background: rgba(0, 0, 0, 0.2);
      cursor: pointer;
      transition: all 0.2s;
      position: relative;
    }
    .file-drop-zone:hover, .file-drop-zone.drag-over {
      border-color: $accent-neon-blue;
      background: rgba(0, 242, 254, 0.05);
    }
    .drop-zone-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.6rem;
    }
    .upload-icon {
      font-size: 2.2rem;
    }
    .file-info-text {
      font-size: 0.9rem;
      font-weight: 500;
      line-height: 1.4;
    }
    .file-size-text {
      font-size: 0.8rem;
      color: $text-secondary;
    }
    .formats-text {
      font-size: 0.75rem;
      color: rgba(255, 255, 255, 0.3);
    }

    /* Document cards styling */
    .resource-card {
      background: $bg-card;
      border: 1px solid $border-glass !important;
      transition: all 0.25s ease;
      &:hover {
        background: rgba(157, 78, 221, 0.08);
        border-color: rgba(157, 78, 221, 0.3) !important;
        transform: translateX(4px);
      }
    }

    .file-icon-badge {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.6rem;
      font-weight: 700;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
    }

    .file-pdf {
      background: rgba(239, 68, 68, 0.15) !important;
      color: #ef4444 !important;
      border: 1px solid rgba(239, 68, 68, 0.25) !important;
    }
    .file-word {
      background: rgba(59, 130, 246, 0.15) !important;
      color: #60a5fa !important;
      border: 1px solid rgba(59, 130, 246, 0.25) !important;
    }
    .file-powerpoint {
      background: rgba(249, 115, 22, 0.15) !important;
      color: #f97316 !important;
      border: 1px solid rgba(249, 115, 22, 0.25) !important;
    }
    .file-generic {
      background: rgba(107, 114, 128, 0.15) !important;
      color: #9ca3af !important;
      border: 1px solid rgba(107, 114, 128, 0.25) !important;
    }

    .btn-download {
      padding: 0.5rem 1rem !important;
      border-radius: 8px !important;
      font-size: 0.85rem !important;
      font-weight: 600 !important;
    }

    .loading-state, .empty-state {
      text-align: center;
      padding: 4rem 2rem;
      background: rgba(0, 0, 0, 0.2) !important;
      border: 1px dashed rgba(255, 255, 255, 0.1) !important;
      border-radius: 18px;
    }
    .empty-icon {
      font-size: 3rem;
      display: block;
      margin-bottom: 1rem;
    }

    .spinner {
      border: 3px solid rgba(255, 255, 255, 0.05);
      border-top: 3px solid $accent-neon-blue;
      border-radius: 50%;
      width: 30px;
      height: 30px;
      animation: spin 1s linear infinite;
      margin: 0 auto 1rem;
    }
    .spinner-small {
      display: inline-block;
      width: 14px;
      height: 14px;
      border: 2px solid rgba(255, 255, 255, 0.2);
      border-top: 2px solid #ffffff;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .fs-7 { font-size: 0.85rem !important; }
  `],
  standalone: false,
})
export class KnowledgeCommonsListComponent implements OnInit, OnDestroy {
  resources: Resource[] = [];
  isLoadingResources = false;
  isLoading = false;
  
  uploadTitle = '';
  selectedFile: File | null = null;
  
  fileError = '';
  successMessage = '';
  errorMessage = '';
  isDragging = false;
  currentUserId: number | null = null;

  // Sidebar Layout Properties
  isSidebarCollapsed = false;
  currentUser: any = {
    username: 'Barter Member',
    email: 'member@example.com',
    profilePic: 'assets/default-avatar.svg',
  };
  unreadNotificationsCount = 0;
  notifications: any[] = [];
  isProfileDropdownOpen = false;
  isNotificationsOpen = false;
  searchQuery = '';
  private pollInterval: any;

  constructor(
    private resourceService: ResourceService,
    private authService: AuthService,
    private notificationsService: NotificationsService,
    private userService: UserService,
    private router: Router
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
    this.loadResources();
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
      error: (err) => console.error('Error loading user profile', err)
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

  getFilteredResources(): Resource[] {
    if (!this.searchQuery) {
      return this.resources;
    }
    const q = this.searchQuery.toLowerCase();
    return this.resources.filter(r => 
      r.title.toLowerCase().includes(q) || 
      (r.uploader?.username && r.uploader.username.toLowerCase().includes(q))
    );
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
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  loadResources(): void {
    this.isLoadingResources = true;
    this.resourceService.getAllResources().subscribe({
      next: (data) => {
        // Sort newest first
        this.resources = data.sort((a, b) => 
          new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
        );
        this.isLoadingResources = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load document registry.';
        this.isLoadingResources = false;
      }
    });
  }

  getFileSizeString(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  getFileTypeIcon(fileUrl: string): string {
    const ext = fileUrl.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return '📕';
    if (['doc', 'docx'].includes(ext || '')) return '📘';
    if (['ppt', 'pptx'].includes(ext || '')) return '📙';
    return '📄';
  }

  getFileTypeClass(fileUrl: string): string {
    const ext = fileUrl.split('.').pop()?.toLowerCase();
    if (ext === 'pdf') return 'file-pdf';
    if (['doc', 'docx'].includes(ext || '')) return 'file-word';
    if (['ppt', 'pptx'].includes(ext || '')) return 'file-powerpoint';
    return 'file-generic';
  }

  getDownloadUrl(fileUrl: string): string {
    // replace '/api/v1' with empty string from apiBaseUrl
    const base = environment.apiBaseUrl.replace('/api/v1', '');
    return `${base}${fileUrl}`;
  }

  onFileSelected(event: any): void {
    const file = event.target.files[0];
    this.validateAndSetFile(file);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
  }

  onDragLeave(): void {
    this.isDragging = false;
  }

  onFileDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
    
    if (event.dataTransfer && event.dataTransfer.files.length > 0) {
      const file = event.dataTransfer.files[0];
      this.validateAndSetFile(file);
    }
  }

  validateAndSetFile(file: File): void {
    this.fileError = '';
    this.selectedFile = null;

    if (!file) return;

    const allowedExtensions = ['pdf', 'doc', 'docx', 'ppt', 'pptx'];
    const ext = file.name.split('.').pop()?.toLowerCase() || '';

    if (!allowedExtensions.includes(ext)) {
      this.fileError = 'Invalid format! Please select a PDF, DOC, DOCX, PPT, or PPTX file.';
      return;
    }

    // Check file size (e.g. limit to 10MB)
    const limitBytes = 10 * 1024 * 1024;
    if (file.size > limitBytes) {
      this.fileError = 'File size is too large! Maximum limit is 10 MB.';
      return;
    }

    this.selectedFile = file;
  }

  onUploadSubmit(): void {
    if (!this.currentUserId || !this.uploadTitle || !this.selectedFile) {
      return;
    }

    this.isLoading = true;
    this.successMessage = '';
    this.errorMessage = '';

    this.resourceService.uploadResource(
      this.currentUserId,
      this.uploadTitle,
      this.selectedFile
    ).subscribe({
      next: (res) => {
        this.isLoading = false;
        
        if (res.success) {
          if (res.limitReached) {
            // Safe upload but inflation guard kicked in
            this.errorMessage = res.message;
          } else {
            this.successMessage = res.message;
          }
          
          // Reset form fields
          this.uploadTitle = '';
          this.selectedFile = null;
          
          // Reload resource list
          this.loadResources();
        } else {
          this.errorMessage = res.message || 'File upload failed.';
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Server error occurred during file upload.';
      }
    });
  }
}

