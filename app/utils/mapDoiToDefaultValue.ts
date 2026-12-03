import { mapISO639_1_to_ISO639_2b } from '@/utils/mapLanguageCode';

type CrossrefWorkType =
  | 'book-section'
  | 'monograph'
  | 'report-component'
  | 'report'
  | 'peer-review'
  | 'book-track'
  | 'journal-article'
  | 'book-part'
  | 'other'
  | 'book'
  | 'journal-volume'
  | 'book-set'
  | 'reference-entry'
  | 'proceedings-article'
  | 'journal'
  | 'component'
  | 'book-chapter'
  | 'proceedings-series'
  | 'report-series'
  | 'proceedings'
  | 'database'
  | 'standard'
  | 'reference-book'
  | 'posted-content'
  | 'journal-issue'
  | 'dissertation'
  | 'grant'
  | 'dataset'
  | 'book-series'
  | 'edited-book';

interface CrossrefWork {
  publisher?: string;
  language?: string;
  title?: string[];
  'original-title'?: string[];
  'short-title'?: string[];
  abstract?: string;
  'reference-count'?: number;
  'references-count'?: number;
  'is-referenced-by-count'?: number;
  source?: 'Crossref' | string;
  prefix?: string;
  DOI?: string;
  URL?: string;
  member?: string;
  type?: CrossrefWorkType;
  created?: CrossrefDate;
  deposited?: CrossrefDate;
  indexed?: CrossrefDate;
  issued?: CrossrefPartialDate;
  posted?: CrossrefPartialDate;
  accepted?: CrossrefPartialDate;
  subtitle?: string[];
  'container-title'?: string[];
  'short-container-title'?: string[];
  'group-title'?: string;
  issue?: string;
  volume?: string;
  page?: string;
  'article-number'?: string;
  'published-print'?: CrossrefPartialDate;
  'published-online'?: CrossrefPartialDate;
  subject?: string[];
  ISSN?: string[];
  'issn-type'?: CrossrefIssnWithType[];
  ISBN?: string[];
  archive?: string[];
  license?: CrossrefLicense[];
  funder?: CrossrefFunder[];
  assertion?: CrossrefAssertion[];
  author?: CrossrefContributor[];
  editor?: CrossrefContributor[];
  chair?: CrossrefContributor[];
  translator?: CrossrefContributor[];
  'update-to'?: CrossrefUpdate[];
  'update-policy'?: string;
  link?: CrossrefResourceLink[];
  'clinical-trial-number'?: CrossrefClinicalTrialNumber[];
  'alternative-id'?: string[];
  reference?: CrossrefReference[];
  'content-domain'?: CrossrefContentDomain;
  relation?: Record<string, CrossrefRelation[]>;
  review?: CrossrefReview;
  'publisher-location'?: string;
}

interface CrossrefDate {
  'date-parts': number[][];
  timestamp?: number;
  'date-time'?: string;
}

interface CrossrefPartialDate {
  'date-parts': number[][];
}

interface CrossrefFunder {
  name: string;
  DOI?: string;
  award?: string[];
  'doi-asserted-by'?: 'crossref' | 'publisher';
}

interface CrossrefClinicalTrialNumber {
  'clinical-trial-number': string;
  registry: string;
  type?: 'preResults' | 'results' | 'postResults';
}

interface CrossrefContributor {
  family: string;
  given?: string;
  ORCID?: string;
  'authenticated-orcid'?: boolean;
  affiliation?: CrossrefAffiliation[];
  role?: Array<{ vocabulary: string; role: string }>;
}

interface CrossrefAffiliation {
  name?: string;
}

interface CrossrefUpdate {
  updated: CrossrefPartialDate;
  DOI: string;
  type: string;
  label?: string;
}

interface CrossrefAssertion {
  name: string;
  value: string;
  URL?: string;
  explanation?: string;
  label?: string;
  order?: number;
  group?: CrossrefAssertionGroup;
}

interface CrossrefAssertionGroup {
  name?: string;
  label?: string;
}

