import clsx from 'clsx';
import styles from './Dialog.module.css';

export const DialogTitle = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return <h2 className={clsx(styles.heading, className)}>{children}</h2>;
};
