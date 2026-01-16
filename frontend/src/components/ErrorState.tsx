import React from 'react';
import { AlertCircle } from 'lucide-react';
import styles from './ErrorState.module.css';

interface ErrorStateProps {
    title?: string;
    message: string;
    onRetry?: () => void;
}

const ErrorState: React.FC<ErrorStateProps> = ({
    title = 'Something went wrong',
    message,
    onRetry
}) => {
    return (
        <div className={styles.container}>
            <div className={styles.icon}>
                <AlertCircle size={48} />
            </div>
            <h3 className={styles.title}>{title}</h3>
            <p className={styles.message}>{message}</p>
            {onRetry && (
                <button className={styles.retryButton} onClick={onRetry}>
                    Try Again
                </button>
            )}
        </div>
    );
};

export default ErrorState;