interface CrossrefLicense {
  'content-version': 'vor' | 'am' | 'tdm' | 'unspecified';
  'delay-in-days': number;
  start: CrossrefPartialDate;
  URL: string;
}

interface CrossrefResourceLink {
  'intended-application': 'text-mining' | 'similarity-checking' | 'unspecified';
  'content-version': 'vor' | 'am' | 'unspecified';
  URL: string;
  'content-type'?: string;
}

interface CrossrefReference {
  key: string;
  DOI?: string;
  'doi-asserted-by'?: 'crossref' | 'publisher';
  issue?: string;
  'first-page'?: string;
  volume?: string;
  edition?: string;
  component?: string;
  'standard-designator'?: string;
  'standards-body'?: string;
  author?: string;
  year?: string;
  unstructured?: string;
  'journal-title'?: string;
  'article-title'?: string;
  'series-title'?: string;
  'volume-title'?: string;
  ISSN?: string;
  'issn-type'?: 'pissn' | 'eissn';
  ISBN?: string;
  'isbn-type'?: string;
}

interface CrossrefIssnWithType {
  value: string;
  type: 'eissn' | 'pissn' | 'lissn' | 'electronic' | 'print';
}

interface CrossrefContentDomain {
  domain: string[];
  'crossmark-restriction'?: boolean;
}

interface CrossrefRelation {
  'id-type': string;
  id: string;
  'asserted-by': 'subject' | 'object';
}

interface CrossrefReview {
  'running-number'?: string;
  'revision-round'?: string;
  stage?: 'pre-publication' | 'post-publication';
  recommendation?:
    | 'major-revision'
    | 'minor-revision'
    | 'reject'
    | 'reject-with-resubmit'
    | 'accept';
  type?:
    | 'referee-report'
    | 'editor-report'
    | 'author-comment'
    | 'community-comment'
    | 'aggregate';
  'competing-interest-statement'?: string;
  language?: string;
}

const crossrefRoleToRelator: Record<string, string> = {
  author: 'aut',
  'corresponding-author': 'aut',
  editor: 'edt',
  other: 'ctb',
  translator: 'trl',
};

