export interface CrossrefApiResponse<T> {
  status: string;
  message: T;
  'message-type': string;
  'message-version': string;
}
export type CrossrefWorkType =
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

export interface CrossrefWork {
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
  'isbn-type'?: CrossrefIssnWithType[];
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

export interface CrossrefDate {
  'date-parts': number[][];
  timestamp?: number;
  'date-time'?: string;
}

export interface CrossrefPartialDate {
  'date-parts': number[][];
}

export interface CrossrefFunder {
  name: string;
  DOI?: string;
  award?: string[];
  'doi-asserted-by'?: 'crossref' | 'publisher';
}

export interface CrossrefClinicalTrialNumber {
  'clinical-trial-number': string;
  registry: string;
  type?: 'preResults' | 'results' | 'postResults';
}

export interface CrossrefContributor {
  family: string;
  given?: string;
  ORCID?: string;
  'authenticated-orcid'?: boolean;
  affiliation?: CrossrefAffiliation[];
  role?: Array<{ vocabulary: string; role: string }>;
}

export interface CrossrefAffiliation {
  name?: string;
}

export interface CrossrefUpdate {
  updated: CrossrefPartialDate;
  DOI: string;
  type: string;
  label?: string;
}

export interface CrossrefAssertion {
  name: string;
  value: string;
  URL?: string;
  explanation?: string;
  label?: string;
  order?: number;
  group?: CrossrefAssertionGroup;
}

export interface CrossrefAssertionGroup {
  name?: string;
  label?: string;
}

export interface CrossrefLicense {
  'content-version': 'vor' | 'am' | 'tdm' | 'unspecified';
  'delay-in-days': number;
  start: CrossrefPartialDate;
  URL: string;
}

export interface CrossrefResourceLink {
  'intended-application': 'text-mining' | 'similarity-checking' | 'unspecified';
  'content-version': 'vor' | 'am' | 'unspecified';
  URL: string;
  'content-type'?: string;
}

export interface CrossrefReference {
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

export interface CrossrefIssnWithType {
  value: string;
  type: 'eissn' | 'pissn' | 'lissn' | 'electronic' | 'print';
}

export interface CrossrefContentDomain {
  domain: string[];
  'crossmark-restriction'?: boolean;
}

export interface CrossrefRelation {
  'id-type': string;
  id: string;
  'asserted-by': 'subject' | 'object';
}

export interface CrossrefReview {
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
