import React, { useEffect, useState } from 'react';
import { CheckSquare, Plus, Calendar, Trash2, Edit } from 'lucide-react';
import { getTasks, createTask, updateTask, deleteTask, type Task } from '../services/tasks';
import { parseApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import FormInput from '../components/FormInput';
import FormSelect from '../components/FormSelect';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';

const Tasks = () => {
    const { hasPermission, hasRole } = useAuth();
    const toast = useToast();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<'all' | 'open' | 'done'>('all');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [formData, setFormData] = useState<Partial<Task>>({ priority: 'medium', status: 'pending' });
    const [formErrors, setFormErrors] = useState<Record<string, string[]>>({});
    const [submitting, setSubmitting] = useState(false);

    const [deleteConfirm, setDeleteConfirm] = useState<{ isOpen: boolean; task: Task | null }>({
        isOpen: false,
        task: null
    });

    const fetchTasks = async () => {
        try {
            setError(null);
            const data = await getTasks();
            data.sort((a, b) => new Date(a.due_date || 0).getTime() - new Date(b.due_date || 0).getTime());
            setTasks(data);
        } catch (err) {
            setError('Failed to load tasks');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, []);

    const handleCreate = () => {
        setEditingTask(null);
        setFormData({ priority: 'medium', status: 'pending' });
        setFormErrors({});
        setIsModalOpen(true);
    };

    const handleEdit = (task: Task) => {
        setEditingTask(task);
        setFormData(task);
        setFormErrors({});
        setIsModalOpen(true);
    };

    const handleDelete = (task: Task) => {
        setDeleteConfirm({ isOpen: true, task });
    };

    const confirmDelete = async () => {
        if (!deleteConfirm.task) return;

        try {
            await deleteTask(deleteConfirm.task.id);
            setTasks(tasks.filter(t => t.id !== deleteConfirm.task!.id));
            toast.success('Task deleted successfully');
            setDeleteConfirm({ isOpen: false, task: null });
        } catch (err) {
            toast.error('Failed to delete task');
            console.error(err);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setFormErrors({});

        try {
            if (editingTask) {
                const updated = await updateTask(editingTask.id, formData);
                setTasks(tasks.map(t => t.id === updated.id ? updated : t));
                toast.success('Task updated successfully');
            } else {
                const created = await createTask(formData);
                setTasks([...tasks, created]);
                toast.success('Task created successfully');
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

    const toggleStatus = async (task: Task) => {
        const newStatus = task.status === 'completed' ? 'pending' : 'completed';
        try {
            setTasks(tasks.map(t => t.id === task.id ? { ...t, status: newStatus } : t));
            await updateTask(task.id, { status: newStatus });
            toast.success(`Task marked as ${newStatus}`);
        } catch (err) {
            console.error(err);
            toast.error('Failed to update task');
            fetchTasks();
        }
    };

    const filteredTasks = tasks.filter(t => {
        if (filter === 'open') return t.status !== 'completed';
        if (filter === 'done') return t.status === 'completed';
        return true;
    });

    if (loading) return <LoadingSpinner fullScreen />;
    if (error) return <ErrorState message={error} onRetry={fetchTasks} />;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-6)' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Tasks</h2>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <select
                        value={filter}
                        onChange={e => setFilter(e.target.value as any)}
                        style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid var(--color-border)' }}
                    >
                        <option value="all">All</option>
                        <option value="open">Open</option>
                        <option value="done">Done</option>
                    </select>
                    {(hasPermission('activities.add_task') || hasRole('ADMIN') || hasRole('MANAGER') || hasRole('SALES')) && (
                        <button
                            onClick={handleCreate}
                            style={{
                                background: 'var(--color-primary)',
                                color: 'white',
                                padding: 'var(--space-2) var(--space-4)',
                                borderRadius: 'var(--radius-md)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 'var(--space-2)',
                                border: 'none',
                                cursor: 'pointer'
                            }}
                        >
                            <Plus size={16} /> New Task
                        </button>
                    )}
                </div>
            </div>

            {filteredTasks.length === 0 ? (
                <EmptyState
                    icon={CheckSquare}
                    title="No tasks found"
                    description={filter !== 'all' ? "Try changing your filter" : "Get started by creating your first task"}
                    action={(hasPermission('activities.add_task') || hasRole('ADMIN') || hasRole('MANAGER') || hasRole('SALES')) ? {
                        label: "New Task",
                        onClick: handleCreate
                    } : undefined}
                />
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                    {filteredTasks.map((task) => (
                        <div
                            key={task.id}
                            style={{
                                background: 'var(--color-surface)',
                                padding: 'var(--space-4)',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--color-border)',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                opacity: task.status === 'completed' ? 0.6 : 1
                            }}
                        >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
                                <button
                                    onClick={() => toggleStatus(task)}
                                    style={{
                                        color: task.status === 'completed' ? 'green' : 'var(--color-text-muted)',
                                        cursor: 'pointer', background: 'none', border: 'none'
                                    }}
                                >
                                    <CheckSquare size={24} />
                                </button>
                                <div>
                                    <div style={{
                                        fontWeight: '600',
                                        textDecoration: task.status === 'completed' ? 'line-through' : 'none'
                                    }}>
                                        {task.title}
                                    </div>
                                    <div style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>{task.description}</div>
                                </div>
                            </div>

                            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-6)' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', color: 'var(--color-text-muted)' }}>
                                    <Calendar size={16} />
                                    <span style={{ fontSize: '0.875rem' }}>
                                        {task.due_date ? new Date(task.due_date).toLocaleDateString() : 'No Date'}
                                    </span>
                                </div>
                                <span style={{
                                    background: 'var(--color-surface-hover)',
                                    padding: '2px 8px',
                                    borderRadius: '12px',
                                    fontSize: '0.75rem'
                                }}>
                                    {task.priority}
                                </span>
                                {hasPermission('activities.change_task') || hasRole('ADMIN') || hasRole('MANAGER') || hasRole('SALES') ? (
                                    <button onClick={() => handleEdit(task)} style={{ padding: '4px', background: 'none', border: 'none', cursor: 'pointer' }}>
                                        <Edit size={16} />
                                    </button>
                                ) : null}
                                {hasPermission('activities.delete_task') || hasRole('ADMIN') || hasRole('MANAGER') ? (
                                    <button onClick={() => handleDelete(task)} style={{ padding: '4px', color: 'var(--color-error)', background: 'none', border: 'none', cursor: 'pointer' }}>
                                        <Trash2 size={16} />
                                    </button>
                                ) : null}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingTask ? 'Edit Task' : 'New Task'}
            >
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
                    <FormInput
                        label="Title"
                        value={formData.title || ''}
                        onChange={e => setFormData({ ...formData, title: e.target.value })}
                        error={formErrors.title}
                        required
                    />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                        <label style={{ fontSize: '0.875rem', fontWeight: 500 }}>Description</label>
                        <textarea
                            value={formData.description || ''}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            style={{
                                padding: 'var(--space-3)',
                                border: '1px solid var(--color-border)',
                                borderRadius: 'var(--radius-md)',
                                background: 'var(--color-background)',
                                color: 'var(--color-text)',
                                fontSize: '0.875rem',
                                minHeight: '80px'
                            }}
                        />
                        {formErrors.description && (
                            <span style={{ fontSize: '0.75rem', color: '#ef4444' }}>{formErrors.description[0]}</span>
                        )}
                    </div>
                    <FormInput
                        label="Due Date"
                        type="datetime-local"
                        value={formData.due_date || ''}
                        onChange={e => setFormData({ ...formData, due_date: e.target.value })}
                        error={formErrors.due_date}
                    />
                    <FormSelect
                        label="Priority"
                        value={formData.priority || 'medium'}
                        onChange={e => setFormData({ ...formData, priority: e.target.value })}
                        error={formErrors.priority}
                        options={[
                            { value: 'low', label: 'Low' },
                            { value: 'medium', label: 'Medium' },
                            { value: 'high', label: 'High' }
                        ]}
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
                onClose={() => setDeleteConfirm({ isOpen: false, task: null })}
                onConfirm={confirmDelete}
                title="Delete Task"
                message={`Are you sure you want to delete "${deleteConfirm.task?.title}"? This action cannot be undone.`}
                confirmText="Delete"
                variant="danger"
            />
        </div>
    );
};

export default Tasks;
