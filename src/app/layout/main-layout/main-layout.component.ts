import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreadcrumbComponent } from '../../shared/components/breadcrumb/breadcrumb.component';
import { BreadcrumbService } from '../../core/services/breadcrumb.service';
import { AuthService } from '../../core/services/auth.service';
import { SidebarNavItem } from '../../core/models/sidebar.model';
import { AppHeaderComponent } from '../../shared/components/header/header.component';
import { SidebarDataService } from '../../core/services/sidebar-data.service';
import { APP_CONFIG } from '../../core/config/environment.tokens';
import { AppConfig } from '../../core/config/app-config.model';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [
    RouterOutlet,
    BreadcrumbComponent,
    AppHeaderComponent,
  ],
  styleUrl: './main-layout.component.scss',
  templateUrl: './main-layout.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MainLayoutComponent {
  private readonly appConfig = inject<AppConfig>(APP_CONFIG);
  private readonly breadcrumbService = inject(BreadcrumbService);
  private readonly authService = inject(AuthService);
  private readonly sidebarDataService = inject(SidebarDataService);
  readonly sidebarItems = toSignal(this.sidebarDataService.getSidebarItems(), {
    initialValue: [] as SidebarNavItem[],
  });
  private readonly activeSidebarItem = this.sidebarDataService.activeItemSignal;
  readonly breadcrumbItems = this.breadcrumbService.items;
  readonly headerTitle = computed(() => {
    const selected: SidebarNavItem | null = this.activeSidebarItem() ?? null;
    const items: SidebarNavItem[] = this.sidebarItems();
    return selected?.label ?? items[0]?.label ?? '';
  });
  readonly userName = computed(() => this.authService.user()?.name ?? '');
  readonly userRole = computed(() => this.authService.user()?.roles?.[0] ?? '');
  readonly userInitials = computed(() => {
    const name = this.authService.user()?.name ?? '';
    return name
      .split(' ')
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase() ?? '')
      .join('');
  });
  readonly userMenuOpen = signal(false);
  readonly userMenuIcon = computed(() =>
    this.userMenuOpen() ? 'chevron-up' : 'chevron-down'
  );

  private readonly ensureSidebarSelection = effect(() => {
    const items: SidebarNavItem[] = this.sidebarItems();
    const selected: SidebarNavItem | null = this.activeSidebarItem() ?? null;
    if (!selected && items.length) {
      const firstItem: SidebarNavItem | undefined = items[0];
      if (firstItem) {
        this.sidebarDataService.selectItem(firstItem);
      }
    }
  });
  readonly appName = signal(this.appConfig.appName);
  readonly assetPaths = signal({
    logo: this.appConfig.branding?.assets.logoSrc,
  } as const);
  readonly sidebarLogoSrc = computed(() => this.assetPaths().logo ?? null);
  readonly showSidebarLogo = computed(() => Boolean(this.sidebarLogoSrc()));
  readonly hasBreadcrumbs = computed(() => this.breadcrumbItems().length > 0);

  toggleUserMenu(): void {
    this.userMenuOpen.update((isOpen) => !isOpen);
  }

  closeUserMenu(): void {
    this.userMenuOpen.set(false);
  }
  logout(): void {
    this.closeUserMenu();
    this.authService.logout$().subscribe();
  }
}
