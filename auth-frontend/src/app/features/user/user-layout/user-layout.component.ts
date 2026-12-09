import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-user-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './user-layout.component.html',
  styleUrls: ['./user-layout.component.css'],
})
export class UserLayoutComponent {
  isCollapsed = signal(false);
  mobileOpen = signal(false);
  showNotifications = signal(false);
  constructor(public auth: AuthService) {}

  initials() {
    return (this.auth.currentUser()?.name || '')
      .split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
  }

  toggle() {
    this.showNotifications.set(false);
    if (window.matchMedia('(max-width: 860px)').matches) {
      this.mobileOpen.update(v => !v);
      return;
    }
    this.isCollapsed.update(v => !v);
  }

  sidebarExpanded() {
    return window.matchMedia('(max-width: 860px)').matches
      ? this.mobileOpen()
      : !this.isCollapsed();
  }

  toggleNotifications() { this.showNotifications.update(v => !v); }

  close() {
    this.mobileOpen.set(false);
    this.showNotifications.set(false);
  }
}