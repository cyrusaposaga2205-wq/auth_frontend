import { Component, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../../core/services/task.service';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../core/models';
import { ToastService } from '../../../shared/services/toast.service';
import { ModalComponent } from '../../../shared/components/modal/modal.component';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, ModalComponent],
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css'],
})
export class AdminUsersComponent {
  users = signal<User[]>([]);
  searchQuery = signal('');
  
  modalOpen = signal(false);
  modalAction = signal<'promote' | 'demote' | 'disable' | 'activate' | null>(null);
  selectedUser = signal<User | null>(null);
  isProcessing = signal(false);

  filteredUsers = computed(() => {
    const q = this.searchQuery().toLowerCase();
    return this.users().filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
  });

  constructor(
    private taskSvc: TaskService, 
    public auth: AuthService,
    private toast: ToastService
  ) {
    this.refresh();
  }

  refresh() {
    this.taskSvc.getUsers().subscribe({
      next: (u) => this.users.set(u),
      error: () => this.users.set([])
    });
  }

  isSelf(u: User) { return u.id === this.auth.currentUser()?.id; }

  openModal(user: User, action: 'promote' | 'demote' | 'disable' | 'activate') {
    this.selectedUser.set(user);
    this.modalAction.set(action);
    this.modalOpen.set(true);
  }

  closeModal() {
    this.modalOpen.set(false);
    this.isProcessing.set(false);
    setTimeout(() => {
      this.selectedUser.set(null);
      this.modalAction.set(null);
    }, 200);
  }

  confirmAction() {
    const user = this.selectedUser();
    const action = this.modalAction();
    if (!user || !action) return;

    this.isProcessing.set(true);

    if (action === 'promote') {
      this.taskSvc.promote(user.id).subscribe({
        next: () => {
          this.toast.show(`${user.name} promoted to Admin!`, 'success');
          this.refresh();
          this.closeModal();
        },
        error: (err) => {
          this.toast.show(err.error?.error?.message || 'Failed to promote user', 'error');
          this.isProcessing.set(false);
        }
      });
    } else if (action === 'demote') {
      this.taskSvc.demote(user.id).subscribe({
        next: () => {
          this.toast.show(`${user.name} demoted to User!`, 'success');
          this.refresh();
          this.closeModal();
        },
       error: (err: any) => {
        this.toast.show(err.error?.error?.message || 'Failed to demote user', 'error');
        this.isProcessing.set(false);
    }
      });
    } else {
      const isDisabling = action === 'disable';
      this.taskSvc.setDisabled(user.id, isDisabling).subscribe({
        next: () => {
          this.toast.show(`Account ${isDisabling ? 'disabled' : 'activated'}!`, 'success');
          this.refresh();
          this.closeModal();
        },
        error: (err) => {
          this.toast.show(err.error?.error?.message || 'Failed to update status', 'error');
          this.isProcessing.set(false);
        }
      });
    }
  }

  get modalTitle(): string {
    const action = this.modalAction();
    if (action === 'promote') return 'Promote to Administrator';
    if (action === 'demote') return 'Demote Administrator';
    if (action === 'disable') return 'Disable Account';
    if (action === 'activate') return 'Activate Account';
    return '';
  }

  get modalConfirmText(): string {
    const action = this.modalAction();
    if (action === 'promote') return 'Confirm Promotion';
    if (action === 'demote') return 'Confirm Demotion';
    if (action === 'disable') return 'Disable Account';
    if (action === 'activate') return 'Activate Account';
    return 'Confirm';
  }
}