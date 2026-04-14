import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { ModalComponent } from './modal.component';

describe('ModalComponent', () => {
  let fixture: ComponentFixture<ModalComponent>;
  let component: ModalComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalComponent, TranslateModule.forRoot()],
    }).compileComponents();

    const translate: TranslateService = TestBed.inject(TranslateService);
    translate.setFallbackLang('en');
    translate.use('en');

    fixture = TestBed.createComponent(ModalComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
  });

  it('emits close events when backdrop is clicked', () => {
    const openSpy: ReturnType<typeof jest.fn> = jest.fn();
    const closeSpy: ReturnType<typeof jest.fn> = jest.fn();
    component.openChange.subscribe(openSpy);
    component.closed.subscribe(closeSpy);

    component.handleBackdropClick();

    expect(openSpy).toHaveBeenCalledWith(false);
    expect(closeSpy).toHaveBeenCalled();
  });
});

