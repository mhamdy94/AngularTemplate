import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { PageHeaderComponent } from './page-header.component';

describe('PageHeaderComponent', () => {
  let fixture: ComponentFixture<PageHeaderComponent>;
  let component: PageHeaderComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageHeaderComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();

    const translate: TranslateService = TestBed.inject(TranslateService);
    translate.setFallbackLang('en');
    translate.use('en');

    fixture = TestBed.createComponent(PageHeaderComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('title', 'Title');
    fixture.componentRef.setInput('backLabel', 'shared.back');
    fixture.detectChanges();
  });

  it('emits when back is clicked', () => {
    const spy: ReturnType<typeof jest.fn> = jest.fn();
    component.back.subscribe(spy);

    component.onBackClick();

    expect(spy).toHaveBeenCalled();
  });
});

