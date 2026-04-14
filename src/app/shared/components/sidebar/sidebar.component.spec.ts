import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { signal } from '@angular/core';

import { AppSidebarComponent } from './sidebar.component';
import { SidebarNavItem } from '../../../core/models/sidebar.model';
import { AppConfigService } from '../../../core/services/app-config.service';
import { SidebarDataService } from '../../../core/services/sidebar-data.service';

class MockAppConfigService {
  private readonly collapsed = signal(false);
  readonly sidebarCollapsedSignal = this.collapsed.asReadonly();
  readonly setSidebarCollapsed = jest.fn((value: boolean) => this.collapsed.set(value));
  readonly toggleSidebarCollapsed = jest.fn(() =>
    this.collapsed.update((current) => !current),
  );
}

class MockSidebarDataService {
  private readonly active = signal<SidebarNavItem | null>(null);
  readonly activeItemSignal = this.active.asReadonly();
  readonly selectItem = jest.fn((item: SidebarNavItem | null) => this.active.set(item));
}

describe('AppSidebarComponent', () => {
  let fixture: ComponentFixture<AppSidebarComponent>;
  let component: AppSidebarComponent;
  let appConfig: MockAppConfigService;

  beforeEach(async () => {
    appConfig = new MockAppConfigService();

    await TestBed.configureTestingModule({
      imports: [AppSidebarComponent, TranslateModule.forRoot()],
      providers: [
        provideRouter([]),
        { provide: AppConfigService, useValue: appConfig },
        { provide: SidebarDataService, useClass: MockSidebarDataService },
      ],
    }).compileComponents();

    const translate: TranslateService = TestBed.inject(TranslateService);
    translate.setFallbackLang('en');
    translate.use('en');

    fixture = TestBed.createComponent(AppSidebarComponent);
    component = fixture.componentInstance;
    component.items = [{ label: 'Home', route: ['/'] }];
    fixture.detectChanges();
  });

  it('toggles the collapsed state', () => {
    component.onToggleCollapse();

    expect(appConfig.toggleSidebarCollapsed).toHaveBeenCalled();
  });

  it('updates group expansion state', () => {
    const path: string = 'Group';

    component.toggleGroup(path);

    expect(component.isGroupExpanded(path)).toBe(false);
  });
});

