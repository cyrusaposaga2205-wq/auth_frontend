import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { TaskService } from '../../../core/services/task.service';
import { AuthService } from '../../../core/services/auth.service';
import { CreateTaskRequest, Task, User } from '../../../core/models';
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
  usersError = signal<string | null>(null);
  tasks = signal<Task[]>([]);
  showForm = signal(false);
  formError = signal<string | null>(null);
  selectedTask = signal<Task | null>(null);
  editingTask = signal<Task | null>(null);

  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(255)]],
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
      error: () => {
        this.users = [];
        this.usersError.set('Could not load active users. Refresh and try again.');
      },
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

  openCreateForm() {
    this.editingTask.set(null);
    this.formError.set(null);
    this.form.reset({ title: '', description: '', assignedTo: [], priority: 'medium', dueDate: '' });
    this.showForm.set(true);
  }

  openEditTask(task: Task) {
    this.selectedTask.set(null);
    this.editingTask.set(task);
    this.formError.set(null);
    this.form.reset({
      title: task.title,
      description: task.description || '',
      assignedTo: task.assignedToId ? [task.assignedToId] : [],
      priority: task.priority,
      dueDate: task.dueDate || '',
    });
    this.showForm.set(true);
  }

  closeForm() {
    this.showForm.set(false);
    this.editingTask.set(null);
    this.formError.set(null);
  }

  // 👇 Select All / Checkbox logic
  isAllSelected(): boolean {
    const current = this.form.get('assignedTo')?.value as number[] || [];
    return !this.editingTask() && this.users.length > 0 && current.length === this.users.length;
  }

  isUserSelected(userId: number): boolean {
    const assigned = this.form.get('assignedTo')?.value as number[] || [];
    return assigned.includes(userId);
  }

  toggleUser(userId: number) {
    const current = this.form.get('assignedTo')?.value as number[] || [];
    if (this.editingTask()) {
      this.form.get('assignedTo')?.setValue(current.includes(userId) ? [] : [userId]);
      this.form.get('assignedTo')?.markAsTouched();
      return;
    }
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
    if (this.editingTask()) return;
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
    const payload: CreateTaskRequest = {
      title: v.title!,
      description: v.description || '',
      priority: v.priority as Task['priority'],
      dueDate: v.dueDate || null,
    };
    const editing = this.editingTask();
    if (editing) {
      const assignee = (v.assignedTo as number[] | null)?.[0];
      if (!assignee) {
        this.formError.set('Select one active assignee.');
        return;
      }
      this.taskSvc.update(editing.id, { ...payload, assignedTo: assignee }).subscribe({
        next: () => {
          this.toast.show('Task updated', 'success');
          this.closeForm();
          this.refresh();
        },
        error: (err: any) => this.formError.set(err.error?.error?.message || 'Failed to update task'),
      });
      return;
    }

    const assignees = v.assignedTo as number[] | null;
    if (!assignees?.length) {
      this.formError.set('Select at least one assignee.');
      return;
    }
    this.taskSvc.create({ ...payload, assignedTo: assignees }).subscribe({
      next: () => {
        this.toast.show('Task created and assigned!', 'success');
        this.closeForm();
        this.refresh();
      },
      error: (err: any) => this.formError.set(err.error?.error?.message || 'Failed to create task'),
    });
  }

  markDone(task: Task) {
    this.taskSvc.updateStatus(task.id, 'done').subscribe({
      next: (updated) => {
        this.toast.show('Task marked as done', 'success');
        this.selectedTask.set(updated);
        this.refresh();
      },
      error: (err: any) => this.formError.set(err.error?.error?.message || 'Could not update task'),
    });
  }

  deleteTask(task: Task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    this.taskSvc.delete(task.id).subscribe({
      next: () => {
        this.toast.show('Task deleted', 'success');
        this.selectedTask.set(null);
        this.refresh();
      },
      error: (err: any) => this.formError.set(err.error?.error?.message || 'Failed to delete task'),
    });
  }
}
