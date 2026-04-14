import { Signal, TemplateRef } from '@angular/core';
import { ColumnDisplay } from './column-display';
import { SortDirection } from './sort-direction';
import { AnyValue, Indexable } from '../../../models/value-types.model';

export type ColumnDef = {
  prop: string;
  title: string | Signal<string>;
  titleTemplate?: TemplateRef<object>;
  cellTemplate?: TemplateRef<object>;
  hide?: boolean;

  sort?: boolean;
  sortDirection?: SortDirection;
  sortField?: number | null;

  display: ColumnDisplay | ((element: Indexable) => ColumnDisplay);

  value?: string;
  thClass?: string;
  tdClass?: string;

  arrayProp?: string;
  sumProp?: string;

  dateFormat?: string;
  timeFormat?: string;

  currencyCode?: string;
  numberFormat?: string;
  percentFormat?: string;

  tooltipGap?: number;
  tooltipClass?: string;
  tooltipPosition?: 'top' | 'bottom' | 'before' | 'after';

  expand?: boolean;

  tagClass?: (value: AnyValue, row?: Indexable) => string;
  handler?: (row: Indexable) => boolean;
  tooltip?: (row: Indexable) => string;
  transform?: (value: AnyValue, row?: Indexable) => AnyValue;
  statusClassPrefix?: string;
  statusLabelKey?: (value: AnyValue, row?: Indexable) => string | Signal<string> | null | undefined;
};
