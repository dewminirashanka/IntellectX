import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Session {
  id?: number;
  title: string;
  description?: string;
  scheduledAt: string;
  durationMinutes: number;
  maxParticipants: number;
  status: string;
  meetingLink?: string;
  sessionOtp?: string;
  disputeReason?: string;
  host?: { id: number; username: string };
  skill?: { id: number; name: string; category: string };
}

export interface SessionParticipant {
  id?: number;
  status: string;
  joinedAt?: string;
  user?: { id: number; username: string };
}

@Injectable({
  providedIn: 'root',
})
export class SessionService {
  private apiUrl = `${environment.apiBaseUrl}/sessions`;

  constructor(private http: HttpClient) {}

  getUpcomingSessions(): Observable<Session[]> {
    return this.http.get<Session[]>(`${this.apiUrl}/upcoming`);
  }

  getSessionsByHost(hostId: number): Observable<Session[]> {
    return this.http.get<Session[]>(`${this.apiUrl}/host/${hostId}`);
  }

  /** Fetch all sessions where user is Teacher OR Learner */
  getSessionsByUser(userId: number): Observable<Session[]> {
    return this.http.get<Session[]>(`${this.apiUrl}/user/${userId}`);
  }

  getSessionById(id: number): Observable<Session> {
    return this.http.get<Session>(`${this.apiUrl}/${id}`);
  }

  createSession(data: any): Observable<Session> {
    return this.http.post<Session>(this.apiUrl, data);
  }

  joinSession(sessionId: number, userId: number): Observable<SessionParticipant> {
    return this.http.post<SessionParticipant>(
      `${this.apiUrl}/${sessionId}/join`,
      { userId }
    );
  }

  getParticipants(sessionId: number): Observable<SessionParticipant[]> {
    return this.http.get<SessionParticipant[]>(
      `${this.apiUrl}/${sessionId}/participants`
    );
  }

  completeSession(id: number): Observable<Session> {
    return this.http.put<Session>(`${this.apiUrl}/${id}/complete`, {});
  }

  generateSessionOtp(sessionId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/${sessionId}/otp`, {});
  }

  /** Verify OTP using the flat /verify-otp endpoint */
  verifyOtp(sessionId: number, otp: string, userId: number): Observable<Session> {
    return this.http.post<Session>(
      `${this.apiUrl}/verify-otp`,
      { sessionId, inputOtp: otp, userId, teacherId: userId }
    );
  }

  requestSession(learnerId: number, skillId: number, description: string): Observable<Session> {
    return this.http.post<Session>(`${this.apiUrl}/request`, {
      learnerId,
      skillId,
      description
    });
  }

  confirmSession(sessionId: number, scheduledAt: string, meetingLink: string): Observable<Session> {
    return this.http.post<Session>(`${this.apiUrl}/${sessionId}/confirm`, {
      scheduledAt,
      meetingLink
    });
  }

  disputeSession(sessionId: number, userId: number, reason: string): Observable<Session> {
    return this.http.post<Session>(`${this.apiUrl}/${sessionId}/dispute`, {
      userId,
      reason
    });
  }

  resolveDisputeRelease(sessionId: number): Observable<Session> {
    return this.http.post<Session>(`${this.apiUrl}/${sessionId}/resolve/release`, {});
  }

  resolveDisputeRefund(sessionId: number): Observable<Session> {
    return this.http.post<Session>(`${this.apiUrl}/${sessionId}/resolve/refund`, {});
  }
}
