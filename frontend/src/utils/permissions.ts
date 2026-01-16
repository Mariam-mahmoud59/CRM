// Role-based permission utilities

export type UserRole = 'ADMIN' | 'MANAGER' | 'SALES';

// Role hierarchy: ADMIN > MANAGER > SALES
const roleHierarchy: Record<UserRole, number> = {
    ADMIN: 3,
    MANAGER: 2,
    SALES: 1
};

export const hasRole = (userRole: UserRole | undefined, requiredRole: UserRole): boolean => {
    if (!userRole) return false;
    return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
};

export const isAdmin = (userRole: UserRole | undefined): boolean => {
    return userRole === 'ADMIN';
};

export const isManager = (userRole: UserRole | undefined): boolean => {
    return userRole === 'MANAGER';
};

export const isSales = (userRole: UserRole | undefined): boolean => {
    return userRole === 'SALES';
};

// Permission checks based on roles
export const canManagePipelines = (userRole: UserRole | undefined): boolean => {
    return isAdmin(userRole);
};

export const canDeleteCustomers = (userRole: UserRole | undefined): boolean => {
    return isAdmin(userRole) || isManager(userRole);
};

export const canDeleteDeals = (userRole: UserRole | undefined): boolean => {
    return isAdmin(userRole) || isManager(userRole);
};

export const canDeleteTasks = (userRole: UserRole | undefined): boolean => {
    return isAdmin(userRole) || isManager(userRole);
};

export const canCreateCustomers = (userRole: UserRole | undefined): boolean => {
    return true; // All roles can create
};

export const canCreateDeals = (userRole: UserRole | undefined): boolean => {
    return true; // All roles can create
};

export const canCreateTasks = (userRole: UserRole | undefined): boolean => {
    return true; // All roles can create
};

export const canEditCustomers = (userRole: UserRole | undefined): boolean => {
    return true; // All roles can edit
};

export const canEditDeals = (userRole: UserRole | undefined): boolean => {
    return true; // All roles can edit
};

export const canEditTasks = (userRole: UserRole | undefined): boolean => {
    return true; // All roles can edit
};
