import api from './api';

export interface Task {
    id: string;
    title: string;
    description: string;
    due_date: string;
    priority: string;
    status: string;
    assigned_to?: number;
    assigned_to_name?: string;
}

export const getTasks = async (): Promise<Task[]> => {
    const response = await api.get('/tasks/');
    // Handle paginated response
    if (response.data.results) {
        return response.data.results;
    }
    return response.data;
};

export const createTask = async (data: Partial<Task>): Promise<Task> => {
    const response = await api.post('/tasks/', data);
    return response.data;
};

export const updateTask = async (id: string, data: Partial<Task>): Promise<Task> => {
    const response = await api.patch(`/tasks/${id}/`, data);
    return response.data;
};

export const deleteTask = async (id: string): Promise<void> => {
    await api.delete(`/tasks/${id}/`);
};
