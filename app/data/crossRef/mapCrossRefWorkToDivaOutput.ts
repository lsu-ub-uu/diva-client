import type {
  DateIssuedGroup,
  DateOtherPublicationStatusGroup,
  LanguageGroup,
  NameOrganisationPublisherGroup,
  OriginInfoDateIssuedStartEndGroup,
  RelatedItemJournalGroup,
  TitleInfoAlternativeLangGroup,
  TitleInfoLangGroup,
} from '@/generatedTypes/divaTypes';
import { mapISO639_1_to_ISO639_2b } from '@/utils/mapLanguageCode';
import type {
  CrossrefContributor,
  CrossrefIssnWithType,
  CrossrefPartialDate,
  CrossrefUpdate,
  CrossrefWork,
} from './crossRefTypes';

const crossrefRoleToRelator: Record<string, string> = {
  author: 'aut',
  'corresponding-author': 'aut',
  editor: 'edt',
  other: 'ctb',
  translator: 'trl',
};

export const mapDoiToDivaOutput = async (work: CrossrefWork) => {
  const mappedEntries = Object.entries(work).map(([key, value]) => ({
    key,
    mapped: mapCrossrefEntry(
      key,
      value as CrossrefWork[keyof CrossrefWork],
      work,
    ),
  }));
  if (mappedEntries.some(({ mapped }) => mapped === null)) return undefined;

  const values = mappedEntries.reduce<Record<string, unknown>>(
    (mappedValues, { key, mapped }) =>
      mapped
        ? mergeMappedValues(mappedValues, mapped, key === 'subtitle')
        : mappedValues,
    {},
  );

  return { output: values };
};

const mapCrossrefEntry = (
  key: string,
  value: CrossrefWork[keyof CrossrefWork],
  work: CrossrefWork,
) => {
  switch (key) {
    case 'title':
      return mapTitle(value as CrossrefWork['title']);
    case 'original-title':
    case 'short-title':
      return mapOriginalTitleOrShortTitle(
        value as CrossrefWork['original-title'] | CrossrefWork['short-title'],
      );
    case 'subtitle':
      return mapSubtitle(value as CrossrefWork['subtitle']);
    case 'container-title':
      return mapContainerTitle(value as CrossrefWork['container-title']);
    // case 'abstract':
    //   return mapAbstract(value as CrossrefWork['abstract'], work.license);
    case 'publisher':
      return mapPublisher(value as CrossrefWork['publisher']);
    case 'language':
      return mapLanguage(value as CrossrefWork['language']);
    case 'DOI':
    case 'doi':
      return mapDoi(value as CrossrefWork['DOI']);
    case 'issued':
    case 'posted':
    case 'accepted':
    case 'published-online':
      return mapDate(key, value as CrossrefPartialDate | undefined);
    case 'update-to':
      return mapUpdates(value as CrossrefWork['update-to']);
    case 'type':
      return mapRecordType(value as CrossrefWork['type']);
    case 'URL':
    case 'url':
      return mapUrl(value as CrossrefWork['URL']);
    case 'subject':
      return mapSubjects(value as CrossrefWork['subject']);
    case 'ISSN':
      return mapIssn(value as CrossrefWork['ISSN'], work['issn-type'] ?? []);
    case 'ISBN':
      return mapIsbn(value as CrossrefWork['ISBN'], work['issn-type'] ?? []);
    case 'issue':
      return mapIssue(value as CrossrefWork['issue']);
    case 'volume':
      return mapVolume(value as CrossrefWork['volume']);
    case 'page':
      return mapPages(value as CrossrefWork['page']);
    case 'article-number':
      return mapArticleNumber(value as CrossrefWork['article-number']);
    case 'author':
      return mapAuthors(value as CrossrefWork['author']);
    default:
      return undefined;
  }
};

const mapTitle = (value: CrossrefWork['title']) => {
  if (!Array.isArray(value) || value.length === 0) return undefined;

  const [mainTitle, ...alternativeTitles] = value;
  return {
    titleInfo: mapMainTitle(mainTitle),
    ...(alternativeTitles.length > 0 && {
      titleInfo_type_alternative: alternativeTitles.map(mapAlternativeTitle),
    }),
  };
};

const mapMainTitle = (
  mainTitle: string,
): Partial<TitleInfoLangGroup> | undefined => {
  return {
    title: {
      value: mapMathMlTitle(mainTitle),
    },
  };
};

