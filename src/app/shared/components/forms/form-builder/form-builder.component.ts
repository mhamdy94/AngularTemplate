import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { AbstractControl, FormGroup } from '@angular/forms';

import { FormControlConfig, FormMode, FormSectionConfig } from '../../../models/form-builder.models';
import { FormGroupComponent } from './form-group.component';
import { FormControlComponent } from './form-control.component';

@Component({
  selector: 'form-builder',
  standalone: true,
  imports: [FormGroupComponent, FormControlComponent],
  templateUrl: './form-builder.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormBuilderComponent {
  readonly form = input.required<FormGroup>();
  readonly mode = input<FormMode>('create');
  readonly sections = input<FormSectionConfig[] | null>(null);
  readonly fields = input<FormControlConfig[] | null>(null);
  readonly showErrors = input<((control: AbstractControl | null) => boolean) | undefined>(undefined);

  readonly hasSections = computed(() => (this.sections()?.length ?? 0) > 0);
  readonly hasFields = computed(() => (this.fields()?.length ?? 0) > 0);
  readonly sectionItems = computed(() => this.sections() ?? []);
  readonly fieldItems = computed(() => this.fields() ?? []);

  trackSection = (index: number, section: FormSectionConfig): string | number =>
    section.id || index;

  trackField = (index: number, field: FormControlConfig): string | number => field.name || index;
}
