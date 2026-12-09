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
import {
  commitSession,
  getSessionFromCookie,
  type Notification,
} from '@/auth/sessions.server';
import { Alert, AlertTitle } from '@/components/Alert/Alert';
import { Button } from '@/components/Button/Button';
import { CreateFromDoiDialog } from '@/components/CreateFromDoiDialog/CreateFromDoiDialog';
import { RecordForm } from '@/components/Form/RecordForm';
import {
  createDefaultValuesFromFormSchema,
  type RecordData,
} from '@/components/FormGenerator/defaultValues/defaultValues';
import { getNameInData } from '@/components/FormGenerator/formGeneratorUtils/formGeneratorUtils';
import type {
  FormComponent,
  RecordFormSchema,
} from '@/components/FormGenerator/types';
import { generateYupSchemaFromFormSchema } from '@/components/FormGenerator/validation/yupSchema';
import { Breadcrumbs } from '@/components/Layout/Breadcrumbs/Breadcrumbs';
import { NavigationPanel } from '@/components/NavigationPanel/NavigationPanel';
import { linksFromFormSchema } from '@/components/NavigationPanel/linksFromFormSchema';
import { OutputPresentation } from '@/components/OutputPresentation/OutputPresentation';
import { ValidationTypePicker } from '@/components/ValidationTypePicker/ValidationTypePicker';
import type { BFFMetadataTextVariable } from '@/cora/bffTypes.server';
import { transformToRaw } from '@/cora/transform/transformToRaw';
import { createRecord } from '@/data/createRecord.server';
import { getMetadataFromDoi } from '@/data/crossRef/getMetadataFromCrossRef.server';
import { mapDoiToDivaOutput } from '@/data/crossRef/mapCrossRefWorkToDivaOutput';
import { getFormDefinitionByValidationTypeId } from '@/data/getFormDefinitionByValidationTypeId.server';
import { getRecordByRecordTypeAndRecordId } from '@/data/getRecordByRecordTypeAndRecordId.server';
import { getValidationTypes } from '@/data/getValidationTypes.server';
import { ErrorPage, getIconByHTTPStatus } from '@/errorHandling/ErrorPage';
import { UnhandledErrorPage } from '@/errorHandling/UnhandledErrorPage';
import { createRouteErrorResponse } from '@/errorHandling/createRouteErrorResponse.server';
import { getMetaTitleFromError } from '@/errorHandling/getMetaTitleFromError';
import { DoiIcon } from '@/icons/DoiIcon';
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
import { getValidatedFormData, parseFormData } from 'remix-hook-form';
import { getDependencies } from 'server/dependencies/depencencies';
import { i18nContext } from 'server/i18n';
import type { Route } from '../record/+types/recordCreate';
import css from './record.css?url';
import { ActionBar } from './ActionBar/ActionBar';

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
    const doiInputMetadata = dependencies.metadataPool.get(
      'identifierDoiTextVar',
    ) as BFFMetadataTextVariable;

    let validationTypeId = url.searchParams.get('validationType');
    const copyFromRecordId = url.searchParams.get('copyFrom');
    const doiToCopyFrom = url.searchParams.get('doiToCopyFrom');

    let divaOutputFromDoi: Awaited<ReturnType<typeof mapDoiToDivaOutput>>;
    if (doiToCopyFrom && auth) {
      try {
        const crossRefWork = await getMetadataFromDoi(doiToCopyFrom);
        divaOutputFromDoi = await mapDoiToDivaOutput(crossRefWork);
      } catch (error) {
        const session = await getSessionFromCookie(request);
        session.flash('notification', {
          ...createNotificationFromHttpError(t, error),
          summary: t('divaClient_missingDoiText'),
          id: crypto.randomUUID(),
        });

        return redirect(`/${recordType}`, {
          headers: { 'Set-Cookie': await commitSession(session) },
        });
      }
    }
    const doiValidationType = divaOutputFromDoi?.output.recordInfo as
      { validationType?: { value?: string } } | undefined;

    if (!validationTypeId) {
      validationTypeId = doiValidationType?.validationType?.value ?? null;
    }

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
    const copyFromRoots = Object.keys(copyFromValues ?? {});
    const doiValues = divaOutputFromDoi
      ? Object.fromEntries(
          Object.entries(divaOutputFromDoi).filter(
            ([root]) => !copyFromRoots.includes(root),
          ),
        )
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
          doiInputMetadata,
          doiToCopyFrom,
          recordType,
          ...(doiValues && { doiValues }),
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
      {
        ...divaOutputFromDoi,
        ...copyFromValues,
      },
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
      doiToCopyFrom,
      doiInputMetadata,
      recordType,
      ...(doiValues && { doiValues }),
    };
  } catch (error) {
    logError(error);
    throw createRouteErrorResponse(error);
  }
};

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

