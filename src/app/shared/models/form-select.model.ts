export type SelectValue = string | number | boolean | null | object;

export type SelectOption<TRaw = object, TValue extends SelectValue = SelectValue> = {
  raw: TRaw;
  value: TValue;
  label: string;
  disabled?: boolean;
};

export type SelectOptionGroup<TRaw = object, TValue extends SelectValue = SelectValue> = {
  label: string;
  disabled?: boolean;
  options: SelectOption<TRaw, TValue>[];
};

export type FormSelectStyleConfig = {
  containerClass?: string;
  labelClass?: string;
  selectWrapperClass?: string;
  selectClass?: string;
  optionClass?: string;
  optionGroupLabelClass?: string;
  optionSelectedClass?: string;
  dropdownPanelClass?: string;
  placeholderClass?: string;
  clearButtonClass?: string;
  errorClass?: string;
  helperTextClass?: string;
};

export type SelectValueAccessor<TRaw, TValue extends SelectValue = SelectValue> = (item: TRaw) => TValue;
export type SelectLabelAccessor<TRaw> = (item: TRaw) => string;
export type SelectDisplayWithFn<TValue extends SelectValue = SelectValue> = (value: TValue) => string;
export type SelectCompareWithFn<TValue extends SelectValue = SelectValue> = (a: TValue, b: TValue) => boolean;
export type SelectTrackFn<TRaw, TValue extends SelectValue = SelectValue> = (
  index: number,
  option: SelectOption<TRaw, TValue>,
) => string | number;
