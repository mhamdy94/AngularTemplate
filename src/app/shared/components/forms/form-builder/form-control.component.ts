import {
  ChangeDetectionStrategy,
  Component,
  Injector,
  OnInit,
  computed,
  effect,
  inject,
  input,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgClass } from '@angular/common';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { merge, of, startWith, switchMap } from 'rxjs';

import {
  BaseFormControlConfig,
  FormControlConfig,
  FormMode,
  FormSelectControlConfig,
  SelectControlConfig,
} from '../../../models/form-builder.models';
import { FormFieldComponent } from '../form-field/form-field.component';
import { FormInputComponent } from '../form-input/form-input.component';
import { InputType } from '../form-input/form-input.model';
import { FormSelectComponent } from '../select/form-select.component';
import { FileUploadHandler } from '../../../models/file-upload.model';
import { AnyValue } from '../../../models/value-types.model';
import { AppDatepickerComponent } from '../../datepicker/datepicker.component';
import { DatepickerMode } from '../../datepicker/datepicker.model';
import { FileUploadComponent } from '../../upload/upload.component';

@Component({
  selector: 'form-control, form-controller',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    NgClass,
    TranslateModule,
    FormFieldComponent,
    FormInputComponent,
    FormSelectComponent,
    AppDatepickerComponent,
    FileUploadComponent,
  ],
  templateUrl: './form-control.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormControlComponent implements OnInit {
  readonly field = input.required<FormControlConfig>();
  readonly form = input.required<FormGroup>();
  readonly mode = input<FormMode>('create');
  readonly showErrors = input<((control: AbstractControl | null) => boolean) | undefined>(
    undefined,
  );

  private readonly translate: TranslateService = inject(TranslateService);
  private readonly langChange = toSignal(
    merge(this.translate.onLangChange, this.translate.onTranslationChange).pipe(startWith(null)),
  );
  private readonly injector: Injector = inject(Injector);

  readonly control = computed(() => this.form().get(this.field().name));
  private readonly control$ = toObservable(this.control);
  readonly controlValue = toSignal(
    this.control$.pipe(
      switchMap((control) =>
        control ? control.valueChanges.pipe(startWith(control.value)) : of(null),
      ),
    ),
    { initialValue: null },
  );

  readonly isViewMode = computed(() => this.mode() === 'view');
  readonly resolvedInputId = computed(() => this.field().inputId ?? this.field().name);

  readonly viewClassName = computed(
    () => this.field().viewClassName ?? this.field().className ?? '',
  );

  readonly isDisabled = computed(() => this.isViewMode() || this.field().disabled === true);
  readonly isReadOnly = computed(() => this.isViewMode() || this.field().readOnly === true);

  readonly resolvedShowErrors = computed(() => {
    if (this.isViewMode()) return false;
    const fn: ((control: AbstractControl | null) => boolean) | undefined = this.showErrors();
    return typeof fn === 'function' ? fn(this.control()) : false;
  });

  readonly baseLabel = computed(() => {
    const base: BaseFormControlConfig = this.asBase(this.field());
    return this.resolveText(base.labelKey, base.label ?? '', '');
  });

  readonly baseHint = computed(() => {
    const base: BaseFormControlConfig = this.asBase(this.field());
    return this.resolveText(base.hintKey, base.hint ?? '', '');
  });

  readonly basePlaceholder = computed(() => {
    const base: BaseFormControlConfig = this.asBase(this.field());
    return this.resolveText(base.placeholderKey, base.placeholder ?? '', '');
  });

  readonly baseRequired = computed(() => this.asBase(this.field()).required ?? false);

  readonly fieldName = computed(() => this.field().name);
  readonly fieldClassName = computed(() => this.field().className ?? '');

  readonly inputType = computed(() =>
    this.asInputType(this.readFieldProp<string>('inputType', 'text')),
  );
  readonly inputAutocomplete = computed(() => this.readFieldProp<string>('autocomplete', 'off'));
  readonly textareaRows = computed(() => this.readFieldProp<number>('rows', 3));

  readonly selectOptions = computed(() => {
    const field: FormControlConfig = this.field();
    if (field.type !== 'select') return [];
    return this.resolveOptions(field.options) ?? [];
  });

  readonly selectOptionValueKey = computed(() => {
    const field: FormControlConfig = this.field();
    return field.type === 'select' ? (field.optionValueKey ?? 'value') : 'value';
  });

  readonly selectOptionLabelKey = computed(() => {
    const field: FormControlConfig = this.field();
    return field.type === 'select' ? (field.optionLabelKey ?? 'label') : 'label';
  });

  readonly formSelectOptions = computed(() => {
    const field: FormControlConfig = this.field();
    if (field.type !== 'form-select') return null;
    return this.resolveOptions(field.options);
  });

  readonly formSelectOptionGroups = computed(() => {
    const field: FormControlConfig = this.field();
    if (field.type !== 'form-select') return null;
    return this.resolveOptions(field.optionGroups);
  });

  readonly formSelectOptionValueKey = computed(() => {
    const field: FormControlConfig = this.field();
    return field.type === 'form-select' ? (field.optionValueKey ?? 'value') : 'value';
  });

  readonly formSelectOptionLabelKey = computed(() => {
    const field: FormControlConfig = this.field();
    return field.type === 'form-select' ? (field.optionLabelKey ?? 'label') : 'label';
  });

  readonly formSelectOptionValueFn = computed(() => {
    const field: FormControlConfig = this.field();
    return field.type === 'form-select' ? field.optionValueFn : undefined;
  });

  readonly formSelectOptionLabelFn = computed(() => {
    const field: FormControlConfig = this.field();
    return field.type === 'form-select' ? field.optionLabelFn : undefined;
  });

  readonly formSelectGroupLabelKey = computed(() => {
    const field: FormControlConfig = this.field();
    return field.type === 'form-select' ? (field.groupLabelKey ?? 'label') : 'label';
  });

  readonly formSelectGroupItemsKey = computed(() => {
    const field: FormControlConfig = this.field();
    return field.type === 'form-select' ? (field.groupItemsKey ?? 'items') : 'items';
  });

  readonly formSelectMultiple = computed(() => {
    const field: FormControlConfig = this.field();
    return field.type === 'form-select' ? (field.multiple ?? false) : false;
  });

  readonly formSelectClearable = computed(() => {
    const field: FormControlConfig = this.field();
    return field.type === 'form-select' ? (field.clearable ?? false) : false;
  });

  readonly formSelectClearLabel = computed(() => {
    const field: FormControlConfig = this.field();
    return field.type === 'form-select'
      ? (field.clearLabel ?? 'Clear selection')
      : 'Clear selection';
  });

  readonly formSelectCompareWith = computed(() => {
    const field: FormControlConfig = this.field();
    if (field.type !== 'form-select') return (a: AnyValue, b: AnyValue) => a === b;
    return field.compareWith ?? ((a: AnyValue, b: AnyValue) => a === b);
  });

  readonly formSelectDisplayWith = computed(() => {
    const field: FormControlConfig = this.field();
    return field.type === 'form-select' ? field.displayWith : undefined;
  });

  readonly formSelectTrackOption = computed(() => {
    const field: FormControlConfig = this.field();
    return field.type === 'form-select' ? field.trackOption : undefined;
  });

  readonly formSelectStyleConfig = computed(() => {
    const field: FormControlConfig = this.field();
    return field.type === 'form-select' ? (field.styleConfig ?? {}) : {};
  });

  readonly datepickerMode = computed<DatepickerMode>(() =>
    this.asDatepickerMode(this.readFieldProp<string>('datepickerMode', 'single')),
  );

  readonly datepickerMin = computed<Date | undefined>(() =>
    this.asDate(this.readFieldProp('min', undefined)),
  );
  readonly datepickerMax = computed<Date | undefined>(() =>
    this.asDate(this.readFieldProp('max', undefined)),
  );

  readonly datepickerRangeEndFloor = computed<Date | undefined>(() =>
    this.asDate(this.readFieldProp('rangeEndFloor', undefined)),
  );

  readonly datepickerShowClear = computed(() => this.readFieldProp<boolean>('showClear', true));

  readonly datepickerLayout = computed<'vertical' | 'inline'>(() =>
    this.asDatepickerLayout(this.readFieldProp<string>('layout', 'vertical')),
  );

  readonly startPlaceholder = computed(() => {
    const key: string = this.readFieldProp<string>('startPlaceholderKey', '');
    const text: string = this.readFieldProp<string>('startPlaceholder', '');
    return this.resolveText(key || undefined, text || undefined, '');
  });

  readonly endPlaceholder = computed(() => {
    const key: string = this.readFieldProp<string>('endPlaceholderKey', '');
    const text: string = this.readFieldProp<string>('endPlaceholder', '');
    return this.resolveText(key || undefined, text || undefined, '');
  });

  readonly resolvedStartPlaceholder = computed(() => this.startPlaceholder() || 'Start date');
  readonly resolvedEndPlaceholder = computed(() => this.endPlaceholder() || 'End date');

  // ---- upload props ----
  readonly uploadLabel = computed(() => {
    const base: BaseFormControlConfig = this.asBase(this.field());
    return this.resolveText(base.labelKey, base.label ?? '', '');
  });

  readonly uploadDescription = computed(() => {
    const key: string = this.readFieldProp<string>('descriptionKey', '');
    const text: string = this.readFieldProp<string>('description', '');
    return this.resolveText(key || undefined, text || undefined, '');
  });

  readonly uploadHelperText = computed(() => {
    const key: string = this.readFieldProp<string>('helperTextKey', '');
    const text: string = this.readFieldProp<string>('helperText', '');
    return this.resolveText(key || undefined, text || undefined, '');
  });

  readonly resolvedUploadLabel = computed(() => this.uploadLabel() || 'Upload Files');
  readonly resolvedUploadDescription = computed(
    () => this.uploadDescription() || 'Drag and drop files here to upload or click Browse Files.',
  );
  readonly resolvedUploadHelperText = computed(
    () =>
      this.uploadHelperText() ||
      'Maximum file size allowed is 4MB; supported formats include .jpg, .jpeg, .png, .pdf.',
  );

  readonly uploadAccept = computed<string | undefined>(() =>
    this.asStringOrUndefined(this.readFieldProp('accept', undefined)),
  );
  readonly uploadMultiple = computed(() => this.readFieldProp<boolean>('multiple', true));
  readonly uploadMaxFileSize = computed<number>(
    () => this.asNumberOrUndefined(this.readFieldProp('maxFileSize', undefined)) ?? 4 * 1024 * 1024,
  );
  readonly uploadMaxFiles = computed<number | undefined>(() =>
    this.asNumberOrUndefined(this.readFieldProp('maxFiles', undefined)),
  );

  readonly uploadHandler = computed<FileUploadHandler | undefined>(() =>
    this.readFieldProp<FileUploadHandler | undefined>('uploadHandler', undefined),
  );

  readonly uploadAuto = computed<boolean>(() => this.readFieldProp<boolean>('autoUpload', false));

  readonly uploadActionLabel = computed<string>(() => {
    const key: string = this.readFieldProp<string>('actionLabelKey', '');
    const text: string = this.readFieldProp<string>('actionLabel', '');
    return this.resolveText(key || undefined, text || undefined, 'Upload Files');
  });

  readonly uploadUploadingLabel = computed<string>(() => {
    const key: string = this.readFieldProp<string>('uploadingLabelKey', '');
    const text: string = this.readFieldProp<string>('uploadingLabel', '');
    return this.resolveText(key || undefined, text || undefined, 'Uploading...');
  });

  readonly uploadBrowseLabel = computed<string>(() => {
    const key: string = this.readFieldProp<string>('browseLabelKey', '');
    const text: string = this.readFieldProp<string>('browseLabel', '');
    return this.resolveText(key || undefined, text || undefined, 'Browse Files');
  });

  readonly uploadEmptyLabel = computed<string>(() => {
    const key: string = this.readFieldProp<string>('emptyLabelKey', '');
    const text: string = this.readFieldProp<string>('emptyLabel', '');
    return this.resolveText(key || undefined, text || undefined, 'No files selected yet.');
  });

  readonly uploadRetryItemLabel = computed<string>(() => {
    const key: string = this.readFieldProp<string>('retryItemLabelKey', '');
    const text: string = this.readFieldProp<string>('retryItemLabel', '');
    return this.resolveText(key || undefined, text || undefined, 'Retry');
  });

  readonly uploadRetryLabel = computed<string>(() => {
    const key: string = this.readFieldProp<string>('retryLabelKey', '');
    const text: string = this.readFieldProp<string>('retryLabel', '');
    return this.resolveText(key || undefined, text || undefined, 'Retry Failed Uploads');
  });

  readonly uploadDoneLabel = computed<string>(() => {
    const key: string = this.readFieldProp<string>('doneLabelKey', '');
    const text: string = this.readFieldProp<string>('doneLabel', '');
    return this.resolveText(key || undefined, text || undefined, 'All Files Uploaded');
  });

  readonly uploadStatusUploadCompleteLabel = computed<string>(() => {
    const key: string = this.readFieldProp<string>('statusUploadCompleteLabelKey', '');
    const text: string = this.readFieldProp<string>('statusUploadCompleteLabel', '');
    return this.resolveText(key || undefined, text || undefined, 'Upload complete');
  });

  readonly uploadStatusFileReadyLabel = computed<string>(() => {
    const key: string = this.readFieldProp<string>('statusFileReadyLabelKey', '');
    const text: string = this.readFieldProp<string>('statusFileReadyLabel', '');
    return this.resolveText(key || undefined, text || undefined, 'File ready for upload');
  });

  readonly uploadStatusMayNeedAttentionLabel = computed<string>(() => {
    const key: string = this.readFieldProp<string>('statusMayNeedAttentionLabelKey', '');
    const text: string = this.readFieldProp<string>('statusMayNeedAttentionLabel', '');
    return this.resolveText(key || undefined, text || undefined, 'File may need attention');
  });

  readonly uploadStatusUploadFailedLabel = computed<string>(() => {
    const key: string = this.readFieldProp<string>('statusUploadFailedLabelKey', '');
    const text: string = this.readFieldProp<string>('statusUploadFailedLabel', '');
    return this.resolveText(key || undefined, text || undefined, 'Upload failed');
  });

  readonly uploadStatusFileRejectedLabel = computed<string>(() => {
    const key: string = this.readFieldProp<string>('statusFileRejectedLabelKey', '');
    const text: string = this.readFieldProp<string>('statusFileRejectedLabel', '');
    return this.resolveText(key || undefined, text || undefined, 'File rejected');
  });

  readonly uploadStatusUploadingLabel = computed<string>(() => {
    const key: string = this.readFieldProp<string>('statusUploadingLabelKey', '');
    const text: string = this.readFieldProp<string>('statusUploadingLabel', '');
    return this.resolveText(key || undefined, text || undefined, 'Uploading file');
  });

  readonly uploadStatusReadyToUploadLabel = computed<string>(() => {
    const key: string = this.readFieldProp<string>('statusReadyToUploadLabelKey', '');
    const text: string = this.readFieldProp<string>('statusReadyToUploadLabel', '');
    return this.resolveText(key || undefined, text || undefined, 'Ready to upload');
  });

  readonly uploadStatusPendingValidationLabel = computed<string>(() => {
    const key: string = this.readFieldProp<string>('statusPendingValidationLabelKey', '');
    const text: string = this.readFieldProp<string>('statusPendingValidationLabel', '');
    return this.resolveText(key || undefined, text || undefined, 'Pending validation');
  });

  readonly uploadFileTypeNotAllowedMessage = computed<string>(() => {
    const key: string = this.readFieldProp<string>('fileTypeNotAllowedMessageKey', '');
    const text: string = this.readFieldProp<string>('fileTypeNotAllowedMessage', '');
    return this.resolveText(key || undefined, text || undefined, 'File type is not allowed.');
  });

  ngOnInit(): void {
    effect(
      () => {
        this.field();
        this.form();
        this.syncControlDisabled();
      },
      { injector: this.injector },
    );
  }

  resolveViewValue(field: FormControlConfig, value: AnyValue, fallback: string): string {
    const custom: string | null = field.viewValue ? field.viewValue(value) : null;
    if (custom) return custom;

    switch (field.type) {
      case 'select':
      case 'form-select': {
        const label: string | null = this.resolveSelectLabel(field, value);
        if (label) return label;
        break;
      }
      case 'datepicker': {
        const label: string | null = this.resolveDateValue(value);
        if (label) return label;
        break;
      }
      case 'file-upload': {
        const label: string | null = this.resolveFileUploadLabel(value);
        if (label) return label;
        break;
      }
      default: {
        if (value === null || value === undefined || value === '') break;
        return String(value);
      }
    }

    return fallback || '-';
  }

  asBase(field: FormControlConfig): BaseFormControlConfig {
    return field as BaseFormControlConfig;
  }

  trackSelectOption(
    index: number,
    option: Record<string, AnyValue>,
    field: FormControlConfig,
  ): string | number {
    if (field.type !== 'select') return index;
    const key: string = field.optionValueKey ?? 'value';
    const value: AnyValue = option[key];
    return typeof value === 'string' || typeof value === 'number' ? value : index;
  }

  private resolveText(key: string | undefined, text: string | undefined, fallback: string): string {
    this.langChange();
    if (key) return this.translate.instant(key);
    return text ?? fallback;
  }

  private asInputType(value: string): InputType {
    const allowed: readonly InputType[] = [
      'text',
      'email',
      'password',
      'tel',
      'number',
      'search',
      'url',
      'date',
    ];
    return (allowed as readonly string[]).includes(value) ? (value as InputType) : 'text';
  }

  private asDatepickerMode(value: string): DatepickerMode {
    return value === 'range' ? 'range' : 'single';
  }

  private asDatepickerLayout(value: string): 'vertical' | 'inline' {
    return value === 'inline' ? 'inline' : 'vertical';
  }

  private asDate(value: AnyValue): Date | undefined {
    return value instanceof Date ? value : undefined;
  }

  private asStringOrUndefined(value: AnyValue): string | undefined {
    return typeof value === 'string' ? value : undefined;
  }

  private asNumberOrUndefined(value: AnyValue): number | undefined {
    return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
  }

  private readFieldProp<T>(prop: string, fallback: T): T {
    const field: Record<string, AnyValue> = this.field() as Record<string, AnyValue>;
    const value: AnyValue = field[prop];
    return value === undefined || value === null ? fallback : (value as T);
  }

  private resolveOptions<T>(source: T | (() => T) | undefined): T | null {
    if (!source) return null;
    return typeof source === 'function' ? (source as () => T)() : source;
  }

  private resolveSelectLabel(field: FormControlConfig, value: AnyValue): string | null {
    if (value === null || value === undefined) return null;

    const opts: Array<Record<string, AnyValue>> = this.resolveSelectOptions(field);
    if (!opts.length) return null;

    const compare: (a: AnyValue, b: AnyValue) => boolean =
      field.type === 'form-select' && field.compareWith
        ? (a: AnyValue, b: AnyValue) => field.compareWith!(a as never, b as never)
        : (a: AnyValue, b: AnyValue) => a === b;

    if (Array.isArray(value)) {
      const labels: string[] = value
        .map((v) =>
          this.findOptionLabel(
            field as SelectControlConfig | FormSelectControlConfig,
            opts,
            v,
            compare,
          ),
        )
        .filter((label): label is string => !!label);
      return labels.length ? labels.join(', ') : null;
    }

    return this.findOptionLabel(
      field as SelectControlConfig | FormSelectControlConfig,
      opts,
      value,
      compare,
    );
  }

  private resolveSelectOptions(field: FormControlConfig): Array<Record<string, AnyValue>> {
    if (field.type !== 'select' && field.type !== 'form-select') return [];

    if (field.type === 'select') {
      return this.resolveOptions(field.options) ?? [];
    }

    const selectField: FormSelectControlConfig = field as FormSelectControlConfig;
    const options: Array<Record<string, AnyValue>> =
      (this.resolveOptions(selectField.options) as Array<Record<string, AnyValue>> | null) ?? [];
    const groups: Array<Record<string, AnyValue>> =
      (this.resolveOptions(selectField.optionGroups) as Array<Record<string, AnyValue>> | null) ??
      [];

    if (!groups.length) return options;

    const groupItemsKey: string = selectField.groupItemsKey ?? 'items';
    return groups.flatMap((group) => {
      const items: AnyValue = group[groupItemsKey];
      return Array.isArray(items) ? (items as Array<Record<string, AnyValue>>) : [];
    });
  }

  private findOptionLabel(
    field: SelectControlConfig | FormSelectControlConfig,
    options: Array<Record<string, AnyValue>>,
    value: AnyValue,
    compare: (a: AnyValue, b: AnyValue) => boolean,
  ): string | null {
    const valueKey: string = this.resolveOptionValueKey(field);
    const labelKey: string = this.resolveOptionLabelKey(field);

    let option: Record<string, AnyValue> | undefined;

    if (field.type === 'form-select') {
      const selectField: FormSelectControlConfig = field as FormSelectControlConfig;
      option = options.find((opt) => {
        const optValue: AnyValue = selectField.optionValueFn
          ? selectField.optionValueFn(opt)
          : opt[valueKey];
        return compare(optValue, value);
      });

      if (option && selectField.optionLabelFn) return selectField.optionLabelFn(option);
    } else {
      option = options.find((opt) => compare(opt[valueKey], value));
    }

    if (!option) return null;
    const label: AnyValue = option[labelKey];
    return label !== null && label !== undefined ? String(label) : null;
  }

  private resolveOptionValueKey(field: SelectControlConfig | FormSelectControlConfig): string {
    if ('optionValueKey' in field && field.optionValueKey) return String(field.optionValueKey);
    return 'value';
  }

  private resolveOptionLabelKey(field: SelectControlConfig | FormSelectControlConfig): string {
    if ('optionLabelKey' in field && field.optionLabelKey) return String(field.optionLabelKey);
    return 'label';
  }

  private resolveDateValue(value: AnyValue): string | null {
    if (!value) return null;
    if (value instanceof Date) return this.formatDate(value);

    if (typeof value === 'object' && ('start' in value || 'end' in value)) {
      const range: { start?: Date | null; end?: Date | null } = value as {
        start?: Date | null;
        end?: Date | null;
      };
      const start: string = range.start ? this.formatDate(range.start) : '';
      const end: string = range.end ? this.formatDate(range.end) : '';
      if (!start && !end) return null;
      if (start && end) return `${start} - ${end}`;
      return start || end;
    }

    return String(value);
  }

  private formatDate(date: Date): string {
    const year: number = date.getFullYear();
    const month: string = `${date.getMonth() + 1}`.padStart(2, '0');
    const day: string = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private resolveFileUploadLabel(value: AnyValue): string | null {
    if (!Array.isArray(value)) return null;
    const names: string[] = value
      .map((item) => this.resolveFileName(item))
      .filter((name): name is string => !!name);
    return names.length ? names.join(', ') : null;
  }

  private resolveFileName(item: AnyValue): string | null {
    if (!item || typeof item !== 'object') return null;
    const candidate: { file?: File; name?: string; originalFileName?: string } = item as {
      file?: File;
      name?: string;
      originalFileName?: string;
    };
    if (candidate.file?.name) return candidate.file.name;
    if (candidate.originalFileName) return candidate.originalFileName;
    if (candidate.name) return candidate.name;
    return null;
  }

  private syncControlDisabled(): void {
    const control: AbstractControl | null | undefined = this.control();
    if (!control) return;

    // View mode always disables
    if (this.isViewMode()) {
      if (!control.disabled) control.disable({ emitEvent: false });
      return;
    }

    if (this.field().disabled === true) {
      if (!control.disabled) control.disable({ emitEvent: false });
      return;
    }

    if (this.field().disabled === false && control.disabled) {
      control.enable({ emitEvent: false });
    }
  }
}

export { FormControlComponent as FormControllerComponent };
export { FormControlComponent as FormControllComponent };
