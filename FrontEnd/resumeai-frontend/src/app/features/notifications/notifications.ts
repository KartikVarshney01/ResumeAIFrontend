import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Sidebar } from '../../shared/components/sidebar/sidebar';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, Sidebar],
  templateUrl: './notifications.html',
  styleUrl: './notifications.scss'
})
export class Notifications implements OnInit {
  private notificationService = inject(NotificationService);
  private cdr                 = inject(ChangeDetectorRef);

  notifications: any[] = [];
  loading: boolean = true;

  ngOnInit(): void {
    this.notificationService.getAll().subscribe({
      next: (data) => {
        this.notifications = data;
        this.loading       = false;
        this.cdr.detectChanges();
      },
      error: () => { this.loading = false; }
    });
  }

  markAsRead(id: number): void {
    this.notificationService.markAsRead(id).subscribe({
      next: () => {
        const n = this.notifications.find(n => n.notificationId === id);
        if (n) { n.isRead = true; this.cdr.detectChanges(); }
      }
    });
  }

  markAllAsRead(): void {
    this.notificationService.markAllAsRead().subscribe({
      next: () => {
        this.notifications.forEach(n => n.isRead = true);
        this.cdr.detectChanges();
      }
    });
  }

  get unreadCount(): number {
    return this.notifications.filter(n => !n.isRead).length;
  }
}