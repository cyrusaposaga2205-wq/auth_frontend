import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { TaskService } from '../../../core/services/task.service';
import { Task } from '../../../core/models';

@Component({
  selector: 'app-user-overview',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.css'],
})
export class UserOverviewComponent {
  tasks = signal<Task[]>([]);

  constructor(auth: AuthService, taskSvc: TaskService) {
    taskSvc.getForUser(auth.currentUser()!.id).subscribe({
      next: (t) => this.tasks.set(t),
      error: () => this.tasks.set([]),
    });
  }

  count(s: string) {
    return this.tasks().filter((t) => t.status === s).length;
  }

  statusLabel(s: string) {
    return (
      { todo: 'To do', 'in-progress': 'In progress', done: 'Done' } as any
    )[s] || s;
  }
}