const mapAlternativeTitle = (
  alternativeTitle: string,
): Partial<TitleInfoAlternativeLangGroup> => {
  return {
    _type: 'alternative',
    title: { value: alternativeTitle },
  };
};

const mapMathMlTitle = (title: string): string => mapMathMl(title);

const mapMathMl = (content: string): string => {
  let containsMathMl = false;
  const mappedContent = content.replace(
    /<([\w.-]+):math\b[^>]*>([\s\S]*?)<\/\1:math>/g,
    (_math, prefix: string, expression: string) => {
      containsMathMl = true;
      return mapMathMlExpression(expression, prefix);
    },
  );

  return containsMathMl
    ? mappedContent
        .replace(/\s+/g, ' ')
        .replace(/\s+([,.;:])/g, '$1')
        .trim()
    : content;
};

const mapMathMlExpression = (expression: string, prefix: string): string => {
  const escapedPrefix = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const namespace = `${escapedPrefix}:`;
  const unicodeSuperscripts: Record<string, string> = {
    '0': '⁰',
    '1': '¹',
    '2': '²',
    '3': '³',
    '4': '⁴',
    '5': '⁵',
    '6': '⁶',
    '7': '⁷',
    '8': '⁸',
    '9': '⁹',
    '+': '⁺',
    '-': '⁻',
    '−': '⁻',
    '=': '⁼',
    '(': '⁽',
    ')': '⁾',
    i: 'ⁱ',
    n: 'ⁿ',
  };
  const mapSuperscript = (value: string): string =>
    Array.from(value)
      .map((character) => unicodeSuperscripts[character] ?? character)
      .join('');
  const stripMathTags = (value: string): string =>
    value.replace(new RegExp(`<\\/?${namespace}[^>]+>`, 'g'), '');

  let mappedExpression = expression
    .replace(/>\s+</g, '><')
    .replace(
      new RegExp(
        `<${namespace}mmultiscripts\\b[^>]*>\\s*<${namespace}mi\\b[^>]*>([\\s\\S]*?)<\\/${namespace}mi>\\s*<${namespace}mprescripts\\s*\\/>\\s*<${namespace}none\\s*\\/>\\s*<${namespace}(?:mrow|mn)\\b[^>]*>([\\s\\S]*?)<\\/${namespace}(?:mrow|mn)>\\s*<\\/${namespace}mmultiscripts>`,
        'g',
      ),
      (_scripts, element: string, isotope: string) => {
        const superscript = mapSuperscript(
          stripMathTags(isotope).replace(/\s+/g, ''),
        );
        return `${superscript}${element}`;
      },
    );

  mappedExpression = mappedExpression.replace(
    new RegExp(
      `<${namespace}msup\\b[^>]*>\\s*<${namespace}(mn|mi)\\b[^>]*>([\\s\\S]*?)<\\/${namespace}\\1>\\s*<${namespace}(mn|mi|mo)\\b[^>]*>([\\s\\S]*?)<\\/${namespace}\\3>\\s*<\\/${namespace}msup>`,
      'g',
    ),
    (
      _sup,
      _baseTag: string,
      base: string,
      _supTag: string,
      superscript: string,
    ) => `${stripMathTags(base)}${mapSuperscript(stripMathTags(superscript))}`,
  );

  mappedExpression = mappedExpression.replace(
    new RegExp(
      `<${namespace}msub\\b[^>]*>\\s*<${namespace}(mn|mi)\\b[^>]*>([\\s\\S]*?)<\\/${namespace}\\1>\\s*<${namespace}(mrow|mn|mi)\\b[^>]*>([\\s\\S]*?)<\\/${namespace}\\3>\\s*<\\/${namespace}msub>`,
      'g',
    ),
    (
      _sub,
      _baseTag: string,
      base: string,
      _subTag: string,
      subscript: string,
    ) => {
      const unicodeSubscripts: Record<string, string> = {
        '0': '₀',
        '1': '₁',
        '2': '₂',
        '3': '₃',
        '4': '₄',
        '5': '₅',
        '6': '₆',
        '7': '₇',
        '8': '₈',
        '9': '₉',
        '+': '₊',
        '-': '₋',
        '−': '₋',
        '=': '₌',
      };
      const mappedSubscript = Array.from(
        stripMathTags(subscript).replace(/\s+/g, ''),
      )
        .map((character) => unicodeSubscripts[character] ?? character)
        .join('');
      return `${stripMathTags(base)}${mappedSubscript}`;
    },
  );

  return stripMathTags(mappedExpression);
};

