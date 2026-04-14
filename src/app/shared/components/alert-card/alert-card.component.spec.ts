import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { AlertCardComponent } from './alert-card.component';
import { DEFAULT_ALERT_CARD_PALETTES } from './alert-card.tokens';

describe('AlertCardComponent', () => {
  let fixture: ComponentFixture<AlertCardComponent>;
  let component: AlertCardComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AlertCardComponent, TranslateModule.forRoot()],
    }).compileComponents();

    const translate: TranslateService = TestBed.inject(TranslateService);
    translate.setFallbackLang('en');
    translate.use('en');

    fixture = TestBed.createComponent(AlertCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('uses the palette for the configured severity', () => {
    fixture.componentRef.setInput('severity', 'warning');
    fixture.detectChanges();

    expect(component.palette()).toEqual(DEFAULT_ALERT_CARD_PALETTES.warning);
  });

  it('emits dismiss when closing', () => {
    const spy: ReturnType<typeof jest.fn> = jest.fn();
    component.dismiss.subscribe(spy);

    component.onDismiss();

    expect(spy).toHaveBeenCalled();
  });
});

