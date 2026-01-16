import React from 'react';
import styles from './FormSelect.module.css';

interface FormSelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
    label: string;
    error?: string | string[];
    helperText?: string;
    options: { value: string | number; label: string }[];
}

const FormSelect: React.FC<FormSelectProps> = ({
    label,
    error,
    helperText,
    options,
    className,
    ...props
}) => {
    const errorMessage = Array.isArray(error) ? error[0] : error;
    const hasError = !!errorMessage;

    return (
        <div className={styles.formGroup}>
            <label className={styles.label}>
                {label}
                {props.required && <span className={styles.required}>*</span>}
            </label>
            <select
                className={`${styles.select} ${hasError ? styles.error : ''} ${className || ''}`}
                {...props}
            >
                {options.map((option) => (
                    <option key={option.value} value={option.value}>
                        {option.label}
                    </option>
                ))}
            </select>
            {hasError && (
                <span className={styles.errorText}>{errorMessage}</span>
            )}
            {!hasError && helperText && (
                <span className={styles.helperText}>{helperText}</span>
            )}
        </div>
    );
};

export default FormSelect;
