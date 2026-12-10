export type Role = 'user' | 'admin';
export type TaskStatus = 'todo' | 'in-progress' | 'done';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
}

export interface LoginRequest { email: string; password: string; }

export interface RegisterRequest {
  name: string; email: string; password: string; age?: number;
}

export interface AuthResponse { token: string; user: User; }

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: { code: string; message: string; details?: any };
}
export interface Task {
  id: number;
  title: string;
  description: string | null;
  assignedToId: number | null;
  createdById: number | null;
  assignedToName: string;
  status: TaskStatus;
  priority: 'low' | 'medium' | 'high';
  dueDate: string | null;
  createdAt: string;
  attachmentUrl?: string;
}

export interface TaskAssignee {
  id: number;
  name: string;
  role: Role;
}

export interface CreateTaskRequest {
  title: string;
  description?: string | null;
  assignedTo?: number | number[];
  priority: Task['priority'];
  dueDate?: string | null;
}

export interface UpdateTaskRequest {
  title?: string;
  description?: string | null;
  assignedTo?: number;
  priority?: Task['priority'];
  dueDate?: string | null;
  status?: TaskStatus;
}
