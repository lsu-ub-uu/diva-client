import { useCallback, useRef, type ReactNode, type Ref } from 'react';
import styles from './Dialog.module.css';
import { DialogActions } from './DialogActions';
import { DialogTitle } from './DialogTitle';

interface ConfirmDialogProps {
  headingText: string;
  messageText?: string;
  children?: ReactNode;
  actions?: ReactNode;
  ref: Ref<HTMLDialogElement>;
}

export const ConfirmDialog = ({
  headingText,
  messageText,
  children,
  actions,
  ref,
}: ConfirmDialogProps) => {
  return (
    <dialog ref={ref} className={styles.dialog}>
      <form method='dialog'>
        <DialogTitle>{headingText}</DialogTitle>
        {messageText && <p>{messageText}</p>}
        {children}
        <DialogActions>{actions}</DialogActions>
      </form>
    </dialog>
  );
};

export const useConfirmDialog = () => {
  const confirmDialogRef = useRef<HTMLDialogElement>(null);

  const showConfirmDialog = useCallback(
    (onClose: (returnValue: string) => void) => {
      confirmDialogRef.current?.showModal();
      confirmDialogRef.current?.addEventListener(
        'close',
        () => {
          onClose(confirmDialogRef.current?.returnValue ?? '');
        },
        { once: true },
      );
    },
    [],
  );

  return {
    showConfirmDialog,
    confirmDialogRef,
  };
};
