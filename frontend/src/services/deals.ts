import api from './api';

export interface Deal {
    id: string;
    title: string;
    value: number;
    probability: number;
    expected_close: string;
    stage: string; // ID
    stage_name?: string;
    customer: string;
    customer_name?: string;
    owner?: number;
}

export interface Stage {
    id: string;
    name: string;
    order: number;
}

export interface Pipeline {
    id: string;
    name: string;
    stages: Stage[];
}

export const getPipelines = async (): Promise<Pipeline[]> => {
    const response = await api.get('/pipelines/');
    // Handle paginated response
    if (response.data.results) {
        return response.data.results;
    }
    return response.data;
};

export const getDeals = async (): Promise<Deal[]> => {
    const response = await api.get('/deals/');
    // Handle paginated response
    if (response.data.results) {
        return response.data.results;
    }
    return response.data;
};

export const createDeal = async (data: Partial<Deal>): Promise<Deal> => {
    const response = await api.post('/deals/', data);
    return response.data;
};

export const updateDeal = async (id: string, data: Partial<Deal>): Promise<Deal> => {
    const response = await api.patch(`/deals/${id}/`, data);
    return response.data;
};

export const deleteDeal = async (id: string): Promise<void> => {
    await api.delete(`/deals/${id}/`);
};

export const updateDealStage = async (dealId: string, stageId: string): Promise<Deal> => {
    const response = await api.patch(`/deals/${dealId}/`, { stage: stageId });
    return response.data;
};
