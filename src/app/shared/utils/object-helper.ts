import { AnyValue, Indexable } from '../models/value-types.model';

export function deepClone<T>(obj: T): T {
    if (obj === null || typeof obj !== 'object') return obj;

    if (obj instanceof Date) return new Date(obj.getTime()) as T;
    if (Array.isArray(obj)) return obj.map((item) => deepClone(item)) as T;

    const src: Indexable = obj as Indexable;
    const cloned: Indexable = {};
    let key: string;
    for (key of Object.keys(src)) {
        cloned[key] = deepClone(src[key] as AnyValue) as AnyValue;
    }

    return cloned as T;
}

export function getNestedValue(obj: Indexable | null | undefined, ...props: string[]): AnyValue | undefined {
    if (!obj) return undefined;

    let current: AnyValue = obj;
    let prop: string;
    for (prop of props) {
        if (current == null) return undefined;
        if (typeof current !== 'object') return undefined;
        current = (current as Indexable)[prop];
    }

    return current;
}

export function hasProperty<T extends object>(obj: T, key: PropertyKey): key is keyof T {
    return key in obj;
}

export function pick<T extends object, K extends keyof T>(obj: T, keys: K[]): Pick<T, K> {
    const result: Pick<T, K> = {} as Pick<T, K>;
    keys.forEach((key) => {
        if (key in obj) {
            result[key] = obj[key];
        }
    });
    return result;
}

export function omit<T extends object, K extends keyof T>(obj: T, keys: K[]): Omit<T, K> {
    const result: T = { ...obj };
    keys.forEach((key) => {
        delete result[key];
    });
    return result;
}