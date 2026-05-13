import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NotificationService } from './core/services/notification.service';
import { AuthService } from './core/services/auth.service';
import { ToastComponent } from './shared/components/toast/toast';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastComponent],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App implements OnInit {
  private notificationService = inject(NotificationService);
  private authService         = inject(AuthService);

  protected readonly title = signal('resumeai-frontend');

  ngOnInit(): void {
    // Handle SignalR connection based on auth state
    this.authService.currentUser$.subscribe(user => {
      if (user) {
        this.notificationService.startConnection();
      } else {
        this.notificationService.stopConnection();
      }
    });
  }
}
