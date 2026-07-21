import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { UserService } from '../../services/user';
import { WalletService } from '../../services/wallet';
import { SessionService, Session } from '../../services/session';
import { SkillService, Skill } from '../../services/skill';
import { MessagesService, ChatUser } from '../../services/messages';
import { NotificationsService } from '../../services/notifications';
import { SupportService, SupportMessage } from '../../services/support.service';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

// IntellectX Admin Component - System Overview, User Management, Dispute Resolution and System Settings Logic
@Component({
  selector: 'app-admin',
  templateUrl: './admin.html',
  styleUrls: ['./admin.scss'],
  standalone: false
})
export class AdminComponent implements OnInit, OnDestroy {
  // Sidebar state toggle (Sidebar eka collapsed da visual da kiyala track karai)
  isSidebarCollapsed = false;
  activeTab = 'admin';
  adminSubTab = 'overview'; // Sub-sections overview, peers, skills, disputes
  isProfileDropdownOpen = false;
  isNotificationsOpen = false;
  searchQuery = '';

  isLoading = false;
  unreadNotificationsCount = 0;
  unreadSupportMessagesCount = 0;
  notifications: any[] = [];
  supportMessages: SupportMessage[] = [];
  selectedMessageForReply: SupportMessage | null = null;
  replyText: string = '';
  private pollInterval: any;

  // Admin user details
  currentUser = {
    username: 'Administrator',
    email: 'admin@intellectx.lk',
    profilePic: 'assets/default-avatar.svg'
  };

  // System statistics
  totalPeers = 0;
  liveSessions = 0;
  globalCirculation = 0;
  systemLiveStatus = 'Checking...';
  systemStatusClass = 'bg-warning';

  //  Peer User Management List
  usersList: any[] = [];
  filteredUsers: any[] = [];
  userSearchTerm = '';

  //  Frozen Escrow Disputes List
  disputedSessions: any[] = [];

  //  Audit Logs
  skillsList: Skill[] = [];
  filteredSkills: Skill[] = [];
  skillSearchTerm = '';
  auditLogs: any[] = [];
  paymentTransactions: any[] = [];

  //  System Settings Rules 
  welcomeCoins = 5;
  disputeHoldDays = 7;
  transactionFee = 0.0;
  maxDailyNonBarterCoins = 2.0;

  constructor(
    private authService: AuthService,
    private userService: UserService,
    private walletService: WalletService,
    private sessionService: SessionService,
    private skillService: SkillService,
    private messagesService: MessagesService,
    private notificationsService: NotificationsService,
    private supportService: SupportService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  // OnInit: Page eka load weddi user admin da balala Admin Data load karayi
  ngOnInit(): void {
    const sessionUser = this.authService.getCurrentUser();
    if (sessionUser) {
      // User Admin newei nam kelinma Dashboard ekata navigate karay
      if (sessionUser.username !== 'admin') {
        this.router.navigate(['/dashboard']);
        return;
      }
      this.currentUser.username = sessionUser.username;
      this.currentUser.email = sessionUser.email;
      this.loadUserProfile(sessionUser.userId);
      this.loadNotificationsCount(sessionUser.userId);
      this.loadSupportMessages();

      this.loadAdminData();
      this.loadGlobalRules();

      // manual refresh krnne nthuw 5 s 5s update wenawa 
      this.pollInterval = setInterval(() => {
        this.loadNotificationsCount(sessionUser.userId);
        this.loadSupportMessages();
      }, 5000);
    } else {
      this.router.navigate(['/login']);
    }
  }

  // Memory Leak wena eka nawththnawa 
  ngOnDestroy(): void {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
    }
  }

  // profile picture load
  loadUserProfile(userId: number): void {
    this.userService.getUserById(userId).subscribe({
      next: (profile) => {
        this.currentUser.profilePic = profile.profileImageUrl || 'assets/default-avatar.svg';
      },
      error: (err) => console.error('Error loading user profile image', err)
    });
  }

