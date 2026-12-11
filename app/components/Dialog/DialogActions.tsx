import clsx from 'clsx';
import styles from './Dialog.module.css';

export const DialogActions = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <div className={clsx(styles['button-container'], className)}>
      {children}
    </div>
  );
};
