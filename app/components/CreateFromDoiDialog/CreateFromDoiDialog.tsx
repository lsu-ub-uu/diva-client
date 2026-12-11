import { Alert } from '@/components/Alert/Alert';
import { Fieldset } from '@/components/Input/Fieldset';
import { Input } from '@/components/Input/Input';
import type { BFFMetadataTextVariable } from '@/cora/bffTypes.server';
import type { loader } from '@/routes/resourceRoutes/validateDoiRoute';

import { DoiIcon } from '@/icons/icons';
import { LinkIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { href, Link, useFetcher, useNavigate } from 'react-router';
import { Button } from '../Button/Button';
import { Dialog } from '../Dialog/Dialog';
import { DialogActions } from '../Dialog/DialogActions';
import { DialogTitle } from '../Dialog/DialogTitle';
import { CircularLoader } from '../Loader/CircularLoader';
import styles from './CreateFromDoiDialog.module.css';

interface CreateFromDoiDialogProps {
  doiInputMetadata: BFFMetadataTextVariable;
  validationTypeId: string;
}

const getClientError = (input: HTMLInputElement) => {
  if (input.validity.valueMissing) return 'divaClient_fieldRequiredText';
  if (input.validity.patternMismatch)
    return 'divaClient_fieldInvalidFormatText';
  return undefined;
};

export const CreateFromDoiDialog = ({
  doiInputMetadata,
  validationTypeId,
}: CreateFromDoiDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const [clientError, setClientError] = useState<string>();
  const { t } = useTranslation();
  const fetcher = useFetcher<typeof loader>();
  const navigate = useNavigate();
  const pending = fetcher.state !== 'idle';
  const result = !pending ? fetcher.data : undefined;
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

  const regex = doiInputMetadata.regEx;

  useEffect(() => {
    if (result?.status === 'success' && result.destination) {
      navigate(result.destination);
      dialogRef.current?.close();
    }
  }, [result, navigate]);

  return (
    <Dialog
      ref={dialogRef}
      id='create-from-doi-dialog'
      className={styles.dialog}
      onClose={() => {
        formRef.current?.reset();
        setClientError(undefined);
        fetcher.reset();
      }}
    >
      <DialogTitle>{t('divaClient_createFromDoiDialogTitleText')}</DialogTitle>
      <Alert severity='neutral' className={styles.alert}>
        {t('divaClient_createFromDoiDialogInfoText')}
      </Alert>
      <fetcher.Form
        method='GET'
        action={href('/validateDoi')}
        aria-busy={pending}
        ref={formRef}
      >
        <Fieldset
          label={t(doiInputMetadata.textId)}
          errorMessage={clientError ?? fieldError}
          info={{
            title: doiInputMetadata.textId,
            body: doiInputMetadata.defTextId,
          }}
        >
          <Input
            name='doi'
            placeholder='10.xxxx/example'
            disabled={pending}
            pattern={regex}
            required
            onInvalid={(event) => {
              event.preventDefault();
              event.currentTarget.focus();
              setClientError(getClientError(event.currentTarget));
            }}
            onChange={(event) => {
              setClientError(getClientError(event.currentTarget));
            }}
          />
        </Fieldset>
        <input type='hidden' name='validationType' value={validationTypeId} />

        {result?.status === 'duplicate' && result.duplicateId && (
          <Alert severity='info' className={styles.alert} icon={<LinkIcon />}>
            <Link
              to={href('/:recordType/:recordId', {
                recordType: 'diva-output',
                recordId: encodeURIComponent(result.duplicateId),
              })}
            >
              {t('divaClient_viewExistingRecordText')} ({result.duplicateId})
            </Link>
          </Alert>
        )}
        {serviceError && (
          <div role='alert' className={styles.alert}>
            <Alert severity='error'>{t(serviceError)}</Alert>
          </div>
        )}
        <DialogActions>
          <Button
            variant='secondary'
            type='button'
            onClick={() => dialogRef.current?.close()}
          >
            {t('divaClient_cancelText')}
          </Button>
          <Button variant='primary' type='submit' disabled={pending}>
            {t('divaClient_fetchText')}
            {pending ? <CircularLoader /> : <DoiIcon />}
          </Button>
        </DialogActions>
      </fetcher.Form>
    </Dialog>
  );
};
