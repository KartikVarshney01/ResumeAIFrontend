import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

  {
    path: 'auth',
    canActivate: [guestGuard],
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/login/login').then(m => m.Login)
      },
      {
        path: 'register',
        loadComponent: () =>
          import('./features/auth/register/register').then(m => m.Register)
      },
      { path: '', redirectTo: 'login', pathMatch: 'full' }
    ]
  },

  {
    path: '',
    canActivate: [authGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/dashboard/dashboard').then(m => m.Dashboard)
      },
      {
        path: 'resumes',
        loadComponent: () =>
          import('./features/resume/resume-list/resume-list').then(m => m.ResumeList)
      },
      {
        path: 'resumes/:id/builder',
        loadComponent: () =>
          import('./features/resume/resume-builder/resume-builder').then(m => m.ResumeBuilder)
      },
      {
        path: 'ai-tools',
        loadComponent: () =>
          import('./features/ai-tools/ai-tools').then(m => m.AiTools)
      },
      {
        path: 'templates',
        loadComponent: () =>
          import('./features/templates/templates').then(m => m.Templates)
      },
      {
        path: 'job-match',
        loadComponent: () =>
          import('./features/job-match/job-match').then(m => m.JobMatch)
      },
      {
        path: 'notifications',
        loadComponent: () =>
          import('./features/notifications/notifications').then(m => m.Notifications)
      },
      {
        path: 'export',
        loadComponent: () =>
          import('./features/export/export').then(m => m.Export)
      },
      {
        path: 'billing',
        loadComponent: () =>
          import('./features/billing/billing').then(m => m.Billing)
      }
    ]
  },

  { path: '**', redirectTo: 'dashboard' }
];