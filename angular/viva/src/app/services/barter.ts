import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface BarterProposalRequest {
  senderId: number;
  receiverId: number;
  offeredSkillId: number;
  requestedSkillId: number;
  description: string;
  totalTimeCredits: number;
}

@Injectable({
  providedIn: 'root',
})
export class BarterService {
  private apiUrl = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  getMatchedUsers(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/match/partners/${userId}`);
  }

  createProposal(dto: BarterProposalRequest): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/barter/proposal`, dto);
  }

  getReceivedProposals(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/barter/proposals/received/${userId}`);
  }

  acceptProposal(proposalId: number, credits: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/barter/proposal/${proposalId}/accept?credits=${credits}`, {});
  }

  getContracts(userId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/barter/contracts/user/${userId}`);
  }

  releaseCredits(contractId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/wallet/release/${contractId}`, {});
  }
}
