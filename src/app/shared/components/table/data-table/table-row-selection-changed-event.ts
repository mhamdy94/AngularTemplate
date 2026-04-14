import { AnyValue } from '../../../models/value-types.model';

export type TableRowSelectionChangedEvent = {
    initiator: string;
    value: AnyValue;
    selected: boolean;
}
