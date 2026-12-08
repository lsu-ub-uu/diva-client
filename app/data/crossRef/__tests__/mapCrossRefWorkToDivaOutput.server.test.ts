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
    it('maps title with mathMl superscript', async () => {
      const crossRefWork: CrossrefWork = {
        title: [
          'Lifetime measurements of low-lying states in odd-mass isotopes\n                    <mml:math xmlns:mml="http://www.w3.org/1998/Math/MathML">\n                      <mml:mmultiscripts>\n                        <mml:mi>Te</mml:mi>\n                        <mml:mprescripts/>\n                        <mml:none/>\n                        <mml:mrow>\n                          <mml:mn>117</mml:mn>\n                          <mml:mo>,</mml:mo>\n                          <mml:mn>119</mml:mn>\n                        </mml:mrow>\n                      </mml:mmultiscripts>\n                    </mml:math>\n                    and the nature of vibration in Te isotopes',
        ],
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
        output: {
          titleInfo: {
            title: {
              value:
                'Lifetime measurements of low-lying states in odd-mass isotopes ¹¹⁷,¹¹⁹Te and the nature of vibration in Te isotopes',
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
              value: 'Example Title',
            },
          },
          titleInfo_type_alternative: [
            {
              _type: 'alternative',
              title: {
                value: 'Another Title',
              },
            },
            {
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
        prefix: 'https://orcid.org/',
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
              value: 'Example SubTitle',
            },
          },
          titleInfo_type_alternative: [
            {
              _type: 'alternative',
              subtitle: {
                value: 'Another SubTitle',
              },
            },
            {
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

    it('maps original-title', async () => {
      const crossRefWork: CrossrefWork = {
        'original-title': ['Example Title', 'Another Title', 'Third Title'],
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
        output: {
          titleInfo_type_alternative: [
            {
              _type: 'alternative',
              title: {
                value: 'Example Title',
              },
            },
            {
              _type: 'alternative',
              title: {
                value: 'Another Title',
              },
            },
            {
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
              _type: 'alternative',
              title: {
                value: 'Example Title',
              },
            },
            {
              _type: 'alternative',
              title: {
                value: 'Another Title',
              },
            },
            {
              _type: 'alternative',
              title: {
                value: 'Third Title',
              },
            },
          ],
        },
      });
    });
    it('skips abstract', async () => {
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
        abstract: 'Some abstract text.',
      };
      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({ output: {} });
    });

    /* it('skips abstract without license', async () => {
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

    it('maps abstract with multi paragraphs', async () => {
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
          '<jats:title>Zusammenfassung</jats:title>\n                  <jats:sec>\n                    <jats:title>Einleitung</jats:title>\n                    <jats:p>Nach der Collectivity-of-Drinking-Cultures-Theorie von Skog finden Veränderungen des Alkoholkonsums in allen Bevölkerungsgruppen und -schichten als parallele Verschiebungen statt. Ziele des vorliegenden Beitrags sind (1) die Darstellung zeitlicher Trends des riskanten Konsums und des episodischen Rauschtrinkens nach Altersgruppen und Geschlecht und (2) die Prüfung, ob die Trends in allen Altersgruppen parallel verlaufen („Kollektivität“) oder zwischen Altersgruppen divergieren („Polarisierung“).</jats:p>\n                  </jats:sec>\n                  <jats:sec>\n                    <jats:title>Methoden</jats:title>\n                    <jats:p>Datengrundlage sind 9 Erhebungen des Epidemiologischen Suchtsurveys (ESA) zwischen 1995 und 2018. Als Schwellenwert für riskanten Alkoholkonsum wurde ein täglicher Konsum von mehr als 12 g Reinalkohol bei Frauen beziehungsweise 24 g bei Männern herangezogen. Episodisches Rauschtrinken wurde als Konsum von 5 oder mehr Gläsern Alkohol (ca. 70 g Reinalkohol) an mindestens einem Tag in den letzten 30 Tagen definiert. Lineare Regressionen wurden für die Vorhersage des zeitlichen Effekts auf riskanten Konsum bzw. Rauschkonsum nach Altersgruppen (18–29, 30–39, 40–49 und 50–59 Jahre) und Geschlecht getrennt berechnet und auf Unterschiede geprüft.</jats:p>\n                  </jats:sec>\n                  <jats:sec>\n                    <jats:title>Ergebnisse</jats:title>\n                    <jats:p>Die Entwicklungen riskanten Alkoholkonsums nach Altersgruppen verlaufen bei Männern weitgehend parallel, bei Frauen gegenläufig. Die Trends des episodischen Rauschtrinken weisen bei beiden Geschlechtern keine parallele Entwicklung auf: Während in der jüngsten und ältesten Altersgruppe die Prävalenz im Zeitverlauf anstieg, sank sie in den übrigen Altersgruppen.</jats:p>\n                  </jats:sec>\n                  <jats:sec>\n                    <jats:title>Diskussion</jats:title>\n                    <jats:p>Vor dem Hintergrund einer generellen Abnahme spricht die Zunahme in den Trends risikoreichen Alkoholkonsums in bestimmten Gruppen für einen Ausbau verhaltenspräventiver Maßnahmen. Zur Fortsetzung der positiven Entwicklung und der Vermeidung einer Trendumkehr sollten zudem auf die Gesamtbevölkerung ausgerichtete Präventionsanstrengungen intensiviert werden, beispielsweise durch Erhöhung der Alkoholsteuer oder Reduktion der Verfügbarkeit von Alkohol.</jats:p>\n                  </jats:sec>',
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      const mappedAbstract = mapping?.output?.abstract as
        Array<{ value: string; _lang: string }> | undefined;
      expect(mappedAbstract).toStrictEqual([
        {
          _lang: '',
          value: [
            'Einleitung',
            'Nach der Collectivity-of-Drinking-Cultures-Theorie von Skog finden Veränderungen des Alkoholkonsums in allen Bevölkerungsgruppen und -schichten als parallele Verschiebungen statt. Ziele des vorliegenden Beitrags sind (1) die Darstellung zeitlicher Trends des riskanten Konsums und des episodischen Rauschtrinkens nach Altersgruppen und Geschlecht und (2) die Prüfung, ob die Trends in allen Altersgruppen parallel verlaufen („Kollektivität“) oder zwischen Altersgruppen divergieren („Polarisierung“).',
            'Methoden',
            'Datengrundlage sind 9 Erhebungen des Epidemiologischen Suchtsurveys (ESA) zwischen 1995 und 2018. Als Schwellenwert für riskanten Alkoholkonsum wurde ein täglicher Konsum von mehr als 12 g Reinalkohol bei Frauen beziehungsweise 24 g bei Männern herangezogen. Episodisches Rauschtrinken wurde als Konsum von 5 oder mehr Gläsern Alkohol (ca. 70 g Reinalkohol) an mindestens einem Tag in den letzten 30 Tagen definiert. Lineare Regressionen wurden für die Vorhersage des zeitlichen Effekts auf riskanten Konsum bzw. Rauschkonsum nach Altersgruppen (18–29, 30–39, 40–49 und 50–59 Jahre) und Geschlecht getrennt berechnet und auf Unterschiede geprüft.',
            'Ergebnisse',
            'Die Entwicklungen riskanten Alkoholkonsums nach Altersgruppen verlaufen bei Männern weitgehend parallel, bei Frauen gegenläufig. Die Trends des episodischen Rauschtrinken weisen bei beiden Geschlechtern keine parallele Entwicklung auf: Während in der jüngsten und ältesten Altersgruppe die Prävalenz im Zeitverlauf anstieg, sank sie in den übrigen Altersgruppen.',
            'Diskussion',
            'Vor dem Hintergrund einer generellen Abnahme spricht die Zunahme in den Trends risikoreichen Alkoholkonsums in bestimmten Gruppen für einen Ausbau verhaltenspräventiver Maßnahmen. Zur Fortsetzung der positiven Entwicklung und der Vermeidung einer Trendumkehr sollten zudem auf die Gesamtbevölkerung ausgerichtete Präventionsanstrengungen intensiviert werden, beispielsweise durch Erhöhung der Alkoholsteuer oder Reduktion der Verfügbarkeit von Alkohol.',
          ].join('\n\n'),
        },
      ]);
    });
    it('normalizes paragraph whitespace without splitting inline formatting', async () => {
      const crossRefWork: CrossrefWork = {
        license: [
          {
            start: { 'date-parts': [[2021, 11, 16]] },
            'content-version': 'vor',
            'delay-in-days': 237,
            URL: 'https://creativecommons.org/licenses/by-nc-nd/4.0/',
          },
        ],
        abstract:
          '<jats:title>Abstract</jats:title><jats:sec><jats:title>  Main\n heading </jats:title><jats:p>\n  Some <jats:bold>important</jats:bold> text,\n  with <jats:italic>formatting</jats:italic> and a\u202fnarrow space. \n</jats:p><jats:p> \n </jats:p><jats:p> Second\t paragraph. </jats:p></jats:sec>',
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping?.output?.abstract).toStrictEqual([
        {
          _lang: '',
          value:
            'Main heading\n\nSome important text, with formatting and a\u202fnarrow space.\n\nSecond paragraph.',
        },
      ]);
    });
    it('maps section and inline headings while removing abstract indentation', async () => {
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
          '<jats:sec>\n                    <jats:title>Background</jats:title>\n                    <jats:p>Internet-based interventions have demonstrated promising effects in the management of chronic pain, offering scalable access to evidence-based treatments. However, their effectiveness is closely linked to usability, acceptability, and user engagement. MobACT is a guided internet-based Acceptance and Commitment Therapy (ACT) intervention originally developed in Sweden, later translated and adapted for the Italian population. Before clinical evaluation, usability testing is essential to ensure accessibility and functional optimization.</jats:p>\n                  </jats:sec>\n                  <jats:sec>\n                    <jats:title>Objective</jats:title>\n                    <jats:p>This study aimed to evaluate the usability of the Italian version of MobACT by examining user interaction with the platform, perceived ease of use, navigational performance, and overall perceived usefulness of the intervention.</jats:p>\n                  </jats:sec>\n                  <jats:sec>\n                    <jats:title>Methods</jats:title>\n                    <jats:p>A formative, cross-sectional mixed-methods usability evaluation was conducted with 10 adults living with chronic pain. The assessment combined task analysis, the System Usability Scale (SUS), and semi-structured qualitative interviews.</jats:p>\n                  </jats:sec>\n                  <jats:sec>\n                    <jats:title>Results</jats:title>\n                    <jats:p>\n                      Overall usability was high, with a mean SUS score of 87.25 (SD = 7.93), indicating excellent perceived usability. Task analysis showed that most navigation tasks were completed successfully, with limited errors and minimal help requests. Difficulty emerged in tasks involving module transitions and evaluation completion. Qualitative findings revealed positive perceptions of platform clarity, intuitive design, and visual accessibility, particularly regarding color schemes suitable for individuals with chronic pain. Participants valued the possibility of therapist contact and perceived the intervention as an innovative and useful support tool. User feedback informed targeted refinements, including the addition of preliminary navigation guidance and the option to download relaxation narratives.\n                      <jats:bold>Conclusions</jats:bold>\n                      : Findings support the usability and acceptability of the\n                      <jats:italic toggle="yes">Iterapi</jats:italic>\n                      platform for delivering the MobACT intervention program. User-informed refinements were implemented but were not retested in this study; the findings support further feasibility evaluation of the refined platform before definitive effectiveness testing.\n                    </jats:p>\n                  </jats:sec>',
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      const mappedAbstract = mapping?.output?.abstract as
        Array<{ value: string; _lang: string }> | undefined;
      expect(mappedAbstract).toStrictEqual([
        {
          _lang: '',
          value: [
            'Background',
            'Internet-based interventions have demonstrated promising effects in the management of chronic pain, offering scalable access to evidence-based treatments. However, their effectiveness is closely linked to usability, acceptability, and user engagement. MobACT is a guided internet-based Acceptance and Commitment Therapy (ACT) intervention originally developed in Sweden, later translated and adapted for the Italian population. Before clinical evaluation, usability testing is essential to ensure accessibility and functional optimization.',
            'Objective',
            'This study aimed to evaluate the usability of the Italian version of MobACT by examining user interaction with the platform, perceived ease of use, navigational performance, and overall perceived usefulness of the intervention.',
            'Methods',
            'A formative, cross-sectional mixed-methods usability evaluation was conducted with 10 adults living with chronic pain. The assessment combined task analysis, the System Usability Scale (SUS), and semi-structured qualitative interviews.',
            'Results',
            'Overall usability was high, with a mean SUS score of 87.25 (SD = 7.93), indicating excellent perceived usability. Task analysis showed that most navigation tasks were completed successfully, with limited errors and minimal help requests. Difficulty emerged in tasks involving module transitions and evaluation completion. Qualitative findings revealed positive perceptions of platform clarity, intuitive design, and visual accessibility, particularly regarding color schemes suitable for individuals with chronic pain. Participants valued the possibility of therapist contact and perceived the intervention as an innovative and useful support tool. User feedback informed targeted refinements, including the addition of preliminary navigation guidance and the option to download relaxation narratives.',
            'Conclusions',
            'Findings support the usability and acceptability of the Iterapi platform for delivering the MobACT intervention program. User-informed refinements were implemented but were not retested in this study; the findings support further feasibility evaluation of the refined platform before definitive effectiveness testing.',
          ].join('\n\n'),
        },
      ]);
    });
    it('maps abstract with a multi paragraph with mathMl', async () => {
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
          '<jats:p>\n                    With the recent lifetime measurements of the\n                    <a:math xmlns:a="http://www.w3.org/1998/Math/MathML">\n                      <a:msup>\n                        <a:mn>2</a:mn>\n                        <a:mo>+</a:mo>\n                      </a:msup>\n                    </a:math>\n                    states in\n                    <b:math xmlns:b="http://www.w3.org/1998/Math/MathML">\n                      <b:mmultiscripts>\n                        <b:mi>Te</b:mi>\n                        <b:mprescripts/>\n                        <b:none/>\n                        <b:mn>116</b:mn>\n                      </b:mmultiscripts>\n                    </b:math>\n                    and\n                    <c:math xmlns:c="http://www.w3.org/1998/Math/MathML">\n                      <c:mmultiscripts>\n                        <c:mi>Te</c:mi>\n                        <c:mprescripts/>\n                        <c:none/>\n                        <c:mn>118</c:mn>\n                      </c:mmultiscripts>\n                    </c:math>\n                    , the evolution of the collectivity in the midshell region of the Te isotopic chain is starting to reveal itself. However, more information on the structure of the ground-state bands and the nature of the collectivity can be gathered from studying the odd-mass systems, in which lifetimes have not been extensively studied.\n                  </jats:p>\n                  <jats:p>\n                    The purpose of the present work is to investigate the structure of low-lying excited states of the\n                    <d:math xmlns:d="http://www.w3.org/1998/Math/MathML">\n                      <d:mrow>\n                        <d:mi>ν</d:mi>\n                        <d:msub>\n                          <d:mi>h</d:mi>\n                          <d:mrow>\n                            <d:mn>11</d:mn>\n                            <d:mo>/</d:mo>\n                            <d:mn>2</d:mn>\n                          </d:mrow>\n                        </d:msub>\n                      </d:mrow>\n                    </d:math>\n                    band in the odd-mass systems\n                    <e:math xmlns:e="http://www.w3.org/1998/Math/MathML">\n                      <e:mmultiscripts>\n                        <e:mi>Te</e:mi>\n                        <e:mprescripts/>\n                        <e:none/>\n                        <e:mn>117</e:mn>\n                      </e:mmultiscripts>\n                    </e:math>\n                    and\n                    <f:math xmlns:f="http://www.w3.org/1998/Math/MathML">\n                      <f:mmultiscripts>\n                        <f:mi>Te</f:mi>\n                        <f:mprescripts/>\n                        <f:none/>\n                        <f:mn>119</f:mn>\n                      </f:mmultiscripts>\n                    </f:math>\n                    , that correspond to the ground-state band in even-even Te.\n                  </jats:p>\n                  <jats:p>\n                    Lifetimes of low-lying states in the\n                    <g:math xmlns:g="http://www.w3.org/1998/Math/MathML">\n                      <g:mrow>\n                        <g:mi>ν</g:mi>\n                        <g:msub>\n                          <g:mi>h</g:mi>\n                          <g:mrow>\n                            <g:mn>11</g:mn>\n                            <g:mo>/</g:mo>\n                            <g:mn>2</g:mn>\n                          </g:mrow>\n                        </g:msub>\n                      </g:mrow>\n                    </g:math>\n                    band of\n                    <h:math xmlns:h="http://www.w3.org/1998/Math/MathML">\n                      <h:mmultiscripts>\n                        <h:mi>Te</h:mi>\n                        <h:mprescripts/>\n                        <h:none/>\n                        <h:mn>117</h:mn>\n                      </h:mmultiscripts>\n                    </h:math>\n                    are measured for the first time and remeasured in\n                    <i:math xmlns:i="http://www.w3.org/1998/Math/MathML">\n                      <i:mmultiscripts>\n                        <i:mi>Te</i:mi>\n                        <i:mprescripts/>\n                        <i:none/>\n                        <i:mn>119</i:mn>\n                      </i:mmultiscripts>\n                    </i:math>\n                    , using the recoil distance Doppler shift technique, and analyzed with the differential decay curve method in coincidence mode.\n                  </jats:p>\n                  <jats:p>\n                    The lifetimes and\n                    <j:math xmlns:j="http://www.w3.org/1998/Math/MathML">\n                      <j:mi>B</j:mi>\n                    </j:math>\n                    (E2) values of the first two transitions,\n                    <k:math xmlns:k="http://www.w3.org/1998/Math/MathML">\n                      <k:mrow>\n                        <k:mn>15</k:mn>\n                        <k:mo>/</k:mo>\n                        <k:msup>\n                          <k:mn>2</k:mn>\n                          <k:mo>−</k:mo>\n                        </k:msup>\n                        <k:mo>→</k:mo>\n                        <k:mn>11</k:mn>\n                        <k:mo>/</k:mo>\n                        <k:msup>\n                          <k:mn>2</k:mn>\n                          <k:mo>−</k:mo>\n                        </k:msup>\n                      </k:mrow>\n                    </k:math>\n                    and\n                    <l:math xmlns:l="http://www.w3.org/1998/Math/MathML">\n                      <l:mrow>\n                        <l:mn>19</l:mn>\n                        <l:mo>/</l:mo>\n                        <l:msup>\n                          <l:mn>2</l:mn>\n                          <l:mo>−</l:mo>\n                        </l:msup>\n                        <l:mo>→</l:mo>\n                        <l:mn>15</l:mn>\n                        <l:mo>/</l:mo>\n                        <l:msup>\n                          <l:mn>2</l:mn>\n                          <l:mo>−</l:mo>\n                        </l:msup>\n                      </l:mrow>\n                    </l:math>\n                    , in the\n                    <m:math xmlns:m="http://www.w3.org/1998/Math/MathML">\n                      <m:mrow>\n                        <m:mi>ν</m:mi>\n                        <m:msub>\n                          <m:mi>h</m:mi>\n                          <m:mrow>\n                            <m:mn>11</m:mn>\n                            <m:mo>/</m:mo>\n                            <m:mn>2</m:mn>\n                          </m:mrow>\n                        </m:msub>\n                      </m:mrow>\n                    </m:math>\n                    band, are determined in both\n                    <n:math xmlns:n="http://www.w3.org/1998/Math/MathML">\n                      <n:mmultiscripts>\n                        <n:mi>Te</n:mi>\n                        <n:mprescripts/>\n                        <n:none/>\n                        <n:mn>117</n:mn>\n                      </n:mmultiscripts>\n                    </n:math>\n                    and\n                    <o:math xmlns:o="http://www.w3.org/1998/Math/MathML">\n                      <o:mmultiscripts>\n                        <o:mi>Te</o:mi>\n                        <o:mprescripts/>\n                        <o:none/>\n                        <o:mn>119</o:mn>\n                      </o:mmultiscripts>\n                    </o:math>\n                    . From the lifetimes, the\n                    <p:math xmlns:p="http://www.w3.org/1998/Math/MathML">\n                      <p:mi>B</p:mi>\n                    </p:math>\n                    (E2) values and corresponding\n                    <q:math xmlns:q="http://www.w3.org/1998/Math/MathML">\n                      <q:msub>\n                        <q:mi>B</q:mi>\n                        <q:mrow>\n                          <q:mn>4</q:mn>\n                          <q:mo>/</q:mo>\n                          <q:mn>2</q:mn>\n                        </q:mrow>\n                      </q:msub>\n                    </q:math>\n                    ratios are determined. The results are compared to systematics in both even-\n                    <r:math xmlns:r="http://www.w3.org/1998/Math/MathML">\n                      <r:mi>A</r:mi>\n                    </r:math>\n                    and odd-\n                    <s:math xmlns:s="http://www.w3.org/1998/Math/MathML">\n                      <s:mi>A</s:mi>\n                    </s:math>\n                    Te isotopes, as well as with theoretical results from the large-scale shell model and interacting boson model calculations.\n                  </jats:p>\n                  <jats:p>\n                    While the energy levels of\n                    <t:math xmlns:t="http://www.w3.org/1998/Math/MathML">\n                      <t:mmultiscripts>\n                        <t:mi>Te</t:mi>\n                        <t:mprescripts/>\n                        <t:none/>\n                        <t:mn>117</t:mn>\n                      </t:mmultiscripts>\n                    </t:math>\n                    and\n                    <u:math xmlns:u="http://www.w3.org/1998/Math/MathML">\n                      <u:mmultiscripts>\n                        <u:mi>Te</u:mi>\n                        <u:mprescripts/>\n                        <u:none/>\n                        <u:mn>119</u:mn>\n                      </u:mmultiscripts>\n                    </u:math>\n                    , similarly to\n                    <v:math xmlns:v="http://www.w3.org/1998/Math/MathML">\n                      <v:mmultiscripts>\n                        <v:mi>Te</v:mi>\n                        <v:mprescripts/>\n                        <v:none/>\n                        <v:mn>118</v:mn>\n                      </v:mmultiscripts>\n                    </v:math>\n                    , exhibit textbook vibrational behavior, the unexpectedly small\n                    <w:math xmlns:w="http://www.w3.org/1998/Math/MathML">\n                      <w:msub>\n                        <w:mi>B</w:mi>\n                        <w:mrow>\n                          <w:mn>4</w:mn>\n                          <w:mo>/</w:mo>\n                          <w:mn>2</w:mn>\n                        </w:mrow>\n                      </w:msub>\n                    </w:math>\n                    ratios of these odd-mass nuclei point to a puzzling discrepancy and question the vibrational nature of these states.\n                  </jats:p>',
      };

      const mapping = await mapDoiToDivaOutput(crossRefWork);
      expect(mapping).toStrictEqual({
        output: {
          abstract: [
            {
              value: expect.stringMatching(
                /2⁺ states in ¹¹⁶Te and ¹¹⁸Te[\s\S]*νh₁₁\/₂ band[\s\S]*\n/,
              ),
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
    it('maps abstract when the CC license starts yesterday', async () => {
      const today = new Date();
      const mapping = await mapDoiToDivaOutput({
        license: [
          {
            start: {
              'date-parts': [
                [
                  today.getFullYear(),
                  today.getMonth() + 1,
                  today.getDate() - 1,
                ],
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
    }); */
  });
});
