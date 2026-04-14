import { inject, Injectable, computed, signal } from '@angular/core';
import { ActivatedRoute, ActivatedRouteSnapshot, NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith, distinctUntilChanged } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { BreadcrumbItem } from '../../shared/components/breadcrumb/breadcrumb.component';

type BreadcrumbData =
  | string
  | Partial<BreadcrumbItem>
  | { skip?: boolean }
  | ((route: ActivatedRouteSnapshot) => string | Partial<BreadcrumbItem> | { skip?: boolean });

@Injectable({ providedIn: 'root' })
export class BreadcrumbService {
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  private manualItems = signal<BreadcrumbItem[] | null>(null);

  private routeItems = toSignal(
    this.router.events.pipe(
      filter((e) => e instanceof NavigationEnd),
      startWith(null), // initial
      map(() => this.buildFromRouteTree(this.route.snapshot.root)),
      distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b))
    ),
    { initialValue: [] as BreadcrumbItem[] }
  );

  readonly items = computed<BreadcrumbItem[]>(() => {
    return this.manualItems() ?? this.routeItems();
  });

  setManual(items: BreadcrumbItem[]): void {
    this.manualItems.set(items);
  }

  clearManual(): void {
    this.manualItems.set(null);
  }

  // ----------------------------------------------------------------
  // Internal helpers
  // ----------------------------------------------------------------

  private buildFromRouteTree(root: ActivatedRouteSnapshot): BreadcrumbItem[] {
    const items: BreadcrumbItem[] = [];
    this.walkRouteTree(root, '', items);
    return items;
  }

  private walkRouteTree(
    route: ActivatedRouteSnapshot,
    parentUrl: string,
    acc: BreadcrumbItem[]
  ): void {
    const segmentPath: string = route.url.map((u) => u.path).join('/');
    const currentUrl: string = parentUrl + (segmentPath ? `/${segmentPath}` : '');

    const data: BreadcrumbData | undefined = route.data?.['breadcrumb'] as BreadcrumbData | undefined;

    if (data) {
      const item: BreadcrumbItem | null = this.createItemFromData(data, route, currentUrl);
      if (item && !item.disabled && item.label !== '') {
        acc.push(item);
      }
    }

    const primaryChild: ActivatedRouteSnapshot | undefined = route.children.find((c) => c.outlet === 'primary');
    if (primaryChild) {
      this.walkRouteTree(primaryChild, currentUrl, acc);
    }
  }

  private createItemFromData(
    data: BreadcrumbData,
    route: ActivatedRouteSnapshot,
    url: string
  ): BreadcrumbItem | null {
    let resolved: string | Partial<BreadcrumbItem> | { skip?: boolean };

    if (typeof data === 'function') {
      resolved = data(route);
    } else {
      resolved = data;
    }

    if (typeof resolved === 'object' && 'skip' in resolved && resolved.skip) {
      return null;
    }

    if (typeof resolved === 'string') {
      return {
        label: resolved,
        routerLink: url || '/',
      };
    }

    const partial: Partial<BreadcrumbItem> = resolved as Partial<BreadcrumbItem>;
    const label: string = partial.label ?? '';

    const item: BreadcrumbItem = {
      label,
      routerLink: partial.routerLink ?? (url || '/'),
      disabled: partial.disabled ?? false,
    };

    if (partial.queryParams !== undefined) item.queryParams = partial.queryParams;
    if (partial.fragment !== undefined) item.fragment = partial.fragment;
    if (partial.href !== undefined) item.href = partial.href;
    if (partial.isCurrentPage !== undefined) item.isCurrentPage = partial.isCurrentPage;
    if (partial.icon !== undefined) item.icon = partial.icon;
    if (partial.ariaLabel !== undefined) item.ariaLabel = partial.ariaLabel;

    return item;
  }
}
