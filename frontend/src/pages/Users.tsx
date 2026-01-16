import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, User as UserIcon } from 'lucide-react';
import { getUsers, createUser, updateUser, deleteUser, type User } from '../services/users';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import FormInput from '../components/FormInput';
import FormSelect from '../components/FormSelect';
import { useToast } from '../context/ToastContext';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import ErrorState from '../components/ErrorState';
import { parseApiError } from '../services/api';

const Users = () => {
    const toast = useToast();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    // Form state
    const [formData, setFormData] = useState<Partial<User>>({
        username: '',
        email: '',
        first_name: '',
        last_name: '',
        role: 'SALES',
        password: ''
    });
    const [formErrors, setFormErrors] = useState<Record<string, string[]>>({});
    const [submitting, setSubmitting] = useState(false);

    // Delete dialog
    const [userToDelete, setUserToDelete] = useState<User | null>(null);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const data = await getUsers();
            setUsers(data);
            setError(null);
        } catch (err) {
            setError('Failed to load users');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const resetForm = () => {
        setFormData({
            username: '',
            email: '',
            first_name: '',
            last_name: '',
            role: 'SALES',
            password: ''
        });
        setFormErrors({});
        setEditingUser(null);
    };

    const handleOpenModal = (user?: User) => {
        if (user) {
            setEditingUser(user);
            setFormData({
                username: user.username,
                email: user.email,
                first_name: user.first_name,
                last_name: user.last_name,
                role: user.role,
                password: '' // Don't show password
            });
        } else {
            resetForm();
        }
        setIsModalOpen(true);
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        setFormErrors({});

        try {
            if (editingUser) {
                // Remove password if empty (don't update it)
                const dataToSend = { ...formData };
                if (!dataToSend.password) {
                    delete dataToSend.password;
                }
                const updated = await updateUser(editingUser.id, dataToSend);
                setUsers(users.map(u => u.id === updated.id ? updated : u));
                toast.success('User updated successfully');
            } else {
                const created = await createUser(formData);
                setUsers([...users, created]);
                toast.success('User created successfully');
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

    const handleDelete = async () => {
        if (!userToDelete) return;
        try {
            await deleteUser(userToDelete.id);
            setUsers(users.filter(u => u.id !== userToDelete.id));
            toast.success('User deleted successfully');
            setUserToDelete(null);
        } catch (err) {
            toast.error('Failed to delete user');
        }
    };

    // Filter users
    const filteredUsers = users.filter(u =>
        u.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        u.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.first_name + ' ' + u.last_name).toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <LoadingSpinner fullScreen />;
    if (error) return <ErrorState message={error} onRetry={fetchUsers} />;

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-6)' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>User Management</h2>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <div style={{ position: 'relative' }}>
                        <Search size={20} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-secondary)' }} />
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            style={{
                                padding: '0.5rem 0.5rem 0.5rem 2.5rem',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--color-border)',
                                background: 'var(--color-surface)'
                            }}
                        />
                    </div>
                    <button
                        onClick={() => handleOpenModal()}
                        style={{
                            display: 'flex', alignItems: 'center', gap: '0.5rem',
                            background: 'var(--color-primary)', color: 'white',
                            padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)',
                            border: 'none', cursor: 'pointer'
                        }}
                    >
                        <Plus size={18} /> Add User
                    </button>
                </div>
            </div>

            {filteredUsers.length === 0 ? (
                <EmptyState
                    icon={UserIcon}
                    title="No users found"
                    description={searchTerm ? "Try adjusting your search terms" : "Get started by adding a new user"}
                    action={!searchTerm ? {
                        label: "Add User",
                        onClick: () => handleOpenModal()
                    } : undefined}
                />
            ) : (
                <div style={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)', overflow: 'hidden' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: 'var(--color-background-subtle)', textAlign: 'left' }}>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>User</th>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Email</th>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Role</th>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--color-border)' }}>Status</th>
                                <th style={{ padding: '1rem', borderBottom: '1px solid var(--color-border)', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredUsers.map(user => (
                                <tr key={user.id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                    <td style={{ padding: '1rem' }}>
                                        <div style={{ fontWeight: 500 }}>{user.username}</div>
                                        <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)' }}>
                                            {user.first_name} {user.last_name}
                                        </div>
                                    </td>
                                    <td style={{ padding: '1rem' }}>{user.email}</td>
                                    <td style={{ padding: '1rem' }}>
                                        <span style={{
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '999px',
                                            fontSize: '0.875rem',
                                            fontWeight: 500,
                                            background: user.role === 'ADMIN' ? 'rgba(239, 68, 68, 0.1)' :
                                                user.role === 'MANAGER' ? 'rgba(59, 130, 246, 0.1)' :
                                                    'rgba(16, 185, 129, 0.1)',
                                            color: user.role === 'ADMIN' ? 'rgb(239, 68, 68)' :
                                                user.role === 'MANAGER' ? 'rgb(59, 130, 246)' :
                                                    'rgb(16, 185, 129)'
                                        }}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td style={{ padding: '1rem' }}>
                                        {user.is_active ? 'Active' : 'Inactive'}
                                    </td>
                                    <td style={{ padding: '1rem', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                                            <button
                                                onClick={() => handleOpenModal(user)}
                                                style={{ padding: '0.5rem', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-text-secondary)' }}
                                                title="Edit"
                                            >
                                                <Edit2 size={18} />
                                            </button>
                                            <button
                                                onClick={() => setUserToDelete(user)}
                                                style={{ padding: '0.5rem', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--color-danger)' }}
                                                title="Delete"
                                            >
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Create/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingUser ? 'Edit User' : 'Add User'}
            >
                <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <FormInput
                        label="Username"
                        value={formData.username || ''}
                        onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                        error={formErrors.username}
                        required
                    />
                    <FormInput
                        label="Email"
                        type="email"
                        value={formData.email || ''}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        error={formErrors.email}
                        required
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <FormInput
                            label="First Name"
                            value={formData.first_name || ''}
                            onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                            error={formErrors.first_name}
                        />
                        <FormInput
                            label="Last Name"
                            value={formData.last_name || ''}
                            onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                            error={formErrors.last_name}
                        />
                    </div>
                    <FormSelect
                        label="Role"
                        value={formData.role || 'SALES'}
                        onChange={(e) => setFormData({ ...formData, role: e.target.value as any })}
                        options={[
                            { value: 'SALES', label: 'Sales Representative' },
                            { value: 'MANAGER', label: 'Sales Manager' },
                            { value: 'ADMIN', label: 'Administrator' }
                        ]}
                        error={formErrors.role}
                    />
                    <FormInput
                        label={editingUser ? "Password (leave blank to keep unchanged)" : "Password"}
                        type="password"
                        value={formData.password || ''}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        error={formErrors.password}
                        required={!editingUser}
                        helperText={!editingUser ? "At least 8 characters recommended" : undefined}
                    />

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            style={{
                                padding: '0.5rem 1rem',
                                borderRadius: 'var(--radius-md)',
                                border: '1px solid var(--color-border)',
                                background: 'transparent',
                                cursor: 'pointer'
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={submitting}
                            style={{
                                padding: '0.5rem 1rem',
                                borderRadius: 'var(--radius-md)',
                                border: 'none',
                                background: 'var(--color-primary)',
                                color: 'white',
                                cursor: submitting ? 'not-allowed' : 'pointer',
                                opacity: submitting ? 0.7 : 1
                            }}
                        >
                            {submitting ? 'Saving...' : 'Save User'}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Delete Confirmation */}
            <ConfirmDialog
                isOpen={!!userToDelete}
                title="Delete User"
                message={`Are you sure you want to delete ${userToDelete?.username}? This action cannot be undone.`}
                confirmText="Delete User"
                variant="danger"
                onConfirm={handleDelete}
                onClose={() => setUserToDelete(null)}
            />
        </div>
    );
};

export default Users;
