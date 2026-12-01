import { httpClient } from '@/cora/httpClient.server';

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
  type: 'eissn' | 'pissn' | 'lissn';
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

export const mapDoiToValidationType = async (doi: string) => {
  const response = await httpClient.get<{ message: CrossrefWork }>(
    `https://api.crossref.org/works/${doi}`,
  );

  const values: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(response.data.message)) {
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

    if ((key === 'DOI' || key === 'doi') && typeof value === 'string') {
      values.doi = value;
    }

    if (key === 'type' && typeof value === 'string') {
      const validationType = mapCrossrefTypeToValidationType(value);
      if (validationType) {
        values.name = 'recordInfo';
        values.children = [
          {
            name: 'validationType',
            children: [
              {
                name: 'linkedRecordType',
                value: 'validationType',
              },
              {
                name: 'linkedRecordId',
                value: validationType,
              },
            ],
          },
        ];
      }
    }
  }

  return values;
};

const mapCrossrefTypeToValidationType = (
  crossrefType: string,
): string | undefined => {
  const validationTypes: Record<CrossrefWorkType, string> = {
    'journal-article': 'publication_journal-article',
    '': 'intellectual-property_patent',
    '': 'conference_proceeding',
    '': 'publication_licentiate-thesis-compilation',
    '': 'publication_journal-issue',
    '': 'publication_newspaper-article',
    '': 'conference_paper',
    '': 'publication_critical-edition',
    '': 'publication_report',
    '': 'publication_book-chapter',
    '': 'publication_licentiate-thesis-monograph',
    '': 'diva_dissertation',
    '': 'artistic-work_original-creative-work',
    '': 'publication_review-article',
    '': 'publication_report-chapter',
    '': 'diva_degree-project',
    '': 'publication_editorial-letter',
    '': 'publication_encyclopedia-entry',
    '': 'conference_poster',
    '': 'publication_edited-book',
    '': 'artistic-work_artistic-thesis',
    '': 'publication_book-review',
    '': 'conference_other',
    '': 'publication_magazine-article',
    '': 'publication_preprint',
    '': 'diva-output',
    '': 'publication_book',
    '': 'diva_manuscript',
    '': 'publication_other',
    '': 'publication_working-paper',
    '': 'publication_foreword-afterword',
    '': 'publication_doctoral-thesis-monograph',
    '': 'publication_doctoral-thesis-compilation',
     'book-section'
     'monograph'
     'report-component'
     'report'
     'peer-review'
     'book-track'
     'journal-article'
     'book-part'
     'other'
     'book'
     'journal-volume'
     'book-set'
     'reference-entry'
     'proceedings-article'
     'journal'
     'component'
     'book-chapter'
     'proceedings-series'
     'report-series'
     'proceedings'
     'database'
     'standard'
     'reference-book'
     'posted-content'
     'journal-issue'
     'dissertation'
     'grant'
     'dataset'
     'book-series'
     'edited-book';
  };

  return validationTypes[crossrefType];
};
