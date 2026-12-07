import { Alert } from '@/components/Alert/Alert';
import { Fieldset } from '@/components/Input/Fieldset';
import { Input } from '@/components/Input/Input';
import type { loader } from '@/routes/resourceRoutes/validateDoiRoute';
import { useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { href, Link, useFetcher } from 'react-router';
import { Dialog } from '../Dialog/Dialog';
import { DialogTitle } from '../Dialog/DialogTitle';
import styles from './CreateFromDoiDialog.module.css';
import { Button } from '../Button/Button';
import { DialogActions } from '../Dialog/DialogActions';
import { DoiIcon } from '@/icons/icons';
import { CircularLoader } from '../Loader/CircularLoader';

export const CreateFromDoiDialog = () => {
  const ref = useRef<HTMLDialogElement>(null);
  const { t } = useTranslation();
  const fetcher = useFetcher<typeof loader>();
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

  return (
    <Dialog ref={ref} id='create-from-doi-dialog' className={styles.dialog}>
      <DialogTitle>{t('divaClient_createFromDoiDialogTitleText')}</DialogTitle>
      <Alert severity='neutral' className={styles.alert}>
        {t('divaClient_createFromDoiDialogInfoText')}
      </Alert>
      <fetcher.Form
        method='GET'
        action={href('/validateDoi')}
        aria-busy={pending}
      >
        <Fieldset label='DOI' errorMessage={fieldError}>
          <Input
            name='doi'
            placeholder='10.xxxx/example'
            disabled={pending}
            required
          />
        </Fieldset>
        {result?.status === 'duplicate' && result.duplicateId && (
          <Link
            to={href('/:recordType/:recordId', {
              recordType: 'diva-output',
              recordId: encodeURIComponent(result.duplicateId),
            })}
            className={styles.link}
          >
            {t('divaClient_viewExistingRecordText')} ({result.duplicateId})
          </Link>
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
            onClick={() => ref.current?.close()}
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
