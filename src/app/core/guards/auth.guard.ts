import { inject } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import {
  ActivatedRouteSnapshot,
  CanActivateChildFn,
  CanActivateFn,
  CanMatchFn,
  Route,
  Router,
  UrlSegment,
  UrlTree,
} from '@angular/router';
import { Observable, of } from 'rxjs';
import { filter, map, switchMap, take } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { User } from '../../shared/models/user.model';

type GuardResult = boolean | UrlTree;
type RoleList = string[] | undefined;

const FORBIDDEN_ROUTES: string[] = ['/forbidden'];
const LOGIN_ROUTES: string[] = ['/login'];

const getAllowedRoles: (route: ActivatedRouteSnapshot | Route) => RoleList = (
  route: ActivatedRouteSnapshot | Route,
): RoleList => (route.data?.['roles'] as string[] | undefined) ?? undefined;

function waitForHydration$(auth: AuthService): Observable<void> {
  if (auth.hydrated()) return of(void 0);

  return toObservable(auth.hydrated).pipe(
    filter((hydrated) => hydrated),
    take(1),
    map(() => void 0),
  );
}

function ensureAuthenticatedWithRoles$(
  targetUrl: string,
  allowedRoles?: RoleList,
): Observable<GuardResult> {
  const authService: AuthService = inject(AuthService);
  const router: Router = inject(Router);

  return waitForHydration$(authService).pipe(
    map((): GuardResult => {
      if (!authService.isAuthenticated()) {
        return router.createUrlTree(LOGIN_ROUTES, {
          queryParams: { returnUrl: targetUrl || router.url },
        });
      }

      if (!allowedRoles || allowedRoles.length === 0) return true;

      const user: User | null = authService.user();
      const userRoles: string[] = user?.roles ?? [];
      const hasRole: boolean = allowedRoles.some((role) => userRoles.includes(role));

      return hasRole ? true : router.createUrlTree(FORBIDDEN_ROUTES);
    }),
  );
}

export const authGuard: CanActivateFn = (route, state) => {
  const allowedRoles: RoleList = getAllowedRoles(route);
  return ensureAuthenticatedWithRoles$(state.url, allowedRoles);
};

export const authChildGuard: CanActivateChildFn = (route, state) => {
  const allowedRoles: RoleList = getAllowedRoles(route);
  return ensureAuthenticatedWithRoles$(state.url, allowedRoles);
};

export const authCanMatchGuard: CanMatchFn = (route: Route, segments: UrlSegment[]) => {
  const path: string = segments.map((segment) => segment.path).join('/');
  const targetUrl: string = path ? `/${path}` : '/';
  const allowedRoles: RoleList = getAllowedRoles(route);

  return ensureAuthenticatedWithRoles$(targetUrl, allowedRoles);
};
