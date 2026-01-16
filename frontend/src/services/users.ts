import api from './api';

export interface User {
    id: number; // Django default ID is integer
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    role: 'ADMIN' | 'MANAGER' | 'SALES';
    is_active: boolean;
    password?: string; // Optional for updates
}

export const getUsers = async (): Promise<User[]> => {
    const response = await api.get('/users/');
    if (response.data.results) {
        return response.data.results;
    }
    return response.data;
};

export const createUser = async (data: Partial<User>): Promise<User> => {
    const response = await api.post('/users/', data);
    return response.data;
};

export const updateUser = async (id: number, data: Partial<User>): Promise<User> => {
    const response = await api.patch(`/users/${id}/`, data);
    return response.data;
};

export const deleteUser = async (id: number): Promise<void> => {
    await api.delete(`/users/${id}/`);
};
