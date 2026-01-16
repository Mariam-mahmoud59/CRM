import api from './api';

export interface DashboardSummary {
    total_customers: number;
    pipeline_value: number;
    deals_by_stage: Array<{ stage_id: string; stage_name: string; count: number; value: number }>;
    recent_tasks: Array<{ id: string; title: string; due_date: string; priority: string; status: string }>;
}

export const getDashboardSummary = async (): Promise<DashboardSummary> => {
    const response = await api.get('/dashboard/summary/');
    return response.data;
};
