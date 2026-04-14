import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';
import { ApiConfigService } from '../services/api-config.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth: AuthService = inject(AuthService);
  const apiConfig: ApiConfigService = inject(ApiConfigService);
  const token: string | null = auth.getToken();

  if (!token) {
    return next(req);
  }

  // Only attach the token to requests targeting our own API
  const isApiRequest: boolean = req.url.startsWith(apiConfig.baseUrl);
  if (!isApiRequest) {
    return next(req);
  }

  return next(
    req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`,
      },
    }),
  );
};
