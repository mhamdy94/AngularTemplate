import { CacheEnvelope } from './idb-types';
import { StorableValue } from '../../shared/models/value-types.model';

export type AppDbSchema = {
  lookups: CacheEnvelope<StorableValue>;
  auth: CacheEnvelope<StorableValue>;
};
