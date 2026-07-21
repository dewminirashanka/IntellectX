import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Message {
  id?: number;
  senderId: number;
  senderUsername: string;
  receiverId: number;
  receiverUsername: string;
  messageText: string;
  sentAt: string;
  isRead: boolean;
}

export interface InboxItem {
  userId: number;
  username: string;
  email: string;
  profileImageUrl?: string;
  lastMessageText: string;
  lastMessageTime: string;
  isRead: boolean;
}

export interface ChatUser {
  id: number;
  username: string;
  email: string;
  profileImageUrl?: string;
}

@Injectable({
  providedIn: 'root',
})
export class MessagesService {
  private apiUrl = `${environment.apiBaseUrl}/messages`;

  constructor(private http: HttpClient) {}

  sendMessage(senderId: number, receiverId: number, messageText: string): Observable<Message> {
    return this.http.post<Message>(`${this.apiUrl}/send`, {
      senderId,
      receiverId,
      messageText,
    });
  }

  getChatHistory(user1: number, user2: number): Observable<Message[]> {
    return this.http.get<Message[]>(`${this.apiUrl}/chat`, {
      params: {
        user1: user1.toString(),
        user2: user2.toString(),
      },
    });
  }

  getInbox(userId: number): Observable<InboxItem[]> {
    return this.http.get<InboxItem[]>(`${this.apiUrl}/inbox/${userId}`);
  }

  getChatUsers(): Observable<ChatUser[]> {
    return this.http.get<ChatUser[]>(`${this.apiUrl}/users`);
  }
}
