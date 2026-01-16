import React, { useEffect, useState } from 'react';
import { dashboardConfig } from './dashboard/dashboardConfig';
import { getDashboardSummary, type DashboardSummary } from '../services/dashboard';
import { KPICard } from './dashboard/widgets/KPICard';
import { TasksWidget } from './dashboard/widgets/RecentTasksWidget';
import { DealsChart } from './dashboard/widgets/DealsChart';

const DashboardPage = () => {
    const [data, setData] = useState<DashboardSummary | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const result = await getDashboardSummary();
                setData(result);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboard();
    }, []);

    const renderWidget = (config: typeof dashboardConfig[0]) => {
        const value = data ? (data as any)[config.dataKey] : undefined;

        switch (config.type) {
            case 'card':
                return (
                    <KPICard
                        title={config.title}
                        value={typeof value === 'number' ? value.toLocaleString() : value || 0}
                        loading={loading}
                    />
                );
            case 'list':
                if (config.id === 'recent_tasks') {
                    return (
                        <div style={{
                            background: 'var(--color-surface)',
                            padding: 'var(--space-4)',
                            borderRadius: 'var(--radius-md)',
                            border: '1px solid var(--color-border)',
                            height: '100%'
                        }}>
                            <h3 style={{ marginBottom: '1rem', fontWeight: 'bold' }}>{config.title}</h3>
                            <TasksWidget items={value || []} loading={loading} />
                        </div>
                    )
                }
                return null;
            case 'chart':
                // Placeholder for chart
                return (
                    <DealsChart
                        data={value || []}
                        loading={loading}
                    />
                );
            default:
                return null;
        }
    };

    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: 'var(--space-4)',
            paddingBottom: '2rem'
        }}>
            {dashboardConfig
                .filter(w => w.visible)
                .sort((a, b) => a.order - b.order)
                .map(widget => (
                    <div
                        key={widget.id}
                        style={{
                            gridColumn: `span ${widget.layout.colSpan || 1}`,
                            gridRow: `span ${widget.layout.rowSpan || 1}`
                        }}
                    >
                        {renderWidget(widget)}
                    </div>
                ))
            }
        </div>
    );
};

export default DashboardPage;
