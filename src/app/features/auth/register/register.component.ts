import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css', '../auth-shared.css'],
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);

  successMessage: string | null = null;

  registerForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8),
                    Validators.pattern(/^(?=.*[A-Za-z])(?=.*\d)/)]],
    confirmPassword: ['', Validators.required],
    age: [null as number | null, [Validators.min(13), Validators.max(120)]],
    gender: ['', Validators.required],
    phoneNumber: ['', [Validators.required, Validators.pattern(/^(?=.*\d)[+()0-9\s.-]{7,30}$/)]],
  });

  isLoading = this.auth.isLoading;
  error = this.auth.error;

  onSubmit() {
    if (this.registerForm.invalid) { this.registerForm.markAllAsTouched(); return; }
    const { name, email, password, confirmPassword, age, gender, phoneNumber } = this.registerForm.value;
    if (password !== confirmPassword) {
      this.auth.setError('Passwords do not match');
      return;
    }
    this.auth.register({
      name: name!,
      email: email!,
      password: password!,
      age: age || undefined,
      gender: gender as 'woman' | 'man' | 'non-binary' | 'prefer-not-to-say',
      phoneNumber: phoneNumber!,
    })
      .subscribe({
        next: (res) => { this.successMessage = res.message; this.registerForm.reset(); },
        error: () => {},
      });
  }

  get f() { return this.registerForm.controls; }
}
