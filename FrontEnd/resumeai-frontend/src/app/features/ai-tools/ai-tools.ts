import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Sidebar } from '../../shared/components/sidebar/sidebar';
import { AiService } from '../../core/services/ai.service';
import { ResumeService } from '../../core/services/resume.service';

@Component({
  selector: 'app-ai-tools',
  standalone: true,
  imports: [CommonModule, FormsModule, Sidebar],
  templateUrl: './ai-tools.html',
  styleUrl: './ai-tools.scss'
})
export class AiTools implements OnInit {
  private aiService     = inject(AiService);
  private resumeService = inject(ResumeService);
  private cdr           = inject(ChangeDetectorRef);

  quota:       any = null;
  resumes:     any[] = [];
  loading:     boolean = false;
  fetchingResume: boolean = false;
  result:      string = '';
  error:       string = '';
  resumeId:    number = 0;
  inputText:   string = '';
  jobDesc:     string = '';
  selectedAction: string = 'generate-summary';

  actions = [
    { id: 'generate-summary', label: 'Generate summary',      icon: '✦' },
    { id: 'improve-bullet',   label: 'Improve bullet point',  icon: '✎' },
    { id: 'ats-check',        label: 'ATS compatibility check', icon: '✓' },
    { id: 'tailor-job',       label: 'Tailor for job',        icon: '🎯' },
    { id: 'suggest-skills',   label: 'Suggest skills',        icon: '💡' },
  ];

  ngOnInit(): void {
    this.aiService.getQuota().subscribe({
      next: (q) => { this.quota = q; this.cdr.detectChanges(); }
    });

    this.resumeService.getAll().subscribe({
      next: (resumes) => {
        this.resumes = resumes || [];
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Could not load resumes.';
        this.cdr.detectChanges();
      }
    });
  }

  onResumeSelect(): void {
    if (!this.resumeId) {
      this.inputText = '';
      return;
    }

    this.fetchingResume = true;
    this.resumeService.getById(this.resumeId).subscribe({
      next: (resume) => {
        // Concatenate all sections into one text block
        if (resume.sections && resume.sections.length > 0) {
          this.inputText = resume.sections
            .sort((a: any, b: any) => a.displayOrder - b.displayOrder)
            .map((s: any) => `${s.title}:\n${s.content}`)
            .join('\n\n');
        } else {
          this.inputText = `Target Role: ${resume.targetJobTitle || ''}`;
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

  runAction(): void {
    if (!this.inputText.trim()) return;
    this.loading = true;
    this.result  = '';
    this.error   = '';

    let obs;
    switch (this.selectedAction) {
      case 'generate-summary':
        obs = this.aiService.generateSummary({ resumeId: this.resumeId, resumeContent: this.inputText });
        break;
      case 'improve-bullet':
        obs = this.aiService.improveBullet(this.resumeId, this.inputText);
        break;
      case 'ats-check':
        obs = this.aiService.checkAts({ resumeId: this.resumeId, resumeContent: this.inputText, jobDescription: this.jobDesc });
        break;
      case 'tailor-job':
        obs = this.aiService.tailorJob(this.resumeId, this.inputText, this.jobDesc);
        break;
      case 'suggest-skills':
        obs = this.aiService.suggestSkills(this.resumeId, this.inputText, this.jobDesc);
        break;
      default:
        obs = this.aiService.generateSummary({ resumeId: this.resumeId, resumeContent: this.inputText });
    }

    obs.subscribe({
      next: (res) => {
        this.result  = res.response || 'No response';
        this.loading = false;
        this.aiService.getQuota().subscribe(q => { this.quota = q; });
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error   = err.error?.error || 'AI request failed';
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  getQuotaPercent(): number {
    if (!this.quota) return 0;
    return (this.quota.usedRequests / this.quota.monthlyLimit) * 100;
  }

  needsJobDesc(): boolean {
    return ['ats-check', 'tailor-job', 'suggest-skills'].includes(this.selectedAction);
  }
}