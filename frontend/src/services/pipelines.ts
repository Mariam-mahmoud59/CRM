import api from './api';

export interface Pipeline {
    id: string;
    name: string;
    description?: string;
    is_default?: boolean;
    created_at?: string;
}

export interface Stage {
    id: string;
    name: string;
    order: number;
    pipeline: string;
    color?: string;
}

// Pipeline CRUD
export const getPipelines = async (): Promise<Pipeline[]> => {
    const response = await api.get('/pipelines/');
    return response.data;
};

export const createPipeline = async (data: Partial<Pipeline>): Promise<Pipeline> => {
    const response = await api.post('/pipelines/', data);
    return response.data;
};

export const updatePipeline = async (id: string, data: Partial<Pipeline>): Promise<Pipeline> => {
    const response = await api.patch(`/pipelines/${id}/`, data);
    return response.data;
};

export const deletePipeline = async (id: string): Promise<void> => {
    await api.delete(`/pipelines/${id}/`);
};

// Stage CRUD
export const getStages = async (pipelineId?: string): Promise<Stage[]> => {
    const url = pipelineId ? `/stages/?pipeline=${pipelineId}` : '/stages/';
    const response = await api.get(url);
    return response.data;
};

export const createStage = async (data: Partial<Stage>): Promise<Stage> => {
    const response = await api.post('/stages/', data);
    return response.data;
};

export const updateStage = async (id: string, data: Partial<Stage>): Promise<Stage> => {
    const response = await api.patch(`/stages/${id}/`, data);
    return response.data;
};

export const deleteStage = async (id: string): Promise<void> => {
    await api.delete(`/stages/${id}/`);
};

export const reorderStages = async (stageOrders: { id: string; order: number }[]): Promise<void> => {
    await api.post('/stages/reorder/', { stages: stageOrders });
};
