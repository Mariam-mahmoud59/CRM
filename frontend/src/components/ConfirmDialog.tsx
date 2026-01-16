import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';
import styles from './ConfirmDialog.module.css';

interface ConfirmDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
    variant?: 'danger' | 'warning' | 'info';
    loading?: boolean;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Confirm',
    cancelText = 'Cancel',
    variant = 'danger',
    loading = false
}) => {
    const handleConfirm = () => {
        onConfirm();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
            <div className={styles.content}>
                <div className={`${styles.icon} ${styles[variant]}`}>
                    <AlertTriangle size={24} />
                </div>
                <p className={styles.message}>{message}</p>
            </div>
            <div className={styles.actions}>
                <button
                    className={styles.cancelButton}
                    onClick={onClose}
                    disabled={loading}
                >
                    {cancelText}
                </button>
                <button
                    className={`${styles.confirmButton} ${styles[variant]}`}
                    onClick={handleConfirm}
                    disabled={loading}
                >
                    {loading ? 'Processing...' : confirmText}
                </button>
            </div>
        </Modal>
    );
};

export default ConfirmDialog;
