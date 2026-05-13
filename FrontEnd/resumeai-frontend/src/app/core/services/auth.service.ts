import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, map, of, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest, User } from '../models/auth.models';
import { jwtDecode } from 'jwt-decode';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = `${environment.apiUrl}/api/auth`;
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  currentUser$ = this.currentUserSubject.asObservable();
  isPremium$   = this.currentUser$.pipe(map(user => user?.subscriptionPlan === 'PREMIUM'));

  constructor(private http: HttpClient, private router: Router) {
    this.loadUserFromToken();
  }

  register(data: RegisterRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, data);
  }

  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, data).pipe(
      tap(res => {
        localStorage.setItem('access_token', res.accessToken);
        localStorage.setItem('refresh_token', res.refreshToken);
        this.loadUserFromToken();
      })
    );
  }

  logout(): void {
    this.http.post(`${this.apiUrl}/logout`, {}).subscribe();
    localStorage.removeItem('access_token');
    localStorage.removeItem('refresh_token');
    this.currentUserSubject.next(null);
    this.router.navigate(['/auth/login']);
  }

  getProfile(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/profile`).pipe(
      tap(user => {
        this.currentUserSubject.next(user);
        // After profile sync, refresh token to get updated claims
        this.refreshUserToken().subscribe();
      })
    );
  }

  refreshUserToken(): Observable<any> {
    const refreshToken = localStorage.getItem('refresh_token');
    const user = this.getCurrentUser();
    
    if (!refreshToken || !user) return of(null);

    return this.http.post<AuthResponse>(`${this.apiUrl}/refresh`, { 
      refreshToken, 
      userId: user.userId 
    }).pipe(
      tap(res => {
        localStorage.setItem('access_token', res.accessToken);
        localStorage.setItem('refresh_token', res.refreshToken);
        this.loadUserFromToken();
      })
    );
  }

  getToken(): string | null {
    return localStorage.getItem('access_token');
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;
    try {
      const decoded: any = jwtDecode(token);
      return decoded.exp * 1000 > Date.now();
    } catch { return false; }
  }

  isPremium(): boolean {
    const user = this.getCurrentUser();
    if (user) return user.subscriptionPlan === 'PREMIUM';

    const token = this.getToken();
    if (!token) return false;
    try {
      const decoded: any = jwtDecode(token);
      return decoded.plan === 'PREMIUM';
    } catch { return false; }
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  private loadUserFromToken(): void {
    const token = this.getToken();
    if (!token) return;
    try {
      const decoded: any = jwtDecode(token);
      this.currentUserSubject.next({
        userId:           decoded.nameid || decoded.sub || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'],
        email:            decoded.email || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'],
        role:             decoded.role || decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'],
        subscriptionPlan: decoded.plan,
        fullName:         decoded.name || decoded.email || decoded['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'],
        isActive:         true
      });
    } catch { }
  }
}