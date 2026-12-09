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

import { createUser, type User } from '@/auth/createUser';
import { sessionContext } from '@/auth/sessionMiddleware.server';
import type { Notification } from '@/auth/sessions.server';
import { Button } from '@/components/Button/Button';
import { CreateFromDoiDialog } from '@/components/CreateFromDoiDialog/CreateFromDoiDialog';
import {
  createDefaultValuesFromFormSchema,
  type RecordData,
} from '@/components/FormGenerator/defaultValues/defaultValues';
import { getNameInData } from '@/components/FormGenerator/formGeneratorUtils/formGeneratorUtils';
import type { FormComponent } from '@/components/FormGenerator/types';
import { generateYupSchemaFromFormSchema } from '@/components/FormGenerator/validation/yupSchema';
import { Breadcrumbs } from '@/components/Layout/Breadcrumbs/Breadcrumbs';
import { ValidationTypePicker } from '@/components/ValidationTypePicker/ValidationTypePicker';
import type {
  BFFMember,
  BFFMetadataTextVariable,
  Dependencies,
} from '@/cora/bffTypes.server';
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
import { DoiIcon } from '@/icons/icons';
import { logError } from '@/logging/logger.server';
import type { BFFDataRecordData } from '@/types/record';
import { createNotificationFromHttpError } from '@/utils/createNotificationFromHttpError';
import { getMemberFromHostname } from '@/utils/getMemberFromHostname';
import { assertDefined } from '@/utils/invariant';
import { yupResolver } from '@hookform/resolvers/yup';
import { useTranslation } from 'react-i18next';
import { data, isRouteErrorResponse, redirect } from 'react-router';
import { getValidatedFormData, parseFormData } from 'remix-hook-form';
import { getDependencies } from 'server/dependencies/depencencies';
import { i18nContext } from 'server/i18n';
import { ActionBar } from '../ActionBar/ActionBar';
import css from '../record.css?url';
import type { Route } from './+types/recordCreate';
import { RecordCreateForm } from './components/RecordCreateForm';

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
    let doiAlert: Notification | undefined;
    if (doiToCopyFrom && auth) {
      try {
        const crossRefWork = await getMetadataFromDoi(doiToCopyFrom);
        divaOutputFromDoi = await mapDoiToDivaOutput(crossRefWork);
        doiAlert = {
          severity: 'info',
          summary: t('divaClient_doiFetchedSuccessfully'),
          details: t('divaClient_doiFetchedSuccessfullyDetail'),
        };
      } catch (error) {
        doiAlert = {
          ...createNotificationFromHttpError(t, error),
          summary: t('divaClient_doiNotFoundText'),
        };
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

    let validationTypes: ReturnType<typeof getValidationTypes> | null = null;
    if (!validationTypeId) {
      if (!auth) {
        throw data(null, { status: 401 });
      }
      validationTypes = getValidationTypes(recordType, dependencies);
      if (validationTypes && validationTypes.length === 1) {
        validationTypeId = validationTypes[0].value;
      }
    }

    const formViewData = validationTypeId
      ? createFormViewData({
          dependencies,
          validationTypeId,
          recordData: {
            ...divaOutputFromDoi,
            ...copyFromValues,
          },
          member,
          user,
        })
      : undefined;

    const rootGroupTitleTextId = formViewData?.formDefinition
      ? (formViewData.formDefinition.form.tooltip?.title ??
        formViewData.formDefinition.validationTypeId)
      : dependencies.recordTypePool.get(recordType).textId;

    const title = t('divaClient_createRecordText', {
      rootGroupTitle: t(rootGroupTitleTextId).toLowerCase(),
    });
    const breadcrumb = title;

    return {
      formViewData,
      notification,
      title,
      breadcrumb,
      validationTypes: validationTypeId ? null : validationTypes,
      doiToCopyFrom,
      doiInputMetadata,
      doiAlert,
      recordType,
      ...(doiValues && { doiValues }),
    };
  } catch (error) {
    logError(error);
    throw createRouteErrorResponse(error);
  }
};

const createFormViewData = ({
  dependencies,
  validationTypeId,
  recordData,
  member,
  user,
}: {
  dependencies: Dependencies;
  validationTypeId: string;
  recordData: RecordData;
  member: BFFMember | undefined;
  user: User | undefined;
}) => {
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
    recordData,
    member,
    user,
  );

  return { formDefinition, previewFormDefinition, defaultValues };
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
    formViewData,
    notification,
    validationTypes,
    doiInputMetadata,
    doiToCopyFrom,
    recordType,
    doiAlert,
  } = loaderData;

  if (!formViewData) {
    return (
      <div className='grid main-content'>
        <div className='grid-col-12 top-bar'>
          <Breadcrumbs />
        </div>
        <div className='grid-col-12'>
          <main>
            <h1>{t('divaClient_selectValidationTypeText')}</h1>
            <ValidationTypePicker validationTypes={validationTypes ?? []} />
          </main>
        </div>
      </div>
    );
  }

  const { formDefinition, previewFormDefinition, defaultValues } = formViewData;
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
        doiAlert={doiAlert}
      />
    </div>
  );
}
