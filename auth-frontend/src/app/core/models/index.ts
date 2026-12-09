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
  description: string;
  assignedTo: number | number[]; // 👈 Allow array
  assignedToName: string;
  status: TaskStatus;
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  createdAt: string;
  attachmentUrl?: string;
}