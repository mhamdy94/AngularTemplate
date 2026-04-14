import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { EmptyStateComponent } from './empty-state.component';

describe('EmptyStateComponent', () => {
  let fixture: ComponentFixture<EmptyStateComponent>;
  let component: EmptyStateComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmptyStateComponent, TranslateModule.forRoot()],
    }).compileComponents();

    const translate: TranslateService = TestBed.inject(TranslateService);
    translate.setFallbackLang('en');
    translate.use('en');

    fixture = TestBed.createComponent(EmptyStateComponent);
    component = fixture.componentInstance;
  });

  it('reports actions when actionLabel is provided', () => {
    component.actionLabel = 'Create';
    fixture.detectChanges();
    const spy: ReturnType<typeof jest.fn> = jest.fn();
    component.action.subscribe(spy);

    component.onActionClick();

    expect(component.hasActions).toBe(true);
    expect(spy).toHaveBeenCalled();
  });
});

