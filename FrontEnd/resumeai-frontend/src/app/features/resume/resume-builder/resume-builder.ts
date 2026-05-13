import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { Sidebar } from '../../../shared/components/sidebar/sidebar';
import { ResumeService } from '../../../core/services/resume.service';
import { AiService } from '../../../core/services/ai.service';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../environments/environment';
import { Router } from '@angular/router';

@Component({
  selector: 'app-resume-builder',
  standalone: true,
  imports: [CommonModule, FormsModule, Sidebar],
  templateUrl: './resume-builder.html',
  styleUrl: './resume-builder.scss'
})
export class ResumeBuilder implements OnInit {
  private route         = inject(ActivatedRoute);
  private router        = inject(Router);
  private resumeService = inject(ResumeService);
  private aiService     = inject(AiService);
  private http          = inject(HttpClient);
  private cdr           = inject(ChangeDetectorRef);

  resume:          any = null;
  sections:        any[] = [];
  activeSection:   string = 'personal';
  loading:         boolean = true;
  saving:          boolean = false;
  requestingAi:    boolean = false;
  addingSectionType: string = '';
  template:        any = null;

  sectionTypes = [
    { type: 'SUMMARY',        label: 'Summary' },
    { type: 'EXPERIENCE',     label: 'Experience' },
    { type: 'EDUCATION',      label: 'Education' },
    { type: 'SKILLS',         label: 'Skills' },
    { type: 'CERTIFICATIONS', label: 'Certifications' },
    { type: 'PROJECTS',       label: 'Projects' },
    { type: 'LANGUAGES',      label: 'Languages' },
  ];

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) this.loadResume(+id);
  }

  loadResume(id: number): void {
    this.resumeService.getById(id).subscribe({
      next: (data) => {
        this.resume   = data;
        this.sections = (data.sections || []).sort((a: any, b: any) => a.displayOrder - b.displayOrder);
        this.loading  = false;
        if (this.resume.templateId) this.loadTemplate(this.resume.templateId);
        this.cdr.detectChanges();
      },
      error: () => { this.loading = false; }
    });
  }

  loadTemplate(id: number): void {
    this.http.get(`${environment.apiUrl}/api/templates/${id}`).subscribe({
      next: (data) => {
        this.template = data;
        this.cdr.detectChanges();
      },
      error: () => { this.template = null; }
    });
  }

  saveResume(): void {
    if (!this.resume) return;
    this.saving = true;
    this.resumeService.update(this.resume.resumeId, {
      title:          this.resume.title,
      targetJobTitle: this.resume.targetJobTitle,
      templateId:     this.resume.templateId,
      language:       this.resume.language
    }).subscribe({
      next: () => { 
        this.saving = false; 
        if (this.resume.templateId) this.loadTemplate(this.resume.templateId);
        this.cdr.detectChanges();
      },
      error: () => { this.saving = false; }
    });
  }

  addSection(): void {
    if (!this.addingSectionType || !this.resume) return;
    const type = this.addingSectionType;
    const label = this.sectionTypes.find(s => s.type === type)?.label || type;

    this.resumeService.addSection({
      resumeId:     this.resume.resumeId,
      sectionType:  type,
      title:        label,
      content:      '',
      displayOrder: this.sections.length
    }).subscribe({
      next: (section) => {
        this.sections.push(section);
        this.addingSectionType = '';
        this.activeSection     = type;
        this.cdr.detectChanges();
      }
    });
  }

  updateSection(section: any): void {
    this.resumeService.updateSection(section.sectionId, {
      title:   section.title,
      content: section.content
    }).subscribe();
  }

  deleteSection(sectionId: number): void {
    if (!confirm('Delete this section?')) return;
    this.resumeService.deleteSection(sectionId).subscribe({
      next: () => {
        this.sections = this.sections.filter(s => s.sectionId !== sectionId);
        this.cdr.detectChanges();
      }
    });
  }

  getActiveSection(): any {
    return this.sections.find(s => s.sectionType === this.activeSection);
  }

  improveWithAi(section: any): void {
    if (!section || !section.content) return;
    this.requestingAi = true;
    this.aiService.improveBullet(this.resume.resumeId, section.content).subscribe({
      next: (res: any) => {
        section.content = res.response;
        this.requestingAi = false;
        this.cdr.detectChanges();
      },
      error: () => { this.requestingAi = false; }
    });
  }

  moveSection(index: number, direction: number): void {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= this.sections.length) return;

    // Swap in local array
    [this.sections[index], this.sections[newIndex]] = [this.sections[newIndex], this.sections[index]];

    // Update displayOrder properties
    this.sections.forEach((s, i) => s.displayOrder = i);

    // Persist to backend
    const orderedIds = this.sections.map(s => s.sectionId);
    this.resumeService.reorderSections(this.resume.resumeId, orderedIds).subscribe();
    this.cdr.detectChanges();
  }

  exportPdf(): void {
    const request = {
      resumeId:       this.resume.resumeId,
      format:         'PDF',
      fullName:       this.resume.title,
      email:          'user@example.com',
      targetJobTitle: this.resume.targetJobTitle,
      sections:       this.sections.map(s => ({ title: s.title, content: s.content }))
    };

    this.http.post(`${environment.apiUrl}/api/exports/request`, request).subscribe({
      next: () => {
        this.router.navigate(['/export']);
      }
    });
  }
}