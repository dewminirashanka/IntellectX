import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface WalletInfo {
  id: number;
  balanceCoins: number;
  lockedCoins: number;
  totalEarned: number;
  totalSpent: number;
  dailyNonTeachingEarnings: number;
}

export interface CoinTransaction {
  id: number;
  fromWallet?: {
    id: number;
    user?: {
      id: number;
      username: string;
    };
  };
  toWallet: {
    id: number;
    user?: {
      id: number;
      username: string;
    };
  };
  amount: number;
  type: string;
  transactionDate: string;
}

export interface CoinTransferRequest {
  toUserId: number;
  amount: number;
  otpCode: string;
  description: string;
}

@Injectable({
  providedIn: 'root',
})
export class WalletService {
  private apiUrl = `${environment.apiUrl}/wallet`;

  constructor(private http: HttpClient) {}

  getWallet(userId: number): Observable<WalletInfo> {
    return this.http.get<WalletInfo>(`${this.apiUrl}/user/${userId}`);
  }

  getMyWallet(): Observable<WalletInfo> {
    return this.http.get<WalletInfo>(`${this.apiUrl}`);
  }

  getWalletHistory(): Observable<CoinTransaction[]> {
    return this.http.get<CoinTransaction[]>(`${this.apiUrl}/transactions`);
  }

  transferCoins(request: CoinTransferRequest): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/transfer`, request);
  }

  releaseCredits(contractId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/release/${contractId}`, {});
  }

  buyCoins(userId: number, amount: number, paymentMethodId: string = 'mock_payment'): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${userId}/buy-coins`, { amount, paymentMethodId });
  }
}
