import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="error-page">
      <span class="error-page__code">404</span>
      <h1 class="error-page__title">Page not found</h1>
      <p class="error-page__message">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <a routerLink="/" class="error-page__link">Go back home</a>
    </div>
  `,
  styles: `
    :host { display: flex; align-items: center; justify-content: center; min-height: 100vh; background: var(--app-color-bg, #f8fafc); }
    .error-page { text-align: center; padding: 2rem; }
    .error-page__code { font-size: 6rem; font-weight: 800; color: var(--app-color-brand-primary, #2563eb); line-height: 1; }
    .error-page__title { font-size: 1.5rem; font-weight: 600; margin: 1rem 0 0.5rem; color: var(--app-color-text, #0f172a); }
    .error-page__message { color: var(--app-color-text-muted, #475569); margin-bottom: 2rem; }
    .error-page__link {
      display: inline-block; padding: 0.5rem 1.5rem; border-radius: 0.5rem;
      background: var(--app-color-brand-primary, #2563eb); color: #fff;
      text-decoration: none; font-weight: 500; transition: opacity 150ms ease;
    }
    .error-page__link:hover { opacity: 0.9; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NotFoundComponent {}
