import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, CreateTaskRequest, Task, TaskStatus, UpdateTaskRequest, User } from '../models';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  getAll(): Observable<Task[]> {
    return this.http.get<ApiResponse<Task[]>>(`${this.apiUrl}/tasks`)
      .pipe(map(r => r.data || []));
  }

  getForUser(userId: number): Observable<Task[]> {
    return this.http.get<ApiResponse<Task[]>>(`${this.apiUrl}/tasks?assignee=${userId}`)
      .pipe(map(r => r.data || []));
  }

  create(data: CreateTaskRequest): Observable<Task[]> {
    return this.http.post<ApiResponse<Task[]>>(`${this.apiUrl}/tasks`, data)
      .pipe(map(r => r.data || []));
  }

  update(id: number, data: UpdateTaskRequest): Observable<Task> {
    return this.http.patch<ApiResponse<Task>>(`${this.apiUrl}/tasks/${id}`, data)
      .pipe(map(r => r.data!));
  }

  updateStatus(id: number, status: TaskStatus): Observable<Task> {
    return this.update(id, { status });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<ApiResponse<null>>(`${this.apiUrl}/tasks/${id}`).pipe(map(() => undefined));
  }

  uploadAttachment(taskId: number, file: File): Observable<Task> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<ApiResponse<Task>>(`${this.apiUrl}/tasks/${taskId}/upload`, formData)
      .pipe(map(r => r.data!));
  }

  search(query: string): Observable<any> {
    return this.http.get<ApiResponse<any>>(`${this.apiUrl}/tasks/search?q=${encodeURIComponent(query)}`)
      .pipe(map(r => r.data));
  }

  // Admin user management
  getUsers(): Observable<User[]> {
    return this.http.get<ApiResponse<User[]>>(`${this.apiUrl}/admin/users`)
      .pipe(map(r => r.data || []));
  }

  createUser(data: { name: string; email: string; password: string }): Observable<User> {
    return this.http.post<ApiResponse<User>>(`${this.apiUrl}/admin/users/create`, data)
      .pipe(map(r => r.data!));
  }

  promote(id: number): Observable<User> {
    return this.http.patch<ApiResponse<User>>(`${this.apiUrl}/admin/users/${id}/promote`, {})
      .pipe(map(r => r.data!));
  }

  demote(id: number): Observable<User> {
    return this.http.patch<ApiResponse<User>>(`${this.apiUrl}/admin/users/${id}/demote`, {})
      .pipe(map(r => r.data!));
  }

  setDisabled(id: number, disabled: boolean): Observable<User> {
    return this.http.patch<ApiResponse<User>>(`${this.apiUrl}/admin/users/${id}/status`, { disabled })
      .pipe(map(r => r.data!));
  }
}
