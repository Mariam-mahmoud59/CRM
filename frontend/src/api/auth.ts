import client from './client';

export const login = async (credentials: any) => {
    const response = await client.post('/auth/token/', credentials);
    return response.data;
};

export const getMe = async () => {
    const response = await client.get('/users/me/'); // Assuming /me endpoint exists or similar
    return response.data;
};
