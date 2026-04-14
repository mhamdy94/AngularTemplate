import { SimpleChange } from '@angular/core';

export function isValueChanged<T>(change: SimpleChange): boolean {
    const previousValue: T = change.previousValue as T;
    const currentValue: T = change.currentValue as T;

    if (typeof previousValue !== typeof currentValue) {
        return true;
    }

    if (Array.isArray(previousValue) && Array.isArray(currentValue)) {
        return JSON.stringify(previousValue) !== JSON.stringify(currentValue);
    }

    if (typeof previousValue === 'object' && typeof currentValue === 'object') {
        return JSON.stringify(previousValue) !== JSON.stringify(currentValue);
    }

    return previousValue !== currentValue;
}
