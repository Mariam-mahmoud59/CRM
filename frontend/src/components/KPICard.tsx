import React from 'react';

interface KPICardProps {
    title: string;
    value: string | number;
    icon?: React.ReactNode;
    trend?: string;
    color?: string; // CSS variable or hex
}

const KPICard = ({ title, value, icon, trend, color = 'var(--color-primary)' }: KPICardProps) => {
    return (
        <div style={{
            background: 'var(--color-surface)',
            padding: 'var(--space-6)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)',
            boxShadow: 'var(--shadow-sm)',
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-2)'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{title}</span>
                {icon && <div style={{ color: color }}>{icon}</div>}
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
                {value}
            </div>
            {trend && (
                <div style={{ fontSize: '0.75rem', color: 'var(--color-success)' }}>
                    {trend}
                </div>
            )}
        </div>
    );
};

export default KPICard;
