import { PaginatedRequest } from './pagination.model';

export type ListFilterBase = PaginatedRequest & {
  selectionOptions?: {
    markSelectedResult?: boolean;
    selectedItems?: Array<string | number>;
    valueProp?: string;
  };
};

export type IdListFilter = ListFilterBase & {
  filterId?: string;
};

export type AddonListFilter = ListFilterBase & {
  addonType?: number;
};

export type ProductListFilter = ListFilterBase & {
  showActive?: boolean;
  showInActive?: boolean;
  type?: number;
};
