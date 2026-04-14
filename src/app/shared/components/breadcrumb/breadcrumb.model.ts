import { AnyValue, RouterCommands } from '../../models/value-types.model';

export interface BreadcrumbItem {
  label: string;
  routerLink?: string | RouterCommands;
  queryParams?: Record<string, AnyValue>;
  fragment?: string;
  href?: string;
  disabled?: boolean;
  isCurrentPage?: boolean;
  icon?: string;
  ariaLabel?: string;
}
