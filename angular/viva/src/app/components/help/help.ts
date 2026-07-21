import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { NotificationsService } from '../../services/notifications';

@Component({
  selector: 'app-help',
  templateUrl: './help.html',
  styleUrls: ['./help.scss'],
  standalone: false,
})
export class HelpComponent implements OnInit, OnDestroy {
  isSidebarCollapsed = false;
  activeTab = 'help';
  currentUser: any = {
    username: 'Antigravity User',
    email: 'user@example.com',
    profilePic: 'assets/default-avatar.svg',
  };

  faqs = [
    {
      question: 'What is IntellectX?',
      answer: 'IntellectX is a premium peer-to-peer skill barter platform where members exchange their knowledge without monetary transactions. You teach what you know, and learn what you want, powered by our custom Barter Coin system.',
      open: true
    },
    {
      question: 'How do Barter Coins work?',
      answer: 'Barter Coins are tokens used to coordinate fair trades. When you complete a teaching session, you earn coins. When you join a session to learn a skill, you spend coins. This ensures mutual contributions.',
      open: false
    },
    {
      question: 'Is there a limit on how many coins I can earn?',
      answer: 'Teaching reward coins are unlimited. However, non-teaching claims (such as daily check-in bonuses and uploading resources) are capped at 2.0 coins daily to preserve the token utility.',
      open: false
    },
    {
      question: 'How do I verify a session was completed?',
      answer: 'At the end of a scheduled exchange session, the teacher generates a Session OTP. The learner inputs this OTP to confirm the completion. Once verified, the tokens are transferred automatically.',
      open: false
    },
    {
      question: 'How do I contact support for disputes?',
      answer: 'If there are any issues with your exchange sessions or coin balances, please use the Contact Us page in the navbar to open a support ticket with our admin team.',
      open: false
    }
  ];

  unreadNotificationsCount = 0;
  private pollInterval: any;

  constructor(
    private authService: AuthService,
    private notificationsService: NotificationsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const user = this.authService.getCurrentUser();
    if (user) {
      this.currentUser.username = user.username;
      this.currentUser.email = user.email;
      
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

  private loadNotificationsCount(userId: number): void {
    this.notificationsService.getUserNotifications(userId).subscribe({
      next: (data) => {
        this.unreadNotificationsCount = data.filter(n => !n.isRead).length;
      },
      error: (err) => console.error('Error fetching notifications count', err)
    });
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

  toggleFaq(index: number): void {
    this.faqs[index].open = !this.faqs[index].open;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
