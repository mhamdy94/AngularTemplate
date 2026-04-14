import { InjectionToken } from '@angular/core';

import { AnyValue, Indexable } from '../../models/value-types.model';

export type ValidationMessageFn = (error: AnyValue, label?: string) => string;

export type ValidationMessagesMap = Record<string, ValidationMessageFn>;

const asIndexable: (error: AnyValue) => Indexable = (error: AnyValue): Indexable =>
  (typeof error === 'object' && error !== null ? (error as Indexable) : {});

export const DEFAULT_VALIDATION_MESSAGES: ValidationMessagesMap = {
  required: (_, label) => (label ? `${label} is required` : 'This field is required'),
  requiredNumber: (_, label) => (label ? `${label} is required` : 'This numeric value is required'),
  minlength: (error, label) => {
    const e: Indexable = asIndexable(error);
    const requiredLength: number = typeof e['requiredLength'] === 'number' ? e['requiredLength'] : 0;
    return label
      ? `${label} must be at least ${requiredLength} characters`
      : `Minimum length is ${requiredLength} characters`;
  },
  maxlength: (error, label) => {
    const e: Indexable = asIndexable(error);
    const requiredLength: number = typeof e['requiredLength'] === 'number' ? e['requiredLength'] : 0;
    return label
      ? `${label} must be at most ${requiredLength} characters`
      : `Maximum length is ${requiredLength} characters`;
  },
  pattern: (_error, label) =>
    label ? `${label} format is not valid` : 'Value format is not valid',
  email: (_error, label) =>
    label ? `${label} must be a valid email` : 'Please enter a valid email',
  minNumber: (error, label) => {
    const e: Indexable = asIndexable(error);
    const min: number = typeof e['min'] === 'number' ? e['min'] : 0;
    return label ? `${label} must be greater than or equal to ${min}` : `Value must be ≥ ${min}`;
  },
  maxNumber: (error, label) => {
    const e: Indexable = asIndexable(error);
    const max: number = typeof e['max'] === 'number' ? e['max'] : 0;
    return label ? `${label} must be less than or equal to ${max}` : `Value must be ≤ ${max}`;
  },
  integer: (_error, label) => (label ? `${label} must be an integer` : 'Value must be an integer'),
  decimal: (error, label) => {
    const e: Indexable = asIndexable(error);
    const maxDecimals: number = typeof e['maxDecimals'] === 'number' ? e['maxDecimals'] : 0;
    return label
      ? `${label} can have at most ${maxDecimals} decimal place(s)`
      : `Maximum ${maxDecimals} decimal place(s) allowed`;
  },
  positive: (_error, label) => (label ? `${label} must be greater than zero` : 'Value must be > 0'),
  mismatch: (_error, label) => (label ? `${label} values do not match` : 'Values do not match'),
  atLeastOne: () => 'At least one of these fields must be filled',
};

export const VALIDATION_MESSAGES_TOKEN: InjectionToken<ValidationMessagesMap> = new InjectionToken<ValidationMessagesMap>(
  'VALIDATION_MESSAGES_TOKEN',
  {
    providedIn: 'root',
    factory: () => DEFAULT_VALIDATION_MESSAGES,
  },
);
