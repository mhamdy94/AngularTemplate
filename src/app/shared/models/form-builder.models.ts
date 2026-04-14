import { FileUploadHandler } from "./file-upload.model";
import { SelectValueAccessor, SelectLabelAccessor, SelectCompareWithFn, SelectDisplayWithFn, SelectTrackFn, SelectValue, FormSelectStyleConfig } from "./form-select.model";
import { AnyValue } from "./value-types.model";


export type FormMode = 'create' | 'edit' | 'view';

export type FormControlType =
  | 'input'
  | 'textarea'
  | 'select'
  | 'form-select'
  | 'datepicker'
  | 'file-upload';

type TextInputType = 'text' | 'email' | 'password' | 'tel' | 'number' | 'search' | 'url' | 'date';

export type BaseFormControlConfig = {
  name: string;
  type: FormControlType;
  label?: string;
  labelKey?: string;
  hint?: string;
  hintKey?: string;
  placeholder?: string;
  placeholderKey?: string;
  inputId?: string;
  required?: boolean;
  className?: string;
  viewClassName?: string;
  disabled?: boolean;
  readOnly?: boolean;
  viewValue?: (value: AnyValue) => string | null;
};

export type InputControlConfig = BaseFormControlConfig & {
  type: 'input';
  inputType?: TextInputType;
  autocomplete?: string;
};

export type TextareaControlConfig = BaseFormControlConfig & {
  type: 'textarea';
  rows?: number;
  autocomplete?: string;
};

type ValueOrProvider<T> = T | (() => T);

export type SelectControlConfig = BaseFormControlConfig & {
  type: 'select';
  options: ValueOrProvider<Array<Record<string, AnyValue>>>;
  optionValueKey?: string;
  optionLabelKey?: string;
};

export type FormSelectControlConfig<TRaw extends Record<string, AnyValue> = Record<string, AnyValue>> =
  BaseFormControlConfig & {
    type: 'form-select';
    options?: ValueOrProvider<TRaw[] | null>;
    optionGroups?: ValueOrProvider<Array<Record<string, AnyValue>> | null>;
    optionValueKey?: keyof TRaw;
    optionLabelKey?: keyof TRaw;
    optionValueFn?: SelectValueAccessor<TRaw>;
    optionLabelFn?: SelectLabelAccessor<TRaw>;
    groupLabelKey?: string;
    groupItemsKey?: string;
    multiple?: boolean;
    clearable?: boolean;
    clearLabel?: string;
    compareWith?: SelectCompareWithFn;
    displayWith?: SelectDisplayWithFn;
    trackOption?: SelectTrackFn<TRaw, SelectValue>;
    styleConfig?: FormSelectStyleConfig;
  };

export type DatepickerControlConfig = BaseFormControlConfig & {
  type: 'datepicker';
  datepickerMode?: 'single' | 'range';
  startPlaceholderKey?: string;
  endPlaceholderKey?: string;
  min?: Date;
  max?: Date;
  rangeEndFloor?: Date;
  showClear?: boolean;
  layout?: 'vertical' | 'inline';
};

export type FileUploadControlConfig = BaseFormControlConfig & {
  type: 'file-upload';
  description?: string;
  descriptionKey?: string;
  helperText?: string;
  helperTextKey?: string;
  accept?: string;
  multiple?: boolean;
  maxFileSize?: number;
  maxFiles?: number;
  uploadHandler?: FileUploadHandler;
  autoUpload?: boolean;
  actionLabel?: string;
  actionLabelKey?: string;
  uploadingLabel?: string;
  uploadingLabelKey?: string;
  browseLabel?: string;
  browseLabelKey?: string;
  emptyLabel?: string;
  emptyLabelKey?: string;
  retryItemLabel?: string;
  retryItemLabelKey?: string;
  retryLabel?: string;
  retryLabelKey?: string;
  doneLabel?: string;
  doneLabelKey?: string;
  statusUploadCompleteLabel?: string;
  statusUploadCompleteLabelKey?: string;
  statusFileReadyLabel?: string;
  statusFileReadyLabelKey?: string;
  statusMayNeedAttentionLabel?: string;
  statusMayNeedAttentionLabelKey?: string;
  statusUploadFailedLabel?: string;
  statusUploadFailedLabelKey?: string;
  statusFileRejectedLabel?: string;
  statusFileRejectedLabelKey?: string;
  statusUploadingLabel?: string;
  statusUploadingLabelKey?: string;
  statusReadyToUploadLabel?: string;
  statusReadyToUploadLabelKey?: string;
  statusPendingValidationLabel?: string;
  statusPendingValidationLabelKey?: string;
  fileTypeNotAllowedMessage?: string;
  fileTypeNotAllowedMessageKey?: string;
};

export type FormControlConfig =
  | InputControlConfig
  | TextareaControlConfig
  | SelectControlConfig
  | FormSelectControlConfig
  | DatepickerControlConfig
  | FileUploadControlConfig;

export type FormSectionConfig = {
  id: string;
  groupPath?: string;
  title?: string;
  titleKey?: string;
  subtitle?: string;
  subtitleKey?: string;
  ariaLabel?: string;
  ariaLabelKey?: string;
  sectionClass?: string;
  headerClass?: string;
  titleClass?: string;
  subtitleClass?: string;
  gridClass?: string;
  fieldWrapperClass?: string;
  fields: FormControlConfig[];
};
