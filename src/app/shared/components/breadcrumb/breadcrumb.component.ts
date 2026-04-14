import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs';
import { AnyValue } from '../../models/value-types.model';
import { BreadcrumbItem } from './breadcrumb.model';

export type { BreadcrumbItem } from './breadcrumb.model';

@Component({
  selector: 'breadcrumb',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslateModule],
  templateUrl: './breadcrumb.component.html',
  styleUrls: ['./breadcrumb.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbComponent {
  private readonly t: TranslateService = inject(TranslateService);
  private readonly langChange = toSignal(this.t.onLangChange.pipe(startWith(null)));

  readonly items = input<BreadcrumbItem[]>([]);
  readonly separator = input<string>('›');
  readonly ariaLabel = input('');
  readonly breadcrumbClass = input('');
  readonly lastItemClickable = input(false);
  readonly autoMarkCurrent = input(true);

  readonly navClass = computed(() =>
    this.breadcrumbClass() ? `app-breadcrumb ${this.breadcrumbClass()}` : 'app-breadcrumb',
  );
  readonly ariaLabelText = computed(() => {
    this.langChange();
    return this.ariaLabel()
      ? this.t.instant(this.ariaLabel())
      : this.t.instant('breadcrumb.ariaLabel');
  });

  isCurrent(item: BreadcrumbItem, isLast: boolean): boolean {
    if (item.isCurrentPage === true) return true;
    if (this.autoMarkCurrent() && isLast) return true;
    return false;
  }

  shouldRenderLink(item: BreadcrumbItem, isLast: boolean): boolean {
    const hasLink: boolean = !!item.routerLink || !!item.href;
    if (!hasLink || item.disabled) return false;
    if (isLast && !this.lastItemClickable()) return false;
    return true;
  }

  buildHref(item: BreadcrumbItem): string | undefined {
    if (!item.href) return undefined;
    return item.fragment ? `${item.href}#${item.fragment}` : item.href;
  }

  itemQueryParams(item: BreadcrumbItem): Record<string, AnyValue> | null {
    return item.queryParams ?? null;
  }

  itemFragment(item: BreadcrumbItem): string {
    return item.fragment ?? '';
  }

  itemLabel(item: BreadcrumbItem): string {
    this.langChange();
    return this.t.instant(item.label);
  }

  itemAriaLabel(item: BreadcrumbItem): string {
    this.langChange();
    return item.ariaLabel ? this.t.instant(item.ariaLabel) : this.t.instant(item.label);
  }

  ariaCurrent(item: BreadcrumbItem, isLast: boolean): 'page' | null {
    return this.isCurrent(item, isLast) ? 'page' : null;
  }
}
