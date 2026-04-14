import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { BreadcrumbComponent, BreadcrumbItem } from './breadcrumb.component';

describe('BreadcrumbComponent', () => {
  let fixture: ComponentFixture<BreadcrumbComponent>;
  let component: BreadcrumbComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BreadcrumbComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();

    const translate: TranslateService = TestBed.inject(TranslateService);
    translate.setFallbackLang('en');
    translate.use('en');

    fixture = TestBed.createComponent(BreadcrumbComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', [{ label: 'Home', routerLink: '/' }]);
    fixture.detectChanges();
  });

  it('renders links for the last item when configured', () => {
    const item: BreadcrumbItem = { label: 'Home', routerLink: '/' };

    fixture.componentRef.setInput('lastItemClickable', true);
    fixture.detectChanges();

    expect(component.shouldRenderLink(item, true)).toBe(true);
  });

  it('builds href with fragments', () => {
    const item: BreadcrumbItem = { label: 'Docs', href: '/docs', fragment: 'section' };

    expect(component.buildHref(item)).toBe('/docs#section');
  });
});

