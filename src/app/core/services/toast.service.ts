import { Injectable, signal, computed } from '@angular/core';

export type ToastSeverity = 'success' | 'info' | 'warning' | 'error';

export interface Toast {
  id: number;
  severity: ToastSeverity;
  summary: string;
  detail?: string;
  duration?: number;
}

const DEFAULT_DURATION = 5000;
let toastIdCounter = 0;

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly _toasts = signal<Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();
  readonly hasToasts = computed(() => this._toasts().length > 0);

  show(severity: ToastSeverity, summary: string, detail?: string, duration?: number): void {
    const id = ++toastIdCounter;
    const toast: Toast = { id, severity, summary, detail, duration: duration ?? DEFAULT_DURATION };
    this._toasts.update((list) => [...list, toast]);

    if (toast.duration && toast.duration > 0) {
      setTimeout(() => this.dismiss(id), toast.duration);
    }
  }

  success(summary: string, detail?: string): void {
    this.show('success', summary, detail);
  }

  info(summary: string, detail?: string): void {
    this.show('info', summary, detail);
  }

  warning(summary: string, detail?: string): void {
    this.show('warning', summary, detail);
  }

  error(summary: string, detail?: string): void {
    this.show('error', summary, detail, 8000);
  }

  dismiss(id: number): void {
    this._toasts.update((list) => list.filter((t) => t.id !== id));
  }

  clear(): void {
    this._toasts.set([]);
  }
}
