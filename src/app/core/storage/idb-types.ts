export interface CacheEnvelope<T> {
  value: T;
  savedAt: number;
  expiresAt: number | null;
}

export interface CachePolicy {
  ttlMs?: number;
  purgeExpiredOnRead?: boolean;
}
