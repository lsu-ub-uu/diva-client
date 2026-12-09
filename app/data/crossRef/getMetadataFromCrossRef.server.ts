import { httpClient, HttpError } from '@/cora/httpClient.server';
import { NotFoundError } from '@/errorHandling/NotFoundError';
import { TooManyRequestsError } from '@/errorHandling/TooManyRequestsError';
import { createCache } from '@/utils/cache.server';
import type {
  CrossrefApiResponse,
  CrossrefWork,
} from '@/data/crossRef/crossRefTypes';

const withCache = createCache<CrossrefWork>({
  ttlMs: 24 * 60 * 60 * 1000,
  maxEntries: 1000,
});

export const getMetadataFromDoi = async (
  doi: string,
): Promise<CrossrefWork> => {
  const { mailto, apiUrl } = getEnvVars();

  try {
    const requestUrl = new URL(
      import.meta.env.MODE === 'development'
        ? `http://localhost:${process.env.PORT || '5173'}/devCrossref/works/${doi}`
        : `${apiUrl}/works/${doi}`,
    );
    requestUrl.searchParams.set('mailto', mailto);

    return await withCache(doi, async () => {
      const response = await httpClient.get<CrossrefApiResponse<CrossrefWork>>(
        requestUrl.toString(),
      );
      return response.data.message;
    });
  } catch (error) {
    if (error instanceof HttpError) {
      if (error.status === 404) {
        throw new NotFoundError(
          `Failed to fetch metadata from CrossRef: Resource not found.`,
        );
      }

      if (error.status === 429) {
        throw new TooManyRequestsError(
          `Failed to fetch metadata from CrossRef: Rate limit exceeded.`,
        );
      }

      throw new Error(`Failed to fetch metadata from CrossRef: ${error.body}`);
    }
    throw new Error(
      `Failed to fetch metadata from CrossRef: ${(error as Error).message}`,
    );
  }
};

export const getEnvVars = () => {
  const mailto = process.env.CROSSREF_MAILTO;
  if (!mailto) {
    throw new Error(
      'Failed to fetch metadata from CrossRef: CROSSREF_MAILTO environment variable is not set',
    );
  }

  const apiUrl = process.env.CROSSREF_API_URL;
  if (!apiUrl) {
    throw new Error(
      'Failed to fetch metadata from CrossRef: CROSSREF_API_URL environment variable is not set',
    );
  }
  return { mailto, apiUrl };
};
