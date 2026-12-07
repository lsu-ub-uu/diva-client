import clsx from 'clsx';
import { type ReactNode, type Ref } from 'react';
import styles from './Dialog.module.css';

interface ConfirmDialogProps {
  children?: ReactNode;
  ref: Ref<HTMLDialogElement>;
  id?: string;
  className?: string;
}

export const Dialog = ({
  children,
  ref,
  id,
  className,
}: ConfirmDialogProps) => {
  return (
    <dialog
      ref={ref}
      id={id}
      className={clsx(styles.dialog, className)}
      closedby='any'
    >
      {children}
    </dialog>
  );
};
