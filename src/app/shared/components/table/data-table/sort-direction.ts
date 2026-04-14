export type SortDirection = 0 | 1 | null;

export type SortState = {
	prop: string;
	sortField?: number | null;
	direction: SortDirection;
};

export const DEFAULT_SORT_DIRECTION: SortDirection = null;
const SORT_SEQUENCE: SortDirection[] = [DEFAULT_SORT_DIRECTION, 0, 1];

export function nextSortDirection(current: SortDirection = DEFAULT_SORT_DIRECTION): SortDirection {
	const index: number = SORT_SEQUENCE.indexOf(current);
	const nextIndex: number = index === -1 ? 1 : (index + 1) % SORT_SEQUENCE.length;
	return SORT_SEQUENCE[nextIndex] ?? DEFAULT_SORT_DIRECTION;
}

export function isSortDirectionActive(direction?: SortDirection | null): direction is 0 | 1 {
	return direction === 0 || direction === 1;
}

export function normalizeSortDirection(direction?: SortDirection | null): SortDirection {
	if (direction == null) return DEFAULT_SORT_DIRECTION;
	return isSortDirectionActive(direction) ? direction : DEFAULT_SORT_DIRECTION;
}
