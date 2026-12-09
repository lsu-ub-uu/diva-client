import type { BFFValidationType, Dependencies } from '@/cora/bffTypes.server';
import { data } from 'react-router';
import { listToPool } from 'server/dependencies/util/listToPool';
import { describe, expect, it } from 'vitest';
import { getAvailableValidationTypes } from '../getAvailableValidationTypes.server';

describe('getAvailableValidationTypes', () => {
  const dependencies = {
    validationTypePool: listToPool<BFFValidationType>([
      {
        id: 'article',
        nameTextId: 'articleName',
        validatesRecordTypeId: 'output',
      } as BFFValidationType,
      {
        id: 'other',
        nameTextId: 'otherName',
        validatesRecordTypeId: 'person',
      } as BFFValidationType,
    ]),
  } as Dependencies;

  it('returns null when a validation type is already selected', () => {
    expect(
      getAvailableValidationTypes(
        'article',
        'output',
        {} as Dependencies,
        false,
      ),
    ).toBeNull();
  });

  it('throws an unauthorized response when no type or authentication is provided', () => {
    expect.assertions(1);
    try {
      getAvailableValidationTypes(null, 'output', dependencies, false);
    } catch (error) {
      expect(error).toEqual(data(null, { status: 401 }));
    }
  });

  it('returns validation types for the record type', () => {
    expect(
      getAvailableValidationTypes(null, 'output', dependencies, true),
    ).toEqual([{ value: 'article', label: 'articleName' }]);
  });

  it('returns an empty list when no validation types match', () => {
    expect(
      getAvailableValidationTypes('', 'unknown', dependencies, true),
    ).toEqual([]);
  });
});
