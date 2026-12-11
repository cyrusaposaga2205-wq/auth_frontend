export type Role = 'user' | 'admin';
export type TaskStatus = 'todo' | 'in-progress' | 'done';
export type Gender = 'woman' | 'man' | 'non-binary' | 'prefer-not-to-say';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  gender?: Gender | null;
  phoneNumber?: string | null;
  bio?: string | null;
  statusMessage?: string | null;
}

export interface ProfileSummary {
  id: number;
  name: string;
  role: Role;
  bio: string | null;
  statusMessage: string | null;
  createdAt: string;
}

export interface ProfileView extends ProfileSummary {
  email?: string;
  gender?: Gender | null;
  phoneNumber?: string | null;
}

export interface LoginRequest { email: string; password: string; }

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  age?: number;
  gender: Gender;
  phoneNumber: string;
}

export type ProfileUpdate = Pick<User, 'name' | 'gender' | 'phoneNumber' | 'bio' | 'statusMessage'>;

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
