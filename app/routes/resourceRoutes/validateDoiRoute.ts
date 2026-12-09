import { assertDefined } from '@/utils/invariant';
import { getDependencies } from 'server/dependencies/depencencies';
import type { Route } from './+types/validateDoiRoute';

import { sessionContext } from '@/auth/sessionMiddleware.server';
import { getMemberFromHostname } from '@/utils/getMemberFromHostname';
import { href, redirect } from 'react-router';
import { validateDoi } from './utils/validateDoi.server';

export const loader = async ({ context, request }: Route.LoaderArgs) => {
  const searchParams = new URL(request.url).searchParams;
  const doi = searchParams.get('doi');
  const validationType = searchParams.get('validationType');

  const dependencies = await getDependencies();
  const { auth } = context.get(sessionContext);

  assertDefined(doi, 'Missing param doi');
  const member = getMemberFromHostname(request, dependencies);

  const validationResult = await validateDoi(doi, dependencies, auth, member);

  if (validationResult.status === 'success') {
    return redirect(
      href('/:recordType/create', {
        recordType: 'diva-output',
      }) +
        `?${new URLSearchParams({
          doiToCopyFrom: doi,
          validationType: validationType ?? '',
        })}`,
    );
  }
  return validationResult;
};
