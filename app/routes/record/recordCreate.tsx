/*
 * Copyright 2023 Uppsala University Library
 *
 * This file is part of DiVA Client.
 *
 *     DiVA Client is free software: you can redistribute it and/or modify
 *     it under the terms of the GNU General Public License as published by
 *     the Free Software Foundation, either version 3 of the License, or
 *     (at your option) any later version.
 *
 *     DiVA Client is distributed in the hope that it will be useful,
 *     but WITHOUT ANY WARRANTY; without even the implied warranty of
 *     MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 *     GNU General Public License for more details.
 *
 *     You should have received a copy of the GNU General Public License
 */

import { createUser } from '@/auth/createUser';
import { sessionContext } from '@/auth/sessionMiddleware.server';
import { Alert, AlertTitle } from '@/components/Alert/Alert';
import { RecordForm } from '@/components/Form/RecordForm';
import {
  createDefaultValuesFromFormSchema,
  mergeObjects,
  type RecordData,
} from '@/components/FormGenerator/defaultValues/defaultValues';
import { generateYupSchemaFromFormSchema } from '@/components/FormGenerator/validation/yupSchema';
import { Breadcrumbs } from '@/components/Layout/Breadcrumbs/Breadcrumbs';
import { CircularLoader } from '@/components/Loader/CircularLoader';
import { NavigationPanel } from '@/components/NavigationPanel/NavigationPanel';
import { linksFromFormSchema } from '@/components/NavigationPanel/linksFromFormSchema';
import { OutputPresentation } from '@/components/OutputPresentation/OutputPresentation';
import { ValidationTypePicker } from '@/components/ValidationTypePicker/ValidationTypePicker';
import { transformToRaw } from '@/cora/transform/transformToRaw';
import { createRecord } from '@/data/createRecord.server';
import { getFormDefinitionByValidationTypeId } from '@/data/getFormDefinitionByValidationTypeId.server';
import { getRecordByRecordTypeAndRecordId } from '@/data/getRecordByRecordTypeAndRecordId.server';
import { getValidationTypes } from '@/data/getValidationTypes.server';
import { ErrorPage, getIconByHTTPStatus } from '@/errorHandling/ErrorPage';
import { UnhandledErrorPage } from '@/errorHandling/UnhandledErrorPage';
import { createRouteErrorResponse } from '@/errorHandling/createRouteErrorResponse.server';
import { getMetaTitleFromError } from '@/errorHandling/getMetaTitleFromError';
import { logError } from '@/logging/logger.server';
import type { BFFDataRecordData } from '@/types/record';
import { cleanFormData } from '@/utils/cleanFormData';
import { createNotificationFromHttpError } from '@/utils/createNotificationFromHttpError';
import { getMemberFromHostname } from '@/utils/getMemberFromHostname';
import { assertDefined } from '@/utils/invariant';
import { yupResolver } from '@hookform/resolvers/yup';
import { useDeferredValue, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { data, isRouteErrorResponse, redirect } from 'react-router';
import { getValidatedFormData } from 'remix-hook-form';
import { getDependencies } from 'server/dependencies/depencencies';
import { i18nContext } from 'server/i18n';
import type { Route } from '../record/+types/recordCreate';
import css from './record.css?url';
import { mapDoiToDefaultValue } from '@/utils/mapDoiToDefaultValue';

export const loader = async ({
  request,
  context,
  params,
}: Route.LoaderArgs) => {
  try {
    const { t } = context.get(i18nContext);
    const { auth, notification } = context.get(sessionContext);
    const url = new URL(request.url);
    const dependencies = await getDependencies();
    const member = getMemberFromHostname(request, dependencies);
    const user = auth && createUser(auth);
    const recordType = params.recordType;

    let validationTypeId = url.searchParams.get('validationType');
    const copyFromRecordId = url.searchParams.get('copyFrom');

    let recordToCopy: BFFDataRecordData | undefined;
    if (copyFromRecordId) {
      recordToCopy = await getRecordByRecordTypeAndRecordId({
        dependencies,
        recordType,
        recordId: copyFromRecordId,
        authToken: auth?.data.token,
        mode: 'update',
      });
    }
    const copyFromValues = recordToCopy
      ? cleanRecordForCopy(recordToCopy.data)
      : undefined;

    if (!validationTypeId) {
      if (!auth) {
        throw data(null, { status: 401 });
      }
      const validationTypes = getValidationTypes(recordType, dependencies);
      if (validationTypes && validationTypes.length === 1) {
        validationTypeId = validationTypes[0].value;
      } else {
        const title = t('divaClient_createRecordText', {
          rootGroupTitle: t(
            dependencies.recordTypePool.get(recordType).textId,
          ).toLowerCase(),
        });
        return {
          formDefinition: undefined,
          previewFormDefinition: undefined,
          defaultValues: undefined,
          notification,
          title: title,
          breadcrumb: title,
          validationTypes,
          copyFromRoots: Object.keys(copyFromValues ?? {}),
        };
      }
    }

    const formDefinition = getFormDefinitionByValidationTypeId(
      dependencies,
      validationTypeId,
      'create',
    );

    const previewFormDefinition = getFormDefinitionByValidationTypeId(
      dependencies,
      validationTypeId,
      'view',
    );

    const defaultValues = createDefaultValuesFromFormSchema(
      formDefinition,
      copyFromValues,
      member,
      user,
    );

    const rootGroupTitleTextId =
      formDefinition.form.tooltip?.title ?? formDefinition.validationTypeId;

    const title = t('divaClient_createRecordText', {
      rootGroupTitle: t(rootGroupTitleTextId).toLowerCase(),
    });
    const breadcrumb = title;

    return {
      formDefinition,
      previewFormDefinition,
      defaultValues,
      notification,
      title,
      breadcrumb,
      validationTypes: null,
      copyFromRoots: Object.keys(copyFromValues ?? {}),
    };
  } catch (error) {
    logError(error);
    throw createRouteErrorResponse(error);
  }
};

export const clientLoader = async ({
  request,
  serverLoader,
}: Route.ClientLoaderArgs) => {
  const url = new URL(request.url);
  const doiToCopyFrom = url.searchParams.get('doiToCopyFrom');
  let defaultValuesFromDoi: Awaited<ReturnType<typeof mapDoiToDefaultValue>>;
  if (doiToCopyFrom) {
    try {
      defaultValuesFromDoi = await mapDoiToDefaultValue(doiToCopyFrom);
    } catch {
      return { ...(await serverLoader()), doiLookupFailed: true };
    }
    if (!url.searchParams.get('validationType')) {
      const recordInfo = defaultValuesFromDoi?.output.recordInfo as
        { validationType?: { value?: string } } | undefined;
      const validationTypeId = recordInfo?.validationType?.value;
      if (validationTypeId) {
        url.searchParams.set('validationType', validationTypeId);
        return redirect(url.search);
      }
    }
  }
  const serverData = await serverLoader();
  if (
    doiToCopyFrom &&
    !url.searchParams.get('validationType') &&
    serverData.formDefinition
  ) {
    url.searchParams.set(
      'validationType',
      serverData.formDefinition.validationTypeId,
    );
    return redirect(url.search);
  }
  if (!defaultValuesFromDoi || !serverData.defaultValues) {
    return serverData;
  }
  const doiValues = Object.fromEntries(
    Object.entries(defaultValuesFromDoi).filter(
      ([root]) => !serverData.copyFromRoots.includes(root),
    ),
  );
  return {
    ...serverData,
    defaultValues: mergeObjects(serverData.defaultValues, doiValues),
  };
};
clientLoader.hydrate = true as const;

export const HydrateFallback = () => <CircularLoader />;

const cleanRecordForCopy = (recordData: RecordData) => {
  return Object.fromEntries(
    Object.entries(recordData).map(([rootName, rootData]) => [
      rootName,
      Object.fromEntries(
        Object.entries(rootData).map(([name, value]) => [
          name,
          name === 'recordInfo' ? {} : value,
        ]),
      ),
    ]),
  );
};

export const action = async ({ context, request }: Route.ActionArgs) => {
  const { auth, flashNotification } = context.get(sessionContext);
  const { t } = context.get(i18nContext);
  const url = new URL(request.url);
  const validationTypeId = url.searchParams.get('validationType');
  assertDefined(validationTypeId, 'divaClient_missingValidationTypeIdText');

  const dependencies = await getDependencies();
  const formDefinition = await getFormDefinitionByValidationTypeId(
    dependencies,
    validationTypeId,
    'create',
  );
  const yupSchema = generateYupSchemaFromFormSchema(formDefinition);
  const resolver = yupResolver(yupSchema);

  const {
    errors,
    data: validatedFormData,
    receivedValues: defaultValues,
  } = await getValidatedFormData(request, resolver);
  if (errors) {
    return { errors, defaultValues };
  }

  try {
    const { recordType: recordTypeId, id } = await createRecord(
      dependencies,
      formDefinition,
      validatedFormData as BFFDataRecordData,
      auth,
    );
    const recordType = dependencies.recordTypePool.get(recordTypeId);
    flashNotification({
      severity: 'success',
      summary: t('divaClient_recordSuccessfullyCreatedText', {
        recordType: t(recordType.textId),
        id,
      }),
    });
    return redirect(`/${recordTypeId}/${id}/update`);
  } catch (error) {
    logError(error, 'Error while creating record');
    flashNotification(createNotificationFromHttpError(t, error));
  }
};

export const ErrorBoundary = ({ error }: Route.ErrorBoundaryProps) => {
  const { t } = useTranslation();
  if (isRouteErrorResponse(error)) {
    const { status } = error;
    return (
      <ErrorPage
        icon={getIconByHTTPStatus(status)}
        titleText={t(`divaClient_error${status}TitleText`)}
        bodyText={t(`divaClient_error${status}BodyText`)}
        technicalInfo={t(error.data)}
      />
    );
  }

  return <UnhandledErrorPage error={error} />;
};

export const meta = ({ loaderData, error }: Route.MetaArgs) => {
  return [
    {
      title: error
        ? getMetaTitleFromError(error)
        : `${loaderData?.title} | DiVA`,
    },
  ];
};

export const links: Route.LinksFunction = () => [
  { rel: 'stylesheet', href: css },
];

export default function CreateRecordRoute({
  loaderData,
}: Route.ComponentProps) {
  const { t } = useTranslation();
  const {
    formDefinition,
    previewFormDefinition,
    notification,
    defaultValues,
    validationTypes,
  } = loaderData;
  const [previewData, setPreviewData] = useState<BFFDataRecordData | null>(
    null,
  );
  const deferredPreviewData = useDeferredValue(previewData);
  const doiLookupFailed =
    'doiLookupFailed' in loaderData && loaderData.doiLookupFailed;
  const doiErrorAlert = doiLookupFailed && (
    <Alert severity='error' className='error-alert'>
      <AlertTitle>{t('divaClient_missingDoiText')}</AlertTitle>
    </Alert>
  );

  if (!formDefinition) {
    return (
      <main>
        {doiErrorAlert}
        <h1>{t('divaClient_selectValidationTypeText')}</h1>
        <ValidationTypePicker validationTypes={validationTypes ?? []} />
      </main>
    );
  }

  const handleFormChange = (data: BFFDataRecordData) => {
    setPreviewData(data);
  };
  return (
    <div className='grid main-content'>
      <div className='grid-col-12 top-bar'>
        <Breadcrumbs />
      </div>
      <aside className='navigation-sidebar grid-col-2 grid-col-xl-3 grid-col-m-hidden'>
        <NavigationPanel
          links={
            formDefinition ? linksFromFormSchema(formDefinition) || [] : []
          }
        />
      </aside>
      <main className='record-form grid-col-6 grid-col-xl-9 grid-col-m-12'>
        {doiErrorAlert}
        {notification && notification.severity === 'error' && (
          <Alert severity={notification.severity} className='error-alert'>
            <AlertTitle>{notification.summary}</AlertTitle>
            {notification.details}
          </Alert>
        )}
        <RecordForm
          formSchema={formDefinition}
          defaultValues={defaultValues}
          onChange={handleFormChange}
        />
      </main>
      <aside className='grid-col-4 grid-col-xl-hidden'>
        {deferredPreviewData && (
          <div className='preview'>
            <OutputPresentation
              data={transformToRaw(cleanFormData(deferredPreviewData))}
              formSchema={previewFormDefinition}
            />
          </div>
        )}
      </aside>
    </div>
  );
}
