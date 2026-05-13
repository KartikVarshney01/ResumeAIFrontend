import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Resume, CreateResumeRequest,
  ResumeSection, CreateSectionRequest
} from '../models/resume.models';

@Injectable({ providedIn: 'root' })
export class ResumeService {
  private apiUrl = `${environment.apiUrl}/api`;

  constructor(private http: HttpClient) {}

  // ── Resume endpoints ──────────────────────────────────────────────────────
  getAll(): Observable<Resume[]> {
    return this.http.get<Resume[]>(`${this.apiUrl}/resumes`);
  }

  getById(id: number): Observable<Resume> {
    return this.http.get<Resume>(`${this.apiUrl}/resumes/${id}`);
  }

  create(data: CreateResumeRequest): Observable<Resume> {
    return this.http.post<Resume>(`${this.apiUrl}/resumes`, data);
  }

  update(id: number, data: Partial<Resume>): Observable<Resume> {
    return this.http.put<Resume>(`${this.apiUrl}/resumes/${id}`, data);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/resumes/${id}`);
  }

  duplicate(id: number): Observable<Resume> {
    return this.http.post<Resume>(`${this.apiUrl}/resumes/${id}/duplicate`, {});
  }

  publish(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/resumes/${id}/publish`, {});
  }

  // ── Section endpoints ─────────────────────────────────────────────────────
  getSections(resumeId: number): Observable<ResumeSection[]> {
    return this.http.get<ResumeSection[]>(`${this.apiUrl}/sections/resume/${resumeId}`);
  }

  addSection(data: CreateSectionRequest): Observable<ResumeSection> {
    return this.http.post<ResumeSection>(`${this.apiUrl}/sections`, data);
  }

  updateSection(id: number, data: Partial<ResumeSection>): Observable<ResumeSection> {
    return this.http.put<ResumeSection>(`${this.apiUrl}/sections/${id}`, data);
  }

  deleteSection(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/sections/${id}`);
  }

  reorderSections(resumeId: number, orderedIds: number[]): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/sections/reorder`, { resumeId, orderedIds });
  }

  toggleSectionVisibility(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/sections/${id}/visibility`, {});
  }
}