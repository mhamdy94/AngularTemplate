import { HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Observable, retry, timer } from 'rxjs';

export interface RetryConfig {
  maxRetries?: number;
  delayMs?: number;
  retryableStatuses?: number[];
}

const DEFAULT_RETRYABLE = [
  HttpStatusCode.RequestTimeout,
  HttpStatusCode.TooManyRequests,
  HttpStatusCode.InternalServerError,
  HttpStatusCode.BadGateway,
  HttpStatusCode.ServiceUnavailable,
  HttpStatusCode.GatewayTimeout,
  0, // network error
];

export function retryWithBackoff<T>(config: RetryConfig = {}): (source$: Observable<T>) => Observable<T> {
  const maxRetries = config.maxRetries ?? 2;
  const delayMs = config.delayMs ?? 1000;
  const retryable = new Set(config.retryableStatuses ?? DEFAULT_RETRYABLE);

  return (source$) =>
    source$.pipe(
      retry({
        count: maxRetries,
        delay: (error, retryCount) => {
          if (error instanceof HttpErrorResponse && !retryable.has(error.status)) {
            throw error;
          }
          return timer(delayMs * retryCount);
        },
      }),
    );
}
