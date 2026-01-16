import api from './api';

export interface Customer {
    id: string;
    name: string;
    industry?: string;
    website?: string;
    status?: string;
    created_at?: string;
    owner?: string; // ID
}

export const getCustomers = async (): Promise<Customer[]> => {
    const response = await api.get('/customers/');
    // Handle paginated response
    if (response.data.results) {
        return response.data.results;
    }
    return response.data;
};

export const createCustomer = async (data: Partial<Customer>): Promise<Customer> => {
    const response = await api.post('/customers/', data);
    return response.data;
};

export const updateCustomer = async (id: string, data: Partial<Customer>): Promise<Customer> => {
    const response = await api.patch(`/customers/${id}/`, data);
    return response.data;
};

export const deleteCustomer = async (id: string): Promise<void> => {
    await api.delete(`/customers/${id}/`);
};
