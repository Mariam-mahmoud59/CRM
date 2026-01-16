import React from 'react';
import styles from './FormInput.module.css';

interface FormInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
    label: string;
    error?: string | string[];
    helperText?: string;
}

const FormInput: React.FC<FormInputProps> = ({
    label,
    error,
    helperText,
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
            <input
                className={`${styles.input} ${hasError ? styles.error : ''} ${className || ''}`}
                {...props}
            />
            {hasError && (
                <span className={styles.errorText}>{errorMessage}</span>
            )}
            {!hasError && helperText && (
                <span className={styles.helperText}>{helperText}</span>
            )}
        </div>
    );
};

export default FormInput;