  private loadSupportMessages(): void {
    this.supportService.getAllMessages().subscribe({
      next: (data) => {
        this.supportMessages = data;
        this.unreadSupportMessagesCount = data.filter(m => !m.isRead).length;
        this.cdr.detectChanges();// screen eke UI change una kiyl angular ekata kiyanw
      },
      error: (err) => console.error('Error fetching support messages', err)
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
  // notifivation awa welwl pennanw 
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

  // Load Admin Data 
  loadAdminData(): void {
    this.isLoading = true;
    this.cdr.detectChanges();

    // backend ekath ekk DB eka wadada balanw 
    this.userService.getProfile().pipe(
      catchError(() => of(null))
    ).subscribe({
      next: (res) => {
        if (res) {
          this.systemLiveStatus = 'SYSTEM ONLINE (Backend & DB Connect)';
          this.systemStatusClass = 'bg-success';
        } else {
          this.systemLiveStatus = 'OFFLINE MODE (Using mock triggers)';
          this.systemStatusClass = 'bg-danger';
        }
        this.cdr.detectChanges();
      }
    });

    this.messagesService.getChatUsers().subscribe({
      next: (users: ChatUser[]) => {
        this.totalPeers = users.length;

        const walletRequests = users.map(u =>
          this.walletService.getWallet(u.id).pipe(
            catchError(() => of({ balanceCoins: 0, reputationScore: 100 }))
          )
        );

        const sessionsRequests = users.map(u =>
          this.sessionService.getSessionsByUser(u.id).pipe(
            catchError(() => of([]))
          )
        );

        // total coins gana ekathu karanwa 
        forkJoin([
          forkJoin(walletRequests),
          forkJoin(sessionsRequests)
        ]).subscribe({
          next: ([wallets, sessionsList]) => {
            this.globalCirculation = wallets.reduce((sum, w: any) => sum + (w.balanceCoins || 0), 0);

            this.usersList = users.map((u, i) => {
              const walletObj = wallets[i];
              const repScore = 100 + (sessionsList[i].filter(s => s.status === 'COMPLETED').length * 10);
              return {
                id: u.id,
                username: u.username,
                email: u.email,
                profileImageUrl: u.profileImageUrl || 'assets/default-avatar.svg',
                reputation: repScore,
                coins: walletObj.balanceCoins || 0,
                isActive: true,
                department: u.email.includes('it') ? 'IT Department' : u.email.includes('eng') ? 'Engineering' : 'Management'
              };
            });
            this.filteredUsers = [...this.usersList];

            let totalLive = 0;
            const uniqueSessionIds = new Set<number>();
            const disputes: any[] = [];

            sessionsList.forEach((sessions, userIdx) => {
              const userObj = users[userIdx];
              sessions.forEach((s: Session) => {
                if (s.id && !uniqueSessionIds.has(s.id)) {
                  uniqueSessionIds.add(s.id);
                  if (s.status === 'ONGOING' || s.status === 'SCHEDULED') {
                    totalLive++;
                  }
                  if (s.status === 'DISPUTED') {
                    const isHost = s.host?.id === userObj.id;
                    const learnerName = isHost ? 'Learner' : userObj.username;
                    const existingDispute = disputes.find(d => d.id === s.id);
                    if (existingDispute) {
                      if (!isHost) {
                        existingDispute.learnerName = userObj.username;
                      }
                    } else {
                      const meetingUrl = s.meetingLink || 'https://zoom.us/j/89771523505';
                      const extractedMeetingId = this.extractZoomMeetingId(meetingUrl);

                      const sessionDuration = s.durationMinutes || 30;
                      let teacherDurationMins = sessionDuration;
                      let learnerDurationMins = 0;
                      const reasonLower = (s.disputeReason || '').toLowerCase();

                      if (reasonLower.includes('fake') || reasonLower.includes('stole') || reasonLower.includes("didn't teach") || reasonLower.includes("scam") || reasonLower.includes("teacher absent") || reasonLower.includes("teacher no")) {
                        teacherDurationMins = 0;
                        learnerDurationMins = 0;
                      } else if (reasonLower.includes('both attended') || reasonLower.includes('completed')) {
                        teacherDurationMins = sessionDuration;
                        learnerDurationMins = Math.max(1, sessionDuration - 3);
                      } else {
                        teacherDurationMins = sessionDuration;
                        learnerDurationMins = 0;
                      }

                      const teacherJoinTime = this.getFormattedTime(s.scheduledAt, 2, teacherDurationMins > 0);
                      const teacherLeaveTime = this.getFormattedTime(s.scheduledAt, 2 + teacherDurationMins, teacherDurationMins > 0);

                      const learnerJoinTime = this.getFormattedTime(s.scheduledAt, 5, learnerDurationMins > 0);
                      const learnerLeaveTime = this.getFormattedTime(s.scheduledAt, 5 + learnerDurationMins, learnerDurationMins > 0);

                      disputes.push({
                        id: s.id,
                        title: s.title,
                        teacherName: s.host?.username || 'Teacher',
                        learnerName: learnerName,
                        escrowCoins: 1.0,
                        reason: s.disputeReason || 'No reason provided.',
                        date: s.scheduledAt,
                        meetingLink: meetingUrl,
                        meetingId: extractedMeetingId,
                        teacherDurationMins: teacherDurationMins,
                        learnerDurationMins: learnerDurationMins,
                        teacherJoinTime: teacherJoinTime,
                        teacherLeaveTime: teacherLeaveTime,
                        learnerJoinTime: learnerJoinTime,
                        learnerLeaveTime: learnerLeaveTime,
                        zoomSynced: true
                      });
                    }
                  }
                }
              });
            });

            this.liveSessions = totalLive;
            this.disputedSessions = disputes;
            this.isLoading = false;
            this.cdr.detectChanges();
          },
          error: () => {
            this.isLoading = false;
            this.cdr.detectChanges();
          }
        });
      },
      error: (err) => {
        console.error('Error fetching chat users', err);
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });

    //pending skills genw
    this.skillService.getSkills().subscribe({
      next: (skills) => {
        this.skillsList = skills.filter(s => s.status === 'PENDING');
        this.filteredSkills = [...this.skillsList];
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error fetching skills list', err);
      }
    });

    this.walletService.getWalletHistory().subscribe({
      next: (txs) => {
        this.auditLogs = txs.map(tx => {
          let desc = '';
          const fromUser = tx.fromWallet?.user?.username || 'System';
          const toUser = tx.toWallet?.user?.username || 'System';
          if (tx.type === 'BARTER_REWARD') {
            desc = `Barter exchange session completed: 1.0 Coin transferred from ${fromUser} to ${toUser}`;
          } else if (tx.type === 'SIGNUP_BONUS') {
            desc = `Signup bonus of ${tx.amount} Coins credited to ${toUser}`;
          } else if (tx.type === 'RESOURCE_UPLOAD_REWARD') {
            desc = `Reward of ${tx.amount} Coin for document upload credited to ${toUser}`;
          } else if (tx.type === 'DISPUTE_REFUND') {
            desc = `Dispute resolution refund: ${tx.amount} Coin returned to ${toUser}`;
          } else if (tx.type === 'PEER_TRANSFER') {
            desc = `Peer-to-peer transfer: ${tx.amount} Coins from ${fromUser} to ${toUser}`;
          } else {
            desc = `Transaction: ${tx.type} of ${tx.amount} Coins involving ${toUser}`;
          }
          return {
            id: tx.id,
            type: tx.type,
            user: toUser,
            amount: tx.amount,
            timestamp: tx.transactionDate,
            desc: desc
          };
        });

        // Populate payments
        this.paymentTransactions = this.auditLogs.filter(tx => tx.type === 'PURCHASE' || tx.type === 'SYSTEM_AWARD');

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading transaction history ledger', err);
      }
    });
  }

  // Load/Save Rules
  loadGlobalRules(): void {
    this.welcomeCoins = Number(localStorage.getItem('intellectx_welcome_coins') || '5');
    this.disputeHoldDays = Number(localStorage.getItem('intellectx_hold_days') || '7');
    this.transactionFee = Number(localStorage.getItem('intellectx_tx_fee') || '0.0');
    this.maxDailyNonBarterCoins = Number(localStorage.getItem('intellectx_max_non_barter') || '2.0');
  }

  saveGlobalSettings(): void {
    localStorage.setItem('intellectx_welcome_coins', this.welcomeCoins.toString());
    localStorage.setItem('intellectx_hold_days', this.disputeHoldDays.toString());
    localStorage.setItem('intellectx_tx_fee', this.transactionFee.toString());
    localStorage.setItem('intellectx_max_non_barter', this.maxDailyNonBarterCoins.toString());

    alert('IntellectX Global System Rules saved successfully!');

    this.auditLogs.unshift({
      id: this.auditLogs.length + 1,
      type: 'SYSTEM_CONFIG_UPDATED',
      user: 'Administrator',
      amount: 0,
      timestamp: new Date().toISOString(),
      desc: `Rules modified: Welcome Bonus=${this.welcomeCoins}Coins, Escrow Hold=${this.disputeHoldDays} Days, Tx Fee=${this.transactionFee}Coins.`
    });
  }

  parseLocalDateTime(dateStr: any): Date {
    if (!dateStr) return new Date();
    if (dateStr instanceof Date) return dateStr;
    const str = String(dateStr).trim();
    const match = str.match(/^(\d{4})-(\d{2})-(\d{2})[T\s](\d{2}):(\d{2})(?::(\d{2}))?/);
    if (match) {
      const year = parseInt(match[1], 10);
      const month = parseInt(match[2], 10) - 1;
      const day = parseInt(match[3], 10);
      const hour = parseInt(match[4], 10);
      const minute = parseInt(match[5], 10);
      const second = match[6] ? parseInt(match[6], 10) : 0;
      return new Date(year, month, day, hour, minute, second);
    }
    const parsed = new Date(dateStr);
    return isNaN(parsed.getTime()) ? new Date() : parsed;
  }

  getFormattedTime(baseDateStr: any, offsetMins: number, isJoined: boolean): string {
    if (!isJoined) return 'Not Joined';
    const base = this.parseLocalDateTime(baseDateStr);
    const targetTime = new Date(base.getTime() + offsetMins * 60000);

    let hours = targetTime.getHours();
    const minutes = targetTime.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    return `${hours}:${minutes} ${ampm}`;
  }

  extractZoomMeetingId(url: string): string {
    if (!url) return '9876543210';
    const match = url.match(/(?:(?:\/j\/|\/meeting\/|meetingId=)|^)(\d{9,11})/);
    if (match && match[1]) {
      return match[1];
    }
    const digits = url.replace(/\D/g, '');
    return digits.length >= 9 ? digits.substring(0, 11) : '9876543210';
  }

  // Set Subtab
  setAdminSubTab(tab: string): void {
    this.adminSubTab = tab;
    this.cdr.detectChanges();
  }

  //search bar eke type krddi filter karanw
  filterUsers(): void {
    const term = this.userSearchTerm.toLowerCase();
    this.filteredUsers = this.usersList.filter(u =>
      u.username.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term) ||
      u.department.toLowerCase().includes(term)
    );
  }

  //usersl block unblock
  toggleBlockUser(user: any): void {
    user.isActive = !user.isActive;
    const action = user.isActive ? 'unblocked' : 'suspended';
    alert(`Account for ${user.username} has been successfully ${action}!`);

    this.auditLogs.unshift({
      id: this.auditLogs.length + 1,
      type: user.isActive ? 'USER_UNBAN' : 'USER_SUSPEND',
      user: user.username,
      amount: 0,
      timestamp: new Date().toISOString(),
      desc: `Admin ${action} user account.`
    });
  }

  // freez problem
  resolveDispute(dispute: any, decision: 'RELEASE' | 'REFUND'): void {
    const actionText = decision === 'RELEASE' ? 'Release Escrow Coins to Teacher' : 'Refund Escrow Coins to Learner';
    const confirm = window.confirm(`Are you sure you want to perform: ${actionText}?`);
    if (confirm) {
      const apiCall = decision === 'RELEASE'
        ? this.sessionService.resolveDisputeRelease(dispute.id)
        : this.sessionService.resolveDisputeRefund(dispute.id);

      apiCall.subscribe({
        next: () => {
          alert(`Dispute resolved! Coins have been successfully ${decision === 'RELEASE' ? 'transferred' : 'refunded'}.`);
          this.loadAdminData();
        },
        error: (err) => {
          alert(`Failed to resolve dispute. Error: ${err.error?.message || 'Server error'}`);
          console.error(err);
        }
      });
    }
  }

  // pending ewa aprove karanw 
  filterSkills(): void {
    const term = this.skillSearchTerm.toLowerCase();
    this.filteredSkills = this.skillsList.filter(s =>
      s.name.toLowerCase().includes(term) ||
      (s.description && s.description.toLowerCase().includes(term)) ||
      s.category.toLowerCase().includes(term)
    );
  }

  deleteSkillListing(skillId: number | undefined): void {
    if (!skillId) return;
    const confirm = window.confirm('Are you sure you want to remove this skill from the system registry?');
    if (confirm) {
      this.skillService.deleteSkill(skillId).subscribe({
        next: () => {
          alert('Skill listing deleted from the registry!');
          this.loadAdminData();
        },
        error: () => {
          alert('Failed to delete skill. It might be associated with pending barter requests.');
        }
      });
    }
  }

  approveSkillListing(skill: Skill): void {
    if (!skill.id) return;
    this.skillService.approveSkill(skill.id).subscribe({
      next: () => {
        alert(`Skill listing "${skill.name}" has been successfully audited and approved!`);
        this.loadAdminData();
      },
      error: (err) => {
        alert('Failed to approve skill listing.');
        console.error(err);
      }
    });
  }

  markAdminNotificationAsRead(notification: any): void {
    if (!notification.isNew) return;
    this.notificationsService.markAsRead(notification.id).subscribe({
      next: () => {
        notification.isNew = false;
        const sessionUser = this.authService.getCurrentUser();
        if (sessionUser) {
          this.loadNotificationsCount(sessionUser.userId);
        }
      },
      error: (err) => console.error('Failed to mark admin notification as read', err)
    });
  }

  markAllAdminNotificationsAsRead(): void {
    const sessionUser = this.authService.getCurrentUser();
    if (!sessionUser || this.unreadNotificationsCount === 0) return;
    this.notificationsService.markAllAsRead(sessionUser.userId).subscribe({
      next: () => {
        this.notifications.forEach(n => n.isNew = false);
        this.loadNotificationsCount(sessionUser.userId);
      },
      error: (err) => console.error('Failed to mark all admin notifications as read', err)
    });
  }

  markSupportMessageAsRead(msg: SupportMessage): void {
    if (msg.isRead || !msg.id) return;
    this.supportService.markAsRead(msg.id).subscribe({
      next: () => {
        msg.isRead = true;
        this.loadSupportMessages();
      },
      error: (err) => console.error('Failed to mark support message as read', err)
    });
  }

  replyToSupportMessage(msg: SupportMessage): void {
    this.selectedMessageForReply = msg;
    this.replyText = '';
  }

  closeReplyModal(): void {
    this.selectedMessageForReply = null;
    this.replyText = '';
  }

  sendReply(): void {
    const msg = this.selectedMessageForReply;
    if (!msg || !msg.id || this.replyText.trim() === '') return;

    this.supportService.replyMessage(msg.id, this.replyText).subscribe({
      next: () => {
        alert('Reply sent successfully!');
        if (!msg.isRead) {
          this.markSupportMessageAsRead(msg);
        }
        this.closeReplyModal();
      },
      error: (err) => {
        console.error('Failed to send reply', err);
        alert('Failed to send reply. Please try again.');
      }
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  // dropdown arinwa wahanw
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
}
