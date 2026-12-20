import styles from './PagePlaceholder.module.css';

interface PagePlaceholderProps {
  message: string;
}

/** Stand-in body for screens not built yet. */
export function PagePlaceholder({ message }: PagePlaceholderProps) {
  return <p className={styles.message}>{message}</p>;
}
