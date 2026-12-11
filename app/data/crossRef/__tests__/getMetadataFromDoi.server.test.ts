import {
  httpClient,
  HttpError,
  type HttpResponse,
} from '@/cora/httpClient.server';
import { NotFoundError } from '@/errorHandling/NotFoundError';
import { TooManyRequestsError } from '@/errorHandling/TooManyRequestsError';
import type {
  CrossrefApiResponse,
  CrossrefWork,
} from '@/data/crossRef/crossRefTypes';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { getMetadataFromDoi } from '../getMetadataFromCrossRef.server';

vi.mock('@/cora/httpClient.server', async (importOriginal) => {
  const actual =
    await importOriginal<typeof import('@/cora/httpClient.server')>();
  return {
    ...actual,
    httpClient: { ...actual.httpClient, get: vi.fn() },
  };
});

describe('getMetadataFromDoi', async () => {
  it('rejects when no CrossRef mailto environment variable is not set', async () => {
    vi.stubEnv('CROSSREF_MAILTO', '');
    vi.stubEnv('CROSSREF_API_URL', 'https://api.crossref.org');

    await expect(getMetadataFromDoi('10.1000/xyz123')).rejects.toThrow(
      'Failed to fetch metadata from CrossRef: CROSSREF_MAILTO environment variable is not set',
    );
  });

  describe('CrossRef metadata cache', () => {
    const work = { publisher: 'Publisher' } as CrossrefWork;
    const response = {
      data: { status: 'ok', message: work },
    } as HttpResponse<CrossrefApiResponse<CrossrefWork>>;

    beforeEach(() => {
      vi.clearAllMocks();
      vi.stubEnv('CROSSREF_MAILTO', 'test@example.com');
      vi.stubEnv('CROSSREF_API_URL', 'https://api.crossref.org');
      vi.mocked(httpClient.get).mockResolvedValue(response);
    });

    afterEach(() => {
      vi.useRealTimers();
      vi.unstubAllEnvs();
    });

    it('caches successful results per DOI until the TTL expires', async () => {
      vi.useFakeTimers();
      const doi = '10.1000/cache-expiry';

      expect(await getMetadataFromDoi(doi)).toEqual(work);
      vi.advanceTimersByTime(24 * 60 * 60 * 1000 - 1);
      expect(await getMetadataFromDoi(doi)).toEqual(work);
      expect(httpClient.get).toHaveBeenCalledTimes(1);

      vi.advanceTimersByTime(1);
      await getMetadataFromDoi(doi);
      expect(httpClient.get).toHaveBeenCalledTimes(2);

      vi.stubEnv('CROSSREF_API_URL', 'https://other.example.com');
      await getMetadataFromDoi(doi);
      expect(httpClient.get).toHaveBeenCalledTimes(2);
      await getMetadataFromDoi('10.1000/another-doi');
      expect(httpClient.get).toHaveBeenCalledTimes(3);
    });

    it('does not cache failed requests', async () => {
      vi.mocked(httpClient.get).mockRejectedValueOnce(
        new HttpError(429, 'Rate limit exceeded.'),
      );

      await expect(
        getMetadataFromDoi('10.1000/cache-failure'),
      ).rejects.toBeInstanceOf(TooManyRequestsError);
      expect(await getMetadataFromDoi('10.1000/cache-failure')).toEqual(work);
      expect(httpClient.get).toHaveBeenCalledTimes(2);
    });

    it('evicts the least recently used entry when the cache is full', async () => {
      for (let i = 0; i < 1000; i++) {
        await getMetadataFromDoi(`10.1000/capacity-${i}`);
      }

      await getMetadataFromDoi('10.1000/capacity-0');
      await getMetadataFromDoi('10.1000/capacity-new');
      await getMetadataFromDoi('10.1000/capacity-0');
      expect(httpClient.get).toHaveBeenCalledTimes(1001);

      await getMetadataFromDoi('10.1000/capacity-1');
      expect(httpClient.get).toHaveBeenCalledTimes(1002);
    });
  });

  it('rejects when no CrossRef API url environment variable is set', async () => {
    vi.stubEnv('CROSSREF_MAILTO', 'test@example.com');
    vi.stubEnv('CROSSREF_API_URL', '');

    await expect(getMetadataFromDoi('10.1000/xyz123')).rejects.toThrow(
      'Failed to fetch metadata from CrossRef: CROSSREF_API_URL environment variable is not set',
    );
  });

  it('rejects with NotFoundError when no metadata is found from CrossRef', async () => {
    vi.stubEnv('CROSSREF_MAILTO', 'test@example.com');
    vi.stubEnv('CROSSREF_API_URL', 'https://api.crossref.org');

    vi.mocked(httpClient).get.mockRejectedValue(
      new HttpError(404, 'Resource not found.'),
    );

    const result = getMetadataFromDoi('10.1000/xyz123');
    await expect(result).rejects.toBeInstanceOf(NotFoundError);
    await expect(result).rejects.toThrow(
      'Failed to fetch metadata from CrossRef: Resource not found.',
    );
  });

  it('fails when CrossRef rate limit is reached', async () => {
    vi.stubEnv('CROSSREF_MAILTO', 'test@example.com');
    vi.stubEnv('CROSSREF_API_URL', 'https://api.crossref.org');

    vi.mocked(httpClient).get.mockRejectedValue(
      new HttpError(429, 'Rate limit exceeded.'),
    );

    const result = getMetadataFromDoi('10.1000/xyz123');
    await expect(result).rejects.toBeInstanceOf(TooManyRequestsError);
    await expect(result).rejects.toThrow(
      'Failed to fetch metadata from CrossRef: Rate limit exceeded.',
    );
  });

  it('fails when CrossRef returns an unexpected error', async () => {
    vi.stubEnv('CROSSREF_MAILTO', 'test@example.com');
    vi.stubEnv('CROSSREF_API_URL', 'https://api.crossref.org');

    vi.mocked(httpClient).get.mockRejectedValue(new HttpError(500, 'ERROR'));

    const result = getMetadataFromDoi('10.1000/xyz123');
    await expect(result).rejects.toBeInstanceOf(Error);
    await expect(result).rejects.toThrow(
      'Failed to fetch metadata from CrossRef: ERROR',
    );
  });

  it('fails when unexpected error occurs', async () => {
    vi.stubEnv('CROSSREF_MAILTO', 'test@example.com');
    vi.stubEnv('CROSSREF_API_URL', 'https://api.crossref.org');

    vi.mocked(httpClient).get.mockRejectedValue(new Error('ERROR'));

    const result = getMetadataFromDoi('10.1000/xyz123');
    await expect(result).rejects.toBeInstanceOf(Error);
    await expect(result).rejects.toThrow(
      'Failed to fetch metadata from CrossRef: ERROR',
    );
  });

  it('calls CrossRef API with correct URL and returns crossref work', async () => {
    vi.stubEnv('CROSSREF_MAILTO', 'test@example.com');
    vi.stubEnv('CROSSREF_API_URL', 'https://api.crossref.org');

    const mockCrossRefWork = {
      publisher: 'Uncontrolled Publisher',
    } as CrossrefWork;
    vi.mocked(httpClient).get.mockResolvedValue({
      data: { status: 'ok', message: mockCrossRefWork },
    } as HttpResponse<CrossrefApiResponse<CrossrefWork>>);

    await getMetadataFromDoi('10.1000/xyz123');

    expect(httpClient.get).toHaveBeenCalledWith(
      'https://api.crossref.org/works/10.1000/xyz123?mailto=test%40example.com',
    );
    const result = await getMetadataFromDoi('10.1000/xyz123');
    expect(result).toEqual(mockCrossRefWork);
  });
});
