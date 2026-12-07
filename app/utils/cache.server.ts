interface CacheOptions {
  ttlMs: number;
  maxEntries: number;
}

/**
 * Creates a per-process cache. Values are returned by reference; concurrent
 * misses may invoke the fetcher more than once.
 */
export const createCache = <T>({ ttlMs, maxEntries }: CacheOptions) => {
  if (!Number.isFinite(ttlMs) || ttlMs <= 0) {
    throw new RangeError('Cache TTL must be a positive finite number');
  }
  if (!Number.isSafeInteger(maxEntries) || maxEntries <= 0) {
    throw new RangeError('Cache maxEntries must be a positive integer');
  }

  const cache = new Map<string, { value: T; expiresAt: number }>();

  return async (key: string, fetcher: () => Promise<T>): Promise<T> => {
    const cached = cache.get(key);
    if (cached) {
      cache.delete(key);
      if (cached.expiresAt > Date.now()) {
        cache.set(key, cached);
        return cached.value;
      }
    }

    const value = await fetcher();
    cache.delete(key);
    if (cache.size >= maxEntries) {
      const oldestKey = cache.keys().next().value;
      if (oldestKey !== undefined) cache.delete(oldestKey);
    }
    cache.set(key, { value, expiresAt: Date.now() + ttlMs });
    return value;
  };
};
