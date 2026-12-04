import { createServer, type Server } from 'node:http';
import { sessionContext } from '@/auth/sessionMiddleware.server';
import { action } from '@/routes/record/recordCreate';
import { createInstance } from 'i18next';
import { RouterContextProvider } from 'react-router';
import { createFormData } from 'remix-hook-form';
import { i18nContext } from 'server/i18n';
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

describe('record creation action', () => {
  let server: Server;
  let serverUrl: string;

  beforeAll(async () => {
    server = createServer((request, response) => {
      if (request.url?.startsWith('/works/')) {
        response.writeHead(200, { 'Content-Type': 'application/json' });
        response.end(
          JSON.stringify({
            message: {
              type: request.url.endsWith('unknown')
                ? 'unknown'
                : 'journal-article',
            },
          }),
        );
      } else {
        response.writeHead(503);
        response.end('Cora unavailable');
      }
    });
    await new Promise<void>((resolve) =>
      server.listen(0, '127.0.0.1', resolve),
    );
    const address = server.address();
    if (!address || typeof address === 'string') {
      throw new Error('No server address');
    }
    serverUrl = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  });

  beforeEach(() => {
    const fetch = globalThis.fetch;
    vi.stubGlobal(
      'fetch',
      (input: string | URL | Request, init?: RequestInit) => {
        const url = new URL(input instanceof Request ? input.url : input);
        const path =
          url.hostname === 'api.crossref.org' ? url.pathname : '/cora';
        return fetch(`${serverUrl}${path}`, init);
      },
    );
  });

  const submit = (search: string, values: Record<string, unknown> = {}) => {
    const context = new RouterContextProvider();
    context.set(sessionContext, {
      auth: undefined,
      notification: undefined,
      setAuth: () => { },
      removeAuth: () => { },
      flashNotification: () => { },
      destroySession: () => { },
    });
    context.set(
      i18nContext,
      Object.assign(createInstance(), { language: 'en' as const }),
    );
    const request = new Request(`http://localhost/output/create${search}`, {
      method: 'POST',
      body: createFormData(values),
    });
    return action({
      request,
      context,
      params: { recordType: 'output' },
      pattern: '/:recordType/create',
      url: new URL(request.url),
    });
  };

  it('requires an explicit validation type for DOI submissions', async () => {
    await expect(submit('?doiToCopyFrom=10.1000/example')).rejects.toThrow(
      'divaClient_missingValidationTypeIdText',
    );
  });

  it('uses the submitted validation type when the DOI URL has none', async () => {
    await expect(
      submit('?doiToCopyFrom=10.1000/example', {
        output: {
          recordInfo: {
            validationType: { value: 'publication_journal-article' },
          },
        },
      }),
    ).rejects.toMatchObject({ status: 503 });
  });

  it('prefers an explicit validation type over the DOI', async () => {
    await expect(
      submit('?validationType=explicit&doiToCopyFrom=10.1000/unknown'),
    ).rejects.toMatchObject({ status: 503 });
  });
});
