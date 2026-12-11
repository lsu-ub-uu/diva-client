import clsx from 'clsx';
import { type ReactNode } from 'react';
import styles from './Dialog.module.css';

interface DialogProps extends React.DialogHTMLAttributes<HTMLDialogElement> {
  children?: ReactNode;
  ref?: React.Ref<HTMLDialogElement>;
  className?: string;
}

export const Dialog = ({ children, ref, className, ...rest }: DialogProps) => {
  return (
    <dialog
      ref={ref}
      className={clsx(styles.dialog, className)}
      closedby='any'
      {...rest}
    >
      {children}
    </dialog>
  );
};
