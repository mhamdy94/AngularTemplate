export interface PageInfo {
  totalCount: number;
  pageNumber: number;
  totalPages: number;
  pageSize: number;
}

export interface PageResponse<T> {
  data: T[];
  pageInfo: PageInfo;
}

export type SortDirection = 0 | 1 | null;

export type PaginatedResponse<T> = PageResponse<T>;

export interface PaginatedRequest {
  pageNumber?: number;
  pageSize?: number;
  sortField?: number | null;
  sortOrder?: number | null;
  sortDirection?: SortDirection;
  searchKeyword?: string | null;
  from?: string | null;
  to?: string | null;
}
