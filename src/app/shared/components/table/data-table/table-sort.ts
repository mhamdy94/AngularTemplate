import { EventEmitter } from '@angular/core';
import { SortDirection } from './sort-direction';

/** The current sort state. */
export declare interface Sort {
  /** The id of the column being sorted. */
  active: string;
  /** The sort direction. */
  direction: SortDirection;
}

export class TableSort {
  private _sort: Sort;

  active?: string;
  constructor(sort: Sort) {
    this._sort = sort;
    this.sortChanged = new EventEmitter<Sort>();
  }

  get direction(): SortDirection {
    return this._sort.direction;
  }
  set direction(direction: SortDirection) {
    this._sort.direction = direction;
    this.sortChanged.emit(this._sort);
  }

  public get sort(): Sort {
    return this._sort;
  }
  public set sort(value: Sort) {
    this._sort = value;
    this.active = value.active;
    this.sortChanged.emit(value);
  }

  readonly sortChanged: EventEmitter<Sort>;
}
