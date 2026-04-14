import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { AppConfigService } from '../../../core/services/app-config.service';

@Component({
  selector: 'app-theme-switch',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="inline-flex items-center gap-3 rounded-pill border border-app-border bg-app-card px-3 py-2 text-sm text-app
             focus:outline-none focus-visible:ring-2 focus-visible:ring-app-focus"
      [attr.aria-label]="ariaLabel()"
      (click)="toggle()"
    >
      <span class="font-medium">Theme</span>

      <span class="inline-flex items-center gap-2 text-xs text-app-text-muted">
        <span aria-hidden="true">☀️</span>
        <span
          class="relative inline-flex h-6 w-11 items-center rounded-pill border border-app-border bg-app-bg transition"
          [class.bg-app-primary]="isDark()"
        >
          <span
            class="inline-block h-5 w-5 rounded-full bg-white shadow transition"
            [class.translate-x-5]="isDark()"
          ></span>
        </span>
        <span aria-hidden="true">🌙</span>
      </span>
    </button>
  `,
})
export class ThemeSwitchComponent {
  private readonly appConfig = inject(AppConfigService);
  readonly theme = this.appConfig.theme;
  readonly isDark = computed(() => this.theme() === 'dark');

  readonly ariaLabel = computed(() =>
    this.isDark() ? 'Switch to light theme' : 'Switch to dark theme',
  );

  toggle(): void {
    this.appConfig.toggleTheme();
  }
}
