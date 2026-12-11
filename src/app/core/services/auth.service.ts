import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthResponse, LoginRequest, RegisterRequest, User, ApiResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = environment.apiUrl;

  private currentUserSignal = signal<User | null>(this.getStoredUser());
  private tokenSignal = signal<string | null>(this.getStoredToken());
  private loadingSignal = signal<boolean>(false);
  private errorSignal = signal<string | null>(null);

  isLoggedIn = computed(() => !!this.tokenSignal() && !!this.currentUserSignal());
  isAdmin = computed(() => this.currentUserSignal()?.role === 'admin');
  currentUser = computed(() => this.currentUserSignal());
  currentToken = computed(() => this.tokenSignal());
  isLoading = computed(() => this.loadingSignal());
  error = computed(() => this.errorSignal());

  login(credentials: LoginRequest): Observable<AuthResponse> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);
    return this.http.post<ApiResponse<AuthResponse>>(`${this.apiUrl}/auth/login`, credentials).pipe(
      tap({
        next: (res) => {
          if (res.success && res.data) this.handleLoginSuccess(res.data);
        },
        error: (err) => {
          this.loadingSignal.set(false);
          this.errorSignal.set(err.error?.error?.message || 'Login failed. Check backend.');
        },
      }),
      map(res => {
        this.loadingSignal.set(false);
        return res.data!;
      })
    );
  }

  register(data: RegisterRequest): Observable<{ message: string }> {
    this.loadingSignal.set(true);
    this.errorSignal.set(null);
    return this.http.post<ApiResponse<{ message: string; userId: number }>>(
      `${this.apiUrl}/auth/register`, data
    ).pipe(
      tap({
        error: (err) => {
          this.loadingSignal.set(false);
          this.errorSignal.set(err.error?.error?.message || 'Registration failed');
        },
      }),
      map(res => {
        this.loadingSignal.set(false);
        return { message: res.data?.message || 'Registration successful' };
      })
    );
  }

  verifyEmail(token: string): Observable<{ message: string }> {
    return this.http.get<ApiResponse<null>>(`${this.apiUrl}/auth/verify-email?token=${token}`)
      .pipe(map(res => ({ message: res.message || 'Email verified successfully' })));
  }

  forgotPassword(email: string): Observable<{ message: string }> {
    return this.http.post<ApiResponse<null>>(`${this.apiUrl}/auth/forgot-password`, { email })
      .pipe(map(res => ({ message: res.message || 'Reset link sent' })));
  }

  resetPassword(token: string, newPassword: string): Observable<{ message: string }> {
    return this.http.post<ApiResponse<null>>(`${this.apiUrl}/auth/reset-password`, { token, newPassword })
      .pipe(map(res => ({ message: res.message || 'Password reset successful' })));
  }

  logout(): void {
    this.currentUserSignal.set(null);
    this.tokenSignal.set(null);
    localStorage.removeItem('auth_token');
    localStorage.removeItem('current_user');
    this.router.navigate(['/auth/login']);
  }

  clearError() { this.errorSignal.set(null); }
  setError(msg: string) { this.errorSignal.set(msg); }

  updateCurrentUserProfile(profile: Partial<User>): void {
    const current = this.currentUserSignal();
    if (!current || current.id !== profile.id && profile.id !== undefined) return;
    const updated = { ...current, ...profile };
    this.currentUserSignal.set(updated);
    localStorage.setItem('current_user', JSON.stringify(updated));
  }

  private handleLoginSuccess(authData: AuthResponse) {
    this.tokenSignal.set(authData.token);
    this.currentUserSignal.set(authData.user);
    localStorage.setItem('auth_token', authData.token);
    localStorage.setItem('current_user', JSON.stringify(authData.user));
  }

  private getStoredToken() { return localStorage.getItem('auth_token'); }
  private getStoredUser(): User | null {
    const stored = localStorage.getItem('current_user');
    if (!stored) return null;
    try {
      return JSON.parse(stored) as User;
    } catch {
      localStorage.removeItem('current_user');
      return null;
    }
  }
}
