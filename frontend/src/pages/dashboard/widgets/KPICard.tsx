import React from 'react';

interface WidgetProps {
    title: string;
    value: string | number;
    description?: string;
    loading?: boolean;
}

export const KPICard: React.FC<WidgetProps> = ({ title, value, loading }) => {
    if (loading) return <div className="widget-loading">Loading...</div>;
    return (
        <div style={{
            background: 'var(--color-surface)',
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-2)'
        }}>
            <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{title}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{value}</div>
        </div>
    );
};
