import type { Route } from './+types/validateDoi';
import { assertDefined } from '@/utils/invariant';

export const loader = async ({ params }: Route.LoaderArgs) => {
    const { doi } = params;
    assertDefined(doi, 'Missing param doi');

    /* try {
        return await searchRecords(
          dependencies,
          searchId,
          searchQuery,
          auth,
          decorated,
        );
      } catch (error) {
        logError(error, 'Error performing search');
        const notification = createNotificationFromHttpError(t, error);
    
        return {
          data: [],
          fromNo: 0,
          toNo: 0,
          totalNo: 0,
          containDataOfType: 'mixed',
          alert: notification,
        };
      } */

    return Response.json({ valid: Boolean(doi) });
};