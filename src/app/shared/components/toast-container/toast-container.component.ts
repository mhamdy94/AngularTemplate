import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [IconComponent],
  template: `
    @if (toastService.hasToasts()) {
      <div class="toast-container" role="region" aria-live="polite" aria-label="Notifications">
        @for (toast of toastService.toasts(); track toast.id) {
          <div class="toast toast--{{ toast.severity }}" role="alert">
            <div class="toast__body">
              <strong class="toast__summary">{{ toast.summary }}</strong>
              @if (toast.detail) {
                <span class="toast__detail">{{ toast.detail }}</span>
              }
            </div>
            <button
              class="toast__close"
              (click)="toastService.dismiss(toast.id)"
              aria-label="Dismiss notification"
            >
              <icon icon-name="x-mark" width="16" height="16"></icon>
            </button>
          </div>
        }
      </div>
    }
  `,
  styles: `
    .toast-container {
      position: fixed; top: 1rem; right: 1rem; z-index: 9999;
      display: flex; flex-direction: column; gap: 0.5rem;
      max-width: 400px; width: 100%;
    }
    .toast {
      display: flex; align-items: flex-start; gap: 0.75rem;
      padding: 0.75rem 1rem; border-radius: 0.5rem;
      background: #fff; border: 1px solid #e5e7eb;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      animation: slideIn 200ms ease;
    }
    .toast--success { border-left: 4px solid #16a34a; }
    .toast--info    { border-left: 4px solid #0ea5e9; }
    .toast--warning { border-left: 4px solid #f59e0b; }
    .toast--error   { border-left: 4px solid #dc2626; }
    .toast__body { flex: 1; display: flex; flex-direction: column; gap: 0.15rem; }
    .toast__summary { font-size: 0.875rem; font-weight: 600; color: #111827; }
    .toast__detail  { font-size: 0.8rem; color: #6b7280; }
    .toast__close {
      background: none; border: none; cursor: pointer; color: #9ca3af;
      padding: 0.15rem; border-radius: 4px; display: flex;
    }
    .toast__close:hover { color: #374151; background: #f3f4f6; }
    @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}
