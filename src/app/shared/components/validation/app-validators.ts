import { AbstractControl, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';

import { AnyValue, Indexable } from '../../models/value-types.model';
import { FileUploadItem } from '../../models/file-upload.model';

type StringPolicyRule = {
  isValid: (raw: string, normalized: string) => boolean;
  messageKey: string;
  details?: Indexable;
};

export class AppValidators {
  private static withKey(error: Indexable, messageKey?: string): Indexable {
    if (!messageKey) return error;
    return { ...error, messageKey };
  }

  // ------------ COMMON / STRING ------------

  static stringPolicyKey(
    options: {
      errorKey: string;
      ignoreEmpty?: boolean;
      normalize?: (raw: string) => string;
      stopAtFirstError?: boolean;
    },
    rules: StringPolicyRule[],
  ): ValidatorFn {
    const ignoreEmpty: boolean = options.ignoreEmpty ?? true;
    const normalize: (raw: string) => string =
      options.normalize ?? ((raw: string): string => raw.trim());
    const stopAtFirstError: boolean = options.stopAtFirstError ?? true;
    const errorKey: string = options.errorKey;

    return (control: AbstractControl): ValidationErrors | null => {
      const rawValue: string = String(control.value ?? '');
      if (ignoreEmpty && !rawValue.trim()) return null;

      const normalized: string = normalize(rawValue);

      const failures: Record<string, Indexable> = {};
      let i: number;
      for (i = 0; i < rules.length; i += 1) {
        const rule: StringPolicyRule | undefined = rules[i];
        if (!rule) continue;

        const ok: boolean = rule.isValid(rawValue, normalized);
        if (ok) continue;

        const payload: Indexable = this.withKey(rule.details ?? {}, rule.messageKey);
        if (stopAtFirstError) {
          return { [errorKey]: payload };
        }

        failures[`${i}`] = payload;
      }

      const hasFailures: boolean = Object.keys(failures).length > 0;
      return hasFailures ? { [errorKey]: failures } : null;
    };
  }

  static required(message?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value: AnyValue = control.value as AnyValue;
      const isEmpty: boolean =
        value === null ||
        value === undefined ||
        (typeof value === 'string' && value.trim() === '') ||
        (Array.isArray(value) && value.length === 0);

      if (!isEmpty) return null;
      return { required: { message: message ?? 'This field is required' } };
    };
  }

  static requiredKey(messageKey: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value: AnyValue = control.value as AnyValue;
      const isEmpty: boolean =
        value === null ||
        value === undefined ||
        (typeof value === 'string' && value.trim() === '') ||
        (Array.isArray(value) && value.length === 0);

      if (!isEmpty) return null;
      return { required: this.withKey({ message: 'This field is required' }, messageKey) };
    };
  }

  static minLength(min: number, message?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value: string = control.value ?? '';

      if (value === '') return null;
      if (value.length >= min) return null;

      return {
        minlength: {
          requiredLength: min,
          actualLength: value.length,
          message: message ?? `Minimum length is ${min} characters`,
        },
      };
    };
  }

  static maxLength(max: number, message?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value: string = control.value ?? '';

      if (value === '') return null;
      if (value.length <= max) return null;

      return {
        maxlength: {
          requiredLength: max,
          actualLength: value.length,
          message: message ?? `Maximum length is ${max} characters`,
        },
      };
    };
  }

  static pattern(regex: RegExp, message?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value: string = control.value ?? '';

      if (!value) return null;
      if (regex.test(value)) return null;

      return {
        pattern: {
          requiredPattern: regex.toString(),
          actualValue: value,
          message: message ?? 'Value format is not valid',
        },
      };
    };
  }

  static email(message?: string): ValidatorFn {
    const emailRegex: RegExp = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    return this.pattern(emailRegex, message ?? 'Please enter a valid email address');
  }

  static emailKey(messageKey: string): ValidatorFn {
    const emailRegex: RegExp = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    return (control: AbstractControl): ValidationErrors | null => {
      const value: string = control.value ?? '';
      if (!value) return null;
      if (emailRegex.test(value)) return null;
      return { email: this.withKey({ actualValue: value }, messageKey) };
    };
  }

  static noWhitespace(message?: string): ValidatorFn {
    const whitespaceRegex: RegExp = /\s/;

    return (control: AbstractControl): ValidationErrors | null => {
      const value: string = control.value ?? '';

      if (!value) return null;
      if (!whitespaceRegex.test(value)) return null;

      return {
        noWhitespace: {
          message: message ?? 'Whitespace characters are not allowed',
        },
      };
    };
  }

  static url(message?: string): ValidatorFn {
    const urlPattern: RegExp = /^https?:\/\/.+/i;

    return (control: AbstractControl): ValidationErrors | null => {
      const value: string = control.value ?? '';

      if (!value) return null;
      if (urlPattern.test(value)) return null;

      return {
        url: {
          actualValue: value,
          message: message ?? 'Please enter a valid URL',
        },
      };
    };
  }

  static phone(message?: string): ValidatorFn {
    const phonePattern: RegExp = /^[\d\s\-\(\)]+$/;

    return (control: AbstractControl): ValidationErrors | null => {
      const value: string = control.value ?? '';

      if (!value) return null;
      const digits: string = value.replace(/\D/g, '');
      if (phonePattern.test(value) && digits.length === 10) return null;

      return {
        phone: {
          actualValue: value,
          message: message ?? 'Please enter a valid 10-digit phone number',
        },
      };
    };
  }

  static phoneKey(messageKey: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value: string = control.value ?? '';
      if (!value) return null;

      const phonePattern: RegExp = /^[\d\s\-\(\)]+$/;
      const digits: string = value.replace(/\D/g, '');
      if (phonePattern.test(value) && digits.length === 10) return null;

      return { phone: this.withKey({ actualValue: value }, messageKey) };
    };
  }

  static passwordPolicy(messageKey?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value: string = control.value ?? '';
      if (!value) return null;

      const hasUpperCase: boolean = /[A-Z]/.test(value);
      const hasLowerCase: boolean = /[a-z]/.test(value);
      const hasSpecialChar: boolean = /[^A-Za-z0-9]/.test(value);
      const isLengthValid: boolean = value.length >= 8;

      const ok: boolean = hasUpperCase && hasLowerCase && hasSpecialChar && isLengthValid;
      if (ok) return null;

      return {
        passwordPolicy: this.withKey(
          { hasUpperCase, hasLowerCase, hasSpecialChar, isLengthValid },
          messageKey,
        ),
      };
    };
  }

  static notEqualToSibling(
    siblingKey: string,
    errorKey = 'notEqualToUsername',
    messageKey?: string,
  ): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const parent: FormGroup | null = control.parent as FormGroup | null;
      if (!parent) return null;

      const sibling: AbstractControl | null | undefined = parent.get?.(siblingKey);
      if (!sibling) return null;

      const value: string = String(control.value ?? '');
      const siblingValue: string = String(sibling.value ?? '');
      if (!value || !siblingValue) return null;

      if (value !== siblingValue) return null;

      return {
        [errorKey]: this.withKey({ siblingKey }, messageKey),
      };
    };
  }

  // ------------ FILE UPLOAD ------------

  static uploadsComplete(message?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const items: FileUploadItem[] = (control.value ?? []) as FileUploadItem[];
      if (!Array.isArray(items) || items.length === 0) return null;

      const hasPending: boolean = items.some(
        (item) => item?.status === 'pending' || item?.status === 'uploading',
      );
      if (!hasPending) return null;

      return {
        uploadsInProgress: {
          message: message ?? 'Please wait for file uploads to finish before saving.',
        },
      };
    };
  }

  static uploadsCompleteKey(messageKey: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const items: FileUploadItem[] = (control.value ?? []) as FileUploadItem[];
      if (!Array.isArray(items) || items.length === 0) return null;

      const hasPending: boolean = items.some(
        (item) => item?.status === 'pending' || item?.status === 'uploading',
      );
      if (!hasPending) return null;

      return {
        uploadsInProgress: this.withKey(
          { message: 'Please wait for file uploads to finish before saving.' },
          messageKey,
        ),
      };
    };
  }
  static saudiMobile(message?: string): ValidatorFn {
    return this.pattern(
      /^(?:\+9665\d{8}|05\d{8})$/,
      message ?? 'Please enter a valid Saudi mobile number',
    );
  }

  static strongPassword(message?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value: string = control.value ?? '';

      if (!value) return null;

      const hasUpperCase: boolean = /[A-Z]/.test(value);
      const hasLowerCase: boolean = /[a-z]/.test(value);
      const hasNumber: boolean = /\d/.test(value);
      const hasSpecialChar: boolean = /[!@#$%^&*(),.?":{}|<>]/.test(value);
      const isLengthValid: boolean = value.length >= 8;
      const passwordValid: boolean =
        hasUpperCase && hasLowerCase && hasNumber && hasSpecialChar && isLengthValid;

      if (passwordValid) return null;

      return {
        strongPassword: {
          hasUpperCase,
          hasLowerCase,
          hasNumber,
          hasSpecialChar,
          isLengthValid,
          message:
            message ??
            'Password must include upper, lower, number, special char, and be at least 8 characters',
        },
      };
    };
  }

  // ------------ NUMBERS ------------

  private static toNumber(value: AnyValue): number | null {
    if (value === null || value === undefined || value === '') return null;
    const n: number = Number(value);
    return Number.isNaN(n) ? null : n;
  }

  static requiredNumber(message?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const num: number | null = this.toNumber(control.value);
      if (num === null) {
        return {
          requiredNumber: {
            message: message ?? 'This numeric value is required',
          },
        };
      }
      return null;
    };
  }

  static numberRange(min: number | null, max: number | null, message?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const num: number | null = this.toNumber(control.value);
      if (num === null) return null;

      if (min !== null && num < min) {
        return {
          minNumber: {
            min,
            actual: num,
            message: message ?? `Value must be ≥ ${min}`,
          },
        };
      }

      if (max !== null && num > max) {
        return {
          maxNumber: {
            max,
            actual: num,
            message: message ?? `Value must be ≤ ${max}`,
          },
        };
      }

      return null;
    };
  }

  static range(min: number, max: number, message?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const num: number | null = this.toNumber(control.value);
      if (num === null) return null;

      if (num >= min && num <= max) return null;

      return {
        range: {
          min,
          max,
          actual: num,
          message: message ?? `Value must be between ${min} and ${max}`,
        },
      };
    };
  }

  static integer(message?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const num: number | null = this.toNumber(control.value);
      if (num === null) return null;

      if (Number.isInteger(num)) return null;

      return {
        integer: {
          actual: num,
          message: message ?? 'Value must be an integer',
        },
      };
    };
  }

  static decimal(maxDecimals: number, message?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value: AnyValue = control.value as AnyValue;
      if (value === null || value === undefined || value === '') return null;

      const str: string = String(value);
      const parts: string[] = str.split('.');
      if (parts.length === 1) return null;

      const decimalsPart: string | undefined = parts[1];
      if (!decimalsPart) return null;
      const decimals: number = decimalsPart.length;
      if (decimals <= maxDecimals) return null;

      return {
        decimal: {
          maxDecimals,
          actualDecimals: decimals,
          message: message ?? `Maximum ${maxDecimals} decimal place(s) allowed`,
        },
      };
    };
  }

  static positive(message?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const num: number | null = this.toNumber(control.value);
      if (num === null) return null;
      if (num > 0) return null;

      return {
        positive: {
          actual: num,
          message: message ?? 'Value must be greater than zero',
        },
      };
    };
  }

  // ------------ CROSS-FIELD / FORM-LEVEL ------------

  /**
   * Make form invalid if two fields do NOT match (e.g. password + confirmPassword).
   * Use on FormGroup.
   */
  static matchFields(
    fieldKey: string,
    confirmFieldKey: string,
    errorKey = 'mismatch',
    message?: string,
  ): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      if (!(group instanceof FormGroup)) return null;
      const formGroup: FormGroup = group;
      const field: AbstractControl | null | undefined = formGroup.get?.(fieldKey);
      const confirmField: AbstractControl | null | undefined = formGroup.get?.(confirmFieldKey);

      if (!field || !confirmField) return null;

      const value: AnyValue = field.value as AnyValue;
      const confirmValue: AnyValue = confirmField.value as AnyValue;

      const existingErrors: ValidationErrors | null = confirmField.errors;
      const hasOurError: boolean =
        !!existingErrors && Object.prototype.hasOwnProperty.call(existingErrors, errorKey);
      if (existingErrors && !hasOurError) {
        // Another validator is in control
        return null;
      }

      if (value === confirmValue) {
        const { [errorKey]: removed, ...errorsWithout }: ValidationErrors =
          confirmField.errors ?? {};
        confirmField.setErrors(Object.keys(errorsWithout).length ? errorsWithout : null);
        return null;
      }

      confirmField.setErrors({
        ...(confirmField.errors ?? {}),
        [errorKey]: {
          message: message ?? 'Values do not match',
        },
      });

      return { [errorKey]: true };
    };
  }

  static matchFieldsKey(
    fieldKey: string,
    confirmFieldKey: string,
    errorKey: string,
    messageKey: string,
  ): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      if (!(group instanceof FormGroup)) return null;
      const formGroup: FormGroup = group;
      const field: AbstractControl | null | undefined = formGroup.get?.(fieldKey);
      const confirmField: AbstractControl | null | undefined = formGroup.get?.(confirmFieldKey);

      if (!field || !confirmField) return null;

      const value: AnyValue = field.value as AnyValue;
      const confirmValue: AnyValue = confirmField.value as AnyValue;

      const existingErrors: ValidationErrors | null = confirmField.errors;
      const hasOurError: boolean =
        !!existingErrors && Object.prototype.hasOwnProperty.call(existingErrors, errorKey);
      if (existingErrors && !hasOurError) {
        return null;
      }

      if (value === confirmValue) {
        const { [errorKey]: removed, ...errorsWithout }: ValidationErrors =
          confirmField.errors ?? {};
        confirmField.setErrors(Object.keys(errorsWithout).length ? errorsWithout : null);
        return null;
      }

      confirmField.setErrors({
        ...(confirmField.errors ?? {}),
        [errorKey]: { messageKey },
      });

      return { [errorKey]: true };
    };
  }

  static matchValues(matchTo: string, errorKey = 'matchValues', message?: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const parent: FormGroup | null = control.parent as FormGroup | null;
      if (!parent) return null;

      const matchControl: AbstractControl | null | undefined = parent.get?.(matchTo);
      if (!matchControl) return null;

      if (control.value === matchControl.value) return null;

      return {
        [errorKey]: {
          matchTo,
          message: message ?? 'Values do not match',
        },
      };
    };
  }

  /**
   * At least one of the provided controls must be non-empty.
   * Use on FormGroup.
   */
  static atLeastOne(controlKeys: string[], errorKey = 'atLeastOne', message?: string): ValidatorFn {
    return (group: AbstractControl): ValidationErrors | null => {
      if (!(group instanceof FormGroup)) return null;
      const formGroup: FormGroup = group;

      const hasValue: boolean = controlKeys.some((key) => {
        const c: AbstractControl | null | undefined = formGroup.get?.(key);
        const v: AnyValue = c?.value as AnyValue;
        return v !== null && v !== undefined && !(typeof v === 'string' && v.trim() === '');
      });

      if (hasValue) {
        const { [errorKey]: removed, ...others }: ValidationErrors = group.errors ?? {};
        group.setErrors(Object.keys(others).length ? others : null);
        return null;
      }

      group.setErrors({
        ...(group.errors ?? {}),
        [errorKey]: {
          message: message ?? 'At least one of the fields must be filled',
        },
      });

      return { [errorKey]: true };
    };
  }
}