const mapOriginalTitleOrShortTitle = (
  value: CrossrefWork['original-title'] | CrossrefWork['short-title'],
) => {
  if (!Array.isArray(value) || value.length === 0) return undefined;

  return {
    titleInfo_type_alternative: value.map(mapAlternativeTitle),
  };
};

const mapSubtitle = (
  value: CrossrefWork['subtitle'],
): Record<string, unknown> | undefined => {
  if (!Array.isArray(value) || value.length === 0) return undefined;

  const [mainSubtitle, ...alternativeSubtitles] = value;
  return {
    titleInfo: mapMainSubtitle(mainSubtitle),
    ...(alternativeSubtitles.length > 0 && {
      titleInfo_type_alternative: alternativeSubtitles.map(
        mapAlternativeSubtitle,
      ),
    }),
  };
};

const mapMainSubtitle = (mainSubtitle: string): Partial<TitleInfoLangGroup> => {
  return {
    subtitle: {
      value: mainSubtitle,
    },
  };
};

const mapAlternativeSubtitle = (
  alternativeSubtitle: string,
): Partial<TitleInfoAlternativeLangGroup> => {
  return {
    _type: 'alternative',
    subtitle: { value: alternativeSubtitle },
  };
};

const mapContainerTitle = (value: CrossrefWork['container-title']) => {
  if (!Array.isArray(value) || value.length === 0) return undefined;
  const [containerTitle] = value;
  if (typeof containerTitle !== 'string') return undefined;

  const journal: Partial<RelatedItemJournalGroup> = {
    titleInfo: { title: { value: containerTitle } },
  };
  return {
    relatedItem_type_journal: journal,
  };
};

// const mapAbstract = (
//   value: CrossrefWork['abstract'],
//   licenses: CrossrefWork['license'],
// ): Record<string, unknown> | undefined => {
//   if (
//     !licenses?.some(
//       ({ URL, start }) =>
//         /^https?:\/\/creativecommons\.org\/licenses\//.test(URL) &&
//         isLicenseStartDateTodayOrEarlier(start),
//     )
//   ) {
//     return undefined;
//   }
//   if (typeof value !== 'string') return undefined;
//   const paragraphs = mapJatsAbstract(value);
//   return paragraphs.length > 0 ? { abstract: paragraphs } : undefined;
// };

// const isLicenseStartDateTodayOrEarlier = (
//   start: CrossrefPartialDate,
// ): boolean => {
//   const [year, month = 1, day = 1] = start['date-parts'][0] ?? [];
//   if (
//     year === undefined ||
//     !Number.isInteger(year) ||
//     !Number.isInteger(month) ||
//     !Number.isInteger(day) ||
//     year < 1 ||
//     month < 1 ||
//     month > 12 ||
//     day < 1
//   ) {
//     return false;
//   }

//   const startDate = new Date(year, month - 1, day);
//   if (
//     startDate.getFullYear() !== year ||
//     startDate.getMonth() !== month - 1 ||
//     startDate.getDate() !== day
//   ) {
//     return false;
//   }

//   const today = new Date();
//   today.setHours(0, 0, 0, 0);
//   return startDate <= today;
// };

const mapPublisher = (value: CrossrefWork['publisher']) =>
  typeof value === 'string'
    ? {
        name_otherType_publisher_type_corporate: [
          {
            namePart_type_publisher: { value },
          } as Partial<NameOrganisationPublisherGroup>,
        ],
      }
    : undefined;

const mapLanguage = (value: CrossrefWork['language']) =>
  typeof value === 'string'
    ? {
        language: [createLanguageGroup(value)],
      }
    : undefined;

const createLanguageGroup = (value: string): LanguageGroup => ({
  'languageTerm_authority_iso639-2b_type_code': {
    value: mapISO639_1_to_ISO639_2b(value),
    _type: 'code',
    _authority: 'iso639-2b',
  },
});

const mapDoi = (value: CrossrefWork['DOI']) =>
  typeof value === 'string' ? { identifier_type_doi: { value } } : undefined;

const mapDate = (
  key: 'issued' | 'posted' | 'accepted' | 'published-online',
  value: CrossrefPartialDate | undefined,
):
  | Record<string, DateIssuedGroup | DateOtherPublicationStatusGroup>
  | undefined => {
  if (typeof value !== 'object' || value === null) return undefined;

  const dateField =
    key === 'issued'
      ? 'dateIssued'
      : key === 'posted' || key === 'published-online'
        ? 'dateOther_type_online'
        : 'dateOther_type_accepted';
  const mappedDate = mapCrossrefDate(value as CrossrefPartialDate, dateField);
  return mappedDate ? { originInfo: mappedDate } : undefined;
};

