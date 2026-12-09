import express from 'express';
import { createServer } from 'node:http';
import { once } from 'node:events';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { devCrossref } from '../devCrossref';
import { getMetadataFromDoi } from '@/data/crossRef/getMetadataFromCrossRef.server';
import { NotFoundError } from '@/errorHandling/NotFoundError';
import { TooManyRequestsError } from '@/errorHandling/TooManyRequestsError';

describe('development CrossRef endpoint', () => {
  const app = express();
  app.get('/devCrossref/works/*doi', devCrossref);
  const server = createServer(app);
  let apiUrl: string;

  beforeAll(async () => {
    server.listen(0, '127.0.0.1');
    await once(server, 'listening');
    const { port } = server.address() as AddressInfo;
    apiUrl = `http://127.0.0.1:${port}/devCrossref`;
  });

  beforeEach(() => {
    vi.stubEnv('MODE', 'development');
    vi.stubEnv('PORT', new URL(apiUrl).port);
    vi.stubEnv('CROSSREF_API_URL', `${new URL(apiUrl).origin}/unexpected-crossref`);
    vi.stubEnv('CROSSREF_MAILTO', 'test@example.com');
  });

  afterAll(async () => {
    vi.unstubAllEnvs();
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  it('returns a CrossRef work envelope for the success DOI', async () => {
    const response = await fetch(
      `${apiUrl}/works/10.1000/success?mailto=test%40example.com`,
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({
      status: 'ok',
      'message-type': 'work',
      'message-version': '1.0.0',
      message: {
        DOI: '10.1000/success',
        title: ['Example Title'],
        publisher: 'Example Publisher',
        type: 'journal-article',
      },
    });
  });

  it('imports the success response through the real HTTP client', async () => {
    await expect(getMetadataFromDoi('10.1000/success')).resolves.toMatchObject({
      DOI: '10.1000/success',
      title: ['Example Title'],
    });
  });

  it.each([
    ['10.1000/not-found', 404, 'Resource not found.'],
    ['10.1000/rate-limit', 429, 'Rate limit exceeded.'],
    ['10.1000/server-error', 500, 'Internal server error.'],
    ['10.1000/unknown', 404, 'Resource not found.'],
  ])('returns the expected HTTP error for %s', async (doi, status, body) => {
    const response = await fetch(`${apiUrl}/works/${doi}`);

    expect(response.status).toBe(status);
    expect(await response.text()).toBe(body);
  });

  it.each([
    ['10.1000/not-found', NotFoundError, 'Resource not found.'],
    ['10.1000/rate-limit', TooManyRequestsError, 'Rate limit exceeded.'],
    ['10.1000/server-error', Error, 'Internal server error.'],
  ])('translates the HTTP error for %s', async (doi, errorType, message) => {
    const result = getMetadataFromDoi(doi);

    await expect(result).rejects.toBeInstanceOf(errorType);
    await expect(result).rejects.toThrow(
      `Failed to fetch metadata from CrossRef: ${message}`,
    );
  });
});