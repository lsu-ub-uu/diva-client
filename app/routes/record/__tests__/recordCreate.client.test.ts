import { clientLoader } from '@/routes/record/recordCreate';
import { createMemoryRouter, RouterContextProvider } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

describe('record creation client loader', () => {
  it.each([
    ['/divaclient', 'journal-article', 'publication_journal-article'],
    ['/divaclient', 'unknown', 'selectedType'],
    ['/', 'journal-article', 'publication_journal-article'],
    ['/', 'unknown', 'selectedType'],
  ])(
    'keeps the correct path with basename %s and DOI type %s',
    async (basename, type, expectedType) => {
      vi.stubGlobal(
        'fetch',
        async () =>
          new Response(JSON.stringify({ message: { type } }), {
            headers: { 'Content-Type': 'application/json' },
          }),
      );
      const router = createMemoryRouter(
        [
          { path: '/start' },
          {
            path: '/:recordType/create',
            loader: ({ request, params }) =>
              clientLoader({
                request,
                url: new URL(request.url),
                params: { recordType: params.recordType! },
                pattern: '/:recordType/create',
                context: new RouterContextProvider(),
                serverLoader: async () =>
                  ({
                    formDefinition: { validationTypeId: 'selectedType' },
                  }) as never,
              }),
          },
        ],
        {
          basename,
          initialEntries: [`${basename === '/' ? '' : basename}/start`],
        },
      );

      await router.navigate(
        '/diva-output/create?doiToCopyFrom=10.1000%2Fexample',
      );

      expect(router.state.errors).toBeNull();
      expect(router.state.location.pathname).toBe(
        `${basename === '/' ? '' : basename}/diva-output/create`,
      );
      const searchParams = new URLSearchParams(router.state.location.search);
      expect(searchParams.get('doiToCopyFrom')).toBe('10.1000/example');
      expect(searchParams.get('validationType')).toBe(expectedType);
      router.dispose();
    },
  );

  it('adds the DOI validation type to the create URL', async () => {
    vi.stubGlobal(
      'fetch',
      async () =>
        new Response(JSON.stringify({ message: { type: 'journal-article' } }), {
          headers: { 'Content-Type': 'application/json' },
        }),
    );
    const request = new Request(
      'http://localhost/diva-output/create?doiToCopyFrom=10.1000%2Fexample',
    );

    const result = await clientLoader({
      request,
      url: new URL(request.url),
      pattern: '/:recordType/create',
      context: new RouterContextProvider(),
      params: { recordType: 'diva-output' },
      serverLoader: async () => {
        throw new Error('Server loader should not run before redirect');
      },
    });

    expect(result).toBeInstanceOf(Response);
    const location = new URL(
      (result as Response).headers.get('Location')!,
      request.url,
    );
    expect(location.searchParams.get('doiToCopyFrom')).toBe('10.1000/example');
    expect(location.searchParams.get('validationType')).toBe(
      'publication_journal-article',
    );
  });

  it('merges DOI values into the server defaults when the type is known', async () => {
    vi.stubGlobal(
      'fetch',
      async () =>
        new Response(
          JSON.stringify({
            message: { type: 'journal-article', title: ['Imported title'] },
          }),
          { headers: { 'Content-Type': 'application/json' } },
        ),
    );
    const request = new Request(
      'http://localhost/diva-output/create?doiToCopyFrom=10.1000%2Fexample&validationType=publication_journal-article',
    );
    const serverData = {
      formDefinition: { validationTypeId: 'publication_journal-article' },
      copyFromRoots: [],
      defaultValues: {
        output: { titleInfo: { title: { value: '' } }, other: 'preserved' },
      },
    };

    const result = await clientLoader({
      request,
      url: new URL(request.url),
      pattern: '/:recordType/create',
      context: new RouterContextProvider(),
      params: { recordType: 'diva-output' },
      serverLoader: async () => serverData as never,
    });

    expect(result).toMatchObject({
      doiValues: {
        output: { titleInfo: { title: { value: 'Imported title' } } },
      },
      defaultValues: {
        output: {
          titleInfo: { title: { value: 'Imported title' } },
          other: 'preserved',
        },
      },
    });
  });

  it('keeps copied record values ahead of DOI values', async () => {
    vi.stubGlobal(
      'fetch',
      async () =>
        new Response(
          JSON.stringify({
            message: { type: 'journal-article', title: ['Imported title'] },
          }),
          { headers: { 'Content-Type': 'application/json' } },
        ),
    );
    const request = new Request(
      'http://localhost/diva-output/create?copyFrom=123&doiToCopyFrom=10.1000%2Fexample&validationType=publication_journal-article',
    );
    const result = await clientLoader({
      request,
      url: new URL(request.url),
      pattern: '/:recordType/create',
      context: new RouterContextProvider(),
      params: { recordType: 'diva-output' },
      serverLoader: async () =>
        ({
          copyFromRoots: ['output'],
          defaultValues: {
            output: { titleInfo: { title: { value: 'Copied title' } } },
          },
        }) as never,
    });

    expect(result).toMatchObject({
      defaultValues: {
        output: { titleInfo: { title: { value: 'Copied title' } } },
      },
    });
  });

  it('returns an unsuccessful DOI lookup without adding a URL parameter', async () => {
    vi.stubGlobal(
      'fetch',
      async () => new Response('Not found', { status: 404 }),
    );
    const request = new Request(
      'http://localhost/diva-output/create?doiToCopyFrom=10.1000%2Fmissing',
    );
    const result = await clientLoader({
      request,
      url: new URL(request.url),
      pattern: '/:recordType/create',
      context: new RouterContextProvider(),
      params: { recordType: 'diva-output' },
      serverLoader: async () => ({ validationTypes: [] }) as never,
    });

    expect(result).toMatchObject({
      validationTypes: [],
      doiLookupFailed: true,
    });
  });

  it('adds the server-selected type when the DOI type is unsupported', async () => {
    vi.stubGlobal(
      'fetch',
      async () =>
        new Response(JSON.stringify({ message: { type: 'unknown' } }), {
          headers: { 'Content-Type': 'application/json' },
        }),
    );
    const request = new Request(
      'http://localhost/diva-output/create?doiToCopyFrom=10.1000%2Fexample',
    );
    const result = await clientLoader({
      request,
      url: new URL(request.url),
      pattern: '/:recordType/create',
      context: new RouterContextProvider(),
      params: { recordType: 'diva-output' },
      serverLoader: async () =>
        ({ formDefinition: { validationTypeId: 'selectedType' } }) as never,
    });

    const location = new URL(
      (result as Response).headers.get('Location')!,
      request.url,
    );
    expect(location.searchParams.get('validationType')).toBe('selectedType');
  });
});
