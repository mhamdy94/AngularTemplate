import { Component, ChangeDetectionStrategy, computed, input } from '@angular/core';
import { AbstractControl, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import {
  ValidationErrorsMap,
  ValidationErrorValue,
  ErrorLike,
} from '../../../models/validation-errors.model';
import { ErrorEntry } from './form-field.model';

@Component({
  selector: 'form-field',
  standalone: true,
  imports: [ReactiveFormsModule, TranslateModule],
  templateUrl: './form-field.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormFieldComponent {
  readonly label = input('');
  readonly inputId = input('');
  readonly required = input(false);
  readonly hint = input('');
  readonly control = input<AbstractControl | null>(null);
  readonly showErrors = input(false);
  readonly showDirtyErrors = input(true);

  readonly showLabel = computed(() => Boolean(this.label()));
  readonly showRequired = computed(() => this.required());

  get showValidationErrors(): boolean {
    const control: AbstractControl | null = this.control();
    if (!control || !control.invalid) return false;

    return this.showErrors() || control.touched || (this.showDirtyErrors() ? control.dirty : false);
  }

  get errorEntries(): ErrorEntry[] {
    if (!this.showValidationErrors) return [];
    const errors: ValidationErrorsMap | null = this.control()?.errors as ValidationErrorsMap | null;
    if (!errors) return [];

    const knownKeys: readonly [
      'required',
      'email',
      'minlength',
      'maxlength',
      'pattern',
      'url',
      'phone',
      'matchValues',
      'strongPassword',
      'passwordPolicy',
      'range',
      'noWhitespace',
      'uploadsInProgress',
    ] = [
      'required',
      'email',
      'minlength',
      'maxlength',
      'pattern',
      'url',
      'phone',
      'matchValues',
      'strongPassword',
      'passwordPolicy',
      'range',
      'noWhitespace',
      'uploadsInProgress',
    ] as const;

    const knownKeySet: Set<string> = new Set<string>(knownKeys as readonly string[]);

    const entries: ErrorEntry[] = [];
    for (const key of knownKeys) {
      const value: ValidationErrorValue = errors[key];
      if (!value) continue;
      entries.push(this.toErrorEntry(key, value));
    }

    for (const [unknownKey, unknownValue] of Object.entries(errors)) {
      if (knownKeySet.has(unknownKey)) continue;
      if (!unknownValue) continue;

      if (this.isErrorLike(unknownValue)) {
        const translateKey: string | null = this.getMessageKey(unknownValue);
        if (translateKey) {
          entries.push({ key: unknownKey, translateKey });
          continue;
        }

        const message: string | null = this.getMessage(unknownValue);
        if (message) {
          entries.push({ key: unknownKey, message });
        }
      }
    }

    return entries;
  }

  get showHint(): boolean {
    return Boolean(this.hint()) && !this.showValidationErrors;
  }

  getMessageKey(error: ValidationErrorValue): string | null {
    if (!this.isErrorLike(error)) return null;
    const key: string | undefined = error.messageKey;
    return typeof key === 'string' && key.trim() ? key : null;
  }

  getMessage(error: ValidationErrorValue): string | null {
    if (!this.isErrorLike(error)) return null;
    const message: string | undefined = error.message;
    return typeof message === 'string' && message.trim() ? message : null;
  }

  private toErrorEntry(key: string, error: ValidationErrorValue): ErrorEntry {
    const translateKey: string | null = this.getMessageKey(error);
    if (translateKey) return { key, translateKey };

    const message: string | null = this.getMessage(error);
    if (message) return { key, message };

    return this.defaultEntryFor(key, error);
  }

  private defaultEntryFor(key: string, error: ValidationErrorValue): ErrorEntry {
    switch (key) {
      case 'required':
        return { key, translateKey: 'validation.common.required' };
      case 'email':
        return { key, translateKey: 'validation.common.email' };
      case 'minlength': {
        const requiredLength: number | null = this.readNumberProp(
          this.asObject(error),
          'requiredLength',
        );
        return {
          key,
          translateKey: 'validation.common.minlength',
          translateParams: { requiredLength: requiredLength ?? 0 },
        };
      }
      case 'maxlength': {
        const requiredLength: number | null = this.readNumberProp(
          this.asObject(error),
          'requiredLength',
        );
        return {
          key,
          translateKey: 'validation.common.maxlength',
          translateParams: { requiredLength: requiredLength ?? 0 },
        };
      }
      case 'pattern':
        return { key, translateKey: 'validation.common.pattern' };
      case 'url':
        return { key, translateKey: 'validation.common.url' };
      case 'phone':
        return { key, translateKey: 'validation.common.phone' };
      case 'matchValues':
        return { key, translateKey: 'validation.common.matchValues' };
      case 'strongPassword':
        return { key, translateKey: 'validation.common.strongPassword' };
      case 'passwordPolicy':
        return { key, translateKey: 'validation.common.passwordPolicy' };
      case 'range': {
        const obj: Record<string, string | number | boolean> | null = this.asObject(error);
        const min: number | null = this.readNumberProp(obj, 'min');
        const max: number | null = this.readNumberProp(obj, 'max');
        return {
          key,
          translateKey: 'validation.common.range',
          translateParams: { min: min ?? 0, max: max ?? 0 },
        };
      }
      case 'noWhitespace':
        return { key, translateKey: 'validation.common.noWhitespace' };
      default:
        return { key, translateKey: 'validation.common.invalid' };
    }
  }

  private isErrorLike(value: ValidationErrorValue): value is ErrorLike {
    if (!value || typeof value !== 'object') return false;
    const v: ErrorLike = value as ErrorLike;
    return 'messageKey' in v || 'message' in v;
  }

  private asObject(value: ValidationErrorValue): Record<string, string | number | boolean> | null {
    if (!value || typeof value !== 'object') return null;
    return value as Record<string, string | number | boolean>;
  }

  private readNumberProp(
    value: Record<string, string | number | boolean> | null,
    prop: string,
  ): number | null {
    if (!value) return null;
    const raw: string | number | boolean | undefined = value[prop];
    const num: number = typeof raw === 'number' ? raw : Number(raw);
    return Number.isFinite(num) ? num : null;
  }
}
