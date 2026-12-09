import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { TaskService } from '../../../core/services/task.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, FormsModule],
  templateUrl: './admin-layout.component.html',
  styleUrls: ['./admin-layout.component.css'],
})
export class AdminLayoutComponent {
  isCollapsed = signal(false);
  mobileOpen = signal(false);

  // 🔍 Search
  showSearch = signal(false);
  searchQuery = signal('');
  searchResults = signal<{ tasks: any[], users: any[] }>({ tasks: [], users: [] });

  // 🔔 Notifications
  showNotifications = signal(false);
  notifications = signal([
    { id: 1, title: 'New task assigned to you', time: '2 mins ago', read: false },
    { id: 2, title: 'Piya uploaded a file', time: '1 hour ago', read: false },
    { id: 3, title: 'System update completed', time: '3 hours ago', read: true },
  ]);
  unreadCount = signal(2);

  private taskSvc = inject(TaskService);

  constructor(public auth: AuthService) {}

  toggleSidebar() {
    if (window.matchMedia('(max-width: 1024px)').matches) {
      this.mobileOpen.update(v => !v);
      return;
    }
    this.isCollapsed.update(v => !v);
  }
  toggleMobile() { this.mobileOpen.update(v => !v); }
  closeMobile() { this.mobileOpen.set(false); }

  initials() {
    return (this.auth.currentUser()?.name || '')
      .split(' ').map(p => p[0]).join('').slice(0, 2).toUpperCase();
  }

  toggleSearch() {
    this.showSearch.update(v => !v);
    this.showNotifications.set(false);
  }

  toggleNotifications() {
    this.showNotifications.update(v => !v);
    this.showSearch.set(false);
  }

  onSearch() {
    const q = this.searchQuery().trim();
    if (!q) {
      this.searchResults.set({ tasks: [], users: [] });
      return;
    }
    this.taskSvc.search(q).subscribe({
      next: (res) => this.searchResults.set(res),
      error: () => this.searchResults.set({ tasks: [], users: [] })
    });
  }

  markAllRead() {
    this.notifications.update(n => n.map(x => ({ ...x, read: true })));
    this.unreadCount.set(0);
  }
}