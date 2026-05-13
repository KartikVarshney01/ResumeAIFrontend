import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import * as signalR from '@microsoft/signalr';
import { environment } from '../../../environments/environment';
import { Notification } from '../models/notification.models';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private apiUrl    = `${environment.apiUrl}/api/notifications`;
  private hubConn!: signalR.HubConnection;
  private unreadCount = new BehaviorSubject<number>(0);
  unreadCount$        = this.unreadCount.asObservable();

  constructor(private http: HttpClient, private authService: AuthService) {}

  // ── HTTP ──────────────────────────────────────────────────────────────────
  getAll(): Observable<Notification[]> {
    return this.http.get<Notification[]>(this.apiUrl);
  }

  getUnread(): Observable<Notification[]> {
    return this.http.get<Notification[]>(`${this.apiUrl}/unread`);
  }

  getUnreadCount(): Observable<{ count: number }> {
    return this.http.get<{ count: number }>(`${this.apiUrl}/unread/count`).pipe(
      tap(res => this.unreadCount.next(res.count))
    );
  }

  markAsRead(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/read`, {}).pipe(
      tap(() => this.unreadCount.next(Math.max(0, this.unreadCount.value - 1)))
    );
  }

  markAllAsRead(): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/read-all`, {}).pipe(
      tap(() => this.unreadCount.next(0))
    );
  }

  private notificationReceived = new BehaviorSubject<Notification | null>(null);
  notificationReceived$      = this.notificationReceived.asObservable();

  // ── SignalR ───────────────────────────────────────────────────────────────
  startConnection(): void {
    const token = this.authService.getToken();
    if (!token) return;

    this.hubConn = new signalR.HubConnectionBuilder()
      .withUrl(`${environment.signalRUrl}?access_token=${token}`, {
        skipNegotiation: true,
        transport: signalR.HttpTransportType.WebSockets
      })
      .withAutomaticReconnect()
      .build();

    this.hubConn.on('ReceiveNotification', (notification: Notification) => {
      this.unreadCount.next(this.unreadCount.value + 1);
      this.notificationReceived.next(notification);
    });

    this.hubConn.start().catch(err =>
      console.error('SignalR connection error:', err));
  }

  stopConnection(): void {
    this.hubConn?.stop();
  }
}