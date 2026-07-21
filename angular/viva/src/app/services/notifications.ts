import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface SystemNotification {
  id: number;
  userId: number;
  message: string;
  title: string;
  type: 'REQUEST' | 'SESSION' | 'COIN';
  isRead: boolean;
  createdAt: string;
  isAdminAlert: boolean;
  receiverId: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class NotificationsService {
  private apiUrl = `${environment.apiBaseUrl}/notifications`;

  constructor(private http: HttpClient) {}

  getUserNotifications(userId: number): Observable<SystemNotification[]> {
    return this.http.get<SystemNotification[]>(`${this.apiUrl}/user/${userId}`).pipe(
      map(notifications => notifications.map(n => ({
        ...n,
        isRead: n.isRead !== undefined ? n.isRead : ((n as any).read !== undefined ? (n as any).read : false)
      })))
    );
  }

  markAsRead(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/read`, {});
  }

  markAllAsRead(userId: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/user/${userId}/read-all`, {});
  }
}
