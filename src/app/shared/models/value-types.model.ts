export type AnyValue = string | number | boolean | bigint | symbol | null | undefined | object;

// Value types that are typically safe to persist (e.g., JSON/IDB).
export type StorableValue = string | number | boolean | null | object;

// Angular router commands (a.k.a. the array form of routerLink/navigate).
export type RouterCommands = ReadonlyArray<string | number>;

export type Indexable = Record<string, AnyValue>;
