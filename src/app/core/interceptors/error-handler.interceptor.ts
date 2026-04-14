import { HttpErrorResponse, HttpInterceptorFn, HttpStatusCode } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { HttpErrorHandler } from '../http/http-error-handler';
import { AuthService } from '../services/auth.service';

export const errorHandlerInterceptor: HttpInterceptorFn = (req, next) => {
  const handler: HttpErrorHandler = inject(HttpErrorHandler);
  const auth: AuthService = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === HttpStatusCode.Unauthorized && auth.isAuthenticated()) {
        auth.logout$().subscribe();
      }
      return handler.handleError(error);
    }),
  );
};
