import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  email: string;
  password: string;
  bio?: string;
}

export interface RegisterResponse {
  userId: number;
  username: string;
  email: string;
  message: string;
  success: boolean;
}

export interface LoginResponse {
  userId: number;
  username: string;
  email: string;
  token: string;
  message: string;
  success: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private apiUrl = `${environment.apiBaseUrl}/auth`;

  constructor(private http: HttpClient) {}

  login(credentials: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials);
  }

  register(data: RegisterRequest): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>(`${this.apiUrl}/register`, data);
  }

  saveUser(user: LoginResponse): void {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.setItem('currentUser', JSON.stringify(user));
      if (user.token) {
        localStorage.setItem('jwt_token', user.token);
      }
    }
  }

  getToken(): string | null {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return null;
    }
    return localStorage.getItem('jwt_token');
  }

  getCurrentUser(): LoginResponse | null {
    if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
      return null;
    }
    const data = localStorage.getItem('currentUser');
    return data ? JSON.parse(data) : null;
  }

  logout(): void {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('jwt_token');
    }
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getUserRole(): 'ADMIN' | 'STUDENT' {
    const user = this.getCurrentUser();
    if (user && user.username && user.username.toLowerCase() === 'admin') {
      return 'ADMIN';
    }
    return 'STUDENT';
  }

  isAdmin(): boolean {
    return this.getUserRole() === 'ADMIN';
  }
}
