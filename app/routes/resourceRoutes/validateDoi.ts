import { searchRecords } from '@/data/searchRecords.server';
import { assertDefined } from '@/utils/invariant';
import { getDependencies } from 'server/dependencies/depencencies';
import type { Route } from './+types/validateDoi';

import { sessionContext } from '@/auth/sessionMiddleware.server';
import { logError } from '@/logging/logger.server';
import { createNotificationFromHttpError } from '@/utils/createNotificationFromHttpError';
import { getMemberFromHostname } from '@/utils/getMemberFromHostname';
import { i18nContext } from 'server/i18n';
import { href, redirect } from 'react-router';

export const loader = async ({ context, request }: Route.LoaderArgs) => {
    const doi = new URL(request.url).searchParams.get('doi');
    const { t } = context.get(i18nContext);

    const dependencies = await getDependencies();
    const { auth } = context.get(sessionContext);

    assertDefined(doi, 'Missing param doi');
    const member = getMemberFromHostname(request, dependencies);
    const memberPermissionUnit = member?.memberPermissionUnit
        ? `permissionUnit_${member.memberPermissionUnit}`
        : ''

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
    }


    try {
        const searchResult = await searchRecords(
            dependencies,
            'outputAdminSearch',
            searchQuery,
            auth,
            undefined,
        );
        if (searchResult.data.length > 0) {
            // Handle duplicate status
            // If result from Cora more than 0 -> 409 duplicate status
            console.log('Duplicate found', searchResult);
        }
        console.log('searchResult', searchResult);
        // if result from Crossref -> bad doi -> 404 errorText
        // if ratelimit from Crossref -> 429


        // if ok -> 200 status
        const createUrl = href('/:recordType/create', {
            recordType: 'diva-output',
        });
        const query = new URLSearchParams({ doiToCopyFrom: doi });
        return redirect(`${createUrl}?${query}`);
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
    }
};