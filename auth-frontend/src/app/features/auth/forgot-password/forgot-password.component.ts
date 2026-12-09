import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.css', '../auth-shared.css']
})
export class ForgotPasswordComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  
  sent = signal(false);
  loading = signal(false);
  message = signal<string | null>(null);

  form = this.fb.group({ 
    email: ['', [Validators.required, Validators.email]] 
  });
  
  get f() { return this.form.controls; }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.loading.set(true);
    this.message.set(null);
    this.auth.forgotPassword(this.form.value.email!).subscribe({
      next: (res) => { this.loading.set(false); this.sent.set(true); this.message.set(res.message); },
      error: (err: any) => { this.loading.set(false); this.message.set(err.error?.error?.message || 'Something went wrong.'); },
    });
  }
}