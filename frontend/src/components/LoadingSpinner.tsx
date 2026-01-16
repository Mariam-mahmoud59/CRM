import React from 'react';
import styles from './LoadingSpinner.module.css';

interface LoadingSpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    fullScreen?: boolean;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'md', fullScreen = false }) => {
    const spinner = (
        <div className={`${styles.spinner} ${styles[size]}`}>
            <div className={styles.circle}></div>
        </div>
    );

    if (fullScreen) {
        return (
            <div className={styles.fullScreen}>
                {spinner}
            </div>
        );
    }

    return spinner;
};

export default LoadingSpinner;
