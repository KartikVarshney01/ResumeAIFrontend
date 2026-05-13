import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Sidebar } from '../../../shared/components/sidebar/sidebar';
import { ResumeService } from '../../../core/services/resume.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-resume-list',
  standalone: true,
  imports: [CommonModule, RouterLink, Sidebar, FormsModule],
  templateUrl: './resume-list.html',
  styleUrl: './resume-list.scss'
})
export class ResumeList implements OnInit {
  private resumeService = inject(ResumeService);
  private authService   = inject(AuthService);
  private cdr           = inject(ChangeDetectorRef);

  resumes: any[] = [];
  loading        = true;
  creating       = false;
  showNewForm    = false;
  newTitle       = '';
  error          = '';

  ngOnInit(): void {
    this.loadResumes();
  }

  loadResumes(): void {
    this.loading = true;
    this.resumeService.getAll().subscribe({
      next: (data) => {
        this.resumes = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error:', err);
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  createResume(): void {
    if (!this.newTitle.trim()) return;
    this.creating = true;

    this.resumeService.create({
      title:      this.newTitle,
      templateId: 1,
      language:   'en'
    }).subscribe({
      next: () => {
        this.newTitle    = '';
        this.showNewForm = false;
        this.creating    = false;
        this.loadResumes();
      },
      error: err => {
        this.error    = err.error?.error || 'Failed to create resume';
        this.creating = false;
      }
    });
  }

  deleteResume(id: number, event: Event): void {
    event.stopPropagation();
    if (!confirm('Delete this resume?')) return;
    this.resumeService.delete(id).subscribe({
      next: () => this.loadResumes()
    });
  }

  duplicateResume(id: number, event: Event): void {
    event.stopPropagation();
    this.resumeService.duplicate(id).subscribe({
      next: () => this.loadResumes()
    });
  }
}