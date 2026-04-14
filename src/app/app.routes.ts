import { Routes } from '@angular/router';
import { MainLayoutComponent } from './layout/main-layout/main-layout.component';
import { LoginLayoutComponent } from './layout/login-layout/login-layout.component';
import { authCanMatchGuard, authChildGuard, authGuard } from './core/guards/auth.guard';
import { noAuthGuard } from './core/guards/no-auth.guard';

export const appRoutes: Routes = [
  {
    path: 'login',
    component: LoginLayoutComponent,
    canActivate: [noAuthGuard],
    title: 'Sign In',
  },
  {
    path: 'forbidden',
    loadComponent: () =>
      import('./features/forbidden/forbidden.component').then((m) => m.ForbiddenComponent),
    title: 'Access Denied',
  },
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [authGuard],
    canActivateChild: [authChildGuard],
    canMatch: [authCanMatchGuard],
    children: [
      {
        path: 'components',
        loadChildren: () =>
          import('./features/component-showcase/component-showcase.routes').then(
            (m) => m.COMPONENT_SHOWCASE_ROUTES,
          ),
        data: { breadcrumb: 'Component Showcase' },
      },
      { path: '', redirectTo: 'components', pathMatch: 'full' },
    ],
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/not-found/not-found.component').then((m) => m.NotFoundComponent),
    title: 'Page Not Found',
  },
];
