import type { Dependencies } from '@/cora/bffTypes.server';
import { getValidationTypes } from '@/data/getValidationTypes.server';
import { data } from 'react-router';

export const getAvailableValidationTypes = (
  validationTypeId: string | null,
  recordType: string,
  dependencies: Dependencies,
  authenticated: boolean,
) => {
  if (validationTypeId) {
    return null;
  }
  if (!authenticated) {
    throw data(null, { status: 401 });
  }
  return getValidationTypes(recordType, dependencies);
};