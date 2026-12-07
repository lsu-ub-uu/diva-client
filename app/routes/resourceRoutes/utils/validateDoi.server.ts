import type { Dependencies } from '@/cora/bffTypes.server';
import type { Auth } from '@/auth/Auth';
import type { BFFMember } from '@/cora/bffTypes.server';
import { getMetadataFromDoi } from '@/data/crossRef/getMetadataFromCrossRef.server';
import { NotFoundError } from '@/errorHandling/NotFoundError';
import { TooManyRequestsError } from '@/errorHandling/TooManyRequestsError';
import { searchRecords } from '@/data/searchRecords.server';

export interface DoiValidationResult {
  status: 'success' | 'duplicate' | 'failed' | 'not_found' | 'rate_limited';
  duplicateId?: string;
  message?: string;
}

export const validateDoi = async (
  doi: string,
  dependencies: Dependencies,
  auth: Auth | undefined,
  member: BFFMember | undefined,
): Promise<DoiValidationResult> => {
  try {
    const duplicateId = await findDuplicateRecordForDoi(
      doi,
      dependencies,
      auth,
      member,
    );
    if (duplicateId) {
      return {
        status: 'duplicate',
        duplicateId,
      };
    }
  } catch (error) {
    return {
      status: 'failed',
      message: (error as Error).message,
    };
  }

  try {
    await getMetadataFromDoi(doi);
  } catch (error) {
    if (error instanceof NotFoundError) {
      return {
        status: 'not_found',
        message: error.message,
      };
    }
    if (error instanceof TooManyRequestsError) {
      return {
        status: 'rate_limited',
        message: error.message,
      };
    }
    return {
      status: 'failed',
      message: (error as Error).message,
    };
  }

  return {
    status: 'success',
  };
};

const findDuplicateRecordForDoi = async (
  doi: string,
  dependencies: Dependencies,
  auth: Auth | undefined,
  member: BFFMember | undefined,
): Promise<string | undefined> => {
  const memberPermissionUnit = member?.memberPermissionUnit
    ? `permissionUnit_${member.memberPermissionUnit}`
    : '';
  const searchQuery = {
    search: {
      include: {
        includePart: {
          genericIdSearchTerm: { value: doi.replace(/[./]/g, '?') },
          permissionUnitLinkedRecordIdSearchTerm: {
            value: memberPermissionUnit,
          },
        },
      },
      rows: { value: '10' },
    },
  };
  const searchResult = await searchRecords(
    dependencies,
    'outputAdminSearch',
    searchQuery,
    auth,
    undefined,
  );
  if (searchResult.data.length > 0) {
    const duplicateId = searchResult.data[0].id;
    return duplicateId;
  }
};
