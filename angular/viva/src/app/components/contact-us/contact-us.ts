import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { NotificationsService } from '../../services/notifications';
import { SupportService } from '../../services/support.service';

@Component({
  selector: 'app-contact-us',
  templateUrl: './contact-us.html',
  styleUrls: ['./contact-us.scss'],
  standalone: false,
})
export class ContactUsComponent implements OnInit, OnDestroy {
  isSidebarCollapsed = false;
  activeTab = 'contact-us';
  currentUser: any = {
    username: 'Antigravity User',
    email: 'user@example.com',
    profilePic: 'assets/default-avatar.svg',
  };

  // Form Model
  contactForm = {
    name: '',
    email: '',
    subject: '',
    message: ''
  };

  unreadNotificationsCount = 0;
  private pollInterval: any;

  constructor(
    private authService: AuthService,
    private notificationsService: NotificationsService,
    private supportService: SupportService, // form eken data backend ekt ywnw
    private router: Router
  ) { }

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();//auto fill form
    if (user) {
      this.currentUser.username = user.username;
      this.currentUser.email = user.email;
      this.contactForm.name = user.username;
      this.contactForm.email = user.email;

      this.loadNotificationsCount(user.userId);
      this.pollInterval = setInterval(() => { //5s check karanw aluth notifi
        this.loadNotificationsCount(user.userId);
      }, 5000);
    }
  }

  // wena page ekkt yddi
  ngOnDestroy(): void {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
    }
  }
  // kiyawl nthi notifi count gannw
  private loadNotificationsCount(userId: number): void {
    this.notificationsService.getUserNotifications(userId).subscribe({
      next: (data) => {
        this.unreadNotificationsCount = data.filter(n => !n.isRead).length;
      },
      error: (err) => console.error('Error fetching notifications count', err)
    });
  }

  //button click krm page walata ynw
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

  // submit button form 
  onSubmit(): void {
    if (!this.contactForm.subject || !this.contactForm.message) {
      alert('Please fill in the subject and message fields.');
      return;
    }

    const payload = {
      senderId: this.authService.getCurrentUser()?.userId || 0,
      senderName: this.contactForm.name,
      senderEmail: this.contactForm.email,
      subject: this.contactForm.subject,
      message: this.contactForm.message
    };

    this.supportService.sendMessage(payload).subscribe({
      next: () => {
        alert('Thank you for contacting IntellectX Support! We will get back to you shortly.');
        this.contactForm.subject = '';
        this.contactForm.message = '';
      },
      error: (err) => {
        console.error('Error sending support message:', err);
        alert('Failed to send message. Please try again later.');
      }
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
