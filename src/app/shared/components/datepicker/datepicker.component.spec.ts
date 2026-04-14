import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppDatepickerComponent } from './datepicker.component';

describe('AppDatepickerComponent', () => {
  let fixture: ComponentFixture<AppDatepickerComponent>;
  let component: AppDatepickerComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppDatepickerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AppDatepickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('formats and parses dates consistently', () => {
    const date: Date = new Date(2024, 0, 5);

    const formatted: string = component.formatInputDate(date);
    const parsed: Date = component.parseInputDate(formatted);

    expect(formatted).toBe('2024-01-05');
    expect(parsed.getFullYear()).toBe(2024);
    expect(parsed.getMonth()).toBe(0);
    expect(parsed.getDate()).toBe(5);
  });

  it('clears range values when requested', () => {
    component.mode = 'range';
    component.value = { start: new Date(2024, 0, 1), end: new Date(2024, 0, 2) };
    component.startValueStr = '2024-01-01';
    component.endValueStr = '2024-01-02';

    component.onClearClick(new MouseEvent('click'));

    expect(component.value).toEqual({ start: null, end: null });
    expect(component.startValueStr).toBe('');
    expect(component.endValueStr).toBe('');
  });
});

