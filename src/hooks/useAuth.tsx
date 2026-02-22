/** Auth context and hook for global authentication state. */

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../auth/token';
import { authApi } from '../api/auth';
import { userApi } from '../api/users';
import type { LoginPayload, RegisterPayload, User } from '../types';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    login: (data: LoginPayload) => Promise<void>;
    register: (data: RegisterPayload) => Promise<void>;
    logout: () => void;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const navigate = useNavigate();

    const fetchUser = useCallback(async () => {
        if (!auth.isAuthenticated()) {
            setUser(null);
            setIsLoading(false);
            return;
        }
        try {
            const { data } = await userApi.getProfile();
            setUser(data);
        } catch {
            auth.removeToken();
            setUser(null);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUser();
    }, [fetchUser]);

    const login = async (payload: LoginPayload) => {
        const { data } = await authApi.login(payload);
        auth.setToken(data.access_token);
        await fetchUser();
        navigate('/dashboard');
    };

    const register = async (payload: RegisterPayload) => {
        const { data } = await authApi.register(payload);
        auth.setToken(data.access_token);
        await fetchUser();
        navigate('/dashboard');
    };

    const logout = () => {
        auth.removeToken();
        setUser(null);
        navigate('/login');
    };

    const refreshUser = async () => {
        await fetchUser();
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isLoading,
                isAuthenticated: !!user,
                login,
                register,
                logout,
                refreshUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextType {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
}
