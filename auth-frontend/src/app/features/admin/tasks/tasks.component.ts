import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TaskService } from '../../../core/services/task.service';
import { AuthService } from '../../../core/services/auth.service';
import { Task, User } from '../../../core/models';
import { ToastService } from '../../../shared/services/toast.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-admin-tasks',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './tasks.component.html',
  styleUrls: ['./tasks.component.css'],
})
export class AdminTasksComponent {
  private fb = new FormBuilder();
  baseUrl = environment.apiUrl.replace('/api', ''); 

  users: User[] = [];
  tasks = signal<Task[]>([]);
  showForm = signal(false);
  formError = signal<string | null>(null);
  selectedTask = signal<Task | null>(null);

  form = this.fb.group({
    title: ['', Validators.required],
    description: [''],
    assignedTo: [[] as number[], [Validators.required]], 
    priority: ['medium', Validators.required],
    dueDate: ['', Validators.required],
  });

  constructor(
    private taskSvc: TaskService,
    public auth: AuthService,
    private toast: ToastService
  ) {
    this.refresh();
    this.taskSvc.getUsers().subscribe({
      next: (u) => (this.users = u.filter((x) => x.isActive)),
      error: () => (this.users = []),
    });
  }

  getTasksByStatus(status: string) {
    return this.tasks().filter((t) => t.status === status);
  }

  refresh() {
    this.taskSvc.getAll().subscribe({
      next: (t) => this.tasks.set(t),
      error: () => this.tasks.set([]),
    });
  }

  openTask(task: Task) {
    this.selectedTask.set(task);
  }

  closeTask() {
    this.selectedTask.set(null);
  }

  // 👇 Select All / Checkbox logic
  isAllSelected(): boolean {
    const current = this.form.get('assignedTo')?.value as number[] || [];
    return this.users.length > 0 && current.length === this.users.length;
  }

  isUserSelected(userId: number): boolean {
    const assigned = this.form.get('assignedTo')?.value as number[] || [];
    return assigned.includes(userId);
  }

  toggleUser(userId: number) {
    const current = this.form.get('assignedTo')?.value as number[] || [];
    let updated;
    if (current.includes(userId)) {
      updated = current.filter(id => id !== userId);
    } else {
      updated = [...current, userId];
    }
    this.form.get('assignedTo')?.setValue(updated);
    this.form.get('assignedTo')?.markAsTouched();
  }

  selectAllUsers() {
    if (this.isAllSelected()) {
      // If all are selected, unselect all
      this.form.get('assignedTo')?.setValue([]);
    } else {
      // Otherwise, select all
      const allIds = this.users.map(u => u.id);
      this.form.get('assignedTo')?.setValue(allIds);
    }
    this.form.get('assignedTo')?.markAsTouched();
  }

  createTask() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.value;
    this.taskSvc
      .create({
        title: v.title!,
        description: v.description || '',
        assignedTo: v.assignedTo!,
        status: 'todo',
        priority: v.priority as Task['priority'],
        dueDate: v.dueDate!,
      } as any)
      .subscribe({
        next: () => {
          this.toast.show('Task created and assigned!', 'success');
          this.showForm.set(false);
          this.form.reset({ priority: 'medium', assignedTo: [] });
          this.refresh();
        },
        error: (err: any) =>
          this.formError.set(
            err.error?.error?.message || 'Failed to create task'
          ),
      });
  }
}