import { ChangeDetectionStrategy, Component, forwardRef, Input } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DateRange } from '../../models/date-range.model';

import { DatepickerMode } from './datepicker.model';

export type { DatepickerMode } from './datepicker.model';
@Component({
  selector: 'datepicker',
  standalone: true,
  templateUrl: './datepicker.component.html',
  styleUrls: ['./datepicker.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AppDatepickerComponent),
      multi: true,
    },
  ],
})
export class AppDatepickerComponent implements ControlValueAccessor {
  @Input() mode: DatepickerMode = 'single';
  @Input() label?: string;
  @Input() placeholder = 'Select date';
  @Input() startPlaceholder = 'Start date';
  @Input() endPlaceholder = 'End date';
  @Input() min: Date | undefined;
  @Input() max: Date | undefined;
  @Input() rangeEndFloor: Date | undefined;
  @Input() required = false;
  @Input() disabled = false;
  @Input() showClear = true;
  @Input() layout: 'vertical' | 'inline' = 'vertical';
  value: Date | DateRange | null = null;
  singleValueStr = '';
  startValueStr = '';
  endValueStr = '';
  private onChange: (value: Date | DateRange | null) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(obj: Date | DateRange | null): void {
    this.value = obj;
    this.syncInternalStrings();
  }

  registerOnChange(fn: (value: Date | DateRange | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  // ----- UI events -----

  handleBlur(): void {
    this.onTouched();
  }

  onClearClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();

    if (this.mode === 'single') {
      this.value = null;
      this.singleValueStr = '';
    } else {
      this.value = { start: null, end: null };
      this.startValueStr = '';
      this.endValueStr = '';
    }

    this.onChange(this.value);
    this.onTouched();
  }

  onSingleInputChange(event: Event): void {
    const valueStr: string = this.readValue(event);
    this.singleValueStr = valueStr;
    const date: Date | null = valueStr ? this.parseInputDate(valueStr) : null;
    this.value = date;
    this.onChange(date);
  }

  onRangeStartChange(event: Event): void {
    const valueStr: string = this.readValue(event);
    this.startValueStr = valueStr;
    const currentRange: DateRange = this.ensureRange(this.value);

    const start: Date | null = valueStr ? this.parseInputDate(valueStr) : null;
    let end: Date | null = currentRange.end;

    const floor: Date | null = this.resolveRangeEndFloor(start);
    if (end && floor && end < floor) {
      end = floor;
      this.endValueStr = this.formatInputDate(end);
    }

    const updated: DateRange = { start, end };
    this.value = updated;
    this.onChange(updated);
  }

  onRangeEndChange(event: Event): void {
    const valueStr: string = this.readValue(event);
    this.endValueStr = valueStr;
    const currentRange: DateRange = this.ensureRange(this.value);

    let start: Date | null = currentRange.start;
    const end: Date | null = valueStr ? this.parseInputDate(valueStr) : null;

    let alignedEnd: Date | null = end;
    const floor: Date | null = this.resolveRangeEndFloor(start);
    if (alignedEnd && floor && alignedEnd < floor) {
      alignedEnd = floor;
      this.endValueStr = this.formatInputDate(alignedEnd);
    }

    const updated: DateRange = { start, end: alignedEnd };
    this.value = updated;
    this.onChange(updated);
  }

  // ----- Helpers -----

  private readValue(event: Event): string {
    const target: HTMLInputElement | null = event.target as HTMLInputElement | null;
    return target?.value ?? '';
  }

  private ensureRange(value: Date | DateRange | null): DateRange {
    if (!value) {
      return { start: null, end: null };
    }
    if ('start' in value || 'end' in value) {
      const range: DateRange = value as DateRange;
      return {
        start: range.start ?? null,
        end: range.end ?? null,
      };
    }

    return { start: value, end: null };
  }

  private syncInternalStrings(): void {
    if (this.mode === 'single') {
      const date: Date | null = this.value instanceof Date ? this.value : null;
      this.singleValueStr = date ? this.formatInputDate(date) : '';
    } else {
      const range: DateRange = this.ensureRange(this.value);
      this.startValueStr = range.start ? this.formatInputDate(range.start) : '';
      this.endValueStr = range.end ? this.formatInputDate(range.end) : '';
    }
  }

  formatInputDate(date: Date): string {
    if (!date) return '';
    const year: number = date.getFullYear();
    const month: string = `${date.getMonth() + 1}`.padStart(2, '0');
    const day: string = `${date.getDate()}`.padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  parseInputDate(value: string): Date {
    const [yearStr, monthStr, dayStr]: string[] = value.split('-');
    const year: number = Number(yearStr);
    const month: number = Number(monthStr);
    const day: number = Number(dayStr);

    return new Date(year, month - 1, day);
  }

  get minStr(): string | null {
    return this.min ? this.formatInputDate(this.min) : null;
  }

  get maxStr(): string | null {
    return this.max ? this.formatInputDate(this.max) : null;
  }

  get isInlineLayout(): boolean {
    return this.layout === 'inline';
  }

  get showLabel(): boolean {
    return !!this.label;
  }

  get showRequired(): boolean {
    return this.required;
  }

  get isSingleMode(): boolean {
    return this.mode === 'single';
  }

  get isRangeMode(): boolean {
    return this.mode === 'range';
  }

  get showClearButton(): boolean {
    if (!this.showClear || this.disabled) return false;

    if (this.mode === 'single') {
      return !!this.singleValueStr;
    }

    return !!this.startValueStr || !!this.endValueStr;
  }

  get rangeEndMin(): string | null {
    const floor: Date | null = this.resolveRangeEndFloor();
    return floor ? this.formatInputDate(floor) : null;
  }

  private resolveRangeEndFloor(startOverride?: Date | null): Date | null {
    const range: DateRange = this.ensureRange(this.value);
    const start: Date | null = startOverride !== undefined ? startOverride : range.start;
    const candidates: (Date | null)[] = [
      start ?? null,
      this.rangeEndFloor ?? null,
      this.min ?? null,
    ];

    return candidates.reduce<Date | null>((latest, current) => {
      if (!current) {
        return latest;
      }

      if (!latest || current > latest) {
        return current;
      }

      return latest;
    }, null);
  }
}
