import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Sidebar } from '../../shared/components/sidebar/sidebar';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-export',
  standalone: true,
  imports: [CommonModule, FormsModule, Sidebar],
  templateUrl: './export.html',
  styleUrl: './export.scss'
})
export class Export implements OnInit {
  private http = inject(HttpClient);
  private cdr  = inject(ChangeDetectorRef);

  environment = environment;
  exports:    any[]   = [];
  loading:    boolean = true;
  requesting: boolean = false;
  error:      string  = '';

  request = {
    resumeId:       1,
    format:         'PDF',
    fullName:       '',
    email:          '',
    targetJobTitle: '',
    sections:       [] as any[]
  };

  ngOnInit(): void { this.loadExports(); }

  loadExports(): void {
    this.loading = true;
    this.http.get<any[]>(`${environment.apiUrl}/api/exports/user`).subscribe({
      next: (data) => {
        this.exports = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => { this.loading = false; }
    });
  }

  requestExport(): void {
    this.requesting = true;
    this.http.post(`${environment.apiUrl}/api/exports/request`, this.request).subscribe({
      next: () => {
        this.requesting = false;
        setTimeout(() => this.loadExports(), 3000);
        this.cdr.detectChanges();
      },
      error: err => {
        this.error      = err.error?.error || 'Export failed';
        this.requesting = false;
        this.cdr.detectChanges();
      }
    });
  }

  downloadFile(jobId: number, format: string): void {
    const url = `${environment.apiUrl}/api/exports/${jobId}/download`;
    this.http.get(url, { responseType: 'blob' }).subscribe({
      next: (blob) => {
        const url  = window.URL.createObjectURL(blob);
        const a    = document.createElement('a');
        a.href     = url;
        a.download = `resume_${jobId}_${new Date().toISOString().slice(0, 10)}.${format.toLowerCase()}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Download failed', err);
        this.error = 'Download failed. Check your connection or try again later.';
        this.cdr.detectChanges();
      }
    });
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      COMPLETED:  'teal',
      PENDING:    'amber',
      PROCESSING: 'purple',
      FAILED:     'coral'
    };
    return map[status] || 'purple';
  }
}