import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AiResponse, QuotaResponse,
  GenerateSummaryRequest, AtsCheckRequest
} from '../models/ai.models';

@Injectable({ providedIn: 'root' })
export class AiService {
  private apiUrl = `${environment.apiUrl}/api/ai`;

  constructor(private http: HttpClient) {}

  generateSummary(data: GenerateSummaryRequest): Observable<AiResponse> {
    return this.http.post<AiResponse>(`${this.apiUrl}/generate-summary`, data);
  }

  improveBullet(resumeId: number, bulletText: string): Observable<AiResponse> {
    return this.http.post<AiResponse>(`${this.apiUrl}/improve-bullet`, { resumeId, bulletText });
  }

  checkAts(data: AtsCheckRequest): Observable<AiResponse> {
    return this.http.post<AiResponse>(`${this.apiUrl}/ats-check`, data);
  }

  tailorJob(resumeId: number, resumeContent: string, jobDescription: string): Observable<AiResponse> {
    return this.http.post<AiResponse>(`${this.apiUrl}/tailor-job`, { resumeId, resumeContent, jobDescription });
  }

  suggestSkills(resumeId: number, currentSkills: string, jobDescription: string): Observable<AiResponse> {
    return this.http.post<AiResponse>(`${this.apiUrl}/suggest-skills`, { resumeId, currentSkills, jobDescription });
  }

  getQuota(): Observable<QuotaResponse> {
    return this.http.get<QuotaResponse>(`${this.apiUrl}/quota`);
  }

  getHistory(): Observable<AiResponse[]> {
    return this.http.get<AiResponse[]>(`${this.apiUrl}/history/user`);
  }
}