import api from './api';

export interface User {
    id: string;
    username: string;
    email: string;
    first_name: string;
    last_name: string;
    role?: 'ADMIN' | 'MANAGER' | 'SALES';
    permissions: string[];
}

export const login = async (credentials: any) => {
    const response = await api.post('/auth/token/', credentials);
    return response.data; // returns { access, refresh }
};

export const getMe = async (): Promise<User> => {
    const response = await api.get('/users/me/');
    return response.data;
};
