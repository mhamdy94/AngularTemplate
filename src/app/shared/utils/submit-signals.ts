import { Signal, WritableSignal, computed, signal } from '@angular/core';

export type SubmitState = 'idle' | 'success' | 'error';

export type SubmitSignals = Readonly<{
  isSubmitting: WritableSignal<boolean>;
  submitState: WritableSignal<SubmitState>;
  submitted: WritableSignal<boolean>;

  showSuccess: Signal<boolean>;
  showError: Signal<boolean>;
  showSuccessAlert: Signal<boolean>;
  showErrorAlert: Signal<boolean>;
}>;

export function createSubmitSignals(initial: SubmitState = 'idle'): SubmitSignals {
  const submitState: WritableSignal<SubmitState> = signal(initial);
  const isSubmitting: WritableSignal<boolean> = signal(false);
  const submitted: WritableSignal<boolean> = signal(false);

  const showSuccess: Signal<boolean> = computed(() => submitState() === 'success');
  const showError: Signal<boolean> = computed(() => submitState() === 'error');

  return {
    isSubmitting,
    submitState,
    submitted,
    showSuccess,
    showError,
    showSuccessAlert: showSuccess,
    showErrorAlert: showError,
  };
}
