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
import { describe, expect, it, vi } from 'vitest';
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
