import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  ElementRef,
  EventEmitter,
  HostListener,
  Injector,
  OnInit,
  Output,
  TemplateRef,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import {
  AbstractControl,
  ControlValueAccessor,
  NgControl,
  ReactiveFormsModule,
  ValidationErrors,
} from '@angular/forms';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { FormSelectOptionTemplateDirective } from '../../../directives/form-select-option.directive';
import { SelectValue, SelectOption, SelectOptionGroup, SelectValueAccessor, SelectLabelAccessor, SelectCompareWithFn, SelectDisplayWithFn, SelectTrackFn, FormSelectStyleConfig } from '../../../models/form-select.model';
import { AnyValue } from '../../../models/value-types.model';

@Component({
  selector: 'form-select',
  standalone: true,
  imports: [NgClass, NgTemplateOutlet, ReactiveFormsModule],
  templateUrl: './form-select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormSelectComponent<TRaw extends object = object, TValue extends SelectValue = SelectValue>
  implements ControlValueAccessor, OnInit
{
  readonly label = input<string | undefined>(undefined);
  readonly placeholder = input<string | undefined>(undefined);
  readonly helperText = input<string | undefined>(undefined);
  readonly inputId = input<string | undefined>(undefined);
  readonly hideLabel = input(false);
  readonly hideErrors = input(false);
  readonly hideHelperText = input(false);

  readonly options = input<TRaw[] | null>(null);
  readonly optionGroups = input<Array<Record<string, AnyValue>> | null>(null);

  private readonly normalizedOptionsSignal = signal<Array<SelectOption<TRaw, TValue>>>([]);
  private readonly normalizedOptionGroupsSignal = signal<Array<SelectOptionGroup<TRaw, TValue>>>([]);

  // NOTE: keep these as `string` to play nicely with Angular template type checking for generic components.
  readonly optionValueKey = input.required<string>();
  readonly optionLabelKey = input.required<string>();
  readonly optionValueFn = input<SelectValueAccessor<TRaw, TValue> | undefined>(undefined);
  readonly optionLabelFn = input<SelectLabelAccessor<TRaw> | undefined>(undefined);

  readonly groupLabelKey = input('label');
  readonly groupItemsKey = input('items');

  readonly required = input(false);
  readonly multiple = input(false);
  readonly clearable = input(false);
  readonly clearLabel = input('Clear selection');
  readonly compareWith = input<SelectCompareWithFn<TValue>>((a: TValue, b: TValue) => a === b);
  readonly displayWith = input<SelectDisplayWithFn<TValue> | undefined>(undefined);
  readonly trackOption = input<SelectTrackFn<TRaw, TValue> | undefined>(undefined);
  readonly forceShowErrors = input(false);
  readonly showDirtyErrors = input(true);

  /**
   * Style config - pass Tailwind / Bootstrap / custom classes.
   */
  readonly styleConfig = input<FormSelectStyleConfig>({});

  @ContentChild(FormSelectOptionTemplateDirective, { read: TemplateRef })
  optionTemplate?: TemplateRef<object>;

  @Output() readonly selectionChange = new EventEmitter<TValue | TValue[] | null>();
  @Output() readonly openedChange = new EventEmitter<boolean>();

  readonly internalValue = signal<TValue | TValue[] | null>(null);
  readonly isDisabled = signal(false);
  readonly isOpen = signal(false);

  readonly showLabel = computed(() => Boolean(this.label()) && !this.hideLabel());
  readonly showRequired = computed(() => this.required());
  readonly placeholderText = computed(() => this.placeholder() ?? 'Select...');
  readonly selectedDisplayText = computed(() => {
    const internalValue: TValue | TValue[] | null = this.internalValue();

    if (this.multiple()) {
      const current: TValue[] = Array.isArray(internalValue) ? internalValue : [];
      if (!current.length) return null;
      const labels: string[] = current
        .map((value) => this.resolveDisplayValue(value))
        .filter((label): label is string => label !== null);
      if (labels.length) {
        return labels.join(', ');
      }
      return `${current.length} selected`;
    }

    if (internalValue === null || internalValue === undefined) {
      return null;
    }

    if (Array.isArray(internalValue)) {
      return internalValue.length
        ? internalValue
            .map((value) => this.resolveDisplayValue(value))
            .filter((label): label is string => label !== null)
            .join(', ')
        : null;
    }

    return this.resolveDisplayValue(internalValue);
  });
  readonly hasSelectedDisplayText = computed(() => Boolean(this.selectedDisplayText()));
  readonly hasValue = computed(() => {
    const value: TValue | TValue[] | null = this.internalValue();
    if (this.multiple()) {
      return Array.isArray(value) && value.length > 0;
    }
    return value !== null && value !== undefined;
  });
  readonly showClearButton = computed(() => this.clearable() && this.hasValue());
  readonly showDropdown = computed(() => this.isOpen());
  readonly hasOptionGroups = computed(() => (this.optionGroups()?.length ?? 0) > 0);

  readonly ngControl = inject(NgControl, { optional: true, self: true });
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly injector = inject(Injector);

  onChange: (value: TValue | TValue[] | null) => void = () => {};
  onTouched: () => void = () => {};

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  ngOnInit(): void {
    effect(() => {
      this.options();
      this.optionValueKey();
      this.optionLabelKey();
      this.optionValueFn();
      this.optionLabelFn();
      this.updateNormalizedOptions();
    }, { injector: this.injector });
    effect(() => {
      this.optionGroups();
      this.groupLabelKey();
      this.groupItemsKey();
      this.optionValueKey();
      this.optionLabelKey();
      this.optionValueFn();
      this.optionLabelFn();
      this.updateNormalizedOptionGroups();
    }, { injector: this.injector });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.closeDropdown();
    }
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeDropdown();
  }

  // ControlValueAccessor
  writeValue(value: TValue | TValue[] | null): void {
    if (this.multiple()) {
      if (Array.isArray(value)) {
        this.internalValue.set([...value]);
      } else if (value == null) {
        this.internalValue.set([] as TValue[]);
      } else {
        this.internalValue.set([value] as TValue[]);
      }
      return;
    }

    this.internalValue.set(value ?? null);
  }

  registerOnChange(fn: (value: TValue | TValue[] | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);
    if (isDisabled) {
      this.closeDropdown();
    }
  }

  toggleDropdown(): void {
    if (this.isDisabled()) return;
    this.setOpenState(!this.isOpen());
  }

  private closeDropdown(): void {
    this.setOpenState(false);
  }

  // Validation helpers
  get controlInvalid(): boolean {
    const control: AbstractControl | null | undefined = this.ngControl?.control;
    if (!control || !control.invalid) {
      return false;
    }
    const dirtyState: boolean = this.showDirtyErrors() && control.dirty;
    return dirtyState || control.touched || this.forceShowErrors();
  }

  get firstErrorMessage(): string | null {
    const errors: ValidationErrors | null | undefined = this.ngControl?.control?.errors;
    if (!errors) return null;

    const key: string | undefined = Object.keys(errors)[0];
    if (!key) return null;

    if (key === 'required') return 'This field is required.';
    if (key === 'email') return 'Please enter a valid email address.';
    if (key === 'pattern') return 'Invalid format should start with +966 or 05.';

    const entry: AnyValue = (errors as Record<string, AnyValue>)[key];
    if (entry && typeof entry === 'object') {
      const message: AnyValue = (entry as { message?: AnyValue }).message;
      if (typeof message === 'string' && message.trim()) return message;
    }

    return key;
  }

  get showHelperText(): boolean {
    return Boolean(this.helperText()) && !this.controlInvalid && !this.hideHelperText();
  }

  get showErrorText(): boolean {
    return this.controlInvalid && !this.hideErrors();
  }

  get ariaInvalid(): 'true' | 'false' {
    return this.controlInvalid ? 'true' : 'false';
  }

  get ariaHaspopup(): 'listbox' {
    return 'listbox';
  }

  get hasOptionTemplate(): boolean {
    return Boolean(this.optionTemplate);
  }

  // Normalized data
  get normalizedOptions(): Array<SelectOption<TRaw, TValue>> {
    return this.normalizedOptionsSignal();
  }

  get normalizedOptionGroups(): Array<SelectOptionGroup<TRaw, TValue>> {
    return this.normalizedOptionGroupsSignal();
  }

  handleOptionSelection(option: SelectOption<TRaw, TValue>): void {
    if (this.isDisabled() || option.disabled) return;

    if (this.multiple()) {
      this.toggleMultiOption(option.value);
      return;
    }

    this.setSingleValue(option.value);
    this.closeDropdown();
  }

  clearSelection(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    if (this.isDisabled() || !this.hasValue()) return;

    if (this.multiple()) {
      this.internalValue.set([]);
      this.onChange([]);
      this.emitSelectionChange();
    } else {
      this.internalValue.set(null);
      this.onChange(null);
      this.emitSelectionChange();
    }

    this.onTouched();
  }

  trackByOption = (index: number, option: SelectOption<TRaw, TValue>): string | number => {
    if (this.trackOption()) {
      return this.trackOption()!(index, option);
    }
    if (option.value !== undefined && option.value !== null) {
      return typeof option.value === 'string' || typeof option.value === 'number'
        ? option.value
        : option.label;
    }
    return option.label ?? index;
  };

  trackByGroup(index: number, group: SelectOptionGroup<TRaw, TValue>): string | number {
    return group.label ?? index;
  }

  getOptionClasses(option: SelectOption<TRaw, TValue>): string {
    const classes: (string | undefined)[] = [this.styleConfig().optionClass];
    if (this.isSelected(option.value)) {
      classes.push(this.styleConfig().optionSelectedClass ?? 'bg-blue-50 text-blue-700');
    }
    if (option.disabled) {
      classes.push('opacity-60 cursor-not-allowed');
    }

    return classes.filter(Boolean).join(' ');
  }

  isSelected(value: TValue): boolean {
    const internalValue: TValue | TValue[] | null = this.internalValue();
    if (this.multiple() && Array.isArray(internalValue)) {
      return internalValue.some((val: TValue) => this.compareWith()(val, value));
    }

    if (internalValue === null || internalValue === undefined) {
      return false;
    }
    if (Array.isArray(internalValue)) {
      return internalValue.some((val: TValue) => this.compareWith()(val, value));
    }
    return this.compareWith()(internalValue, value);
  }

  private setSingleValue(value: TValue): void {
    this.internalValue.set(value);
    this.onChange(value);
    this.emitSelectionChange();
    this.onTouched();
  }

  private toggleMultiOption(value: TValue): void {
    const current: TValue[] = this.getCurrentMultiValue();
    const index: number = current.findIndex((item) => this.compareWith()(item, value));

    if (index > -1) {
      current.splice(index, 1);
    } else {
      current.push(value);
    }

    this.internalValue.set(current);
    this.onChange(current);
    this.emitSelectionChange();
    this.onTouched();
  }

  private getCurrentMultiValue(): TValue[] {
    const value: TValue | TValue[] | null = this.internalValue();
    return Array.isArray(value) ? [...value] : [];
  }

  private findLabelForValue(value: TValue): string | null {
    return this.findOptionForValue(value)?.label ?? null;
  }

  private get flattenedOptions(): Array<SelectOption<TRaw, TValue>> {
    if (this.optionGroups()?.length) {
      return this.normalizedOptionGroups.flatMap((group) => group.options);
    }
    return this.normalizedOptions;
  }

  private setOpenState(state: boolean): void {
    if (this.isOpen() === state) return;
    this.isOpen.set(state);
    this.openedChange.emit(state);
    if (!state) {
      this.onTouched();
    }
  }

  private resolveOptionValue(raw: TRaw): TValue {
    if (this.optionValueFn()) {
      return this.optionValueFn()!(raw);
    }
    const record: Record<string, AnyValue> = raw as Record<string, AnyValue>;
    return record[this.optionValueKey()] as TValue;
  }

  private resolveOptionLabel(raw: TRaw): string {
    if (this.optionLabelFn()) {
      return this.optionLabelFn()!(raw);
    }
    const record: Record<string, AnyValue> = raw as Record<string, AnyValue>;
    return String(record[this.optionLabelKey()] ?? '');
  }

  private resolveDisplayValue(value: TValue): string | null {
    if (value === null || value === undefined) {
      return null;
    }
    if (this.displayWith()) {
      return this.displayWith()!(value);
    }
    const label: string | null = this.findLabelForValue(value);
    if (label !== null && label !== undefined) {
      return label;
    }
    return typeof value === 'string' ? value : String(value);
  }

  private findOptionForValue(value: TValue): SelectOption<TRaw, TValue> | undefined {
    return this.flattenedOptions.find((opt) => this.compareWith()(opt.value, value));
  }

  private emitSelectionChange(): void {
    const internalValue: TValue | TValue[] | null = this.internalValue();
    const payload: TValue[] | NonNullable<TValue> | null = this.multiple()
      ? Array.isArray(internalValue)
        ? [...internalValue]
        : ([] as TValue[])
      : (internalValue ?? null);
    this.selectionChange.emit(payload);
  }

  private updateNormalizedOptions(): void {
    const source: TRaw[] = this.options() ?? [];
    this.normalizedOptionsSignal.set(source.map((raw) => this.createOption(raw)));
  }

  private updateNormalizedOptionGroups(): void {
    const groups: Record<string, AnyValue>[] = this.optionGroups() ?? [];
    this.normalizedOptionGroupsSignal.set(
      groups.map((groupRaw: Record<string, AnyValue>) => {
        const label: AnyValue = groupRaw[this.groupLabelKey()] ?? '';
        const itemsValue: AnyValue = groupRaw[this.groupItemsKey()] ?? [];
        const items: TRaw[] = Array.isArray(itemsValue) ? (itemsValue as TRaw[]) : [];
        const disabled: boolean = groupRaw['disabled'] === true;

        return {
          label: String(label),
          disabled,
          options: items.map((raw) => this.createOption(raw)),
        };
      })
    );
  }

  private createOption(raw: TRaw): SelectOption<TRaw, TValue> {
    const maybeDisabled: TRaw & { disabled?: AnyValue } = raw as TRaw & { disabled?: AnyValue };
    const disabled: boolean = maybeDisabled.disabled === true;

    return {
      raw,
      value: this.resolveOptionValue(raw),
      label: this.resolveOptionLabel(raw),
      disabled,
    };
  }
}
