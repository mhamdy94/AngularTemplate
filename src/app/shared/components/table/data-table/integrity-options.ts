import { IconOptions } from './icon-options';
import { AnyValue } from '../../../models/value-types.model';

export type IntegrityOptions = {
    prop: string;
    successValue: AnyValue;
    icon: IconOptions;
    successClass?: string;
    errorClass?: string;
}
