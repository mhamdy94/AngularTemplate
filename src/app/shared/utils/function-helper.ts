import { AnyValue } from '../models/value-types.model';
import { Observable, timer } from 'rxjs';
import { map } from 'rxjs/operators';

type AnyFn<Args extends readonly AnyValue[], R> = (...args: Args) => R;

export function noop(): void {
  // no operation
}

export function debounce<Args extends readonly AnyValue[], R>(
  func: AnyFn<Args, R>,
  wait: number,
): (...args: Args) => void {
  let timeout: ReturnType<typeof setTimeout> | null = null;

  return function (...args: Args): void {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function throttle<Args extends readonly AnyValue[], R>(
  func: AnyFn<Args, R>,
  limit: number,
): (...args: Args) => void {
  let inThrottle: boolean = false;

  return function (...args: Args): void {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
}

export function sleep$(ms: number): Observable<void> {
  return timer(ms).pipe(map(() => void 0));
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
