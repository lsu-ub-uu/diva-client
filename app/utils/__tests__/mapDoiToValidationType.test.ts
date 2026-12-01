import { it, expect, describe } from 'vitest';
import { mapDoiToValidationType as mapDoiToDefaultValue } from '../mapDoiToDefaultValue';

describe('mapDoiToValidationType', () => {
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
  it.todo('does not map Book', () => {
    expect(mapDoiToDefaultValue('Book')).toBeUndefined();
  });
});
describe('non-optional fields', () => {
  it.todo('maps publisher', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps title', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps references-count', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps is-referenced-by-count', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps prefix', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps DOI', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps URL', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps member', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps type', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps created', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps deposited', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps indexed', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps issued', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
});
describe('optional fields', () => {
  it.todo('maps posted', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping posted', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps accepted', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping accepted', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps subtitle', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping subtitle', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps container-title', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping container-title', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps short-container-title', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping short-container-title', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps group-title', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping group-title', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps issue', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping issue', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps volume', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping volume', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps page', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping page', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps article-number', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping article-number', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps published-print', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping published-print', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps published-online', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping published-online', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps subject', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping subject', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps ISSN', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping ISSN', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps issn-type', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping issn-type', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps ISBN', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping ISBN', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps archive', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping archive', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps license', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping license', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps funder', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping funder', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps assertion', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping assertion', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps author', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping author', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps editor', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping editor', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps chair', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping chair', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps translator', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping translator', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps update-to', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping update-to', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps update-policy', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping update-policy', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps link', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping link', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps clinical-trial-number', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping clinical-trial-number', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps alternative-id', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping alternative-id', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps reference', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping reference', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps content-domain', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping content-domain', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps relation', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping relation', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps review', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping review', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps publisher-location', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping publisher-location', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps original-title', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping original-title', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps short-title', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping short-title', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('maps abstract', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
  it.todo('skips mapping abstract', () => {
    const doi = '10.1000/example';
    const maping = mapDoiToDefaultValue(doi);
    expect(maping).toStrictEqual();
  });
});
