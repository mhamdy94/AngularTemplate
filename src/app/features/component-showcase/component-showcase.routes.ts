import { Routes } from '@angular/router';

export const COMPONENT_SHOWCASE_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./component-showcase.component').then(
        (m) => m.ComponentShowcaseComponent,
      ),
    data: { breadcrumb: 'Component Showcase' },
    title: 'UI Components',
  },
];
