import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Sidebar } from '../../shared/components/sidebar/sidebar';
import { AuthService } from '../../core/services/auth.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-templates',
  standalone: true,
  imports: [CommonModule, Sidebar],
  templateUrl: './templates.html',
  styleUrl: './templates.scss'
})
export class Templates implements OnInit {
  private http        = inject(HttpClient);
  private authService = inject(AuthService);
  private cdr         = inject(ChangeDetectorRef);

  templates:   any[]    = [];
  loading:     boolean  = true;
  isPremium:   boolean  = false;
  activeCategory: string = 'ALL';

  categories = ['ALL', 'PROFESSIONAL', 'MODERN', 'CREATIVE', 'MINIMALIST', 'ATS-OPTIMISED'];

  ngOnInit(): void {
    this.authService.isPremium$.subscribe(premium => {
      this.isPremium = !!premium;
      this.updateTemplateLocks();
    });

    this.http.get<any[]>(`${environment.apiUrl}/api/templates`).subscribe({
      next: (data) => {
        this.templates = data;
        this.updateTemplateLocks();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  private updateTemplateLocks(): void {
    this.templates = this.templates.map(t => ({
      ...t,
      locked: t.isPremium && !this.isPremium
    }));
  }

  get filteredTemplates(): any[] {
    if (this.activeCategory === 'ALL') return this.templates;
    return this.templates.filter(t => t.category === this.activeCategory);
  }

  useTemplate(templateId: number): void {
    this.http.post(`${environment.apiUrl}/api/templates/${templateId}/use`, {}).subscribe();
  }
}