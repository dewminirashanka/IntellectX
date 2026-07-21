import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../../services/auth';
import { WalletService, WalletInfo, CoinTransaction } from '../../../services/wallet';

@Component({
  selector: 'app-wallet-dashboard',
  template: `
    <div class="wallet-container">
      <div class="header-section">
        <h2>💰 My Wallet</h2>
        <p class="subtitle">Manage your SkillSphere Coins, view escrow locks, and trace transaction logs.</p>
      </div>

      <!-- Wallet Stats Summary Grid -->
      <div class="wallet-cards" *ngIf="wallet">
        <div class="wallet-card balance">
          <div class="icon">Coins</div>
          <h3>Available Coins</h3>
          <p class="amount">{{ wallet.balanceCoins | number:'1.2-2' }} Coins</p>
        </div>
        <div class="wallet-card locked">
          <div class="icon">🔒</div>
          <h3>Locked in Escrow</h3>
          <p class="amount">{{ wallet.lockedCoins | number:'1.2-2' }} Coins</p>
        </div>
        <div class="wallet-card earned">
          <div class="icon">📈</div>
          <h3>Total Earned</h3>
          <p class="amount">{{ wallet.totalEarned | number:'1.2-2' }} Coins</p>
        </div>
        <div class="wallet-card spent">
          <div class="icon">📉</div>
          <h3>Total Spent</h3>
          <p class="amount">{{ wallet.totalSpent | number:'1.2-2' }} Coins</p>
        </div>
      </div>

      <!-- Daily Limit / Inflation Control Card -->
      <div class="inflation-control-section" *ngIf="wallet">
        <div class="card-glow">
          <div class="inflation-card">
            <div class="inflation-header">
              <h4>🛡️ Coin Inflation Control Status</h4>
              <span class="limit-badge" [class.warning]="wallet.dailyNonTeachingEarnings >= 2.0">
                {{ wallet.dailyNonTeachingEarnings | number:'1.1-1' }} / 2.0 Daily Limit
              </span>
            </div>
            <p>Non-teaching rewards (like resource uploads, signup bonus, etc.) are capped at 2.0 coins daily to preserve token utility. Teaching rewards are always unlimited.</p>
            <div class="progress-bar-container">
              <div class="progress-bar" [style.width]="(wallet.dailyNonTeachingEarnings / 2.0 * 100) + '%'" [class.full]="wallet.dailyNonTeachingEarnings >= 2.0"></div>
            </div>
          </div>
        </div>
      </div>

      <!-- Transaction Log Data Table -->
      <div class="transaction-history-section">
        <h3>📜 Transaction History Log</h3>
        
        <div *ngIf="transactions.length > 0" class="table-container">
          <table class="transaction-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Type</th>
                <th>Sender</th>
                <th>Recipient</th>
                <th>Amount</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let tx of transactions" class="tx-row">
                <td>#{{ tx.id }}</td>
                <td>
                  <span class="badge type-badge" [class]="'type-' + tx.type.toLowerCase()">
                    {{ tx.type.split('_').join(' ') }}
                  </span>
                </td>
                <td>{{ tx.fromWallet?.user?.username || 'System' }}</td>
                <td>{{ tx.toWallet?.user?.username || 'System' }}</td>
                <td class="amount-cell" [class.positive]="isReceived(tx)" [class.negative]="!isReceived(tx)">
                  {{ isReceived(tx) ? '+' : '-' }}{{ tx.amount | number:'1.1-1' }}
                </td>
                <td>{{ tx.transactionDate | date:'medium' }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div *ngIf="transactions.length === 0 && !isLoading" class="empty-state">
          No transactions recorded yet.
        </div>

        <div *ngIf="isLoading" class="loading">
          <div class="spinner"></div> Loading transaction logs...
        </div>
      </div>

      <div *ngIf="errorMessage" class="error-msg">
        ⚠️ {{ errorMessage }}
      </div>
    </div>
  `,
  styles: [`
    .wallet-container { padding: 2.5rem 1.5rem; max-width: 1200px; margin: 0 auto; color: #f8fafc; font-family: 'Outfit', sans-serif; }
    .header-section { margin-bottom: 2.5rem; }
    .header-section h2 { font-size: 2.2rem; font-weight: 700; margin: 0; background: linear-gradient(135deg, #fcd34d, #f59e0b); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .subtitle { color: #94a3b8; margin: 0.5rem 0 0; font-size: 1rem; }
    
    .wallet-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 1.5rem; margin-bottom: 2rem; }
    .wallet-card { padding: 1.8rem; border-radius: 16px; background: rgba(30, 41, 59, 0.7); backdrop-filter: blur(12px); border: 1px solid rgba(255, 255, 255, 0.08); position: relative; overflow: hidden; transition: all 0.3s ease; }
    .wallet-card:hover { transform: translateY(-4px); box-shadow: 0 12px 20px rgba(0, 0, 0, 0.2); }
    .wallet-card .icon { font-size: 1.8rem; margin-bottom: 0.8rem; }
    .wallet-card h3 { margin: 0 0 0.5rem; font-size: 0.9rem; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.05em; }
    .wallet-card .amount { margin: 0; font-size: 1.8rem; font-weight: 700; }
    
    .wallet-card.balance { border-left: 4px solid #f59e0b; }
    .wallet-card.locked { border-left: 4px solid #f43f5e; }
    .wallet-card.earned { border-left: 4px solid #10b981; }
    .wallet-card.spent { border-left: 4px solid #6366f1; }

    .inflation-control-section { margin-bottom: 3rem; }
    .card-glow { background: linear-gradient(135deg, rgba(245,158,11,0.1) 0%, rgba(99,102,241,0.05) 100%); border-radius: 16px; padding: 1px; }
    .inflation-card { background: #0f172a; padding: 1.8rem; border-radius: 15px; }
    .inflation-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
    .inflation-header h4 { margin: 0; font-size: 1.1rem; font-weight: 600; color: #f1f5f9; }
    .limit-badge { padding: 6px 12px; border-radius: 99px; background: rgba(16, 185, 129, 0.15); color: #10b981; font-size: 0.8rem; font-weight: 600; }
    .limit-badge.warning { background: rgba(245, 158, 11, 0.15); color: #f59e0b; }
    .progress-bar-container { background: #1e293b; height: 8px; border-radius: 99px; overflow: hidden; margin-top: 1rem; }
    .progress-bar { background: linear-gradient(90deg, #3b82f6, #10b981); height: 100%; border-radius: 99px; transition: width 0.5s ease; }
    .progress-bar.full { background: linear-gradient(90deg, #f59e0b, #ef4444); }

    .transaction-history-section { background: rgba(30, 41, 59, 0.4); border-radius: 20px; border: 1px solid rgba(255, 255, 255, 0.05); padding: 2rem; }
    .transaction-history-section h3 { margin-top: 0; margin-bottom: 1.5rem; font-size: 1.3rem; color: #f1f5f9; }
    
    .table-container { overflow-x: auto; }
    .transaction-table { width: 100%; border-collapse: collapse; text-align: left; }
    .transaction-table th { padding: 1rem; border-bottom: 2px solid #334155; color: #94a3b8; font-weight: 600; font-size: 0.9rem; }
    .transaction-table td { padding: 1.2rem 1rem; border-bottom: 1px solid #1e293b; font-size: 0.95rem; }
    .tx-row:hover { background: rgba(51, 65, 85, 0.2); }
    
    .badge.type-badge { padding: 6px 12px; border-radius: 8px; font-weight: 600; font-size: 0.75rem; text-transform: uppercase; letter-spacing: 0.02em; }
    .badge.type-badge.type-barter_reward { background: rgba(99, 102, 241, 0.15); color: #818cf8; }
    .badge.type-badge.type-signup_bonus { background: rgba(16, 185, 129, 0.15); color: #34d399; }
    .badge.type-badge.type-peer_transfer { background: rgba(236, 72, 153, 0.15); color: #f472b6; }
    .badge.type-badge.type-resource_upload_reward { background: rgba(245, 158, 11, 0.15); color: #fbbf24; }
    .badge.type-badge.type-dispute_refund { background: rgba(239, 68, 68, 0.15); color: #f87171; }

    .amount-cell { font-weight: 700; font-size: 1rem; }
    .amount-cell.positive { color: #10b981; }
    .amount-cell.negative { color: #ef4444; }

    .empty-state, .loading { text-align: center; padding: 3rem; color: #64748b; font-size: 1rem; }
    .spinner { border: 3px solid rgba(255,255,255,0.05); border-top: 3px solid #f59e0b; border-radius: 50%; width: 24px; height: 24px; animation: spin 1s linear infinite; margin: 0 auto 1rem; }
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    .error-msg { margin-top: 1.5rem; background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.2); padding: 1rem 1.5rem; border-radius: 12px; font-weight: 500; }
  `],
  standalone: false,
})
export class WalletDashboardComponent implements OnInit {
  wallet: WalletInfo | null = null;
  transactions: CoinTransaction[] = [];
  isLoading = false;
  errorMessage = '';

  constructor(
    private walletService: WalletService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.isLoading = true;
    const user = this.authService.getCurrentUser();
    if (user) {
      this.loadWalletAndHistory();
    } else {
      this.isLoading = false;
      this.errorMessage = 'Sign in to access your wallet.';
    }
  }

  loadWalletAndHistory(): void {
    this.walletService.getMyWallet().subscribe({
      next: (data) => {
        this.wallet = data;
        this.loadHistory();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load wallet details.';
        this.isLoading = false;
      }
    });
  }

  loadHistory(): void {
    this.walletService.getWalletHistory().subscribe({
      next: (data) => {
        this.transactions = data;
        this.isLoading = false;
      },
      error: () => {
        this.errorMessage = 'Failed to load transaction history.';
        this.isLoading = false;
      }
    });
  }

  isReceived(tx: CoinTransaction): boolean {
    if (!this.wallet) return false;
    if (!tx.fromWallet) return true; // System rewards
    return tx.toWallet.id === this.wallet.id;
  }
}
