export type ErrorLike = { messageKey?: string; message?: string };

export type LengthValidationError = { requiredLength: number; actualLength?: number };

export type RangeValidationError = { min: number; max: number };

export type ValidationErrorValue =
  | boolean
  | string
  | number
  | ErrorLike
  | LengthValidationError
  | RangeValidationError
  | null
  | undefined;

export type ValidationErrorsMap = Record<string, ValidationErrorValue>;
