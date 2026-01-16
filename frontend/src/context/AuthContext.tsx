import React, { createContext, useContext, useState, useEffect } from 'react';
import { getMe, type User } from '../services/auth';
import type { UserRole } from '../utils/permissions';

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (token: string, refreshToken: string) => Promise<void>;
    logout: () => void;
    hasPermission: (perm: string) => boolean;
    hasRole: (role: UserRole) => boolean;
    isAdmin: () => boolean;
    isManager: () => boolean;
    isSales: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    // Check for token on mount and fetch user
    useEffect(() => {
        const initAuth = async () => {
            const token = localStorage.getItem('access_token');
            if (token) {
                try {
                    const userData = await getMe();
                    setUser(userData);
                } catch (error) {
                    console.error("Failed to fetch user", error);
                    logout();
                }
            }
            setLoading(false);
        };
        initAuth();
    }, []);

    const login = (token: string, refreshToken: string) => {
        localStorage.setItem('access_token', token);
        localStorage.setItem('refresh_token', refreshToken);
        // Fetch user immediately after login
        getMe().then(setUser).catch(console.error);
    };

    const logout = () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        setUser(null);
        window.location.href = '/login';
    };

    const hasPermission = (perm: string) => {
        if (!user) return false;
        // Assuming backend sends all needed perms in the list
        if (user.permissions && Array.isArray(user.permissions)) {
            return user.permissions.includes(perm);
        }
        return false;
    };

    const hasRole = (role: UserRole) => {
        return user?.role === role;
    };

    const isAdmin = () => {
        return user?.role === 'ADMIN';
    };

    const isManager = () => {
        return user?.role === 'MANAGER';
    };

    const isSales = () => {
        return user?.role === 'SALES';
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout, hasPermission, hasRole, isAdmin, isManager, isSales }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