const mapUpdates = (
  value: CrossrefWork['update-to'],
): { originInfo: Partial<OriginInfoDateIssuedStartEndGroup> } | undefined => {
  if (typeof value !== 'object' || value === null) return undefined;
  const updates = Array.isArray(value) ? value : [value];

  const mappedDates = updates.flatMap((update) => {
    if (typeof update !== 'object' || update === null) return [];
    const crossrefUpdate = update as Partial<CrossrefUpdate>;
    if (
      crossrefUpdate.type !== 'retracted' ||
      typeof crossrefUpdate.updated !== 'object' ||
      crossrefUpdate.updated === null
    ) {
      return [];
    }

    const mappedDate = mapCrossrefDate(
      crossrefUpdate.updated,
      'dateOther_type_retracted',
    );
    return mappedDate ? [mappedDate] : [];
  });

  return mappedDates.length > 0
    ? {
        originInfo: mappedDates.reduce(
          (mergedDates, mappedDate) =>
            mergeMappedValues(mergedDates, mappedDate),
          {},
        ),
      }
    : undefined;
};

const mapRecordType = (
  value: CrossrefWork['type'],
): Record<string, unknown> | null | undefined => {
  if (typeof value !== 'string') return undefined;
  const validationType = mapCrossrefTypeToValidationType(value);
  return validationType
    ? { recordInfo: { validationType: { value: validationType } } }
    : null;
};

const mapUrl = (
  value: CrossrefWork['URL'],
): Record<string, unknown> | undefined =>
  typeof value === 'string' ? { url: { value } } : undefined;

const mapSubjects = (
  value: CrossrefWork['subject'],
): Record<string, unknown> | undefined => {
  if (!Array.isArray(value)) return undefined;
  const subjects = value
    .filter((subject): subject is string => typeof subject === 'string')
    .map((topic) => ({ topic: { value: topic } }));
  return subjects.length > 0 ? { subject: subjects } : undefined;
};

const mapIssn = (
  value: CrossrefWork['ISSN'],
  issnTypes: CrossrefIssnWithType[],
): Record<string, unknown> | undefined => {
  if (!Array.isArray(value)) return undefined;

  return value.reduce<Record<string, unknown>>((mappedIssn, issn) => {
    if (typeof issn !== 'string') return mappedIssn;
    const issnType = issnTypes.find((item) => item.value === issn);
    if (!issnType) return mappedIssn;

    return {
      ...mappedIssn,
      ...(issnType.type === 'print' || issnType.type === 'pissn'
        ? { identifier_displayLabel_pissn_type_issn: { value: issn } }
        : {}),
      ...(issnType.type === 'electronic' || issnType.type === 'eissn'
        ? { identifier_displayLabel_eissn_type_issn: { value: issn } }
        : {}),
    };
  }, {});
};

const mapIsbn = (
  value: CrossrefWork['ISBN'],
  isbnTypes: CrossrefIssnWithType[],
): Record<string, unknown> | undefined => {
  if (!Array.isArray(value)) return undefined;
  const isbns = value.flatMap((isbn, index) => {
    if (typeof isbn !== 'string') return [];
    const isbnType =
      isbnTypes.find((item) => item.value === isbn) ?? isbnTypes[index];
    const displayLabel =
      isbnType?.type === 'print' || isbnType?.type === 'pissn'
        ? 'print'
        : 'online';
    return [{ _displayLabel: displayLabel, value: isbn }];
  });
  return isbns.length > 0 ? { identifier_type_isbn: isbns } : undefined;
};

const mapIssue = (
  value: CrossrefWork['issue'],
): Record<string, unknown> | undefined =>
  typeof value === 'string'
    ? { part: { detail_type_issue: { number: { value } } } }
    : undefined;

const mapVolume = (
  value: CrossrefWork['volume'],
): Record<string, unknown> | undefined =>
  typeof value === 'string'
    ? { part: { detail_type_volume: { number: { value } } } }
    : undefined;

const mapPages = (
  value: CrossrefWork['page'],
): Record<string, unknown> | undefined => {
  if (typeof value !== 'string') return undefined;
  const [start, end] = value.split('-').map((page) => page.trim());
  return {
    part: {
      extent: {
        start: { value: start },
        ...(end && { end: { value: end } }),
      },
    },
  };
};

