import client from './client';

export interface Customer {
    id: string;
    name: string;
    industry: string;
    website: string;
    status: string;
    owner?: number;
    owner_name?: string;
    created_at: string;
}

export const getCustomers = async (): Promise<Customer[]> => {
    const response = await client.get('/customers/');
    return response.data;
};

export const createCustomer = async (data: Partial<Customer>): Promise<Customer> => {
    const response = await client.post('/customers/', data);
    return response.data;
};
