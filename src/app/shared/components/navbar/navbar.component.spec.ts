import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { AppNavbarComponent } from './navbar.component';
import { NavbarItem } from '../../../core/models/navbar.model';

describe('AppNavbarComponent', () => {
  let fixture: ComponentFixture<AppNavbarComponent>;
  let component: AppNavbarComponent;
  let items: NavbarItem[];

  beforeEach(async () => {
    items = [
      {
        label: 'Group',
        children: [{ label: 'Child' }],
      },
    ];

    await TestBed.configureTestingModule({
      imports: [AppNavbarComponent, TranslateModule.forRoot()],
      providers: [provideRouter([])],
    }).compileComponents();

    const translate: TranslateService = TestBed.inject(TranslateService);
    translate.setFallbackLang('en');
    translate.use('en');

    fixture = TestBed.createComponent(AppNavbarComponent);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('items', items);
    fixture.detectChanges();
  });

  it('toggles group expansion', () => {
    component.toggleGroup(items[0]!, new MouseEvent('click'));
    expect(component.openGroupLabel).toBe('Group');

    component.toggleGroup(items[0]!, new MouseEvent('click'));
    expect(component.openGroupLabel).toBeNull();
  });

  it('emits item clicks for enabled entries', () => {
    const spy: ReturnType<typeof jest.fn> = jest.fn();
    component.itemClick.subscribe(spy);

    component.onItemClick(items[0]!, new MouseEvent('click'));

    expect(spy).toHaveBeenCalledWith(items[0]);
  });
});

