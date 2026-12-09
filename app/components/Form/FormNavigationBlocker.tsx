import { ExternalLinkIcon, LeaveIcon } from '@/icons/icons';
import { useCallback, useEffect } from 'react';
import { useFormState, type Control } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useBlocker, type BlockerFunction } from 'react-router';
import { Button } from '../Button/Button';
import { ConfirmDialog, useConfirmDialog } from '../Dialog/ConfirmDialog';

interface FormNavigationBlockerProps {
  control: Control<any>;
}

export const FormNavigationBlocker = ({
  control,
}: FormNavigationBlockerProps) => {
  'use no memo'; // Disable react compiler memoization, since it breaks the isDirty check

  const { t } = useTranslation();
  const { dirtyFields } = useFormState({ control });
  const isDirty = Object.keys(dirtyFields).length > 0;

  const { showConfirmDialog, confirmDialogRef } = useConfirmDialog();

  const shouldBlock = useCallback<BlockerFunction>(
    ({ currentLocation, nextLocation }) => {
      return (
        currentLocation.pathname + currentLocation.search !==
          nextLocation.pathname + nextLocation.search && isDirty
      );
    },
    [isDirty],
  );

  const blocker = useBlocker(shouldBlock);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty) {
        e.preventDefault();
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isDirty]);

  useEffect(() => {
    if (blocker.state === 'blocked') {
      showConfirmDialog((returnValue) => {
        if (returnValue === 'confirm') {
          blocker.proceed();
        }

        if (returnValue === 'openInNewTab') {
          blocker.reset();
          window.open(
            blocker.location.pathname + blocker.location.search,
            '_blank',
          );
        }

        if (returnValue === 'cancel') {
          blocker.reset();
        }
      });
    }
  }, [blocker, showConfirmDialog]);

  return (
    <ConfirmDialog
      ref={confirmDialogRef}
      headingText={t('divaClient_unsavedChangesConfirmHeadingText')}
      messageText={t('divaClient_unsavedChangesConfirmMessageText')}
      actions={
        <>
          <Button variant='secondary' value='cancel' type='submit'>
            {t('divaClient_unsavedChangesCancelButtonText')}
          </Button>
          <Button variant='secondary' value='openInNewTab' type='submit'>
            {t('divaClient_unsavedChangesOpenInNewTabButtonText')}
            <ExternalLinkIcon />
          </Button>
          <Button variant='primary' value='confirm' type='submit'>
            {t('divaClient_unsavedChangesConfirmButtonText')}
            <LeaveIcon />
          </Button>
        </>
      }
    />
  );
};