export const getDoiFieldLabelKeys = (
  formComponent: FormComponent,
): Record<string, string> => {
  const fieldLabelKeys: Record<string, string> = {};
  const addFieldLabelKeys = (component: FormComponent) => {
    if ('label' in component) {
      fieldLabelKeys[getNameInData(component)] = component.label;
    }
    if ('components' in component) {
      component.components?.forEach(addFieldLabelKeys);
    }
  };

  addFieldLabelKeys(formComponent);
  return fieldLabelKeys;
};

export const action = async ({ context, request }: Route.ActionArgs) => {
  const { auth, flashNotification } = context.get(sessionContext);
  const { t } = context.get(i18nContext);
  const url = new URL(request.url);
  const formData = await request.formData();
  const receivedValues =
    await parseFormData<
      Record<string, { recordInfo?: { validationType?: { value?: unknown } } }>
    >(formData);
  const submittedValidationType = Object.values(receivedValues).find(
    (root) => typeof root?.recordInfo?.validationType?.value === 'string',
  )?.recordInfo?.validationType?.value;
  const validationTypeId =
    url.searchParams.get('validationType') ??
    (typeof submittedValidationType === 'string'
      ? submittedValidationType
      : undefined);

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
  } = await getValidatedFormData(formData, resolver);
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
    doiInputMetadata,
    doiToCopyFrom,
    recordType,
  } = loaderData;
  if (!formDefinition) {
    return (
      <main>
        <h1>{t('divaClient_selectValidationTypeText')}</h1>
        <ValidationTypePicker validationTypes={validationTypes ?? []} />
      </main>
    );
  }

  const formKey = formDefinition.validationTypeId + doiToCopyFrom;
  const canImportFromDoi =
    recordType === 'diva-output' &&
    ['publication_journal-article', 'publication_report'].includes(
      formDefinition.validationTypeId,
    );

  return (
    <div className='grid main-content'>
      <div className='grid-col-12 top-bar'>
        <Breadcrumbs />
        {canImportFromDoi && (
          <ActionBar>
            <Button
              variant='tertiary'
              type='button'
              size='small'
              command='show-modal'
              commandfor='create-from-doi-dialog'
            >
              <DoiIcon /> {t('divaClient_createFromDoiText')}
            </Button>
            <CreateFromDoiDialog
              doiInputMetadata={doiInputMetadata}
              validationTypeId={formDefinition.validationTypeId}
              key={formKey}
            />
          </ActionBar>
        )}
      </div>
      <RecordCreateForm
        key={formKey}
        formDefinition={formDefinition}
        previewFormDefinition={previewFormDefinition}
        notification={notification}
        defaultValues={defaultValues}
        doiToCopyFrom={doiToCopyFrom}
      />
    </div>
  );
}

interface RecordCreateFormProps {
  formDefinition: RecordFormSchema;
  notification?: Notification;
  defaultValues: BFFDataRecordData;
  previewFormDefinition: RecordFormSchema;
  doiToCopyFrom: string | null;
}

const RecordCreateForm = ({
  formDefinition,
  notification,
  defaultValues,
  previewFormDefinition,
  doiToCopyFrom,
}: RecordCreateFormProps) => {
  const [previewData, setPreviewData] = useState<BFFDataRecordData | null>(
    defaultValues as BFFDataRecordData,
  );
  const deferredPreviewData = useDeferredValue(previewData);

  const doiAlert = doiToCopyFrom && (
    <>
      <Alert severity='info' className='info-alert'>
        <AlertTitle>
          Formuläret har förifyllts med metadata hämtat från CrossRef
        </AlertTitle>
        <p>DOI: {doiToCopyFrom}</p>
        <p>
          Kontrollera att importerad metadata är korrekt ifylld innan du sparar
          posten.
        </p>
      </Alert>
    </>
  );

  const handleFormChange = (data: BFFDataRecordData) => {
    setPreviewData(data);
  };
  return (
    <>
      <aside className='navigation-sidebar grid-col-2 grid-col-xl-3 grid-col-m-hidden'>
        <NavigationPanel
          links={
            formDefinition ? linksFromFormSchema(formDefinition) || [] : []
          }
        />
      </aside>
      <main className='record-form grid-col-6 grid-col-xl-9 grid-col-m-12'>
        {doiAlert}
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
    </>
  );
};
