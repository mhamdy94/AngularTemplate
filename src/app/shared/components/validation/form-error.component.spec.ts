import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, Validators } from '@angular/forms';

import { FormErrorComponent } from './form-error.component';

describe('FormErrorComponent', () => {
  let fixture: ComponentFixture<FormErrorComponent>;
  let component: FormErrorComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormErrorComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FormErrorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('returns validation messages for touched invalid controls', () => {
    const control: FormControl<string | null> = new FormControl('', { validators: [Validators.required] });
    control.markAsTouched();
    control.updateValueAndValidity();

    component.control = control;

    expect(component.message).toBe('This field is required');
  });
});

