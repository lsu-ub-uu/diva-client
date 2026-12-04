import { useCallback, useRef, type ReactNode, type Ref } from 'react';
import styles from './Dialog.module.css';

interface ConfirmDialogProps {
  children?: ReactNode;
  ref: Ref<HTMLDialogElement>;
  id?: string;
}

export const Dialog = ({ children, ref, id }: ConfirmDialogProps) => {
  return (
    <dialog ref={ref} id={id} className={styles.dialog}>
      {children}
    </dialog>
  );
};
