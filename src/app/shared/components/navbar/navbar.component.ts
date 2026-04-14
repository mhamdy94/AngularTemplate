import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Output,
  computed,
  inject,
  input,
} from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgClass } from '@angular/common';

import { NavbarItem } from '../../../core/models/navbar.model';
import { TranslateService, TranslateModule, _ } from '@ngx-translate/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs';

@Component({
  selector: 'navbar',
  standalone: true,
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, NgClass, TranslateModule],
})
export class AppNavbarComponent {
  private readonly i18n = inject(TranslateService);
  readonly t = (key: string) => toSignal(this.i18n.stream(_(key)));
  private readonly langChange = toSignal(this.i18n.onLangChange.pipe(startWith(null)));

  readonly brand = input<string | null | undefined>(undefined);
  readonly items = input<NavbarItem[]>([]);
  readonly showIcons = input(true);
  readonly navClass = input('');
  @Output() itemClick = new EventEmitter<NavbarItem>();

  openGroupLabel: string | null = null;

  readonly showBrand = computed(() => Boolean(this.brand()));
  readonly brandText = computed(() => this.brand() ?? '');

  onItemClick(item: NavbarItem, event: MouseEvent): void {
    if (item.disabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    this.itemClick.emit(item);
  }

  toggleGroup(item: NavbarItem, event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();

    if (!item.children?.length || item.disabled) return;

    this.openGroupLabel = this.openGroupLabel === item.label ? null : item.label;
  }

  closeGroup(): void {
    this.openGroupLabel = null;
  }

  isGroupOpen(item: NavbarItem): boolean {
    return !!item.children?.length && this.openGroupLabel === item.label;
  }

  trackByLabel(_: number, item: NavbarItem): string {
    return item.label;
  }

  hasChildren(item: NavbarItem): boolean {
    return !!item.children?.length;
  }

  hasExternalUrl(item: NavbarItem): boolean {
    return !!item.externalUrl;
  }

  showItemIcon(item: NavbarItem): boolean {
    return this.showIcons() && !!item.icon;
  }

  hasBadge(item: NavbarItem): boolean {
    return item.badge !== undefined;
  }

  itemTarget(item: NavbarItem): string {
    return item.target || '_self';
  }

  itemExact(item: NavbarItem): boolean {
    return item.exact ?? true;
  }

  itemLabel(item: NavbarItem): string {
    this.langChange();
    return this.i18n.instant(item.label);
  }

  groupCaret(item: NavbarItem): string {
    return this.isGroupOpen(item) ? '▲' : '▼';
  }
}
