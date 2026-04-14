import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { ControlValueAccessor, NgControl } from '@angular/forms';
import { ControlType, InputType } from './form-input.model';

export type { ControlType, InputType } from './form-input.model';
@Component({
  selector: 'form-input',
  standalone: true,
  template: `
    @if (controlType === 'textarea') {
      <textarea
        [id]="inputId"
        [rows]="rows"
        [class]="className"
        [placeholder]="placeholder"
        [autocomplete]="autocomplete"
        [readonly]="readonly"
        [disabled]="effectiveDisabled"
        [value]="rawValue"
        (input)="handleInput($event)"
        (blur)="handleBlur()"
      ></textarea>
    } @else {
      <input
        [id]="inputId"
        [type]="inputType"
        [class]="className"
        [placeholder]="placeholder"
        [autocomplete]="autocomplete"
        [readonly]="readonly"
        [disabled]="effectiveDisabled"
        [value]="rawValue"
        (input)="handleInput($event)"
        (blur)="handleBlur()"
      />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormInputComponent implements ControlValueAccessor {
  @Input() controlType: ControlType = 'input';
  @Input() inputType: InputType = 'text';
  @Input() inputId = '';
  @Input() className = '';
  @Input() placeholder = '';
  @Input() autocomplete = 'off';
  @Input() rows = 3;
  @Input() readonly = false;
  @Input() disabled = false;

  rawValue = '';
  isDisabled = false;

  private onChange: (value: string | number | null) => void = () => {};
  private onTouched: () => void = () => {};

  readonly ngControl: NgControl | null = inject(NgControl, { optional: true, self: true });

  constructor() {
    if (this.ngControl) {
      this.ngControl.valueAccessor = this;
    }
  }

  writeValue(value: string | number | null): void {
    if (value === null || value === undefined) {
      this.rawValue = '';
      return;
    }
    this.rawValue = String(value);
  }

  registerOnChange(fn: (value: string | number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled = isDisabled;
  }

  get effectiveDisabled(): boolean {
    return this.isDisabled || this.disabled;
  }

  handleInput(event: Event): void {
    const target: HTMLInputElement | HTMLTextAreaElement | null = event.target as
      | HTMLInputElement
      | HTMLTextAreaElement
      | null;
    if (!target) return;

    this.rawValue = target.value;

    if (
      this.controlType === 'input' &&
      this.inputType === 'number' &&
      target instanceof HTMLInputElement
    ) {
      const num: number = target.valueAsNumber;
      this.onChange(Number.isFinite(num) ? num : null);
      return;
    }

    this.onChange(this.rawValue);
  }

  handleBlur(): void {
    this.onTouched();
  }
}
