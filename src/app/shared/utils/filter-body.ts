export type FilterBodyValue = string | number;

export type FilterBodyInput = string | number | null | undefined;

export type FilterBodyField = {
  key: string;
  value: FilterBodyInput;
  trimString?: boolean;
  omitValues?: ReadonlyArray<FilterBodyValue>;
  allow?: (value: FilterBodyValue) => boolean;
};

export function buildFilterBody(
  base: Record<string, FilterBodyValue>,
  fields: ReadonlyArray<FilterBodyField>,
): Record<string, FilterBodyValue> {
  const body: Record<string, FilterBodyValue> = { ...base };

  let field: FilterBodyField;
  for (field of fields) {
    const key: string = field.key;
    const rawValue: FilterBodyInput = field.value;
    const trimString: boolean | undefined = field.trimString;
    const omitValues: ReadonlyArray<FilterBodyValue> | undefined = field.omitValues;
    const allow: ((value: FilterBodyValue) => boolean) | undefined = field.allow;

    const value: FilterBodyInput = trimString && typeof rawValue === 'string' ? rawValue.trim() : rawValue;

    if (value === null || value === undefined) continue;
    if (value === '') continue;
    if (omitValues?.includes(value)) continue;
    if (allow && !allow(value)) continue;

    body[key] = value;
  }

  return body;
}
