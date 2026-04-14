import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { AbstractControl, NgControl } from '@angular/forms';
import { ValidationErrorService } from './validation-error.service';

@Component({
  selector: 'form-error',
  standalone: true,
  template: `
    @if (message) {
    <p class="app-form-error">
      {{ message }}
    </p>
    }
  `,
  styleUrls: ['./form-error.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormErrorComponent {
  /** Passing control directly: [control]="form.controls.name" */
  @Input() control?: AbstractControl | null;

  /** OR pass NgControl (e.g. from inside a custom component) */
  @Input() ngControl?: NgControl | null;

  /** Label for better messages: "Email", "Age", etc. */
  @Input() label?: string;
  private readonly errorService = inject(ValidationErrorService);
  constructor() {}

  get message(): string | null {
    const c: AbstractControl | null = this.control ?? this.ngControl?.control ?? null;

    if (!c) return null;
    if (!(c.invalid && (c.dirty || c.touched))) return null;

    return this.errorService.getFirstErrorMessage(c, this.label);
  }
}
