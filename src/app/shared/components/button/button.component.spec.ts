import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { ButtonComponent } from './button.component';

describe('ButtonComponent', () => {
  let fixture: ComponentFixture<ButtonComponent>;
  let component: ButtonComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ButtonComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(ButtonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('computes host classes from inputs', () => {
    fixture.componentRef.setInput('variant', 'outline');
    fixture.componentRef.setInput('color', 'danger');
    fixture.componentRef.setInput('size', 'lg');
    fixture.componentRef.setInput('fullWidth', true);
    fixture.componentRef.setInput('loading', true);
    fixture.detectChanges();

    const hostClasses: string | string[] = component.hostClasses();
    const classes: string[] = Array.isArray(hostClasses) ? hostClasses : hostClasses.split(' ');

    expect(classes).toContain('app-btn--variant-outline');
    expect(classes).toContain('app-btn--color-danger');
    expect(classes).toContain('app-btn--size-lg');
    expect(classes).toContain('app-btn--full-width');
    expect(classes).toContain('app-btn--disabled');
  });

  it('detects link mode when routerLink is set', () => {
    fixture.componentRef.setInput('routerLink', '/home');
    fixture.detectChanges();

    expect(component.isLinkMode()).toBe(true);
  });
});

