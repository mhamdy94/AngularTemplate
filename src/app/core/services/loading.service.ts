import { Injectable, Signal, computed, signal } from '@angular/core';
import { Observable, finalize } from 'rxjs';

type LoadingCounters = Record<string, number>;

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private readonly counters = signal<LoadingCounters>({});

  readonly flags: Signal<Record<string, boolean>> = computed(() => {
    const result: Record<string, boolean> = {};
    const counters: LoadingCounters = this.counters();
    let key: string;
    for (key of Object.keys(counters)) {
      const count: number = counters[key] ?? 0;
      result[key] = count > 0;
    }
    return result;
  });

  setLoading(key: string, active: boolean): void {
    if (!key) return;
    this.counters.update((current) => {
      const next: { [x: string]: number; } = { ...current };
      const value: number = next[key] ?? 0;
      next[key] = Math.max(0, value + (active ? 1 : -1));
      if (next[key] === 0) {
        delete next[key];
      }
      return next;
    });
  }

  trackObservable<T>(key: string, source$: Observable<T>): Observable<T> {
    this.setLoading(key, true);
    return source$.pipe(finalize(() => this.setLoading(key, false)));
  }
  isLoading(key: string): boolean {
    if (!key) return false;
    return this.flags()[key] ?? false;
  }
}
