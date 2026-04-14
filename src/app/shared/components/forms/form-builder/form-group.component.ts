import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { AbstractControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { NgClass } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslateService } from '@ngx-translate/core';
import { startWith } from 'rxjs';

import { FormMode, FormSectionConfig } from '../../../models/form-builder.models';
import { FormControlComponent } from './form-control.component';


@Component({
  selector: 'form-group',
  standalone: true,
  imports: [ReactiveFormsModule, NgClass, FormControlComponent],
  templateUrl: './form-group.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormGroupComponent {
  private readonly t = inject(TranslateService);
  private readonly langChange = toSignal(this.t.onLangChange.pipe(startWith(null)));

  readonly section = input.required<FormSectionConfig>();
  readonly form = input.required<FormGroup>();
  readonly mode = input<FormMode>('create');
  readonly showErrors = input<((control: AbstractControl | null) => boolean) | undefined>(undefined);

  readonly showHeader = computed(() => {
    const section: FormSectionConfig = this.section();
    return Boolean(section.titleKey || section.title || section.subtitleKey || section.subtitle);
  });
  readonly showTitle = computed(() => {
    const section: FormSectionConfig = this.section();
    return Boolean(section.titleKey || section.title);
  });
  readonly showSubtitle = computed(() => {
    const section: FormSectionConfig = this.section();
    return Boolean(section.subtitleKey || section.subtitle);
  });
  readonly titleKey = computed(() => this.section().titleKey ?? null);
  readonly titleText = computed(() => this.section().title ?? null);
  readonly subtitleKey = computed(() => this.section().subtitleKey ?? null);
  readonly subtitleText = computed(() => this.section().subtitle ?? null);
  readonly ariaLabelKey = computed(() => this.section().ariaLabelKey ?? null);
  readonly ariaLabelText = computed(() => this.section().ariaLabel ?? null);
  readonly sectionFields = computed(() => this.section().fields ?? []);

  readonly resolvedTitle = computed(() => {
    this.langChange();
    const section: FormSectionConfig = this.section();
    if (section.titleKey) return this.t.instant(section.titleKey);
    return section.title ?? '';
  });

  readonly resolvedSubtitle = computed(() => {
    this.langChange();
    const section: FormSectionConfig = this.section();
    if (section.subtitleKey) return this.t.instant(section.subtitleKey);
    return section.subtitle ?? '';
  });

  readonly resolvedAriaLabel = computed(() => {
    this.langChange();
    const section: FormSectionConfig = this.section();
    if (section.ariaLabelKey) return this.t.instant(section.ariaLabelKey);
    if (section.ariaLabel) return section.ariaLabel;
    if (section.titleKey) return this.t.instant(section.titleKey);
    return section.title ?? null;
  });

  trackField = (index: number, field: { name: string }): string | number => field.name || index;

  get group(): FormGroup {
    const section: FormSectionConfig = this.section();
    const path: string | undefined = section?.groupPath;
    if (!path) return this.form();
    const group: AbstractControl | null = this.form().get(path);
    return group instanceof FormGroup ? group : this.form();
  }
}
