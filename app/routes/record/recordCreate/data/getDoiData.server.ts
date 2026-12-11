import type { Notification } from '@/auth/sessions.server';
import { getMetadataFromDoi } from '@/data/crossRef/getMetadataFromCrossRef.server';
import { mapDoiToDivaOutput } from '@/data/crossRef/mapCrossRefWorkToDivaOutput';
import { createNotificationFromHttpError } from '@/utils/createNotificationFromHttpError';
import type { TFunction } from 'i18next';

export const getDoiData = async (doi: string, t: TFunction) => {
  let divaOutputFromDoi: Awaited<ReturnType<typeof mapDoiToDivaOutput>>;
  let doiAlert: Notification;
  try {
    const crossRefWork = await getMetadataFromDoi(doi);
    divaOutputFromDoi = await mapDoiToDivaOutput(crossRefWork);
    doiAlert = {
      severity: 'info',
      summary: t('divaClient_doiFetchedSuccessfullyText'),
      details: t('divaClient_doiFetchedSuccessfullyDetailText'),
    };
  } catch (error) {
    doiAlert = {
      ...createNotificationFromHttpError(t, error),
      summary: t('divaClient_doiNotFoundText'),
    };
  }
  return { divaOutputFromDoi, doiAlert };
};
