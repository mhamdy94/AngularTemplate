import { Component, Input, inject, signal, computed } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgClass, NgTemplateOutlet } from '@angular/common';

import { SidebarNavItem } from '../../../core/models/sidebar.model';
import { IconComponent } from '../icon/icon.component';
import { AppConfigService } from '../../../core/services/app-config.service';
import { SidebarDataService } from '../../../core/services/sidebar-data.service';
import { TranslateService, TranslateModule } from '@ngx-translate/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  imports: [
    RouterLink,
    RouterLinkActive,
    NgClass,
    NgTemplateOutlet,
    IconComponent,
    TranslateModule,
  ],
})
export class AppSidebarComponent {
  readonly t = inject(TranslateService);
  private readonly langChange = toSignal(this.t.onLangChange.pipe(startWith(null)));
  private readonly appService = inject(AppConfigService);
  private readonly sidebarDataService = inject(SidebarDataService);

  @Input() title: string | null = null;
  @Input({ required: true }) items: SidebarNavItem[] = [];
  @Input() widthClass = 'w-64';
  @Input() collapsedWidthClass = 'w-16';
  @Input() containerClass = '';

  private readonly sidebarCollapsedState = this.appService.sidebarCollapsedSignal;

  @Input()
  set collapsed(value: boolean | null | undefined) {
    if (value === null || value === undefined) return;
    this.appService.setSidebarCollapsed(!!value);
  }

  get collapsed(): boolean {
    return this.sidebarCollapsedState();
  }

  private _enableCollapseToggle = true;

  @Input()
  set enableCollapseToggle(value: boolean) {
    this._enableCollapseToggle = value;
    if (!value && this.collapsed) {
      this.appService.setSidebarCollapsed(false);
    }
  }

  get enableCollapseToggle(): boolean {
    return this._enableCollapseToggle;
  }

  private readonly activeItem = this.sidebarDataService.activeItemSignal;
  private readonly expandedMap = signal<Record<string, boolean>>({});

  readonly collapseSidebarLabel = computed(() => this.t.instant('sidebar.toggle.collapse'));

  readonly expandSidebarLabel = computed(() => this.t.instant('sidebar.toggle.expand'));

  readonly collapseGroupVerb = computed(() => this.t.instant('sidebar.group.collapseVerb'));
  readonly expandGroupVerb = computed(() => this.t.instant('sidebar.group.expandVerb'));

  readonly sidebarToggleLabel = computed(() =>
    this.collapsed ? this.expandSidebarLabel() : this.collapseSidebarLabel()
  );

  get asideClasses(): Array<string | null> {
    return [
      this.collapsed ? this.collapsedWidthClass : this.widthClass,
      this.containerClass,
    ];
  }

  get showTitleExpanded(): boolean {
    return !this.collapsed && !!this.title;
  }

  get showTitleCollapsed(): boolean {
    return this.collapsed && !!this.title;
  }

  get titleText(): string {
    this.langChange();
    return this.title ? this.t.instant(this.title) : '';
  }

  get showFooter(): boolean {
    return !this.collapsed;
  }

  get showToggle(): boolean {
    return this.enableCollapseToggle;
  }

  onToggleCollapse(): void {
    if (!this.enableCollapseToggle) return;
    this.appService.toggleSidebarCollapsed();
  }

  toggleGroup(path: string, event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();

    const current: Record<string, boolean> = this.expandedMap();
    const nextValue: boolean = !(current[path] ?? true);

    this.expandedMap.set({ ...current, [path]: nextValue });
  }

  isGroupExpanded(path: string): boolean {
    if (this.collapsed) return false;
    return this.expandedMap()[path] ?? true;
  }

  shouldRenderChildren(entry: SidebarNavItem, path: string): boolean {
    if (!entry.children?.length) return false;
    if (this.collapsed) return true;
    return this.isGroupExpanded(path);
  }

  buildPath(parent: string | null, label: string): string {
    return parent ? `${parent} › ${label}` : label;
  }

  trackByLabel(_: number, item: SidebarNavItem): string {
    return item.label;
  }

  groupToggleLabel(entryLabel: string, expanded: boolean): string {
    const verb: string = expanded ? this.collapseGroupVerb() : this.expandGroupVerb();
    return `${verb} ${this.t.instant(entryLabel)}`;
  }

  onEntryClick(entry: SidebarNavItem): void {
    if (entry.disabled) return;
    this.sidebarDataService.selectItem(entry);
  }

  isSelected(entry: SidebarNavItem): boolean {
    return this.activeItem() === entry;
  }

  showEntryLabel(): boolean {
    return !this.collapsed;
  }

  entryLabel(entry: SidebarNavItem): string {
    this.langChange();
    return this.t.instant(entry.label);
  }

  entryHasRoute(entry: SidebarNavItem): boolean {
    return !!entry.route;
  }

  entryHasIcon(entry: SidebarNavItem): boolean {
    return !!entry.icon;
  }

  entryHasBadge(entry: SidebarNavItem): boolean {
    return entry.badge !== undefined;
  }

  entryExact(entry: SidebarNavItem): boolean {
    return entry.exact ?? true;
  }

  showEntryChildrenToggle(entry: SidebarNavItem): boolean {
    return !this.collapsed && !!entry.children?.length;
  }

  isNested(depth: number): boolean {
    return depth > 0 && !this.collapsed;
  }

  nextDepth(depth: number): number {
    return depth + 1;
  }

  groupToggleLabelFor(entry: SidebarNavItem, path: string): string {
    return this.groupToggleLabel(entry.label, this.isGroupExpanded(path));
  }
}
