import { TemplateRef } from '@angular/core';
import { IconOptions } from './icon-options';
import { Indexable } from '../../../models/value-types.model';

export type ActionTemplateContext<TRow extends object = Indexable> = {
  $implicit: TRow;
  action: ActionItem<TRow>;
};

export type ActionItem<TRow extends object = Indexable> = {
  id?: string | number;
  text?: string;
  iconSrc?: string;
  iconName?: string;
  handler?: (item: TRow, row?: TRow, event?: Event) => void;
  class?: string;
  tooltip?: string;
  isIcon?: boolean;
  iconOptions?: IconOptions;
  hide?: boolean | ((item: TRow) => boolean);
  disabled?: boolean | ((item: TRow) => boolean);
  getIconName?: (item: TRow) => string;
  template?: TemplateRef<ActionTemplateContext<TRow>>;
  ariaLabel?: string;
};