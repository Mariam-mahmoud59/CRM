import client from './client';

export interface DashboardSummary {
    total_customers: number;
    total_leads: number;
    total_deals: number;
    pipeline_value: number;
    deals_by_stage: Array<{ stage__name: string; count: number }>;
}

export const getDashboardSummary = async (): Promise<DashboardSummary> => {
    const response = await client.get('/dashboard/summary/');
    return response.data;
};
