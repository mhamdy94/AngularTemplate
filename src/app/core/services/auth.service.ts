import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { from, Observable, of } from 'rxjs';
import { catchError, finalize, map, switchMap, tap } from 'rxjs/operators';

import { User } from '../../shared/models/user.model';

import { appIdb } from '../storage/idb-storage.rx';
import { CacheRepo } from '../storage/cache-repo';
import { AppDbSchema } from '../storage/app-db';

const AUTH_STORAGE_KEY: 'app-auth-state' = 'app-auth-state';

export interface StoredAuthState {
  token: string | null;
  user: User | null;
  expiresAt?: number | null;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _token = signal<string | null>(null);
  private readonly _user = signal<User | null>(null);
  private readonly _expiresAt = signal<number | null>(null);
  private router = inject(Router);
  private readonly _hydrated = signal<boolean>(false);
  readonly hydrated = computed(() => this._hydrated());

  readonly user = computed(() => this._user());
  readonly token = computed(() => this._token());
  readonly expiresAt = computed(() => this._expiresAt());

  readonly isAuthenticated = computed(() => {
    const token: string | null = this._token();
    const expiry: number | null = this._expiresAt();

    if (!token) return false;
    if (expiry && Date.now() > expiry) return false;

    return true;
  });

  private readonly authRepo = new CacheRepo<AppDbSchema, 'auth'>(appIdb, 'auth', {
    purgeExpiredOnRead: true,
  });

  constructor() {
    effect(() => {
      if (!this._hydrated()) return;

      const authState: StoredAuthState = {
        token: this._token(),
        user: this._user(),
        expiresAt: this._expiresAt(),
      };
      this.persistSession$(authState).subscribe();
    });
  }

  init$(): Observable<void> {
    return this.restoreSession$();
  }

  login(token: string, user: User, expiresInSeconds?: number): void {
    this._token.set(token);
    this._user.set(user);

    if (typeof expiresInSeconds === 'number') {
      this._expiresAt.set(Date.now() + expiresInSeconds * 1000);
    } else {
      this._expiresAt.set(null);
    }
  }

  updateUser(user: User): void {
    this._user.set(user);
  }

  logout$(navigateToLogin = true): Observable<void> {
    this._token.set(null);
    this._user.set(null);
    this._expiresAt.set(null);

    const delete$: Observable<void | undefined> = this.authRepo
      .delete$(AUTH_STORAGE_KEY)
      .pipe(catchError(() => of(void 0)));

    const nav$: Observable<undefined> = navigateToLogin
      ? from(this.router.navigate(['/login'])).pipe(
          map(() => void 0),
          catchError(() => of(void 0)),
        )
      : of(void 0);

    return delete$.pipe(switchMap(() => nav$));
  }

  getToken(): string | null {
    return this._token();
  }

  private restoreSession$(): Observable<void> {
    return this.authRepo
      .getFresh$<StoredAuthState>(AUTH_STORAGE_KEY, { purgeExpiredOnRead: true })
      .pipe(
        tap((saved) => {
          if (saved?.token) this._token.set(saved.token);
          if (saved?.user) this._user.set(saved.user);
          if (saved?.expiresAt != null) this._expiresAt.set(saved.expiresAt);
          if (saved?.expiresAt && Date.now() > saved.expiresAt) {
            this._token.set(null);
            this._user.set(null);
            this._expiresAt.set(null);
          }
        }),
        catchError(() => {
          this._token.set(null);
          this._user.set(null);
          this._expiresAt.set(null);
          return of(void 0);
        }),
        finalize(() => {
          this._hydrated.set(true);
        }),
        map(() => void 0),
      );
  }

  private persistSession$(state: StoredAuthState): Observable<void> {
    if (!state.token) {
      return this.authRepo.delete$(AUTH_STORAGE_KEY).pipe(catchError(() => of(void 0)));
    }

    const exp: number | null = state.expiresAt ?? null;
    if (exp == null) {
      return this.authRepo.set$(AUTH_STORAGE_KEY, state).pipe(catchError(() => of(void 0)));
    }

    const ttlMs: number = Math.max(0, exp - Date.now());

    if (ttlMs === 0) {
      return this.authRepo.delete$(AUTH_STORAGE_KEY).pipe(catchError(() => of(void 0)));
    }
    return this.authRepo
      .set$(AUTH_STORAGE_KEY, state, { ttlMs })
      .pipe(catchError(() => of(void 0)));
  }
}
