import { afterEach, describe, expect, it, vi } from 'vitest';
import { createCache } from '../cache.server';

afterEach(() => {
  vi.useRealTimers();
});

describe('createCache', () => {
  it('caches values per key and starts the TTL when the fetch completes', async () => {
    vi.useFakeTimers();
    const withCache = createCache<number>({ ttlMs: 100, maxEntries: 2 });
    const fetcher = vi.fn(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
      return 42;
    });

    const first = withCache('a', fetcher);
    await vi.advanceTimersByTimeAsync(50);
    expect(await first).toBe(42);
    vi.advanceTimersByTime(99);
    expect(await withCache('a', fetcher)).toBe(42);
    expect(fetcher).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(1);
    const expired = withCache('a', fetcher);
    await vi.advanceTimersByTimeAsync(50);
    expect(await expired).toBe(42);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('evicts the least recently used entry and keeps caches independent', async () => {
    const withCache = createCache<string>({ ttlMs: 1000, maxEntries: 2 });
    const otherCache = createCache<number>({ ttlMs: 1000, maxEntries: 2 });
    const fetcher = vi.fn(async () => 'value');

    await withCache('a', fetcher);
    await withCache('b', fetcher);
    await withCache('a', fetcher);
    await withCache('c', fetcher);
    expect(await otherCache('a', async () => 42)).toBe(42);
    await withCache('a', fetcher);
    expect(fetcher).toHaveBeenCalledTimes(3);
    await withCache('b', fetcher);
    expect(fetcher).toHaveBeenCalledTimes(4);
  });

  it('does not cache failed fetches', async () => {
    const withCache = createCache<string>({ ttlMs: 1000, maxEntries: 2 });
    const fetcher = vi
      .fn<() => Promise<string>>()
      .mockRejectedValueOnce(new Error('failed'))
      .mockResolvedValue('value');

    await expect(withCache('a', fetcher)).rejects.toThrow('failed');
    expect(await withCache('a', fetcher)).toBe('value');
    expect(fetcher).toHaveBeenCalledTimes(2);
  });

  it('rejects invalid cache options', () => {
    expect(() => createCache({ ttlMs: 0, maxEntries: 1 })).toThrow();
    expect(() => createCache({ ttlMs: Infinity, maxEntries: 1 })).toThrow();
    expect(() => createCache({ ttlMs: 1, maxEntries: 0 })).toThrow();
    expect(() => createCache({ ttlMs: 1, maxEntries: 1.5 })).toThrow();
  });
});
