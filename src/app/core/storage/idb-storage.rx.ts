import { Observable, Subscription } from 'rxjs';

import { StorableValue } from '../../shared/models/value-types.model';
import { AppDbSchema } from './app-db';

// StoreSchema: maps store names to value types
export type StoreSchema = Record<string, StorableValue>;

export class IdbRx<DB extends StoreSchema = StoreSchema> {
  constructor(
    private readonly dbName: string,
    private readonly version: number,
    private readonly stores: (keyof DB & string)[],
  ) {}

  private open$(): Observable<IDBDatabase> {
    return new Observable<IDBDatabase>((sub) => {
      const req: IDBOpenDBRequest = indexedDB.open(this.dbName, this.version);

      req.onupgradeneeded = () => {
        const db: IDBDatabase = req.result;
        let s: keyof DB & string;
        for (s of this.stores) {
          if (!db.objectStoreNames.contains(s)) db.createObjectStore(s);
        }
      };

      req.onsuccess = () => {
        sub.next(req.result);
        sub.complete();
      };

      req.onerror = () => sub.error(req.error);

      return () => {};
    });
  }

  private tx$<T, Store extends keyof DB & string>(
    storeName: Store,
    mode: IDBTransactionMode,
    op: (store: IDBObjectStore) => IDBRequest<T>,
  ): Observable<T> {
    return new Observable<T>((sub) => {
      const openSub: Subscription = this.open$().subscribe({
        next: (db) => {
          const tx: IDBTransaction = db.transaction(storeName, mode);
          const store: IDBObjectStore = tx.objectStore(storeName);
          const req: IDBRequest<T> = op(store);

          req.onsuccess = () => {
            sub.next(req.result);
            sub.complete();
          };
          req.onerror = () => sub.error(req.error);

          tx.onabort = () => sub.error(tx.error);
        },
        error: (e) => sub.error(e),
      });

      return () => openSub.unsubscribe();
    });
  }

  get$<Store extends keyof DB & string>(
    store: Store,
    key: IDBValidKey,
  ): Observable<DB[Store] | undefined> {
    return this.tx$<DB[Store] | undefined, Store>(store, 'readonly', (s) =>
      s.get(key) as IDBRequest<DB[Store] | undefined>,
    );
  }

  set$<Store extends keyof DB & string>(store: Store, key: IDBValidKey, value: DB[Store]): Observable<void> {
    return new Observable<void>((sub) => {
      const s: Subscription = this.tx$<IDBValidKey, Store>(store, 'readwrite', (os) => os.put(value, key)).subscribe({
        next: () => {},
        complete: () => {
          sub.next();
          sub.complete();
        },
        error: (e) => sub.error(e),
      });
      return () => s.unsubscribe();
    });
  }

  // Alias for set$
  put$<Store extends keyof DB & string>(store: Store, key: IDBValidKey, value: DB[Store]): Observable<void> {
    return this.set$(store, key, value);
  }

  delete$<Store extends keyof DB & string>(store: Store, key: IDBValidKey): Observable<void> {
    return new Observable<void>((sub) => {
      const s: Subscription = this.tx$<undefined, Store>(store, 'readwrite', (os) =>
        os.delete(key) as IDBRequest<undefined>,
      ).subscribe({
        next: () => {},
        complete: () => {
          sub.next();
          sub.complete();
        },
        error: (e) => sub.error(e),
      });
      return () => s.unsubscribe();
    });
  }

  getAllKeys$<Store extends keyof DB & string>(store: Store): Observable<IDBValidKey[]> {
    return this.tx$<IDBValidKey[], Store>(store, 'readonly', (os) => os.getAllKeys());
  }

  getAllValues$<Store extends keyof DB & string>(store: Store): Observable<Array<DB[Store]>> {
    return this.tx$<Array<DB[Store]>, Store>(store, 'readonly', (os) =>
      os.getAll() as IDBRequest<Array<DB[Store]>>,
    );
  }
}

// Singleton-ish instance if you want
export const appIdb: IdbRx<AppDbSchema> = new IdbRx<AppDbSchema>('app-db', 1, [
  'auth',
  'lookups',
] as Array<keyof AppDbSchema & string>);
