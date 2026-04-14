import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';

export type AppTheme = 'light' | 'dark';
export type AppLang = 'en' | 'ar';

@Injectable({ providedIn: 'root' })
export class AppConfigService {
  private readonly doc = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly theme = signal<AppTheme>('light');
  readonly lang = signal<AppLang>(this.isBrowser ? this.detectInitialLang() : 'en');

  private readonly sidebarCollapsed = signal(false);
  readonly sidebarCollapsedSignal = this.sidebarCollapsed.asReadonly();

  constructor() {
    effect(() => {
      if (!this.isBrowser) return;
      // Only manage the visual theme attribute — lang/dir are owned by AppComponent
      // (set from Angular LOCALE_ID) to keep build-time i18n and runtime theming separate.
      const theme: AppTheme = this.theme();
      this.doc.documentElement.setAttribute('data-theme', theme);
    });
  }

  setTheme(theme: AppTheme): void {
    this.theme.set(theme);
  }

  toggleTheme(): void {
    this.theme.update((t) => (t === 'light' ? 'dark' : 'light'));
  }

  setLang(lang: AppLang): void {
    this.lang.set(lang);
  }

  toggleLang(): void {
    this.lang.update((l) => (l === 'en' ? 'ar' : 'en'));
  }

  setSidebarCollapsed(collapsed: boolean): void {
    this.sidebarCollapsed.set(collapsed);
  }

  collapseSidebar(): void {
    this.setSidebarCollapsed(true);
  }

  expandSidebar(): void {
    this.setSidebarCollapsed(false);
  }

  toggleSidebarCollapsed(): void {
    this.sidebarCollapsed.update((isCollapsed) => !isCollapsed);
  }

  private detectInitialLang(): AppLang {
    if (!this.isBrowser) return 'en';
    const browser: string = (navigator.language ?? 'en').toLowerCase();
    return browser.startsWith('ar') ? 'ar' : 'en';
  }
}
