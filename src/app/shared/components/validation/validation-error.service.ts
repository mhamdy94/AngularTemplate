// src/app/shared/validation/validation-error.service.ts
import { inject, Injectable } from '@angular/core';
import { AbstractControl, ValidationErrors } from '@angular/forms';
import { VALIDATION_MESSAGES_TOKEN, ValidationMessageFn, ValidationMessagesMap } from './validation-messages.token';

import { AnyValue, Indexable } from '../../models/value-types.model';

@Injectable({ providedIn: 'root' })
export class ValidationErrorService {
  private messages = inject<ValidationMessagesMap>(VALIDATION_MESSAGES_TOKEN);

  getFirstErrorMessage(control: AbstractControl | null | undefined, label?: string): string | null {
    if (!control || !control.errors) return null;

    const errors: ValidationErrors = control.errors;
    const firstKey: string | undefined = Object.keys(errors)[0];
    if (!firstKey) return null;

    const error: AnyValue = (errors as Record<string, AnyValue>)[firstKey];

    // 1) custom message from validator (if provided)
    if (typeof error === 'object' && error !== null) {
      const msg: AnyValue = (error as Indexable)['message'];
      if (typeof msg === 'string') return msg;
    }

    // 2) global message map
    const messageFn: ValidationMessageFn | undefined = this.messages[firstKey];
    if (messageFn) {
      return messageFn(error, label);
    }

    // 3) fallback
    return label ? `${label} is not valid` : 'This value is not valid';
  }
}
