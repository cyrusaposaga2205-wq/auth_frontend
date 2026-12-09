import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TaskService } from '../../../core/services/task.service';
import { Task, User } from '../../../core/models';

@Component({
  selector: 'app-admin-overview',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.css'],
})
export class AdminOverviewComponent {
  tasks = signal<Task[]>([]);
  users = signal<User[]>([]);

  constructor(private taskSvc: TaskService) {
    this.taskSvc.getAll().subscribe({ next: (t) => this.tasks.set(t), error: () => this.tasks.set([]) });
    this.taskSvc.getUsers().subscribe({ next: (u) => this.users.set(u), error: () => this.users.set([]) });
  }

  count(s: string) { return this.tasks().filter((t) => t.status === s).length; }
  statusLabel(s: string) { return ({ todo: 'To do', 'in-progress': 'In progress', done: 'Done' } as any)[s] || s; }
}