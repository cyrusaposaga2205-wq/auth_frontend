import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { ProfileService } from '../../core/services/profile.service';
import { Gender, ProfileUpdate, ProfileView } from '../../core/models';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
})
export class ProfileComponent {
  private route = inject(ActivatedRoute);
  private fb = inject(FormBuilder);
  private profiles = inject(ProfileService);
  auth = inject(AuthService);

  profile = signal<ProfileView | null>(null);
  isLoading = signal(true);
  isSaving = signal(false);
  isEditing = signal(false);
  error = signal<string | null>(null);
  notice = signal<string | null>(null);
  isOwnProfile = computed(() => this.profile()?.id === this.auth.currentUser()?.id);

  profileForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
    gender: [''],
    phoneNumber: ['', Validators.pattern(/^(?=.*\d)[+()0-9\s.-]{7,30}$/)],
    bio: ['', Validators.maxLength(500)],
    statusMessage: ['', Validators.maxLength(120)],
  });

  constructor() {
    this.route.paramMap.subscribe(params => this.load(params.get('id')));
  }

  canEdit(): boolean {
    return this.isOwnProfile() || this.auth.isAdmin();
  }

  get backLink(): string {
    if (this.auth.isAdmin()) return '/admin/users';
    return this.isOwnProfile() ? '/app/overview' : '/app/team';
  }

  genderLabel(value: string | null | undefined): string {
    const labels: Record<string, string> = {
      woman: 'Woman',
      man: 'Man',
      'non-binary': 'Non-binary',
      'prefer-not-to-say': 'Prefer not to say',
    };
    return value ? (labels[value] || value) : 'Not provided';
  }

  startEditing(): void {
    const person = this.profile();
    if (!person || !this.canEdit()) return;
    this.notice.set(null);
    this.error.set(null);
    this.profileForm.reset({
      name: person.name || '',
      gender: person.gender || '',
      phoneNumber: person.phoneNumber || '',
      bio: person.bio || '',
      statusMessage: person.statusMessage || '',
    });
    this.isEditing.set(true);
  }

  cancelEditing(): void {
    this.isEditing.set(false);
    this.error.set(null);
  }

  saveProfile(): void {
    const person = this.profile();
    if (!person || this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }

    const values = this.profileForm.getRawValue();
    const update: ProfileUpdate = {
      name: values.name.trim(),
      gender: (values.gender || null) as Gender | null,
      phoneNumber: values.phoneNumber.trim() || null,
      bio: values.bio.trim() || null,
      statusMessage: values.statusMessage.trim() || null,
    };
    const request = this.isOwnProfile()
      ? this.profiles.updateMine(update)
      : this.profiles.updateUser(person.id, update);

    this.error.set(null);
    this.isSaving.set(true);
    request.pipe(finalize(() => this.isSaving.set(false))).subscribe({
      next: saved => {
        this.profile.set(saved);
        if (saved.id === this.auth.currentUser()?.id) {
          this.auth.updateCurrentUserProfile(saved);
        }
        this.isEditing.set(false);
        this.notice.set('Profile updated. Changes are now visible to your team.');
      },
      error: err => this.error.set(err.error?.error?.message || 'Could not save this profile.'),
    });
  }

  private load(id: string | null): void {
    this.isLoading.set(true);
    this.error.set(null);
    this.isEditing.set(false);
    const request = id ? this.profiles.getById(Number(id)) : this.profiles.getMine();
    request.pipe(finalize(() => this.isLoading.set(false))).subscribe({
      next: person => this.profile.set(person),
      error: err => {
        this.profile.set(null);
        this.error.set(err.error?.error?.message || 'Could not load this profile.');
      },
    });
  }
}
