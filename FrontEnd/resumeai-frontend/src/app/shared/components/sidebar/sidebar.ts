import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss'
})
export class Sidebar {
  private authService         = inject(AuthService);
  private notificationService = inject(NotificationService);
  private router              = inject(Router);

  unreadCount$ = this.notificationService.unreadCount$;
  user$        = this.authService.currentUser$;

  navItems = [
    { label: 'Dashboard',     icon: '⊞', route: '/dashboard' },
    { label: 'My Resumes',    icon: '📄', route: '/resumes' },
    { label: 'AI Tools',      icon: '✦',  route: '/ai-tools' },
    { label: 'Templates',     icon: '🎨', route: '/templates' },
    { label: 'Job Matching',  icon: '💼', route: '/job-match' },
    { label: 'Export',        icon: '⬇',  route: '/export' },
    { label: 'Notifications', icon: '🔔', route: '/notifications' },
  ];

  logout(): void {
    this.authService.logout();
  }
}