const mapArticleNumber = (
  value: CrossrefWork['article-number'],
): Record<string, unknown> | undefined =>
  typeof value === 'string'
    ? { part: { detail_type_artNo: { number: { value } } } }
    : undefined;

const mapAuthors = (
  value: CrossrefWork['author'],
): Record<string, unknown> | undefined => {
  if (!Array.isArray(value)) return undefined;
  const authors = value
    .filter(
      (author): author is CrossrefContributor =>
        typeof author === 'object' && author !== null,
    )
    .slice(0, 50)
    .map(mapAuthor);
  return authors.length > 0 ? { name_type_personal: authors } : undefined;
};

const mapAuthor = (author: CrossrefContributor): Record<string, unknown> => {
  const affiliations = mapCrossrefAffiliations(author.affiliation);
  const mappedRoles = Array.isArray(author.role)
    ? author.role.flatMap(mapAuthorRole)
    : [];

  return {
    _type: 'personal',
    ...(typeof author.family === 'string' && {
      namePart_type_family: { value: author.family, _type: 'family' },
    }),
    ...(typeof author.given === 'string' && {
      namePart_type_given: { value: author.given, _type: 'given' },
    }),
    ...(typeof author.ORCID === 'string' && {
      nameIdentifier_type_orcid: {
        value: cleanOrcid(author.ORCID),
        _type: 'orcid',
      },
    }),
    ...(affiliations.length > 0 && { affiliation: affiliations }),
    ...(mappedRoles.length > 0 && { role: mappedRoles }),
  };
};

const mapAuthorRole = (
  role: NonNullable<CrossrefContributor['role']>[number],
): Array<{ roleTerm: { value: string } }> => {
  if (role.vocabulary !== 'crossref') return [];
  const relator = crossrefRoleToRelator[role.role];
  return relator ? [{ roleTerm: { value: relator } }] : [];
};

const mergeMappedValues = (
  current: Record<string, unknown>,
  next: Record<string, unknown>,
  replaceAlternativeTitles = false,
): Record<string, unknown> =>
  Object.entries(next).reduce<Record<string, unknown>>(
    (merged, [key, value]) => ({
      ...merged,
      [key]:
        replaceAlternativeTitles && key === 'titleInfo_type_alternative'
          ? value
          : mergeMappedValue(merged[key], value),
    }),
    current,
  );

const mergeMappedValue = (current: unknown, next: unknown): unknown => {
  if (Array.isArray(current) && Array.isArray(next))
    return [...current, ...next];
  if (isRecord(current) && isRecord(next)) {
    return mergeMappedValues(current, next);
  }
  return next;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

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

// const mapJatsAbstract = (
//   abstract: string,
// ): Array<{ value: string; _lang: string }> => {
//   const paragraphs: string[] = [];
//   let sectionDepth = 0;
//   for (const match of abstract.matchAll(
//     /<\/?jats:sec\b[^>]*>|<jats:(title|p)\b[^>]*>([\s\S]*?)<\/jats:\1\s*>/g,
//   )) {
//     const [tag, type, content] = match;
//     if (!type) {
//       sectionDepth += tag.startsWith('</') ? -1 : 1;
//       continue;
//     }
//     if (type === 'title' && sectionDepth === 0) continue;

//     const parts =
//       type === 'p'
//         ? content.split(
//             /[ \t]*\r?\n[ \t]*<jats:bold\b[^>]*>([\s\S]*?)<\/jats:bold>[ \t\r\n]*:[ \t\r\n]*/g,
//           )
//         : [content];
//     for (const part of parts) {
//       const text = mapMathMl(part)
//         .replace(/<[^>]*>/g, '')
//         .replace(/[ \t\r\n]+/g, ' ')
//         .trim();
//       if (text) paragraphs.push(text);
//     }
//   }
//   const value = paragraphs.join('\n\n');
//   return value ? [{ value, _lang: '' }] : [];
// };

const cleanOrcid = (orcid: string): string => {
  const prefix = 'https://orcid.org/';
  if (!orcid.startsWith(prefix)) return orcid;

  return orcid.slice(prefix.length);
};

const mapCrossrefAffiliations = (
  affiliations: CrossrefContributor['affiliation'],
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

/* const fullMapCrossrefTypeToValidationTyp e = (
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