export const mapDoiToDefaultValue = async (doi: string) => {
  const response = await fetch(`https://api.crossref.org/works/${doi}`);
  if (!response.ok) {
    throw Object.assign(
      new Error(`Request failed with status ${response.status}`),
      {
        status: response.status,
        body: await response.text(),
      },
    );
  }
  const data = (await response.json()) as { message: CrossrefWork };

  const values: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(data.message)) {
    if (key === 'title' && Array.isArray(value) && value.length > 0) {
      const [mainTitle, ...alternativeTitles] = value;

      values.titleInfo = {
        title: {
          ...(alternativeTitles.length > 0 && { _lang: '' }),
          value: mainTitle,
        },
      };

      if (alternativeTitles.length > 0) {
        values.titleInfo_type_alternative = alternativeTitles.map(
          (alternativeTitle) => ({
            _lang: '',
            _type: 'alternative',
            title: { value: alternativeTitle },
          }),
        );
      }
    }

    if (
      (key === 'original-title' || key === 'short-title') &&
      Array.isArray(value) &&
      value.length > 0
    ) {
      const alternativeTitles = value.map((title) => ({
        _lang: '',
        _type: 'alternative',
        title: { value: title },
      }));

      values.titleInfo_type_alternative = [
        ...((values.titleInfo_type_alternative as unknown[] | undefined) ?? []),
        ...alternativeTitles,
      ];
    }

    if (key === 'subtitle' && Array.isArray(value) && value.length > 0) {
      const [mainSubtitle, ...alternativeSubtitles] = value;

      values.titleInfo = {
        ...(values.titleInfo as Record<string, unknown> | undefined),
        subtitle: {
          ...(alternativeSubtitles.length > 0 && { _lang: '' }),
          value: mainSubtitle,
        },
      };

      if (alternativeSubtitles.length > 0) {
        values.titleInfo_type_alternative = alternativeSubtitles.map(
          (alternativeSubtitle) => ({
            _lang: '',
            _type: 'alternative',
            subtitle: { value: alternativeSubtitle },
          }),
        );
      }
    }

    if (key === 'container-title' && Array.isArray(value) && value.length > 0) {
      const [containerTitle] = value;

      if (typeof containerTitle === 'string') {
        const relatedItem = values.relatedItem_type_journal as
          Record<string, unknown> | undefined;
        const titleInfo = relatedItem?.titleInfo as
          Record<string, unknown> | undefined;

        values.relatedItem_type_journal = {
          ...relatedItem,
          titleInfo: {
            ...titleInfo,
            title: { value: containerTitle },
          },
        };
      }
    }

    if (key === 'abstract' && typeof value === 'string') {
      const paragraphs = mapJatsAbstract(value);
      if (paragraphs.length > 0) {
        values.abstract = paragraphs;
      }
    }

    if (key === 'publisher' && typeof value === 'string') {
      values.name_otherType_publisher_type_corporate = [
        { namePart_type_publisher: { value } },
      ];
    }

    if (key === 'language' && typeof value === 'string') {
      values.language = [
        {
          'languageTerm_authority_iso639-2b_type_code': {
            value: mapISO639_1_to_ISO639_2b(value),
            _type: 'code',
            _authority: 'iso639-2b',
          },
        },
      ];
    }

    if ((key === 'DOI' || key === 'doi') && typeof value === 'string') {
      values.doi = value;
    }

    if (
      (key === 'issued' ||
        key === 'posted' ||
        key === 'accepted' ||
        key === 'published-online') &&
      typeof value === 'object' &&
      value !== null
    ) {
      let dateField:
        'dateIssued' | 'dateOther_type_online' | 'dateOther_type_accepted';

      if (key === 'issued') {
        dateField = 'dateIssued';
      } else if (key === 'posted' || key === 'published-online') {
        dateField = 'dateOther_type_online';
      } else {
        dateField = 'dateOther_type_accepted';
      }

      const mappedDate = mapCrossrefDate(
        value as CrossrefPartialDate,
        dateField,
      );

      if (mappedDate) {
        values.originInfo = {
          ...(values.originInfo as Record<string, unknown> | undefined),
          ...mappedDate,
        };
      }
    }

    if (key === 'update-to' && typeof value === 'object' && value !== null) {
      const updates = Array.isArray(value) ? value : [value];

      for (const update of updates) {
        if (typeof update !== 'object' || update === null) continue;

        const crossrefUpdate = update as Partial<CrossrefUpdate>;
        if (
          typeof crossrefUpdate.type !== 'string' ||
          typeof crossrefUpdate.updated !== 'object' ||
          crossrefUpdate.updated === null
        ) {
          continue;
        }

        let dateField: 'dateOther_type_retracted' | undefined;

        if (crossrefUpdate.type === 'retracted') {
          dateField = 'dateOther_type_retracted';
        }

        if (!dateField) continue;

        const mappedDate = mapCrossrefDate(crossrefUpdate.updated, dateField);

        if (mappedDate) {
          values.originInfo = {
            ...(values.originInfo as Record<string, unknown> | undefined),
            ...mappedDate,
          };
        }
      }
    }

    if (key === 'type' && typeof value === 'string') {
      const validationType = mapCrossrefTypeToValidationType(value);
      if (!validationType) {
        return undefined;
      }

      values.recordInfo = {
        validationType: {
          value: validationType,
        },
      };
    }

    if ((key === 'URL' || key === 'url') && typeof value === 'string') {
      values.url = { value };
    }

    if (key === 'subject' && Array.isArray(value)) {
      const subjects = value
        .filter((subject): subject is string => typeof subject === 'string')
        .map((topic) => ({ topic: { value: topic } }));

      if (subjects.length > 0) {
        values.subject = subjects;
      }
    }

    if (key === 'ISSN' && Array.isArray(value)) {
      const issnTypes = data.message['issn-type'] ?? [];

      for (const issn of value) {
        if (typeof issn !== 'string') continue;

        const issnType = issnTypes.find((item) => item.value === issn);
        if (!issnType) continue;

        if (issnType.type === 'print' || issnType.type === 'pissn') {
          values.identifier_displayLabel_pissn_type_issn = { value: issn };
        }

        if (issnType.type === 'electronic' || issnType.type === 'eissn') {
          values.identifier_displayLabel_eissn_type_issn = { value: issn };
        }
      }
    }

    if (key === 'ISBN' && Array.isArray(value)) {
      const isbnTypes = data.message['issn-type'] ?? [];

      value.forEach((isbn, index) => {
        if (typeof isbn !== 'string') return;

        const isbnType =
          isbnTypes.find((item) => item.value === isbn) ?? isbnTypes[index];

        if (isbnType?.type === 'print' || isbnType?.type === 'pissn') {
          values.identifier_type_isbn = [
            ...((values.identifier_type_isbn as unknown[]) ?? []),
            { _displayLabel: 'print', value: isbn },
          ];
        } else {
          values.identifier_type_isbn = [
            ...((values.identifier_type_isbn as unknown[]) ?? []),
            { _displayLabel: 'online', value: isbn },
          ];
        }
      });
    }

    if (key === 'issue' && typeof value === 'string') {
      values.part = {
        ...(values.part as Record<string, unknown> | undefined),
        detail_type_issue: {
          number: { value },
        },
      };
    }

    if (key === 'volume' && typeof value === 'string') {
      values.part = {
        ...(values.part as Record<string, unknown> | undefined),
        detail_type_volume: {
          number: { value },
        },
      };
    }

    if (key === 'page' && typeof value === 'string') {
      const [start, end] = value.split('-').map((page) => page.trim());

      values.part = {
        ...(values.part as Record<string, unknown> | undefined),
        extent: {
          start: { value: start },
          ...(end && { end: { value: end } }),
        },
      };
    }

    if (key === 'article-number' && typeof value === 'string') {
      values.part = {
        ...(values.part as Record<string, unknown> | undefined),
        detail_type_artNo: {
          number: { value },
        },
      };
    }

    if (key === 'author' && Array.isArray(value)) {
      const authors = value
        .filter(
          (author): author is Record<string, unknown> =>
            typeof author === 'object' && author !== null,
        )
        .slice(0, 50)
        .map((author) => {
          const mappedAuthor: Record<string, unknown> = {
            _type: 'personal',
          };

          if (typeof author.family === 'string') {
            mappedAuthor.namePart_type_family = {
              value: author.family,
              _type: 'family',
            };
          }

          if (typeof author.given === 'string') {
            mappedAuthor.namePart_type_given = {
              value: author.given,
              _type: 'given',
            };
          }

          if (typeof author.ORCID === 'string') {
            mappedAuthor.nameIdentifier_type_orcid = {
              value: cleanOrcid(author.ORCID),
              _type: 'orcid',
            };
          }

          const affiliations = mapCrossrefAffiliations(author.affiliation);
          if (affiliations.length > 0) {
            mappedAuthor.affiliation = affiliations;
          }

          const mappedRoles = Array.isArray(author.role)
            ? author.role.flatMap((role) => {
                if (
                  typeof role !== 'object' ||
                  role === null ||
                  !('role' in role) ||
                  typeof role.role !== 'string' ||
                  role.vocabulary !== 'crossref'
                ) {
                  return [];
                }

                const relator = crossrefRoleToRelator[role.role];
                return relator ? [{ roleTerm: { value: relator } }] : [];
              })
            : [];

          if (mappedRoles.length > 0) {
            mappedAuthor.role = mappedRoles;
          }

          return mappedAuthor;
        });

      if (authors.length > 0) {
        values.name_type_personal = [
          ...((values.name_type_personal as unknown[] | undefined) ?? []),
          ...authors,
        ];
      }
    }
  }

  if (Object.keys(values).length === 0) {
    return undefined;
  }
  return { output: values };
};

