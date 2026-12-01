import { it, expect, describe, vi } from 'vitest';
import { mapDoiToValidationType as mapDoiToDefaultValue } from '../mapDoiToDefaultValue';

const mockCrossrefWork = (message: Record<string, unknown>) => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify({ status: 'ok', message }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
};

/* describe('mapDoiToValidationType', async () => {
  it.each([
    ['Article in scientific journal', 'publication_journal-article', true],
    ['Review article', 'publication_review-article', true],
    ['Book', 'publication_book', false],
  ])(
    'maps Crossref type "%s" to a validation type: %s',
    (crossrefType, _validationType, shouldMap) => {
      const data = mapDoiToDefaultValue(crossrefType);

      if (shouldMap) {
        expect(data).not.toBeUndefined();
      } else {
        expect(data).toBeUndefined();
      }
    },
  );
  it.todo('does not map Book', async () => {
    expect(mapDoiToDefaultValue('Book')).toBeUndefined();
  });
}); */
describe('non-optional fields', async () => {
  it.todo('maps publisher', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it('maps title', async () => {
    const doi = '10.1000/example';
    const mock = {
      title: ['Example Title'],
    };
    mockCrossrefWork(mock);
    const maping = await mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({
      titleInfo: {
        title: {
          value: 'Example Title',
        },
      },
    });
  });
  it('maps multiple titles', async () => {
    const doi = '10.1000/example';
    const mock = {
      title: ['Example Title', 'Another Title', 'Third Title'],
    };
    mockCrossrefWork(mock);
    const maping = await mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({
      titleInfo: {
        title: {
          _lang: '',
          value: 'Example Title',
        },
      },
      titleInfo_type_alternative: [
        {
          _lang: '',
          _type: 'alternative',
          title: {
            value: 'Another Title',
          },
        },
        {
          _lang: '',
          _type: 'alternative',
          title: {
            value: 'Third Title',
          },
        },
      ],
    });
  });
  it.todo('maps references-count', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps is-referenced-by-count', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps prefix', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it('maps DOI', async () => {
    const doi = '10.1000/example';
    const mock = {
      DOI: '10.1000/example',
    };
    mockCrossrefWork(mock);
    const maping = await mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({
      doi: '10.1000/example',
    });
  });
  it.todo('maps URL', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps member', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it('maps type', async () => {
    const doi = '10.1000/example';
    const mock = {
      type: 'journal-article',
    };
    mockCrossrefWork(mock);
    const maping = await mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({
      name: 'recordInfo',
      children: [
        {
          name: 'validationType',
          children: [
            {
              name: 'linkedRecordType',
              value: 'validationType',
            },
            {
              name: 'linkedRecordId',
              value: 'publication_journal-article',
            },
          ],
        },
      ],
    });
  });
  it.todo('maps created', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps deposited', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps indexed', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps issued', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
});
describe('optional fields', async () => {
  it.todo('maps posted', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });

  it.todo('maps accepted', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });

  it('maps subtitle', async () => {
    const doi = '10.1000/example';
    const mock = {
      subtitle: ['Example SubTitle', 'Another SubTitle', 'Third SubTitle'],
    };
    mockCrossrefWork(mock);
    const maping = await mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({
      titleInfo: {
        subtitle: {
          _lang: '',
          value: 'Example SubTitle',
        },
      },
      titleInfo_type_alternative: [
        {
          _lang: '',
          _type: 'alternative',
          subtitle: {
            value: 'Another SubTitle',
          },
        },
        {
          _lang: '',
          _type: 'alternative',
          subtitle: {
            value: 'Third SubTitle',
          },
        },
      ],
    });
  });
  it.todo('maps container-title', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps short-container-title', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps group-title', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps issue', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps volume', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps page', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps article-number', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps published-print', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps published-online', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps subject', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps ISSN', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps issn-type', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps ISBN', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps archive', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });

  it.todo('maps license', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });

  it.todo('maps funder', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });

  it.todo('maps assertion', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps author', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });

  it.todo('maps editor', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps chair', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps translator', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps update-to', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps update-policy', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps link', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps clinical-trial-number', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps alternative-id', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps reference', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps content-domain', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps relation', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps review', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps publisher-location', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps original-title', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
  it.todo('maps short-title', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });

  it.todo('maps abstract', async () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual({});
  });
});
