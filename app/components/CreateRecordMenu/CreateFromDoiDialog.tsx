import { Alert } from '@/components/Alert/Alert';
import { Fieldset } from '@/components/Input/Fieldset';
import { Input } from '@/components/Input/Input';
import type { loader } from '@/routes/resourceRoutes/validateDoi';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { href, Link, useFetcher } from 'react-router';
import { Dialog } from '../ConfirmDialog/Dialog';

export const CreateFromDoiDialog = () => {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useTranslation();
  const fetcher = useFetcher<typeof loader>();
  const [showResult, setShowResult] = useState(false);
  const pending = fetcher.state !== 'idle';
  const result = showResult && !pending ? fetcher.data : undefined;
  const fieldError =
    result?.status === 'duplicate'
      ? 'divaClient_doiDuplicateText'
      : result?.status === 'not_found'
        ? 'divaClient_doiNotFoundText'
        : undefined;
  const serviceError =
    result?.status === 'rate_limited'
      ? 'divaClient_doiRateLimitedText'
      : result?.status === 'failed'
        ? 'divaClient_doiValidationFailedText'
        : undefined;

  return (
    <Dialog ref={ref} id='create-from-doi-dialog'>
      <fetcher.Form
        method='GET'
        action={href('/validatedoi')}
        onSubmit={() => setShowResult(true)}
        aria-busy={pending}
      >
        <Fieldset label='DOI' errorMessage={fieldError}>
          <Input
            name='doi'
            placeholder='10.xxxx/example'
            disabled={pending}
            onChange={() => setShowResult(false)}
          />
        </Fieldset>
        {result?.status === 'duplicate' && result.duplicateId && (
          <Link
            to={href('/:recordType/:recordId', {
              recordType: 'diva-output',
              recordId: encodeURIComponent(result.duplicateId),
            })}
          >
            {t('divaClient_viewExistingRecordText')} ({result.duplicateId})
          </Link>
        )}
        {serviceError && (
          <div role='alert'>
            <Alert severity='error'>{t(serviceError)}</Alert>
          </div>
        )}
        <button type='submit' disabled={pending}>
          Submit
        </button>
      </fetcher.Form>
    </Dialog>
  );
};
