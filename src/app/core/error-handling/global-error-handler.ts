import { ErrorHandler, Injectable, NgZone } from '@angular/core';

@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  constructor(private readonly zone: NgZone) {}

  handleError(error: unknown): void {
    const err = error instanceof Error ? error : new Error(String(error));

    // Avoid duplicate logging for HttpClient errors already handled by the interceptor
    if (this.isHttpHandledError(err)) {
      return;
    }

    this.zone.runOutsideAngular(() => {
      console.error('[GlobalErrorHandler]', err);
    });

    // Integration point: send to external error tracking (e.g. Sentry, Application Insights)
    // this.errorTracker.captureException(err);
  }

  private isHttpHandledError(error: Error): boolean {
    return 'httpStatus' in error;
  }
}
