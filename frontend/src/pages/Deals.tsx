import React, { useEffect, useState } from 'react';
import { getPipelines, getDeals, updateDealStage, createDeal, updateDeal, deleteDeal, type Pipeline, type Deal } from '../services/deals';
import { getCustomers, type Customer } from '../services/customers';
import { parseApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Plus, Edit, Trash2, Trophy } from 'lucide-react';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import FormInput from '../components/FormInput';
import FormSelect from '../components/FormSelect';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';

const Deals = () => {
    const { hasPermission, hasRole } = useAuth();
    const toast = useToast();
    const [pipeline, setPipeline] = useState<Pipeline | null>(null);
    const [deals, setDeals] = useState<Deal[]>([]);
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
    const [formData, setFormData] = useState<Partial<Deal>>({});
    const [formErrors, setFormErrors] = useState<Record<string, string[]>>({});
    const [submitting, setSubmitting] = useState(false);

    const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; deal: Deal | null }>({
        isOpen: false,
        deal: null
    });

    // Drag state
    const [draggedDealId, setDraggedDealId] = useState<string | null>(null);

    const fetchData = async () => {
        try {
            setError(null);
            const [pipelinesData, dealsData, customersData] = await Promise.all([
                getPipelines(),
                getDeals(),
                getCustomers()
            ]);

            if (pipelinesData.length > 0) {
                const activePipeline = pipelinesData[0];
                activePipeline.stages.sort((a, b) => a.order - b.order);
                setPipeline(activePipeline);
            }
            setDeals(dealsData);
            setCustomers(customersData);
        } catch (err) {
            setError('Failed to load deals');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleCreate = () => {
        setEditingDeal(null);
        setFormData({ stage: pipeline?.stages[0]?.id || '' });
        setFormErrors({});
        setIsModalOpen(true);
    };

    const handleEdit = (deal: Deal) => {
        setEditingDeal(deal);
        setFormData(deal);
        setFormErrors({});
        setIsModalOpen(true);
    };

    const handleDelete = (deal: Deal) => {
        setDeleteConfirm({ isOpen: true, deal });
    };

    const confirmDelete = async () => {
        if (!deleteConfirm.deal) return;

        try {
            await deleteDeal(deleteConfirm.deal.id);
            setDeals(deals.filter(d => d.id !== deleteConfirm.deal!.id));
            toast.success('Deal deleted successfully');
            setDeleteConfirm({ isOpen: false, deal: null });
        } catch (err) {
            toast.error('Failed to delete deal');
            console.error(err);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setFormErrors({});

        try {
            if (editingDeal) {
                const updated = await updateDeal(editingDeal.id, formData);
                setDeals(deals.map(d => d.id === updated.id ? updated : d));
                toast.success('Deal updated successfully');
            } else {
                const created = await createDeal(formData);
                setDeals([...deals, created]);
                toast.success('Deal created successfully');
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

    const handleDragStart = (e: React.DragEvent, dealId: string) => {
        setDraggedDealId(dealId);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const handleDrop = async (e: React.DragEvent, stageId: string) => {
        e.preventDefault();
        if (draggedDealId) {
            const previousDeals = [...deals];
            const updatedDeals = deals.map(d =>
                d.id === draggedDealId ? { ...d, stage: stageId } : d
            );
            setDeals(updatedDeals);

            try {
                await updateDealStage(draggedDealId, stageId);
                toast.success('Deal moved successfully');
            } catch (err) {
                console.error('Failed to move deal', err);
                toast.error('Failed to move deal');
                setDeals(previousDeals);
            } finally {
                setDraggedDealId(null);
            }
        }
    };

    if (loading) return <LoadingSpinner fullScreen />;
    if (error) return <ErrorState message={error} onRetry={fetchData} />;

    if (!pipeline) {
        return (
            <EmptyState
                icon={Trophy}
                title="No pipeline configured"
                description="Please add a Pipeline and Stages in the admin panel to start managing deals"
            />
        );
    }

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-6)' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{pipeline.name}</h2>
                {(hasPermission('deals.add_deal') || hasRole('ADMIN') || hasRole('MANAGER') || hasRole('SALES')) && (
                    <button
                        onClick={handleCreate}
                        style={{
                            background: 'var(--color-primary)',
                            color: 'white',
                            padding: '0.5rem 1rem',
                            borderRadius: 'var(--radius-md)',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            border: 'none',
                            cursor: 'pointer'
                        }}
                    >
                        <Plus size={16} /> Create Deal
                    </button>
                )}
            </div>

            <div style={{ display: 'flex', gap: 'var(--space-4)', overflowX: 'auto', height: 'calc(100vh - 200px)', paddingBottom: '1rem' }}>
                {pipeline.stages.map((stage) => {
                    const stageDeals = deals.filter(d => d.stage === stage.id);
                    const totalValue = stageDeals.reduce((sum, d) => sum + Number(d.value), 0);

                    return (
                        <div
                            key={stage.id}
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, stage.id)}
                            style={{
                                background: 'var(--color-surface)',
                                minWidth: '280px',
                                width: '280px',
                                borderRadius: 'var(--radius-md)',
                                display: 'flex',
                                flexDirection: 'column',
                                border: '1px solid var(--color-border)'
                            }}
                        >
                            <div style={{ padding: 'var(--space-4)', borderBottom: '1px solid var(--color-border)' }}>
                                <div style={{ fontWeight: 'bold' }}>{stage.name}</div>
                                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                                    {stageDeals.length} deals • ${totalValue.toLocaleString()}
                                </div>
                            </div>

                            <div style={{ padding: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-4)', overflowY: 'auto', flex: 1 }}>
                                {stageDeals.map(deal => (
                                    <div
                                        key={deal.id}
                                        draggable
                                        onDragStart={(e) => handleDragStart(e, deal.id)}
                                        style={{
                                            background: 'var(--color-background)',
                                            padding: 'var(--space-4)',
                                            borderRadius: 'var(--radius-sm)',
                                            border: '1px solid var(--color-border)',
                                            cursor: 'grab',
                                            boxShadow: 'var(--shadow-sm)',
                                            position: 'relative'
                                        }}
                                    >
                                        <div style={{ fontWeight: '600', marginBottom: 'var(--space-2)' }}>{deal.title}</div>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                                            <span>${Number(deal.value).toLocaleString()}</span>
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '4px' }}>
                                            {deal.customer_name}
                                        </div>
                                        <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'var(--space-3)' }}>
                                            {(hasPermission('deals.change_deal') || hasRole('ADMIN') || hasRole('MANAGER') || hasRole('SALES')) && (
                                                <button
                                                    onClick={() => handleEdit(deal)}
                                                    style={{ padding: '4px', background: 'none', border: 'none', cursor: 'pointer' }}
                                                >
                                                    <Edit size={14} />
                                                </button>
                                            )}
                                            {(hasPermission('deals.delete_deal') || hasRole('ADMIN') || hasRole('MANAGER')) && (
                                                <button
                                                    onClick={() => handleDelete(deal)}
                                                    style={{ padding: '4px', color: 'var(--color-error)', background: 'none', border: 'none', cursor: 'pointer' }}
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingDeal ? 'Edit Deal' : 'Create Deal'}
            >
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                    <FormInput
                        label="Title"
                        value={formData.title || ''}
                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                        error={formErrors.title}
                        required
                    />
                    <FormInput
                        label="Value"
                        type="number"
                        value={formData.value?.toString() || ''}
                        onChange={e => setFormData({ ...formData, value: parseFloat(e.target.value) })}
                        error={formErrors.value}
                        required
                    />
                    <FormInput
                        label="Probability (%)"
                        type="number"
                        min="0"
                        max="100"
                        value={formData.probability?.toString() || ''}
                        onChange={e => setFormData({ ...formData, probability: parseInt(e.target.value) })}
                        error={formErrors.probability}
                    />
                    <FormInput
                        label="Expected Close Date"
                        type="date"
                        value={formData.expected_close || ''}
                        onChange={e => setFormData({ ...formData, expected_close: e.target.value })}
                        error={formErrors.expected_close}
                    />
                    <FormSelect
                        label="Customer"
                        value={formData.customer || ''}
                        onChange={e => setFormData({ ...formData, customer: e.target.value })}
                        error={formErrors.customer}
                        options={[
                            { value: '', label: 'Select a customer' },
                            ...customers.map(c => ({ value: c.id, label: c.name }))
                        ]}
                        required
                    />
                    <FormSelect
                        label="Stage"
                        value={formData.stage || ''}
                        onChange={e => setFormData({ ...formData, stage: e.target.value })}
                        error={formErrors.stage}
                        options={pipeline.stages.map(s => ({ value: s.id, label: s.name }))}
                        required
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
                onClose={() => setDeleteConfirm({ isOpen: false, deal: null })}
                onConfirm={confirmDelete}
                title="Delete Deal"
                message={`Are you sure you want to delete "${deleteConfirm.deal?.title}"? This action cannot be undone.`}
                confirmText="Delete"
                variant="danger"
            />
        </div>
    );
};

export default Deals;
