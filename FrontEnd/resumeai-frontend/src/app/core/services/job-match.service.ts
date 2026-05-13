import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { JobMatch, SaveJobRequest } from '../models/job-match.models';

@Injectable({ providedIn: 'root' })
export class JobMatchService {
  private apiUrl = `${environment.apiUrl}/api/jobmatches`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<JobMatch[]> {
    return this.http.get<JobMatch[]>(this.apiUrl);
  }

  getById(id: number): Observable<JobMatch> {
    return this.http.get<JobMatch>(`${this.apiUrl}/${id}`);
  }

  getByResume(resumeId: number): Observable<JobMatch[]> {
    return this.http.get<JobMatch[]>(`${this.apiUrl}/resume/${resumeId}`);
  }

  save(data: SaveJobRequest): Observable<JobMatch> {
    return this.http.post<JobMatch>(this.apiUrl, data);
  }

  updateStatus(id: number, status: string): Observable<JobMatch> {
    return this.http.put<JobMatch>(`${this.apiUrl}/${id}/status`, { status });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  calculateScore(resumeContent: string, jobDescription: string): Observable<{ score: number }> {
    return this.http.post<{ score: number }>(`${this.apiUrl}/calculate-score`, { resumeContent, jobDescription });
  }
}