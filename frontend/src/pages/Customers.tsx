import React, { useEffect, useState } from 'react';
import { getCustomers, createCustomer, deleteCustomer, updateCustomer, type Customer } from '../services/customers';
import { parseApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Plus, Trash2, Edit, Users as UsersIcon } from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import FormInput from '../components/FormInput';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';

const Customers = () => {
    const { hasPermission } = useAuth();
    const toast = useToast();
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
    const [formData, setFormData] = useState<Partial<Customer>>({});
    const [formErrors, setFormErrors] = useState<Record<string, string[]>>({});
    const [submitting, setSubmitting] = useState(false);

    const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; customer: Customer | null }>({
        isOpen: false,
        customer: null
    });

    const fetchCustomers = async () => {
        try {
            setError(null);
            const data = await getCustomers();
            setCustomers(data);
        } catch (err) {
            setError('Failed to load customers');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomers();
    }, []);

    const handleCreate = () => {
        setEditingCustomer(null);
        setFormData({});
        setFormErrors({});
        setIsModalOpen(true);
    };

    const handleEdit = (customer: Customer) => {
        setEditingCustomer(customer);
        setFormData(customer);
        setFormErrors({});
        setIsModalOpen(true);
    };

    const handleDelete = (customer: Customer) => {
        setDeleteConfirm({ isOpen: true, customer });
    };

    const confirmDelete = async () => {
        if (!deleteConfirm.customer) return;

        try {
            await deleteCustomer(deleteConfirm.customer.id);
            setCustomers(customers.filter(c => c.id !== deleteConfirm.customer!.id));
            toast.success('Customer deleted successfully');
            setDeleteConfirm({ isOpen: false, customer: null });
        } catch (err) {
            toast.error('Failed to delete customer');
            console.error(err);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setFormErrors({});

        try {
            if (editingCustomer) {
                const updated = await updateCustomer(editingCustomer.id, formData);
                setCustomers(customers.map(c => c.id === updated.id ? updated : c));
                toast.success('Customer updated successfully');
            } else {
                const created = await createCustomer(formData);
                setCustomers([...customers, created]);
                toast.success('Customer created successfully');
            }
            setIsModalOpen(false);
        } catch (err: any) {
            const { fieldErrors, generalError } = parseApiError(err);
            setFormErrors(fieldErrors);
            if (generalError) {
                toast.error(generalError);
            }
        } finally {
            setSubmitting(false);
        }
    };

    const filteredCustomers = customers.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <LoadingSpinner fullScreen />;
    if (error) return <ErrorState message={error} onRetry={fetchCustomers} />;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-6)' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Customers</h2>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <input
                        placeholder="Search..."
                        value={searchTerm}
                        onChange={e => setSearchTerm(e.target.value)}
                        style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--color-border)' }}
                    />
                    {hasPermission('customers.add_customer') && (
                        <button
                            onClick={handleCreate}
                            style={{
                                background: 'var(--color-primary)',
                                color: 'white',
                                padding: '0.5rem 1rem',
                                borderRadius: 'var(--radius-md)',
                                display: 'flex', alignItems: 'center', gap: '0.5rem',
                                border: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            <Plus size={16} /> Add Customer
                        </button>
                    )}
                </div>
            </div>

            {filteredCustomers.length === 0 ? (
                <EmptyState
                    icon={UsersIcon}
                    title="No customers found"
                    description={searchTerm ? "Try adjusting your search" : "Get started by adding your first customer"}
                    action={hasPermission('customers.add_customer') ? {
                        label: "Add Customer",
                        onClick: handleCreate
                    } : undefined}
                />
            ) : (
                <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--color-border)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: 'var(--color-background-subtle)', textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>
                                <th style={{ padding: '12px 16px' }}>Name</th>
                                <th style={{ padding: '12px 16px' }}>Industry</th>
                                <th style={{ padding: '12px 16px' }}>Status</th>
                                <th style={{ padding: '12px 16px' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredCustomers.map(c => (
                                <tr key={c.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                    <td style={{ padding: '12px 16px', fontWeight: 500 }}>{c.name}</td>
                                    <td style={{ padding: '12px 16px' }}>{c.industry || '-'}</td>
                                    <td style={{ padding: '12px 16px' }}>{c.status || 'Active'}</td>
                                    <td style={{ padding: '12px 16px', display: 'flex', gap: '0.5rem' }}>
                                        {hasPermission('customers.change_customer') && (
                                            <button onClick={() => handleEdit(c)} style={{ padding: '4px', background: 'none', border: 'none', cursor: 'pointer' }}>
                                                <Edit size={16} />
                                            </button>
                                        )}
                                        {hasPermission('customers.delete_customer') && (
                                            <button onClick={() => handleDelete(c)} style={{ padding: '4px', color: 'var(--color-error)', background: 'none', border: 'none', cursor: 'pointer' }}>
                                                <Trash2 size={16} />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingCustomer ? 'Edit Customer' : 'Add Customer'}
            >
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                    <FormInput
                        label="Name"
                        value={formData.name || ''}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        error={formErrors.name}
                        required
                    />
                    <FormInput
                        label="Industry"
                        value={formData.industry || ''}
                        onChange={e => setFormData({ ...formData, industry: e.target.value })}
                        error={formErrors.industry}
                    />
                    <FormInput
                        label="Website"
                        type="url"
                        value={formData.website || ''}
                        onChange={e => setFormData({ ...formData, website: e.target.value })}
                        error={formErrors.website}
                    />
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-3)', marginTop: 'var(--space-4)' }}>
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            disabled={submitting}
                            style={{
                                padding: 'var(--space-2) var(--space-4)',
                                border: '1px solid var(--color-border)',
                                background: 'var(--color-surface)',
                                borderRadius: 'var(--radius-md)',
                                cursor: 'pointer'
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            style={{
                                padding: 'var(--space-2) var(--space-4)',
                                background: 'var(--color-primary)',
                                color: 'white',
                                border: 'none',
                                borderRadius: 'var(--radius-md)',
                                cursor: 'pointer'
                            }}
                        >
                            {submitting ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                isOpen={deleteConfirm.isOpen}
                onClose={() => setDeleteConfirm({ isOpen: false, customer: null })}
                onConfirm={confirmDelete}
                title="Delete Customer"
                message={`Are you sure you want to delete "${deleteConfirm.customer?.name}"? This action cannot be undone.`}
                confirmText="Delete"
                variant="danger"
            />
        </div>
    );
};

export default Customers;
