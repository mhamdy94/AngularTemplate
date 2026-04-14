import { HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { ToastService } from '../services/toast.service';

export type HandledHttpError = Error & {
  httpStatus?: number;
  httpError?: HttpErrorResponse;
};

@Injectable({ providedIn: 'root' })
export class HttpErrorHandler {
  private readonly toast = inject(ToastService);

  handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage: string = 'An unexpected error occurred';

    if (error.status === 0) {
      errorMessage = 'Network error — please check your connection';
    } else {
      switch (error.status) {
        case 400:
          errorMessage = 'Bad Request';
          break;
        case 401:
          errorMessage = 'Session expired — please log in again';
          break;
        case 403:
          errorMessage = 'You do not have permission to perform this action';
          break;
        case 404:
          errorMessage = 'The requested resource was not found';
          break;
        case 409:
          errorMessage = 'Conflict — the resource was modified by another user';
          break;
        case 422:
          errorMessage = 'Validation failed — please check your input';
          break;
        case 429:
          errorMessage = 'Too many requests — please try again later';
          break;
        case 500:
          errorMessage = 'Internal Server Error';
          break;
        case 503:
          errorMessage = 'Service Unavailable — please try again later';
          break;
        default:
          errorMessage = `Server Error (${error.status})`;
      }
    }

    this.toast.error(errorMessage);

    return throwError(() => {
      const e: HandledHttpError = new Error(errorMessage) as HandledHttpError;

      e.httpStatus = error.status;
      e.httpError = error;
      return e;
    });
  }
}
