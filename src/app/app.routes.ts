import { Routes } from '@angular/router';
import { authGuard, adminGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  {
    path: 'auth',
    canActivate: [guestGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'login' },
      { path: 'login', loadComponent: () =>
        import('./features/auth/login/login.component').then(m => m.LoginComponent) },
      { path: 'register', loadComponent: () =>
        import('./features/auth/register/register.component').then(m => m.RegisterComponent) },
      { path: 'forgot-password', loadComponent: () =>
        import('./features/auth/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent) },
      { path: 'reset-password', loadComponent: () =>
        import('./features/auth/reset-password/reset-password.component').then(m => m.ResetPasswordComponent) },
    ],
  },
  {
    path: 'verify-email',
    loadComponent: () =>
      import('./features/auth/verify-email/verify-email.component').then(m => m.VerifyEmailComponent),
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/profile/profile.component').then(m => m.ProfileComponent),
  },
  {
    path: 'profile/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/profile/profile.component').then(m => m.ProfileComponent),
  },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    loadComponent: () =>
      import('./features/admin/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'overview' },
      { path: 'overview', loadComponent: () =>
        import('./features/admin/overview/overview.component').then(m => m.AdminOverviewComponent) },
      { path: 'tasks', loadComponent: () =>
        import('./features/admin/tasks/tasks.component').then(m => m.AdminTasksComponent) },
      { path: 'users', loadComponent: () =>
        import('./features/admin/users/users.component').then(m => m.AdminUsersComponent) },
    ],
  },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/user/user-layout/user-layout.component').then(m => m.UserLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'overview' },
      { path: 'overview', loadComponent: () =>
        import('./features/user/overview/overview.component').then(m => m.UserOverviewComponent) },
      { path: 'my-tasks', loadComponent: () =>
        import('./features/user/my-tasks/my-tasks.component').then(m => m.MyTasksComponent) },
      { path: 'team', loadComponent: () =>
        import('./features/user/team/team.component').then(m => m.TeamComponent) },
    ],
  },
  { path: '', pathMatch: 'full', redirectTo: 'auth/login' },
  { path: '**', redirectTo: 'auth/login' },
];
