import { ComponentFixture, TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';

import { ThemeSwitchComponent } from './theme-toggle.component';
import { AppConfigService } from '../../../core/services/app-config.service';

class MockAppConfigService {
  readonly theme = signal<'light' | 'dark'>('light');
  readonly toggleTheme = jest.fn(() => this.theme.update((t) => (t === 'light' ? 'dark' : 'light')));
}

describe('ThemeSwitchComponent', () => {
  let fixture: ComponentFixture<ThemeSwitchComponent>;
  let component: ThemeSwitchComponent;
  let config: MockAppConfigService;

  beforeEach(async () => {
    config = new MockAppConfigService();

    await TestBed.configureTestingModule({
      imports: [ThemeSwitchComponent],
      providers: [{ provide: AppConfigService, useValue: config }],
    }).compileComponents();

    fixture = TestBed.createComponent(ThemeSwitchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('toggles theme via the config service', () => {
    component.toggle();

    expect(config.toggleTheme).toHaveBeenCalled();
  });
});

