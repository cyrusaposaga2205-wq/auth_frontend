import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { TaskService } from '../../../core/services/task.service';
import { Task, TaskAssignee, TaskStatus } from '../../../core/models';
import { ToastService } from '../../../shared/services/toast.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-my-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './my-tasks.component.html',
  styleUrls: ['./my-tasks.component.css'],
})
export class MyTasksComponent {
  private fb = new FormBuilder();
  baseUrl = environment.apiUrl.replace(/\/api\/?$/, '');
  tasks = signal<Task[]>([]);
  assignees: TaskAssignee[] = [];
  assigneesError = signal<string | null>(null);
  selectedTask = signal<Task | null>(null);
  showForm = signal(false);
  editingTask = signal<Task | null>(null);
  formError = signal<string | null>(null);
  selectedFile: File | null = null;
  isUploading = signal(false);

  form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(255)]],
    description: [''],
    priority: ['medium', Validators.required],
    dueDate: ['', Validators.required],
    assignedTo: [null as number | null, Validators.required],
  });

  constructor(
    public auth: AuthService,
    private taskSvc: TaskService,
    private toast: ToastService
  ) { 
    this.refresh(); 
    this.taskSvc.getAssignableUsers().subscribe({
      next: users => this.assignees = users,
      error: () => this.assigneesError.set('Could not load active users. Refresh and try again.'),
    });
  }

  refresh() {
    this.taskSvc.getForUser(this.auth.currentUser()!.id).subscribe({
      next: (t) => this.tasks.set(t),
      error: () => this.tasks.set([]),
    });
  }

  openTask(task: Task) {
    this.selectedTask.set(task);
    this.selectedFile = null;
  }

  closeTask() {
    this.selectedTask.set(null);
  }

  openCreateForm() {
    this.editingTask.set(null);
    this.formError.set(null);
    this.form.reset({
      title: '',
      description: '',
      priority: 'medium',
      dueDate: '',
      assignedTo: this.auth.currentUser()?.id ?? null,
    });
    this.showForm.set(true);
  }

  openEditTask(task: Task) {
    if (!this.canManageTask(task)) return;
    this.selectedTask.set(null);
    this.editingTask.set(task);
    this.formError.set(null);
    this.form.reset({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      dueDate: task.dueDate || '',
      assignedTo: task.assignedToId ?? this.auth.currentUser()?.id ?? null,
    });
    this.showForm.set(true);
  }

  closeForm() {
    this.showForm.set(false);
    this.editingTask.set(null);
    this.formError.set(null);
  }

  saveTask() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    const payload = {
      title: value.title!,
      description: value.description || '',
      priority: value.priority as Task['priority'],
      dueDate: value.dueDate || null,
      assignedTo: value.assignedTo!,
    };
    const editing = this.editingTask();
    const onSuccess = () => {
      this.toast.show(editing ? 'Task updated' : 'Task created', 'success');
      this.closeForm();
      this.refresh();
    };
    const onError = (err: any) => this.formError.set(
      err.error?.error?.message || `Failed to ${editing ? 'update' : 'create'} task`
    );

    if (editing) {
      this.taskSvc.update(editing.id, payload).subscribe({ next: onSuccess, error: onError });
    } else {
      this.taskSvc.create(payload).subscribe({ next: onSuccess, error: onError });
    }
  }

  canManageTask(task: Task): boolean {
    return task.createdById === this.auth.currentUser()?.id;
  }

  canMarkDone(task: Task): boolean {
    const userId = this.auth.currentUser()?.id;
    return task.status !== 'done' && (task.createdById === userId || task.assignedToId === userId);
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
    if (!this.canManageTask(task) || !window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return;
    this.taskSvc.delete(task.id).subscribe({
      next: () => {
        this.toast.show('Task deleted', 'success');
        this.selectedTask.set(null);
        this.refresh();
      },
      error: (err: any) => this.formError.set(err.error?.error?.message || 'Failed to delete task'),
    });
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) this.selectedFile = file;
  }

  uploadFile() {
    if (!this.selectedFile || !this.selectedTask()) return;
    
    this.isUploading.set(true);
    this.taskSvc.uploadAttachment(this.selectedTask()!.id, this.selectedFile).subscribe({
      next: (updatedTask: Task) => { // 👈 Typed as Task to fix the "any" error
        this.toast.show('File uploaded successfully!', 'success');
        this.selectedTask.set(updatedTask);
        this.refresh();
        this.isUploading.set(false);
        this.selectedFile = null;
      },
      error: () => {
        this.toast.show('Failed to upload file', 'error');
        this.isUploading.set(false);
      }
    });
  }

  updateStatus(id: number, status: TaskStatus) {
    this.taskSvc.updateStatus(id, status).subscribe({
      next: () => {
        this.toast.show('Status updated', 'success');
        this.refresh();
        // Update the modal view so the dropdown reflects the new status immediately
        const current = this.selectedTask();
        if (current) {
          this.selectedTask.set({ ...current, status });
        }
      },
    });
  }

  statusLabel(s: string) {
    return ({ todo: 'To Do', 'in-progress': 'In Progress', done: 'Done' } as any)[s] || s;
  }
}
