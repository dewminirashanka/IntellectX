import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface UserSummary {
  id: number;
  username: string;
  email: string;
}

export interface KnowledgePost {
  id?: number;
  author: UserSummary;
  title: string;
  content: string;
  postType: string; // 'QUESTION' or 'ARTICLE'
  createdAt: string;
}

export interface PostAnswer {
  id?: number;
  post: KnowledgePost;
  user: UserSummary;
  content: string;
  isAccepted: boolean;
  createdAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class KnowledgeService {
  private apiUrl = `${environment.apiBaseUrl}/knowledge`;

  constructor(private http: HttpClient) {}

  getAllQuestions(): Observable<KnowledgePost[]> {
    return this.http.get<KnowledgePost[]>(`${this.apiUrl}/questions`);
  }

  getQuestionById(id: number): Observable<KnowledgePost> {
    return this.http.get<KnowledgePost>(`${this.apiUrl}/questions/${id}`);
  }

  getAnswersForQuestion(postId: number): Observable<PostAnswer[]> {
    return this.http.get<PostAnswer[]>(`${this.apiUrl}/questions/${postId}/answers`);
  }

  postQuestion(title: string, content: string): Observable<KnowledgePost> {
    return this.http.post<KnowledgePost>(`${this.apiUrl}/questions`, { title, content });
  }

  postAnswer(postId: number, content: string): Observable<PostAnswer> {
    return this.http.post<PostAnswer>(`${this.apiUrl}/questions/${postId}/answers`, { content });
  }

  acceptBestAnswer(answerId: number): Observable<PostAnswer> {
    return this.http.post<PostAnswer>(`${this.apiUrl}/answers/${answerId}/accept`, {});
  }
}
