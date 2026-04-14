import { EventEmitter } from "@angular/core";
import { PageInfo } from './paginated-response';
import { BehaviorSubject } from "rxjs";


export class Paginator {
  pageSizeOptions: number[] = [5, 10, 15];

  constructor(page: PageInfo) {
    this._page = page;

    this.pageChanged = new EventEmitter<number>();
    this.pageSizeChanged = new EventEmitter<number>();
  }

  private _page: PageInfo;

  public get pageNumber(): number {
    return this._page.pageNumber;
  }
  public set pageNumber(value: number) {
    this._page.pageNumber = value;
    this.pageChanged.emit();
  }

  public get pageSize(): number {
    return this._page.pageSize;
  }
  public set pageSize(value: number) {
    this._page.pageNumber = 1;
    this._page.pageSize = value;
    this.pageSizeChanged.emit();
  }

  reset(notify = false) {
    this._page.pageNumber = 1;
    if (notify) this.pageChanged.emit();
  }

  totalCount: BehaviorSubject<number> = new BehaviorSubject<number>(0);

  readonly pageChanged: EventEmitter<number>;
  readonly pageSizeChanged: EventEmitter<number>;
}
