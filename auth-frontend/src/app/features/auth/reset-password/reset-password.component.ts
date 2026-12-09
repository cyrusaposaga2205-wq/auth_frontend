import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router'; // 👈 Added RouterLink
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink], // 👈 Added RouterLink
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.css', '../auth-shared.css'],
})
export class ResetPasswordComponent implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  token = '';
  loading = signal(false);
  message = signal<string | null>(null);
  done = signal(false);

  form = this.fb.group({
    password: ['', [Validators.required, Validators.minLength(8),
                    Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)/)]],
    confirm: ['', Validators.required],
  });
  get f() { return this.form.controls; }

  ngOnInit() {
    this.token = this.route.snapshot.queryParamMap.get('token') || '';
    if (!this.token) { 
      this.message.set('Missing reset token.'); 
      this.done.set(true); 
    }
  }

  onSubmit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    if (this.form.value.password !== this.form.value.confirm) {
      this.message.set('Passwords do not match.'); return;
    }
    this.loading.set(true);
    this.auth.resetPassword(this.token, this.form.value.password!).subscribe({
      next: (res) => {
        this.loading.set(false); 
        this.done.set(true); 
        this.message.set(res.message);
        setTimeout(() => this.router.navigate(['/auth/login']), 1800);
      },
      error: (err: any) => { // 👈 Added : any to fix TypeScript error
        this.loading.set(false);
        this.message.set(err.error?.error?.message || 'Reset failed.');
      },
    });
  }
}