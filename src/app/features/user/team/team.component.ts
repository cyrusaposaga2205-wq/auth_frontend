import { CommonModule } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProfileService } from '../../../core/services/profile.service';
import { ProfileSummary } from '../../../core/models';

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './team.component.html',
  styleUrls: ['./team.component.css'],
})
export class TeamComponent {
  private profiles = inject(ProfileService);
  members = signal<ProfileSummary[]>([]);
  isLoading = signal(true);
  error = signal<string | null>(null);

  constructor() {
    this.profiles.getDirectory().subscribe({
      next: members => {
        this.members.set(members);
        this.isLoading.set(false);
      },
      error: err => {
        this.error.set(err.error?.error?.message || 'Could not load teammates.');
        this.isLoading.set(false);
      },
    });
  }
}
