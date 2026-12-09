import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        // ONLY logout if the error is from the login endpoint OR user is already logged out
        if (req.url.includes('/auth/login')) {
           // Let the login component handle the invalid password error
        } else {
           auth.logout();
        }
      }
      return throwError(() => error);
    })
  );
};