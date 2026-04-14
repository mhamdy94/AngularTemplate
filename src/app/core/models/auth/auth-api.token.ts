import { InjectionToken, Provider } from '@angular/core';
import { IAuthApi } from './auth-api.interface';
import { MockAuthApiService } from '../../services/auth-api.service';

export const AUTH_API = {
  provide: new InjectionToken<IAuthApi>('AUTH_API'),
  useClass: MockAuthApiService,
} satisfies Provider;

export type { IAuthApi };
