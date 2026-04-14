import { Pipe, PipeTransform } from '@angular/core';

import { AnyValue, Indexable } from '../models/value-types.model';

type TransformFn<T, R> = (value: T, ...args: AnyValue[]) => R;
type TransformInput<T, R> = TransformFn<T, R> | string | string[] | null | undefined;

@Pipe({
  name: 'transform',
  standalone: true,
  pure: true,
})
export class TransformPipe implements PipeTransform {
  transform<T, R = T>(
    value: T,
    transformer?: TransformInput<T, R>,
    ...args: AnyValue[]
  ): R | T | null | undefined {
    if (transformer == null) {
      return value;
    }

    if (typeof transformer === 'function') {
      try {
        return (transformer as TransformFn<T, R>)(value, ...args);
      } catch (error) {
        console.warn('TransformPipe: transformer function threw an error', error);
        return value;
      }
    }

    const pathSegments: string[] = Array.isArray(transformer)
      ? transformer
      : typeof transformer === 'string'
        ? transformer.split('.').filter(Boolean)
        : [];

    if (!pathSegments.length) {
      return value;
    }

    let result: AnyValue = value as AnyValue;
    let segment: string;
    for (segment of pathSegments) {
      if (result == null) {
        return result;
      }
      if (typeof result !== 'object') {
        return undefined;
      }
      result = (result as Indexable)[segment];
    }

    return result as R;
  }
}
