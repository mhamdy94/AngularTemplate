import { Directive, TemplateRef } from '@angular/core';

@Directive({
  selector: 'ng-template[appFormSelectOption]',
  standalone: true,
})
export class FormSelectOptionTemplateDirective {
  constructor(public readonly templateRef: TemplateRef<object>) {}
}
