import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Sidebar } from '../../shared/components/sidebar/sidebar';
import { AuthService } from '../../core/services/auth.service';
import { ResumeService } from '../../core/services/resume.service';
import { NotificationService } from '../../core/services/notification.service';
import { AiService } from '../../core/services/ai.service';
import { QuotaResponse } from '../../core/models/ai.models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, Sidebar],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {
  private authService         = inject(AuthService);
  private resumeService       = inject(ResumeService);
  private notificationService = inject(NotificationService);
  private aiService           = inject(AiService);

  user$    = this.authService.currentUser$;
  resumes: any[] = [];
  loading  = true;
  quota?: QuotaResponse;


  get bestAtsScore(): number {
    if (!this.resumes.length) return 0;
    return Math.max(...this.resumes.map(r => r.atsScore || 0));
  }

  ngOnInit(): void {
    this.authService.getProfile().subscribe();
    this.notificationService.getUnreadCount().subscribe();
    this.aiService.getQuota().subscribe(q => this.quota = q);
    this.resumeService.getAll().subscribe({
      next: data => { this.resumes = data; this.loading = false; },
      error: ()   => { this.loading = false; }
    });
  }
}