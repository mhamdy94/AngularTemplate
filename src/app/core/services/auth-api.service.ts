import { Injectable, inject } from '@angular/core';
import { Observable, delay, of } from 'rxjs';

import { User } from '../../shared/models/user.model';
import { UserStatus } from '../../shared/enums/user.enums';
import { ENVIRONMENT } from '../config/environment.tokens';
import { IAuthApi } from '../models/auth/auth-api.interface';
import { LoginCredentials } from '../models/auth/login-credentials.model';
import { LoginResponseType } from '../models/auth/login-response-type.enum';
import { LoginResponse } from '../models/auth/login-response.model';

/**
 * Development-only in-memory auth implementation.
 * Accepts any username with the demo password "password".
 * Replace with a real HttpClient-backed service before going to production.
 *
 * Demo credentials:
 *   username: admin@example.com  (or any e-mail)
 *   password: password
 */
const DEMO_PASSWORD = 'password';

@Injectable({ providedIn: 'root' })
export class MockAuthApiService implements IAuthApi {
  private readonly env = inject(ENVIRONMENT);

  login(credentials: LoginCredentials): Observable<LoginResponse> {
    const latencyMs = Math.max(0, this.env.mockAuthLatencyMs ?? 600);

    if (credentials.password !== DEMO_PASSWORD) {
      const fail: LoginResponse = {
        responseType: LoginResponseType.InvalidCredentials,
        isSuspended: false,
        suspendedUntil: null,
      };
      return of(fail).pipe(delay(latencyMs));
    }

    const now = new Date().toISOString();
    const username = credentials.username.split('@')[0] ?? 'demo';
    const user: User = {
      id: 'demo-001',
      createdAt: now,
      modifiedAt: now,
      accountId: 'demo-account',
      entityId: 'demo-entity',
      name: username,
      email: credentials.username,
      phone: '',
      username: credentials.username,
      roles: ['admin'],
      status: UserStatus.Active,
    };

    const success: LoginResponse = {
      responseType: LoginResponseType.Success,
      token: `mock-jwt-${Date.now()}`,
      user,
      isSuspended: false,
      suspendedUntil: null,
    };
    return of(success).pipe(delay(latencyMs));
  }
}