const mapCrossrefDate = (
  date: CrossrefPartialDate,
  field: string,
): Record<string, unknown> | undefined => {
  const dateParts = date['date-parts']?.[0];
  if (!dateParts) return undefined;

  const [year, month, day] = dateParts;

  return {
    [field]: {
      ...(year !== undefined && { year: { value: String(year) } }),
      ...(month !== undefined && {
        month: { value: String(month).padStart(2, '0') },
      }),
      ...(day !== undefined && {
        day: { value: String(day).padStart(2, '0') },
      }),
    },
  };
};

const mapJatsAbstract = (
  abstract: string,
): Array<{ value: string; _lang: string }> => {
  const value = Array.from(
    abstract.matchAll(/<jats:p\b[^>]*>([\s\S]*?)<\/jats:p>/g),
    ([, paragraph]) => paragraph.replace(/<[^>]*>/g, ''),
  ).join('\n');

  return value.trim() ? [{ value, _lang: '' }] : [];
};

const cleanOrcid = (orcid: string): string => {
  const prefix = 'https://orcid.org/';
  if (!orcid.startsWith(prefix)) return orcid;

  return orcid.slice(prefix.length);
};

const mapCrossrefAffiliations = (
  affiliations: unknown,
): Array<{ namePart: { value: string } }> => {
  if (!Array.isArray(affiliations)) return [];

  return affiliations.flatMap((affiliation) => {
    if (
      typeof affiliation !== 'object' ||
      affiliation === null ||
      !('name' in affiliation) ||
      typeof affiliation.name !== 'string'
    ) {
      return [];
    }

    const namePart = affiliation.name.split(',')[0].trim();
    return namePart ? [{ namePart: { value: namePart } }] : [];
  });
};

