import { searchRecords } from '@/data/searchRecords.server';
import { assertDefined } from '@/utils/invariant';
import { getDependencies } from 'server/dependencies/depencencies';
import type { Route } from './+types/validateDoi';

import type { Auth } from '@/auth/Auth';
import { sessionContext } from '@/auth/sessionMiddleware.server';
import type { BFFMember, Dependencies } from '@/cora/bffTypes.server';
import { getMetadataFromDoi } from '@/data/crossRef/getMetadataFromCrossRef.server';
import { NotFoundError } from '@/errorHandling/NotFoundError';
import { TooManyRequestsError } from '@/errorHandling/TooManyRequestsError';
import { getMemberFromHostname } from '@/utils/getMemberFromHostname';
import { href, redirect } from 'react-router';

export const loader = async ({ context, request }: Route.LoaderArgs) => {
  const doi = new URL(request.url).searchParams.get('doi');

  const dependencies = await getDependencies();
  const { auth } = context.get(sessionContext);

  assertDefined(doi, 'Missing param doi');
  const member = getMemberFromHostname(request, dependencies);

  const validationResult = await validateDoi(doi, dependencies, auth, member);

  if (validationResult.status === 'success') {
    return redirect(
      href('/:recordType/create', {
        recordType: 'diva-output',
      }) + `?${new URLSearchParams({ doiToCopyFrom: doi })}`,
    );
  }
  return validationResult;
};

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
