import { it, expect, describe } from 'vitest';
import { mapDoiToDivaOutput } from '../mapCrossRefWorkToDivaOutput';
import type { CrossrefWork } from '../crossRefTypes';

describe('mapDoiToDivaOutput', async () => {
  describe('non-optional fields', async () => {
    it('maps publisher', async () => {
      const crossRefWork: CrossrefWork = {
        publisher: 'Uncontrolled Publisher',
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
      const crossRefWork: CrossrefWork = {
        title: ['Example Title'],
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
      const crossRefWork: CrossrefWork = {
        language: 'en',
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
      const crossRefWork: CrossrefWork = {
        title: ['Example Title', 'Another Title', 'Third Title'],
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
    it('does not map reference, reference-count, references-count or is-referenced-by-count', async () => {
      const crossRefWork: CrossrefWork = {
        reference: [{ key: 'ref1', DOI: '10.1000/cited' }],
        'reference-count': 5,
        'references-count': 5,
        'is-referenced-by-count': 5,
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({ output: {} });
    });
    it('does not map prefix', async () => {
      const crossRefWork: CrossrefWork = {
        prefix: '10.1000',
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({ output: {} });
    });
    it('maps DOI', async () => {
      const crossRefWork: CrossrefWork = {
        DOI: '10.1000/example',
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
        output: {
          identifier_type_doi: {
            value: '10.1000/example',
          },
        },
      });
    });
    it('maps URL', async () => {
      const crossRefWork: CrossrefWork = {
        URL: 'http://example.com',
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
        output: {
          url: { value: 'http://example.com' },
        },
      });
    });
    it('does not map member', async () => {
      const crossRefWork: CrossrefWork = {
        member: '123',
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({ output: {} });
    });
    it.each([
      [
        'Article in scientific journal',
        'journal-article',
        'publication_journal-article',
      ],
      ['Report', 'report', 'publication_report'],
      ['Non-Cora type', 'standard', undefined],
    ] as const)(
      'only maps Crossref type "%s" to specific validation type',
      async (_label, crossrefType, validationType) => {
        const mapping = await mapDoiToDivaOutput({
          type: crossrefType,
          title: ['Example Title'],
        });

        if (validationType) {
          expect(mapping).toMatchObject({
            output: {
              recordInfo: {
                validationType: {
                  value: validationType,
                },
              },
            },
          });
        } else {
          expect(mapping).toBeUndefined();
        }
      },
    );
    it('does not map created', async () => {
      const crossRefWork: CrossrefWork = {
        created: {
          'date-parts': [[2021, 5, 3]],
          'date-time': '2021-05-03T13:44:25Z',
          timestamp: 1620049465000,
        },
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({ output: {} });
    });
    it('does not map deposited', async () => {
      const crossRefWork: CrossrefWork = {
        deposited: {
          'date-parts': [[2021, 5, 3]],
          'date-time': '2021-05-03T13:44:25Z',
          timestamp: 1620049465000,
        },
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({ output: {} });
    });
    it('does not map indexed', async () => {
      const crossRefWork: CrossrefWork = {
        indexed: {
          'date-parts': [[2021, 5, 3]],
          'date-time': '2021-05-03T13:44:25Z',
          timestamp: 1620049465000,
        },
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({ output: {} });
    });
    it('maps issued', async () => {
      const crossRefWork: CrossrefWork = {
        issued: {
          'date-parts': [[2021, 3, 24]],
        },
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
      const crossRefWork: CrossrefWork = {
        posted: {
          'date-parts': [[2021, 3, 24]],
        },
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
      const crossRefWork: CrossrefWork = {
        accepted: {
          'date-parts': [[2021, 3, 24]],
        },
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
      const crossRefWork: CrossrefWork = {
        'update-to': [
          {
            updated: {
              'date-parts': [[2021, 3, 24]],
            },
            type: 'retracted',
            label: 'Retracted',
            DOI: '10.1000/example',
          },
        ],
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
      const crossRefWork: CrossrefWork = {
        subtitle: ['Example SubTitle', 'Another SubTitle', 'Third SubTitle'],
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
      const crossRefWork: CrossrefWork = {
        'container-title': ['Clinical and Experimental Immunology'],
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
        output: {
          relatedItem_type_journal: {
            titleInfo: {
              title: { value: 'Clinical and Experimental Immunology' },
            },
          },
        },
      });
    });
    it.todo('maps short-container-title');
    it.todo('maps group-title');
    it('maps issue', async () => {
      const crossRefWork: CrossrefWork = {
        issue: '3',
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
      const crossRefWork: CrossrefWork = {
        volume: '12',
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
      const crossRefWork: CrossrefWork = {
        page: '3-4',
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
      const crossRefWork: CrossrefWork = {
        'article-number': '3',
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
        output: {
          part: {
            detail_type_artNo: {
              number: { value: '3' },
            },
          },
        },
      });
    });
    it.todo('maps published-print');
    it('maps published-online', async () => {
      const crossRefWork: CrossrefWork = {
        'published-online': {
          'date-parts': [[2021, 3, 24]],
        },
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
      const crossRefWork: CrossrefWork = {
        subject: ['Life Sciences', 'Health Sciences'],
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
      const crossRefWork: CrossrefWork = {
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

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
      const crossRefWork: CrossrefWork = {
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

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
    it.todo('maps archive');

    it.todo('maps license');

    it.todo('maps funder');

    it.todo('maps assertion');
    it('maps author', async () => {
      const crossRefWork: CrossrefWork = {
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

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
        const mapping = await mapDoiToDivaOutput({
          author: [
            {
              family: 'Efternamn',
              role: [{ vocabulary: 'crossref', role: crossrefRole }],
            },
          ],
        });

        expect(mapping?.output).toMatchObject({
          name_type_personal: [
            {
              role: [{ roleTerm: { value: relator } }],
            },
          ],
        });
      },
    );

    it('maps up to 50 authors', async () => {
      const crossRefWork: CrossrefWork = {
        author: Array.from({ length: 51 }, (_, index) => ({
          family: `Efternamn${index + 1}`,
          given: `Förnamn${index + 1}`,
          ORCID: `0000-0000-0000-${String(index + 1).padStart(4, '0')}`,
          'authenticated-orcid': false,
        })),
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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

      expect(mapping?.output).toMatchObject({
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
      const crossRefWork: CrossrefWork = {
        author: [
          {
            family: 'Efternamn',
            given: 'Förnamn',
            ORCID: 'https://orcid.org/0000-0000-0000-0000',
            'authenticated-orcid': false,
          },
        ],
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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

    it.todo('maps editor');
    it.todo('maps chair');
    it.todo('maps translator');

    it.todo('maps update-policy');
    it.todo('maps link');
    it.todo('maps clinical-trial-number');
    it.todo('maps alternative-id');
    it.todo('maps reference');
    it.todo('maps content-domain');
    it.todo('maps relation');
    it.todo('maps review');
    it.todo('maps publisher-location');
    it('maps original-title', async () => {
      const crossRefWork: CrossrefWork = {
        'original-title': ['Example Title', 'Another Title', 'Third Title'],
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
      const crossRefWork: CrossrefWork = {
        'short-title': ['Example Title', 'Another Title', 'Third Title'],
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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

    it('skips abstract without license', async () => {
      const crossRefWork: CrossrefWork = {
        abstract:
          '<jats:title>Summary</jats:title>\n               <jats:p>Autoantibodies related to rheumatoid arthritis (RA), such as anti-citrullinated protein antibodies (ACPA).</jats:p>',
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({ output: {} });
    });
    it('maps abstract with a single paragraph with license CC 4.0', async () => {
      const crossRefWork: CrossrefWork = {
        license: [
          {
            start: {
              'date-parts': [[2021, 11, 16]],
            },
            'content-version': 'vor',
            'delay-in-days': 237,
            URL: 'https://creativecommons.org/licenses/by-nc-nd/4.0/',
          },
        ],
        abstract:
          '<jats:title>Summary</jats:title>\n               <jats:p>Autoantibodies related to rheumatoid arthritis (RA), such as anti-citrullinated protein antibodies (ACPA).</jats:p>',
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
      const crossRefWork: CrossrefWork = {
        license: [
          {
            start: {
              'date-parts': [[2021, 11, 16]],
            },
            'content-version': 'vor',
            'delay-in-days': 237,
            URL: 'https://creativecommons.org/licenses/by-nc-nd/4.0/',
          },
        ],
        abstract:
          '<jats:title>Summary</jats:title>\n               <jats:p>Autoantibodies related to rheumatoid arthritis (RA), such as anti-citrullinated protein antibodies (ACPA).</jats:p><jats:p>Are often detectable in the preclinical period years before arthritis onset. However, events triggering arthritis development remain incompletely known. </jats:p>',
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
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
      const mapping = await mapDoiToDivaOutput({
        license: [
          {
            start: {
              'date-parts': [[2021, 11, 16]],
            },

            'content-version': 'vor',
            'delay-in-days': 0,
            URL: 'https://some/other/license',
          },
        ],

        abstract: '<jats:p>Licensed abstract.</jats:p>',
      });

      expect(mapping).toStrictEqual({ output: {} });
    });
    it('maps abstract when the CC license starts today', async () => {
      const today = new Date();
      const mapping = await mapDoiToDivaOutput({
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

      expect(mapping?.output?.abstract).toEqual([
        { value: 'Licensed abstract.', _lang: '' },
      ]);
    });
    it('skips abstracts when the CC license starts tomorrow', async () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const mapping = await mapDoiToDivaOutput({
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

      expect(mapping).toStrictEqual({ output: {} });
    });
  });
});
