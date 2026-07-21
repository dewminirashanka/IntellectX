import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface UserSummary {
  id: number;
  username: string;
  email: string;
}

export interface Resource {
  id?: number;
  uploader: UserSummary;
  title: string;
  fileUrl: string;
  uploadedAt: string;
}

export interface ResourceUploadRewardResponse {
  success: boolean;
  message: string;
  limitReached: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class ResourceService {
  private apiUrl = `${environment.apiBaseUrl}/resources`;

  constructor(private http: HttpClient) {}

  getAllResources(): Observable<Resource[]> {
    return this.http.get<Resource[]>(this.apiUrl);
  }

  uploadResource(userId: number, title: string, file: File): Observable<ResourceUploadRewardResponse> {
    const formData = new FormData();
    formData.append('userId', userId.toString());
    formData.append('title', title);
    formData.append('file', file);

    return this.http.post<ResourceUploadRewardResponse>(`${this.apiUrl}/upload`, formData);
  }
}
