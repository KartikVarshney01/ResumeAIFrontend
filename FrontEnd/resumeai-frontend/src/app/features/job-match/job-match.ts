import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Sidebar } from '../../shared/components/sidebar/sidebar';
import { JobMatchService } from '../../core/services/job-match.service';
import { ResumeService } from '../../core/services/resume.service';

@Component({
  selector: 'app-job-match',
  standalone: true,
  imports: [CommonModule, FormsModule, Sidebar],
  templateUrl: './job-match.html',
  styleUrl: './job-match.scss'
})
export class JobMatch implements OnInit {
  private jobMatchService = inject(JobMatchService);
  private resumeService   = inject(ResumeService);
  private cdr             = inject(ChangeDetectorRef);

  jobs:        any[]    = [];
  resumes:     any[]    = [];
  loading:     boolean  = true;
  fetchingResume: boolean = false;
  showForm:    boolean  = false;
  activeFilter: string  = 'ALL';
  error:       string   = '';

  newJob = {
    resumeId:       0,
    jobTitle:       '',
    company:        '',
    jobDescription: '',
    jobUrl:         '',
    source:         'MANUAL',
    location:       '',
    salaryRange:    '',
    isRemote:       false,
    resumeContent:  ''
  };

  filters = ['ALL', 'SAVED', 'APPLIED', 'INTERVIEWING', 'OFFERED', 'REJECTED'];

  statusColors: Record<string, string> = {
    SAVED:        'purple',
    APPLIED:      'teal',
    INTERVIEWING: 'amber',
    OFFERED:      'green',
    REJECTED:     'coral'
  };

  ngOnInit(): void { 
    this.loadJobs(); 
    this.loadResumes();
  }

  loadJobs(): void {
    this.loading = true;
    this.jobMatchService.getAll().subscribe({
      next: (data) => {
        this.jobs    = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => { this.loading = false; }
    });
  }

  loadResumes(): void {
    this.resumeService.getAll().subscribe({
      next: (resumes) => {
        this.resumes = resumes;
        this.cdr.detectChanges();
      }
    });
  }

  onFormResumeSelect(): void {
    if (!this.newJob.resumeId) {
      this.newJob.resumeContent = '';
      return;
    }

    this.fetchingResume = true;
    this.resumeService.getById(this.newJob.resumeId).subscribe({
      next: (resume) => {
        if (resume.sections && resume.sections.length > 0) {
          this.newJob.resumeContent = resume.sections
            .sort((a: any, b: any) => a.displayOrder - b.displayOrder)
            .map((s: any) => `${s.title}:\n${s.content}`)
            .join('\n\n');
        } else {
          this.newJob.resumeContent = `Target Role: ${resume.targetJobTitle || ''}`;
        }
        this.fetchingResume = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.fetchingResume = false;
        this.cdr.detectChanges();
      }
    });
  }

  get filteredJobs(): any[] {
    if (this.activeFilter === 'ALL') return this.jobs;
    return this.jobs.filter(j => j.status === this.activeFilter);
  }

  saveJob(): void {
    if (!this.newJob.jobTitle || !this.newJob.company) return;
    this.jobMatchService.save(this.newJob).subscribe({
      next: () => {
        this.showForm = false;
        this.resetForm();
        this.loadJobs();
      },
      error: err => { this.error = err.error?.error || 'Failed to save job'; }
    });
  }

  updateStatus(id: number, status: string): void {
    this.jobMatchService.updateStatus(id, status).subscribe({
      next: () => this.loadJobs()
    });
  }

  deleteJob(id: number): void {
    if (!confirm('Delete this job?')) return;
    this.jobMatchService.delete(id).subscribe({
      next: () => this.loadJobs()
    });
  }

  resetForm(): void {
    this.newJob = {
      resumeId: 0, jobTitle: '', company: '',
      jobDescription: '', jobUrl: '', source: 'MANUAL',
      location: '', salaryRange: '', isRemote: false, resumeContent: ''
    };
  }

  getScoreClass(score: number): string {
    if (score >= 70) return 'teal';
    if (score >= 50) return 'amber';
    return 'coral';
  }
}