import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Output,
  computed,
  input,
} from '@angular/core';
import { PageInfo } from '../../models/pagination.model';
import { PaginationChangeEvent, PaginationSize } from './pagination.model';

@Component({
  selector: 'pagination',
  standalone: true,
  templateUrl: './pagination.component.html',
  styleUrls: ['./pagination.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationComponent {
  readonly pageInfo = input.required<PageInfo>();
  readonly showPageSize = input(false);
  readonly pageSizeOptions = input<number[]>([10, 25, 50]);
  readonly maxPageButtons = input(7);
  readonly showFirstLast = input(true);
  readonly size = input<PaginationSize>('md');
  readonly disabled = input(false);
  readonly containerClass = input('');
  @Output() pageChange = new EventEmitter<PaginationChangeEvent>();

  // ------------------ Derived values ------------------

  /** Assumes pageNumber is 1-based. */
  readonly currentPage = computed(() => this.pageInfo()?.pageNumber ?? 1);

  readonly pageSize = computed(() => this.pageInfo()?.pageSize ?? this.pageSizeOptions()[0]);

  readonly totalPages = computed(() => {
    const info: PageInfo = this.pageInfo();
    if (!info) return 1;

    if (info.totalPages && info.totalPages > 0) {
      return info.totalPages;
    }

    if (info.totalCount != null && info.pageSize > 0) {
      return Math.max(1, Math.ceil(info.totalCount / info.pageSize));
    }
    return 1;
  });

  readonly canGoPrev = computed(() => !this.disabled() && this.currentPage() > 1);
  readonly canGoNext = computed(() => !this.disabled() && this.currentPage() < this.totalPages());

  readonly visibleItems = computed<Array<number | 'ellipsis'>>(() => {
    const total: number = this.totalPages();
    const current: number = this.currentPage();
    const maxButtons: number = Math.max(3, this.maxPageButtons());

    if (total <= maxButtons) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }

    const items: (number | 'ellipsis')[] = [];

    const firstPage: 1 = 1;
    const lastPage: number = total;
    const siblings: number = Math.floor((maxButtons - 3) / 2);

    const start: number = Math.max(firstPage + 1, current - siblings);
    const end: number = Math.min(lastPage - 1, current + siblings);

    items.push(firstPage);

    if (start > firstPage + 1) {
      items.push('ellipsis');
    }

    for (let p: number = start; p <= end; p++) {
      items.push(p);
    }

    if (end < lastPage - 1) {
      items.push('ellipsis');
    }
    items.push(lastPage);

    return items;
  });

  readonly isSizeSm = computed(() => this.size() === 'sm');
  readonly isSizeLg = computed(() => this.size() === 'lg');
  readonly totalCount = computed(() => this.pageInfo()?.totalCount);
  readonly showSummary = computed(() => this.totalCount() !== undefined);

  // ------------------ Actions ------------------

  goToPage(page: number): void {
    if (this.disabled()) return;

    const clamped: number = Math.min(Math.max(page, 1), this.totalPages());

    if (clamped === this.currentPage()) return;

    this.emitChange(clamped, this.pageSize());
  }

  changePageSize(event: Event): void {
    if (this.disabled()) return;

    const target: HTMLSelectElement | null = event.target as HTMLSelectElement | null;
    const parsed: number = Number(target?.value ?? '');
    const newSize: number = Number.isNaN(parsed) || parsed <= 0 ? this.pageSize() : parsed;

    // reset to page 1 when page size changes
    this.emitChange(1, newSize);
  }

  next(): void {
    if (this.canGoNext()) {
      this.goToPage(this.currentPage() + 1);
    }
  }

  prev(): void {
    if (this.canGoPrev()) {
      this.goToPage(this.currentPage() - 1);
    }
  }

  first(): void {
    if (!this.disabled()) {
      this.goToPage(1);
    }
  }

  last(): void {
    if (!this.disabled()) {
      this.goToPage(this.totalPages());
    }
  }

  private emitChange(pageNumber: number, pageSize: number): void {
    this.pageChange.emit({ pageNumber, pageSize });
  }

  isNumber(item: number | 'ellipsis'): item is number {
    return typeof item === 'number';
  }

  ariaCurrent(page: number): 'page' | null {
    return page === this.currentPage() ? 'page' : null;
  }
}
