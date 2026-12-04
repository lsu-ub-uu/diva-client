import { it, expect, describe, vi } from 'vitest';
import { mapDoiToDefaultValue } from '../mapDoiToDefaultValue';

const mockCrossrefWork = (message: Record<string, unknown>) => {
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify({ status: 'ok', message }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    }),
  );
};

describe('mapDoiToDefaultValue', async () => {
  describe('non-optional fields', async () => {
    it('maps publisher', async () => {
      const doi = '10.1000/example';
      const mock = {
        publisher: 'Uncontrolled Publisher',
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          name_otherType_publisher_type_corporate: [
            {
              namePart_type_publisher: { value: 'Uncontrolled Publisher' },
            },
          ],
        },
      });
    });
    it('maps title', async () => {
      const doi = '10.1000/example';
      const mock = {
        title: ['Example Title'],
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          titleInfo: {
            title: {
              value: 'Example Title',
            },
          },
        },
      });
    });
    it('maps lanugage', async () => {
      const doi = '10.1000/example';
      const mock = {
        language: 'en',
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          language: [
            {
              'languageTerm_authority_iso639-2b_type_code': {
                value: 'eng',
                _type: 'code',
                _authority: 'iso639-2b',
              },
            },
          ],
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
        output: {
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
        },
      });
    });
    it('does not map references, reference-count, references-count or is-referenced-by-count', async () => {
      const doi = '10.1000/example';
      const mock = {
        references: [{ DOI: '10.1000/cited' }],
        'reference-count': 5,
        'references-count': 5,
        'is-referenced-by-count': 5,
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toBeUndefined();
    });
    it('maps prefix', async () => {
      const doi = '10.1000/example';
      const mock = {
        prefix: '10.1000',
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toBeUndefined();
    });
    it('maps DOI', async () => {
      const doi = '10.1000/example';
      const mock = {
        DOI: '10.1000/example',
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          identifier_type_doi: {
            value: '10.1000/example',
          },
        },
      });
    });
    it('maps URL', async () => {
      const doi = '10.1000/example';
      const mock = {
        url: 'http://example.com',
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          url: { value: 'http://example.com' },
        },
      });
    });
    it('maps member', async () => {
      const doi = '10.1000/example';
      const mock = {
        member: '123',
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toBeUndefined();
    });
    /* it.skip('maps type', async () => {
      const doi = '10.1000/example';
      const mock = {
        type: 'journal-article',
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        recordInfo: {
          validationType: {
            value: 'publication_journal-article',
          },
        },
      });
    }); */
    it.each([
      [
        'Article in scientific journal',
        'journal-article',
        'publication_journal-article',
      ],
      ['Report', 'report', 'publication_report'],
      ['Non-Cora type', 'standard', undefined],
    ])(
      'only maps Crossref type "%s" to specific validation type',
      async (_label, crossrefType, validationType) => {
        const doi = '10.1000/example';
        mockCrossrefWork({ type: crossrefType, title: ['Example Title'] });
        const maping = await mapDoiToDefaultValue(doi);

        if (validationType) {
          expect(maping).toMatchObject({
            output: {
              recordInfo: {
                validationType: {
                  value: validationType,
                },
              },
            },
          });
        } else {
          expect(maping).toBeUndefined();
        }
      },
    );
    it('does not map created', async () => {
      const doi = '10.1000/example';
      const mock = {
        created: {
          'date-parts': [[2021, 5, 3]],
          'date-time': '2021-05-03T13:44:25Z',
          timestamp: 1620049465000,
        },
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toBeUndefined();
    });
    it('does not map deposited', async () => {
      const doi = '10.1000/example';
      const mock = {
        deposited: {
          'date-parts': [[2021, 5, 3]],
          'date-time': '2021-05-03T13:44:25Z',
          timestamp: 1620049465000,
        },
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toBeUndefined();
    });
    it('does not map indexed', async () => {
      const doi = '10.1000/example';
      const mock = {
        indexed: {
          'date-parts': [[2021, 5, 3]],
          'date-time': '2021-05-03T13:44:25Z',
          timestamp: 1620049465000,
        },
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toBeUndefined();
    });
    it('maps issued', async () => {
      const doi = '10.1000/example';
      const mock = {
        issued: {
          'date-parts': [[2021, 3, 24]],
        },
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          originInfo: {
            dateIssued: {
              year: { value: '2021' },
              month: { value: '03' },
              day: { value: '24' },
            },
          },
        },
      });
    });
  });
  describe('optional fields', async () => {
    it('maps posted', async () => {
      const doi = '10.1000/example';
      const mock = {
        posted: {
          'date-parts': [[2021, 3, 24]],
        },
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          originInfo: {
            dateOther_type_online: {
              year: { value: '2021' },
              month: { value: '03' },
              day: { value: '24' },
            },
          },
        },
      });
    });

    it('maps accepted', async () => {
      const doi = '10.1000/example';
      const mock = {
        accepted: {
          'date-parts': [[2021, 3, 24]],
        },
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          originInfo: {
            dateOther_type_accepted: {
              year: { value: '2021' },
              month: { value: '03' },
              day: { value: '24' },
            },
          },
        },
      });
    });

    it('maps update-to retracted', async () => {
      const doi = '10.1000/example';
      const mock = {
        'update-to': {
          updated: {
            'date-parts': [[2021, 3, 24]],
          },
          type: 'retracted',
          label: 'Retracted',
          DOI: doi,
        },
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          originInfo: {
            dateOther_type_retracted: {
              year: { value: '2021' },
              month: { value: '03' },
              day: { value: '24' },
            },
          },
        },
      });
    });

    it('maps subtitle', async () => {
      const doi = '10.1000/example';
      const mock = {
        subtitle: ['Example SubTitle', 'Another SubTitle', 'Third SubTitle'],
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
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
        },
      });
    });
    it('maps container-title', async () => {
      const doi = '10.1000/example';
      const mock = {
        'container-title': ['Clinical and Experimental Immunology'],
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          relatedItem_type_journal: {
            titleInfo: {
              title: { value: 'Clinical and Experimental Immunology' },
            },
          },
        },
      });
    });
    it.todo('maps short-container-title', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({});
    });
    it.todo('maps group-title', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({});
    });
    it('maps issue', async () => {
      const doi = '10.1000/example';
      const mock = {
        issue: '3',
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          part: {
            detail_type_issue: {
              number: { value: '3' },
            },
          },
        },
      });
    });
    it('maps volume', async () => {
      const doi = '10.1000/example';
      const mock = {
        volume: '12',
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          part: {
            detail_type_volume: {
              number: { value: '12' },
            },
          },
        },
      });
    });
    it('maps page', async () => {
      const doi = '10.1000/example';
      const mock = {
        page: '3-4',
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          part: {
            extent: {
              start: {
                value: '3',
              },
              end: {
                value: '4',
              },
            },
          },
        },
      });
    });
    it('maps article-number', async () => {
      const doi = '10.1000/example';
      const mock = {
        'article-number': '3',
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          part: {
            detail_type_artNo: {
              number: { value: '3' },
            },
          },
        },
      });
    });
    it.todo('maps published-print', async () => {
      const doi = '10.1000/example';
      const mock = {
        issued: {
          'date-parts': [[2021, 3, 24]],
        },
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          originInfo: {
            dateIssued: {
              year: { value: '2021' },
              month: { value: '03' },
              day: { value: '24' },
            },
          },
        },
      });
    });
    it('maps published-online', async () => {
      const doi = '10.1000/example';
      const mock = {
        'published-online': {
          'date-parts': [[2021, 3, 24]],
        },
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          originInfo: {
            dateOther_type_online: {
              year: { value: '2021' },
              month: { value: '03' },
              day: { value: '24' },
            },
          },
        },
      });
    });
    it('maps subject', async () => {
      const doi = '10.1000/example';
      const mock = {
        subject: ['Life Sciences', 'Health Sciences'],
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          subject: [
            {
              topic: { value: 'Life Sciences' },
            },
            {
              topic: { value: 'Health Sciences' },
            },
          ],
        },
      });
    });
    it('maps ISSN with issn-type', async () => {
      const doi = '10.1000/example';
      const mock = {
        ISSN: ['0009-9104', '1365-2249'],
        'issn-type': [
          {
            value: '0009-9104',
            type: 'print',
          },
          {
            value: '1365-2249',
            type: 'electronic',
          },
        ],
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          identifier_displayLabel_pissn_type_issn: {
            value: '0009-9104',
          },
          identifier_displayLabel_eissn_type_issn: {
            value: '1365-2249',
          },
        },
      });
    });
    it('maps ISBN with isbn-type', async () => {
      const doi = '10.1000/example';
      const mock = {
        ISBN: ['978-92-893-8293-9', '978-92-893-8294-6'],
        'issn-type': [
          {
            value: '978-92-893-8293-9',
            type: 'print',
          },
          {
            value: '1365-2249',
            type: 'electronic',
          },
        ],
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          identifier_type_isbn: [
            {
              _displayLabel: 'print',
              value: '978-92-893-8293-9',
            },
            {
              _displayLabel: 'online',
              value: '978-92-893-8294-6',
            },
          ],
        },
      });
    });
    it.todo('maps archive', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({ output: {} });
    });

    it.todo('maps license', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({ output: {} });
    });

    it.todo('maps funder', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({ output: {} });
    });

    it.todo('maps assertion', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({ output: {} });
    });
    it('maps author', async () => {
      const doi = '10.1000/example';
      const mock = {
        author: [
          {
            family: 'Efternamn',
            given: 'Förnamn',
            ORCID: '0000-0000-0000-0000',
            'authenticated-orcid': false,
            affiliation: [
              { name: 'University of Test, Sweden' },
              { name: 'University of Test2, Uppsala, Sweden' },
            ],
            role: [{ vocabulary: 'crossref', role: 'author' }],
          },
        ],
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          name_type_personal: [
            {
              namePart_type_family: {
                value: 'Efternamn',
                _type: 'family',
              },
              namePart_type_given: {
                value: 'Förnamn',
                _type: 'given',
              },
              nameIdentifier_type_orcid: {
                value: '0000-0000-0000-0000',
                _type: 'orcid',
              },
              role: [
                {
                  roleTerm: {
                    value: 'aut',
                  },
                },
              ],
              affiliation: [
                {
                  namePart: { value: 'University of Test' },
                },
                {
                  namePart: { value: 'University of Test2' },
                },
              ],
              _type: 'personal',
            },
          ],
        },
      });
    });

    it.each([
      ['author', 'aut'],
      ['corresponding-author', 'aut'],
      ['editor', 'edt'],
      ['other', 'ctb'],
      ['translator', 'trl'],
    ])(
      'maps Crossref role "%s" to relator "%s"',
      async (crossrefRole, relator) => {
        const doi = '10.1000/example';
        mockCrossrefWork({
          author: [
            {
              family: 'Efternamn',
              role: [{ vocabulary: 'crossref', role: crossrefRole }],
            },
          ],
        });

        const maping = await mapDoiToDefaultValue(doi);

        expect(maping?.output).toMatchObject({
          name_type_personal: [
            {
              role: [{ roleTerm: { value: relator } }],
            },
          ],
        });
      },
    );

    it('maps up to 50 authors', async () => {
      const doi = '10.1000/example';
      const mock = {
        author: Array.from({ length: 51 }, (_, index) => ({
          family: `Efternamn${index + 1}`,
          given: `Förnamn${index + 1}`,
          ORCID: `0000-0000-0000-${String(index + 1).padStart(4, '0')}`,
          'authenticated-orcid': false,
          affiliation: ['affiliation'],
        })),
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          name_type_personal: Array.from({ length: 50 }, (_, index) => ({
            _type: 'personal',
            namePart_type_family: {
              value: `Efternamn${index + 1}`,
              _type: 'family',
            },
            namePart_type_given: {
              value: `Förnamn${index + 1}`,
              _type: 'given',
            },
            nameIdentifier_type_orcid: {
              value: `0000-0000-0000-${String(index + 1).padStart(4, '0')}`,
              _type: 'orcid',
            },
          })),
        },
      });

      expect(maping?.output).toMatchObject({
        name_type_personal: expect.not.arrayContaining([
          {
            namePart_type_family: { value: 'Efternamn51' },
            namePart_type_given: { value: 'Förnamn51' },
            nameIdentifier_type_orcid: {
              value: '0000-0000-0000-0051',
              _type: 'orcid',
            },
          },
        ]),
      });
    });

    it('maps author with cleaned ORCID if needed', async () => {
      const doi = '10.1000/example';
      const mock = {
        author: [
          {
            family: 'Efternamn',
            given: 'Förnamn',
            ORCID: 'https://orcid.org/0000-0000-0000-0000',
            'authenticated-orcid': false,
            affiliation: ['affiliation'],
          },
        ],
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          name_type_personal: [
            {
              _type: 'personal',
              namePart_type_family: {
                value: 'Efternamn',
                _type: 'family',
              },
              namePart_type_given: {
                value: 'Förnamn',
                _type: 'given',
              },
              nameIdentifier_type_orcid: {
                value: '0000-0000-0000-0000',
                _type: 'orcid',
              },
            },
          ],
        },
      });
    });

    it.todo('maps editor', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({});
    });
    it.todo('maps chair', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({});
    });
    it.todo('maps translator', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({});
    });

    it.todo('maps update-policy', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({});
    });
    it.todo('maps link', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({});
    });
    it.todo('maps clinical-trial-number', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({});
    });
    it.todo('maps alternative-id', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({});
    });
    it.todo('maps reference', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({});
    });
    it.todo('maps content-domain', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({});
    });
    it.todo('maps relation', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({});
    });
    it.todo('maps review', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({});
    });
    it.todo('maps publisher-location', async () => {
      const doi = '10.1000/example';
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({});
    });
    it('maps original-title', async () => {
      const doi = '10.1000/example';
      const mock = {
        'original-title': ['Example Title', 'Another Title', 'Third Title'],
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          titleInfo_type_alternative: [
            {
              _lang: '',
              _type: 'alternative',
              title: {
                value: 'Example Title',
              },
            },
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
        },
      });
    });
    it('maps short-title', async () => {
      const doi = '10.1000/example';
      const mock = {
        'short-title': ['Example Title', 'Another Title', 'Third Title'],
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          titleInfo_type_alternative: [
            {
              _lang: '',
              _type: 'alternative',
              title: {
                value: 'Example Title',
              },
            },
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
        },
      });
    });

    it('skipps maps abstract without license', async () => {
      const doi = '10.1000/example';
      const mock = {
        abstract:
          '<jats:title>Summary</jats:title>\n               <jats:p>Autoantibodies related to rheumatoid arthritis (RA), such as anti-citrullinated protein antibodies (ACPA).</jats:p>',
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toBeUndefined();
    });
    it('maps abstract with a single paragraph with license CC 4.0', async () => {
      const doi = '10.1000/example';
      const mock = {
        "license": [{
          "start": {
            "date-parts": [
              [2021, 11, 16]
            ],
            "date-time": "2021-11-16T00:00:00Z",
            "timestamp": 1637020800000
          },
          "content-version": "vor",
          "delay-in-days": 237,
          "URL": "https://creativecommons.org/licenses/by-nc-nd/4.0/"
        }],
        abstract:
          '<jats:title>Summary</jats:title>\n               <jats:p>Autoantibodies related to rheumatoid arthritis (RA), such as anti-citrullinated protein antibodies (ACPA).</jats:p>',
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          abstract: [
            {
              value:
                'Autoantibodies related to rheumatoid arthritis (RA), such as anti-citrullinated protein antibodies (ACPA).',
              _lang: '',
            },
          ],
        },
      });
    });
    it('maps abstract with a two paragraphs', async () => {
      const doi = '10.1000/example';
      const mock = {
        "license": [{
          "start": {
            "date-parts": [
              [2021, 11, 16]
            ],
            "date-time": "2021-11-16T00:00:00Z",
            "timestamp": 1637020800000
          },
          "content-version": "vor",
          "delay-in-days": 237,
          "URL": "https://creativecommons.org/licenses/by-nc-nd/4.0/"
        }],
        abstract:
          '<jats:title>Summary</jats:title>\n               <jats:p>Autoantibodies related to rheumatoid arthritis (RA), such as anti-citrullinated protein antibodies (ACPA).</jats:p><jats:p>Are often detectable in the preclinical period years before arthritis onset. However, events triggering arthritis development remain incompletely known. </jats:p>',
      };
      mockCrossrefWork(mock);
      const maping = await mapDoiToDefaultValue(doi);
      expect(maping).toStrictEqual({
        output: {
          abstract: [
            {
              value:
                'Autoantibodies related to rheumatoid arthritis (RA), such as anti-citrullinated protein antibodies (ACPA).\nAre often detectable in the preclinical period years before arthritis onset. However, events triggering arthritis development remain incompletely known. ',
              _lang: '',
            },
          ],
        },
      });
    });
    it('skips abstract when other license', async () => {
      mockCrossrefWork({
        license: [
          {
            start: {
              "date-parts": [[2021, 11, 16]],
              "date-time": "2021-11-16T00:00:00Z",
              "timestamp": 1637020800000
            },

            'content-version': 'vor',
            'delay-in-days': 0,
            URL: 'https://some/other/license',
          },
        ],

        abstract: '<jats:p>Licensed abstract.</jats:p>',
      });

      const mapping = await mapDoiToDefaultValue('10.1000/example');

      expect(mapping).toBeUndefined();
    });
    it('maps abstract when the CC license starts today', async () => {
      const today = new Date();
      mockCrossrefWork({
        license: [
          {
            start: {
              'date-parts': [
                [today.getFullYear(), today.getMonth() + 1, today.getDate()],
              ],
            },
            'content-version': 'vor',
            'delay-in-days': 0,
            URL: 'https://creativecommons.org/licenses/by-nc-nd/4.0/',
          },
        ],
        abstract: '<jats:p>Licensed abstract.</jats:p>',
      });

      const mapping = await mapDoiToDefaultValue('10.1000/example');

      expect(mapping?.output.abstract).toEqual([
        { value: 'Licensed abstract.', _lang: '' },
      ]);
    });
    it('skips abstracts when the CC license starts tomorrow', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      mockCrossrefWork({
        license: [
          {
            start: {
              'date-parts': [
                [
                  tomorrow.getFullYear(),
                  tomorrow.getMonth() + 1,
                  tomorrow.getDate(),
                ],
              ],
            },
            'content-version': 'vor',
            'delay-in-days': 0,
            URL: 'https://creativecommons.org/licenses/by-nc-nd/4.0/',
          },
        ],
        abstract: '<jats:p>Not yet licensed.</jats:p>',
      });

      const mapping = await mapDoiToDefaultValue('10.1000/example');

      expect(mapping).toBeUndefined();
    });
  });
  it('returns error when not found', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response('Resource not found.', { status: 404 }),
    );

    await expect(mapDoiToDefaultValue('10.1000/example')).rejects.toMatchObject(
      {
        status: 404,
        body: 'Resource not found.',
      },
    );
  });
});
