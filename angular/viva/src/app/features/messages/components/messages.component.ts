import { Component, OnInit, OnDestroy, AfterViewChecked, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { MessagesService, Message, InboxItem, ChatUser } from '../../../services/messages';
import { AuthService } from '../../../services/auth';
import { NotificationsService } from '../../../services/notifications';
import { UserService } from '../../../services/user';

@Component({
  selector: 'app-messages',
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.scss'],
  standalone: false,
})
export class MessagesComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('chatScrollContainer') private chatScrollContainer!: ElementRef;

  currentUserId: number | null = null;
  currentUsername = '';
  inbox: InboxItem[] = [];
  filteredInbox: InboxItem[] = [];
  chatHistory: Message[] = [];
  activeChatPartner: ChatUser | null = null;
  newMessageText = '';

  // New Chat Dialog States
  showNewChatModal = false;
  allUsers: ChatUser[] = [];
  searchNewUserQuery = '';
  filteredUsers: ChatUser[] = [];

  // Search Inbox Query
  searchInboxQuery = '';

  // Sidebar Layout Properties
  isSidebarCollapsed = false;
  activeTab = 'messages';
  currentUser: any = {
    username: 'Antigravity User',
    email: 'user@example.com',
    profilePic: 'assets/default-avatar.svg',
  };
  unreadNotificationsCount = 0;
  notifications: any[] = [];

  // Dropdown States
  isProfileDropdownOpen = false;
  isNotificationsOpen = false;

  // Polling Interval
  private pollingTimer: any = null;

  constructor(
    private messagesService: MessagesService,
    private authService: AuthService,
    private notificationsService: NotificationsService,
    private userService: UserService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.currentUserId = user.userId;
      this.currentUsername = user.username;
      this.currentUser.username = user.username;
      this.currentUser.email = user.email;
      this.loadUserProfile(user.userId);
      this.loadNotificationsCount(user.userId);
    }

    this.loadInbox();
    this.loadAllUsers();

    // Start polling every 3 seconds to keep chat and inbox fresh
    this.pollingTimer = setInterval(() => {
      this.loadInbox(true); // silent load
      if (this.activeChatPartner) {
        this.loadChatHistory(this.activeChatPartner.id, true);
      }
      if (user) {
        this.loadNotificationsCount(user.userId);
      }
    }, 3000);
  }

  ngOnDestroy(): void {
    if (this.pollingTimer) {
      clearInterval(this.pollingTimer);
    }
  }

  ngAfterViewChecked(): void {
    this.scrollToBottom();
  }

  loadUserProfile(userId: number): void {
    this.userService.getUserById(userId).subscribe({
      next: (profile) => {
        this.currentUser.profilePic = profile.profileImageUrl || 'assets/default-avatar.svg';
      },
      error: (err) => console.error('Error loading user profile', err)
    });
  }

  loadInbox(silent = false): void {
    if (!this.currentUserId) return;

    this.messagesService.getInbox(this.currentUserId).subscribe({
      next: (data: InboxItem[]) => {
        this.inbox = data;
        this.applyInboxFilter();
      },
      error: (err: any) => {
        if (!silent) {
          console.error('Failed to load inbox logs:', err);
        }
      },
    });
  }

  loadAllUsers(): void {
    this.messagesService.getChatUsers().subscribe({
      next: (data: ChatUser[]) => {
        // Exclude current user from new conversation candidate list
        this.allUsers = data.filter((u: ChatUser) => u.id !== this.currentUserId);
        this.filteredUsers = [...this.allUsers];
      },
      error: (err: any) => {
        console.error('Failed to load users list:', err);
      },
    });
  }

  selectConversation(partnerId: number, partnerUsername: string, email: string): void {
    this.activeChatPartner = {
      id: partnerId,
      username: partnerUsername,
      email: email,
    };
    this.loadChatHistory(partnerId);
    
    // Mark as read in local model instantly
    const conv = this.inbox.find((item) => item.userId === partnerId);
    if (conv) {
      conv.isRead = true;
    }
  }

  loadChatHistory(partnerId: number, silent = false): void {
    if (!this.currentUserId) return;

    this.messagesService.getChatHistory(this.currentUserId, partnerId).subscribe({
      next: (data: Message[]) => {
        // Only update if message count changes or messages contents differ
        if (data.length !== this.chatHistory.length) {
          this.chatHistory = data;
          if (!silent) {
            this.scrollToBottom(true);
          }
        }
      },
      error: (err: any) => {
        if (!silent) {
          console.error('Failed to load chat history:', err);
        }
      },
    });
  }

  sendMessage(): void {
    if (!this.newMessageText.trim() || !this.currentUserId || !this.activeChatPartner) {
      return;
    }

    const receiverId = this.activeChatPartner.id;
    const text = this.newMessageText.trim();
    this.newMessageText = ''; // clear input immediately

    this.messagesService.sendMessage(this.currentUserId, receiverId, text).subscribe({
      next: (msg: Message) => {
        this.chatHistory.push(msg); // instantly append to view
        this.loadInbox(true); // update inbox layout
        this.scrollToBottom(true);
      },
      error: (err: any) => {
        console.error('Failed to send message:', err);
        alert('Could not send message. Please try again.');
      },
    });
  }

  // Open New Chat selection dialog
  openNewChat(): void {
    this.showNewChatModal = true;
    this.searchNewUserQuery = '';
    this.filteredUsers = [...this.allUsers];
  }

  closeNewChatModal(): void {
    this.showNewChatModal = false;
  }

  selectNewUser(user: ChatUser): void {
    this.activeChatPartner = user;
    this.chatHistory = [];
    this.loadChatHistory(user.id);
    this.closeNewChatModal();

    // If conversation doesn't exist in inbox, prepend a mock item
    const exists = this.inbox.some((item) => item.userId === user.id);
    if (!exists) {
      const mockItem: InboxItem = {
        userId: user.id,
        username: user.username,
        email: user.email,
        profileImageUrl: user.profileImageUrl || 'assets/default-avatar.svg',
        lastMessageText: 'No messages yet.',
        lastMessageTime: new Date().toISOString(),
        isRead: true,
      };
      this.inbox = [mockItem, ...this.inbox];
      this.applyInboxFilter();
    }
  }

  // Filters
  applyInboxFilter(): void {
    if (!this.searchInboxQuery.trim()) {
      this.filteredInbox = [...this.inbox];
    } else {
      const q = this.searchInboxQuery.toLowerCase().trim();
      this.filteredInbox = this.inbox.filter(
        (item) =>
          item.username.toLowerCase().includes(q) ||
          item.lastMessageText.toLowerCase().includes(q)
      );
    }
  }

  applyUserFilter(): void {
    if (!this.searchNewUserQuery.trim()) {
      this.filteredUsers = [...this.allUsers];
    } else {
      const q = this.searchNewUserQuery.toLowerCase().trim();
      this.filteredUsers = this.allUsers.filter(
        (u) =>
          u.username.toLowerCase().includes(q) ||
          u.email.toLowerCase().includes(q)
      );
    }
  }

  // UI helper for scroll positions
  private scrollToBottom(force = false): void {
    try {
      if (this.chatScrollContainer) {
        const el = this.chatScrollContainer.nativeElement;
        // Scroll to bottom if user is close to the bottom or if forced
        const threshold = 150;
        const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < threshold;
        if (force || isNearBottom) {
          el.scrollTop = el.scrollHeight;
        }
      }
    } catch (err) {
      // ignore scroll error
    }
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
}
