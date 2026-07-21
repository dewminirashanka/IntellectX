import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface TeacherReviewDto {
  id?: number;
  sessionId?: number;
  teacherId: number;
  teacherName?: string;
  studentId: number;
  studentName?: string;
  studentProfilePic?: string;
  rating: number;
  reviewText: string;
  createdAt?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private apiUrl = 'http://localhost:8080/api/v1/reviews';

  constructor(private http: HttpClient) {}

  createReview(review: Partial<TeacherReviewDto>): Observable<TeacherReviewDto> {
    return this.http.post<TeacherReviewDto>(this.apiUrl, review);
  }

  getReviewsForTeacher(teacherId: number): Observable<TeacherReviewDto[]> {
    return this.http.get<TeacherReviewDto[]>(`${this.apiUrl}/teacher/${teacherId}`);
  }

  checkSessionReview(sessionId: number): Observable<{ hasReview: boolean }> {
    return this.http.get<{ hasReview: boolean }>(`${this.apiUrl}/session/${sessionId}/check`);
  }
}
