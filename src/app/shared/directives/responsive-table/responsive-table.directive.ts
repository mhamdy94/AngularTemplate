import { AfterViewInit, Directive, ElementRef, Input, OnInit, Renderer2, DestroyRef } from '@angular/core';
import { BehaviorSubject, combineLatest, map, tap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Directive({
    selector: '[responsive]',
    standalone: true,
})
export class ResponsiveTableDirective implements OnInit, AfterViewInit {

  @Input() expandColumns: string[] = [];

  constructor(
    private table: ElementRef<HTMLTableElement>,
    private renderer: Renderer2,
    private destroyRef: DestroyRef,
  ) {
    this.destroyRef.onDestroy(() => {
      this.theadObserver.disconnect();
      this.tbodyObserver.disconnect();
    });
  }

  private thead?: HTMLTableSectionElement | null;
  private tbody?: HTMLTableSectionElement | null;

  private theadChanged$ = new BehaviorSubject(true);
  private tbodyChanged$ = new BehaviorSubject(true);

  private theadObserver = new MutationObserver(() =>
    this.theadChanged$.next(true)
  );
  private tbodyObserver = new MutationObserver(() =>
    this.tbodyChanged$.next(true)
  );

  ngOnInit() {
    this.thead = this.table.nativeElement.querySelector('thead');
    this.tbody = this.table.nativeElement.querySelector('tbody');

    if (this.thead) {
      this.theadObserver.observe(this.thead, { childList: true });
    }

    if (this.tbody) {
      this.tbodyObserver.observe(this.tbody, { childList: true });
    }
  }

  ngAfterViewInit() {
    const thead: HTMLTableSectionElement | null | undefined = this.thead;
    const tbody: HTMLTableSectionElement | null | undefined = this.tbody;

    if (!thead || !tbody) {
      return;
    }

    this.renderer.addClass(thead, 'hidden-table-header-xs');
    let headRow: HTMLTableRowElement = thead.rows.item(0)!;
    if (!headRow) {
      headRow = thead.firstElementChild as HTMLTableRowElement ?? this.renderer.createElement('tr');
    }

    /**
     * Set the "data-column-name" attribute for every body row cell, either on
     * thead row changes (e.g. language changes) or tbody rows changes (add, delete).
     */
    combineLatest([this.theadChanged$, this.tbodyChanged$])
      .pipe(
        map(() => {
          const latestHeadRow: HTMLTableRowElement | null = thead.rows.item(0) as HTMLTableRowElement | null;
          const resolvedHeadRow: HTMLTableRowElement = latestHeadRow ?? headRow;
          const bodyRows: HTMLCollectionOf<HTMLTableRowElement> = (!tbody.rows || !tbody.rows.length)
            ? (tbody.children as HTMLCollectionOf<HTMLTableRowElement>)
            : tbody.rows;
          return {
            headRow: resolvedHeadRow,
            bodyRows
          }
        }),
        map(({ headRow, bodyRows }) => ({
          columnNames: Array.from(headRow.children).map(
            headerCell => headerCell.textContent! 
          ),
          rows: Array.from(bodyRows).filter(r =>
            r.classList.contains('data-row')).map(row => Array.from(row.children)),
          expandRows: Array.from(bodyRows).filter(r =>
            r.classList.contains('expand-row')).map(row => Array.from(row.children)),
          groupRows: Array.from(bodyRows).filter(r =>
            r.classList.contains('group-row'))
        })),
        tap((tableInfo) => {
          for (let i: number = 0; i < tableInfo.rows.length; i++) {
            const row: Element[] | undefined = tableInfo.rows[i];
            if (!row) continue;
            for (let j: number = 0; j < row.length; j++) {
              const cell: Element | undefined = row[j];
              if (!cell) continue;
              if (cell.getAttribute('data-column-name')) cell.className = `${cell.className} data-cell`;
            }
          }
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(({ columnNames, rows, expandRows }) => {
        if (!rows.length) return;
        rows.forEach(rowCells =>
          rowCells.forEach((cell, idx) => {
            if (columnNames[idx] && !!columnNames[idx].trim()) {
              this.renderer.addClass(cell, 'data-cell');
              this.renderer.setAttribute(
                cell,
                'data-column-name',
                columnNames[idx]
              )
            }
          }));
        if (this.expandColumns && this.expandColumns.length) {
          expandRows.forEach(rowCells => {
            rowCells.forEach(cell => {
              const expandIndex: number = (cell as HTMLTableCellElement).cellIndex;
              if (columnNames[expandIndex]) this.renderer.addClass(cell, 'data-cell');

              const expandName: string | undefined = this.expandColumns[expandIndex];
              if (expandName) {
                this.renderer.setAttribute(cell, 'data-column-name', expandName);
              }
            });
          });
        }
      });
  }

}
