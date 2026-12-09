import { Alert, AlertTitle } from '@/components/Alert/Alert';
import { RecordForm } from '@/components/Form/RecordForm';
import type { RecordFormSchema } from '@/components/FormGenerator/types';
import { linksFromFormSchema } from '@/components/NavigationPanel/linksFromFormSchema';
import { NavigationPanel } from '@/components/NavigationPanel/NavigationPanel';
import { OutputPresentation } from '@/components/OutputPresentation/OutputPresentation';
import { transformToRaw } from '@/cora/transform/transformToRaw';
import type { BFFDataRecordData } from '@/types/record';
import { cleanFormData } from '@/utils/cleanFormData';
import { useDeferredValue, useState } from 'react';
import type { Notification } from '@/auth/sessions.server';

interface RecordCreateFormProps {
  formDefinition: RecordFormSchema;
  notification?: Notification;
  defaultValues: BFFDataRecordData;
  previewFormDefinition: RecordFormSchema;
  doiAlert?: Notification;
}

export const RecordCreateForm = ({
  formDefinition,
  notification,
  defaultValues,
  previewFormDefinition,
  doiAlert,
}: RecordCreateFormProps) => {
  const [previewData, setPreviewData] = useState<BFFDataRecordData | null>(
    defaultValues as BFFDataRecordData,
  );
  const deferredPreviewData = useDeferredValue(previewData);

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
        {doiAlert && (
          <Alert severity={doiAlert.severity} className='info-alert'>
            <AlertTitle>{doiAlert.summary}</AlertTitle>
            {doiAlert.details}
          </Alert>
        )}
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
