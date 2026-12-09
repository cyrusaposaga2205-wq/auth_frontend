import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, RouterLink],
  styleUrl: '../auth-shared.css',
  templateUrl: './verify-email.component.html',
})
export class VerifyEmailComponent {
  private route = inject(ActivatedRoute);
  private auth = inject(AuthService);

  status = signal<'pending' | 'success' | 'error'>('pending');
  message = signal('Verifying your email...');

  constructor() {
    const token = this.route.snapshot.queryParamMap.get('token');
    if (!token) {
      this.status.set('error');
      this.message.set('Invalid or missing verification link.');
      return;
    }

    this.auth.verifyEmail(token).subscribe({
      next: (res) => {
        this.status.set('success');
        this.message.set(res.message);
      },
      error: (err) => {
        this.status.set('error');
        this.message.set(err.error?.error?.message || 'Email verification failed.');
      },
    });
  }
}