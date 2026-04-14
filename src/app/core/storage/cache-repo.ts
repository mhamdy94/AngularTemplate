import { Observable, of, throwError } from 'rxjs';
import { catchError, map, switchMap, tap } from 'rxjs/operators';
import { CacheEnvelope, CachePolicy } from './idb-types';
import { IdbRx, StoreSchema } from './idb-storage.rx';

const now: () => number = () => Date.now();

const isExpired: <T>(env: CacheEnvelope<T> | undefined) => boolean = <T>(env: CacheEnvelope<T> | undefined): boolean => {
  if (!env) return true;
  if (env.expiresAt == null) return false;
  return now() >= env.expiresAt;
};

export class CacheRepo<DB extends StoreSchema, StoreName extends keyof DB & string> {
  constructor(
    private readonly idb: IdbRx<DB>,
    private readonly store: StoreName,
    private readonly defaultPolicy: CachePolicy = { purgeExpiredOnRead: true },
  ) {}

  // --- RAW DB-LIKE METHODS (envelopes) ---
  getEnvelope$<T>(key: IDBValidKey): Observable<CacheEnvelope<T> | undefined> {
    return this.idb.get$(this.store, key) as Observable<CacheEnvelope<T> | undefined>;
  }

  setEnvelope$<T>(key: IDBValidKey, env: CacheEnvelope<T>): Observable<void> {
    return this.idb.put$(this.store, key, env as DB[StoreName]);
  }

  delete$(key: IDBValidKey): Observable<void> {
    return this.idb.delete$(this.store, key);
  }

  // --- VALUE-LEVEL METHODS (what you’ll use most) ---
  get$<T>(key: IDBValidKey): Observable<T | undefined> {
    return this.getEnvelope$<T>(key).pipe(map((env) => env?.value));
  }

  set$<T>(key: IDBValidKey, value: T, policy?: CachePolicy): Observable<void> {
    const p: { ttlMs?: number; purgeExpiredOnRead?: boolean; } = { ...this.defaultPolicy, ...(policy ?? {}) };
    const t: number | undefined = p.ttlMs;
    const tNow: number = now();
    const env: CacheEnvelope<T> = {
      value,
      savedAt: tNow,
      expiresAt: typeof t === 'number' ? tNow + t : null,
    };
    return this.setEnvelope$(key, env);
  }

  update$<T>(
    key: IDBValidKey,
    updater: (prev: T | undefined) => T,
    policy?: CachePolicy,
  ): Observable<void> {
    return this.get$<T>(key).pipe(
      map((prev) => updater(prev)),
      switchMap((next) => this.set$<T>(key, next, policy)),
    );
  }

  // --- TTL-AWARE READS ---
  /** Returns undefined if missing OR expired. (No stale) */
  getFresh$<T>(key: IDBValidKey, policy?: CachePolicy): Observable<T | undefined> {
    const p: { ttlMs?: number; purgeExpiredOnRead?: boolean; } = { ...this.defaultPolicy, ...(policy ?? {}) };

    return this.getEnvelope$<T>(key).pipe(
      switchMap((env) => {
        if (!env) return of(undefined);

        if (!isExpired(env)) return of(env.value);

        // expired
        if (p.purgeExpiredOnRead !== false) {
          return this.delete$(key).pipe(map(() => undefined));
        }
        return of(undefined);
      }),
    );
  }

  /**
   * DB-like caching:
   * - if fresh exists -> returns it
   * - if missing/expired -> fetch -> save -> return
   * - never returns stale
   */
  getOrFetch$<T>(
    key: IDBValidKey,
    fetcher$: () => Observable<T>,
    policy?: CachePolicy,
  ): Observable<T> {
    const p: { ttlMs?: number; purgeExpiredOnRead?: boolean; } = { ...this.defaultPolicy, ...(policy ?? {}) };

    return this.getFresh$<T>(key, p).pipe(
      switchMap((fresh) => {
        if (fresh !== undefined) return of(fresh);

        return fetcher$().pipe(switchMap((v) => this.set$<T>(key, v, p).pipe(map(() => v))));
      }),
      catchError((e: Error) => throwError(() => e)),
    );
  }

  // Optional: list all *fresh* values (like a table scan)
  getAllFresh$<T>(policy?: CachePolicy): Observable<Array<{ key: IDBValidKey; value: T }>> {

    return this.idb.getAllKeys$(this.store).pipe(
      switchMap((keys) =>
        (this.idb.getAllValues$(this.store) as Observable<Array<CacheEnvelope<T>>>).pipe(
          map((envs) => ({ keys, envs })),
        ),
      ),
      map(({ keys, envs }) => {
        const rows: Array<{ key: IDBValidKey; value: T }> = [];
        for (let i: number = 0; i < envs.length; i++) {
          const env: CacheEnvelope<T> | undefined = envs[i];
          const key: IDBValidKey | undefined = keys[i];
          if (key === undefined || env === undefined) continue;
          if (!isExpired(env)) rows.push({ key, value: env.value });
        }
        return rows;
      }),
      // optional purge expired on scan (kept off by default to avoid heavy writes)
      tap(() => void 0),
    );
  }
}
