import React from 'react';

export const TasksWidget: React.FC<{ items: any[], loading?: boolean }> = ({ items, loading }) => {
    if (loading) return <div>Loading...</div>;
    return (
        <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                    <tr style={{ background: 'var(--color-background-subtle)', textAlign: 'left' }}>
                        <th style={{ padding: '8px' }}>Task</th>
                        <th style={{ padding: '8px' }}>Due</th>
                        <th style={{ padding: '8px' }}>Status</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map(t => (
                        <tr key={t.id} style={{ borderTop: '1px solid var(--color-border)' }}>
                            <td style={{ padding: '8px' }}>{t.title}</td>
                            <td style={{ padding: '8px' }}>{new Date(t.due_date).toLocaleDateString()}</td>
                            <td style={{ padding: '8px' }}>{t.status}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};
