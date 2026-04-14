import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { LanguageSwitcherComponent } from './language-switcher.component';

describe('LanguageSwitcherComponent', () => {
  let fixture: ComponentFixture<LanguageSwitcherComponent>;
  let component: LanguageSwitcherComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LanguageSwitcherComponent, TranslateModule.forRoot()],
    }).compileComponents();

    const translate: TranslateService = TestBed.inject(TranslateService);
    translate.setFallbackLang('en');
    translate.use('en');

    fixture = TestBed.createComponent(LanguageSwitcherComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('recognizes the active locale', () => {
    expect(component.isActive('en-US')).toBe(true);
  });

  it('builds localized URLs', () => {
    expect(component.buildLocaleUrl('ar-EG')).toMatch(/^\/ar-EG/);
  });
});