const mapCrossrefTypeToValidationType = (
  crossrefType: string,
): string | undefined => {
  const validationTypes: Record<string, string> = {
    'journal-article': 'publication_journal-article', //artikel i tidskrift
    report: 'publication_report',
  };

  return validationTypes[crossrefType];
};

/* const fullMapCrossrefTypeToValidationType = (
  crossrefType: string,
): string | undefined => {
  const validationTypes: Record<string, string> = {
    'journal-article': 'publication_journal-article',
    '': 'intellectual-property_patent',
    proceedings: 'conference_proceeding',
    '': 'publication_licentiate-thesis-compilation',
    '': 'publication_journal-issue',
    '': 'publication_newspaper-article',
    'proceedings-article': 'conference_paper',
    '': 'publication_critical-edition',
    report: 'publication_report',
    'book-chapter': 'publication_book-chapter',
    'book-part': 'publication_book-chapter',
    '': 'publication_licentiate-thesis-monograph',
    '': 'diva_dissertation',
    '': 'artistic-work_original-creative-work',
    '': 'publication_review-article',
    'report-component': 'publication_report-chapter',
    '': 'diva_degree-project',
    '': 'publication_editorial-letter',
    '': 'publication_encyclopedia-entry',
    '': 'conference_poster',
    'edited-book': 'publication_edited-book',
    '': 'artistic-work_artistic-thesis',
    '': 'publication_book-review',
    '': 'conference_other',
    '': 'publication_magazine-article',
    '': 'publication_preprint',
    book: 'publication_book',
    monograph: 'publication_book',
    '': 'diva_manuscript',
    other: 'publication_other',
    '': 'publication_working-paper',
    '': 'publication_foreword-afterword',
    dissertation: 'publication_doctoral-thesis-monograph',
    '': 'publication_doctoral-thesis-compilation',
    database: '',
    standard: '',
    dataset: '',
    'book-section': '',
    'peer-review': '',
    'book-track': '',
    'journal-volume': '',
    'book-set': '',
    'reference-entry': '',
    journal: '',
    component: '',
    'proceedings-series': '',
    'report-series': '',
    'reference-book': '',
    'posted-content': '',
    'journal-issue': '',
    grant: '',
    'book-series': '',
  };

  return validationTypes[crossrefType];
};
 */
