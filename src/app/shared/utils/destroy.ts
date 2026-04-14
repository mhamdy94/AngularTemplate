import { DestroyRef, inject } from '@angular/core';
import { Subject } from 'rxjs';

/**
 * Creates a destroy$ subject that completes when the component is destroyed.
 * Use with `takeUntil(destroy$)` for manual subscription management.
 *
 * For most cases, prefer `takeUntilDestroyed()` from `@angular/core/rxjs-interop`.
 */
export function injectDestroy$(): Subject<void> {
  const destroy$ = new Subject<void>();
  const destroyRef = inject(DestroyRef);

  destroyRef.onDestroy(() => {
    destroy$.next();
    destroy$.complete();
  });

  return destroy$;
}
