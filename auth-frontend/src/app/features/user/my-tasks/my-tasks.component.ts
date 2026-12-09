import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { TaskService } from '../../../core/services/task.service';
import { Task, TaskStatus } from '../../../core/models';
import { ToastService } from '../../../shared/services/toast.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-my-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './my-tasks.component.html',
  styleUrls: ['./my-tasks.component.css'],
})
export class MyTasksComponent {
  baseUrl = environment.apiUrl.replace(/\/api\/?$/, '');
  tasks = signal<Task[]>([]);
  selectedTask = signal<Task | null>(null);
  selectedFile: File | null = null;
  isUploading = signal(false);

  constructor(
    public auth: AuthService,
    private taskSvc: TaskService,
    private toast: ToastService
  ) { 
    this.refresh(); 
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