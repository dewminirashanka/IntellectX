import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface SupportMessage {
  id?: number;
  senderId?: number;
  senderName: string;
  senderEmail: string;
  subject: string;
  message: string;
  isRead?: boolean;
  createdAt?: string;
}

@Injectable({
  providedIn: 'root',
})
export class SupportService {
  private apiUrl = `${environment.apiBaseUrl}/support-messages`;

  constructor(private http: HttpClient) {}

  sendMessage(message: SupportMessage): Observable<SupportMessage> {
    return this.http.post<SupportMessage>(this.apiUrl, message);
  }

  getAllMessages(): Observable<SupportMessage[]> {
    return this.http.get<SupportMessage[]>(this.apiUrl);
  }

  markAsRead(id: number): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}/read`, {});
  }

  replyMessage(id: number, reply: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/${id}/reply`, { reply });
  }
}
