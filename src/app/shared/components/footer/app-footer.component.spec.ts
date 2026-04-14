import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppFooterComponent } from './appfooter.component';

describe('AppFooterComponent', () => {
  let fixture: ComponentFixture<AppFooterComponent>;
  let component: AppFooterComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppFooterComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AppFooterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('uses provided app name', () => {
    component.appName = 'Test App';
    fixture.detectChanges();
    expect(component.appName).toBe('Test App');
  });

  it('uses provided powered-by text', () => {
    component.poweredByText = 'Powered';
    fixture.detectChanges();
    expect(component.poweredByText).toBe('Powered');
  });
});
