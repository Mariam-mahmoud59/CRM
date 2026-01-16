export interface WidgetConfig {
    id: string;
    type: 'card' | 'chart' | 'list';
    title: string;
    visible: boolean;
    order: number;
    dataKey: string;
    layout: { colSpan?: number; rowSpan?: number };
}

export const dashboardConfig: WidgetConfig[] = [
    {
        id: 'total_customers',
        type: 'card',
        title: 'Total Customers',
        visible: true,
        order: 1,
        dataKey: 'total_customers',
        layout: { colSpan: 1 }
    },
    {
        id: 'pipeline_value',
        type: 'card',
        title: 'Pipeline Value',
        visible: true,
        order: 2,
        dataKey: 'pipeline_value',
        layout: { colSpan: 1 }
    },
    {
        id: 'deals_by_stage',
        type: 'chart',
        title: 'Deals by Stage',
        visible: true,
        order: 3,
        dataKey: 'deals_by_stage',
        layout: { colSpan: 2, rowSpan: 2 }
    },
    {
        id: 'recent_tasks',
        type: 'list',
        title: 'Recent Tasks',
        visible: true,
        order: 4,
        dataKey: 'recent_tasks',
        layout: { colSpan: 2 }
    }
];
