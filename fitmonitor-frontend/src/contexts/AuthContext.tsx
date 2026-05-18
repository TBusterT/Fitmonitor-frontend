import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
    apiData,
    apiPost,
    clearStoredUser,
    clearToken,
    getStoredUser,
    getToken,
    setStoredUser,
    setToken,
} from '../api/client';

export interface AppUser {
    id: number;
    name: string;
    email: string;
    createdAt?: string;
}

interface AuthResponse {
    success: boolean;
    token: string;
    user: AppUser;
}

interface AuthContextType {
    currentUser: AppUser | null;
    token: string | null;
    loading: boolean;
    register: (email: string, password: string, name?: string) => Promise<void>;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [currentUser, setCurrentUser] = useState<AppUser | null>(() => getStoredUser<AppUser>());
    const [tokenState, setTokenState] = useState<string | null>(() => getToken());
    const [loading, setLoading] = useState(true);

    const saveSession = (token: string, user: AppUser) => {
        setToken(token);
        setStoredUser(user);
        setTokenState(token);
        setCurrentUser(user);
    };

    const refreshUser = async () => {
        const token = getToken();
        if (!token) {
            setCurrentUser(null);
            setTokenState(null);
            return;
        }

        const user = await apiData<AppUser>('/auth/me');
        setStoredUser(user);
        setCurrentUser(user);
        setTokenState(token);
    };

    const register = async (email: string, password: string, name?: string) => {
        const payload = await apiPost<AuthResponse>('/auth/register', {
            name: name?.trim() || email.split('@')[0] || 'Користувач',
            email,
            password,
        });
        saveSession(payload.token, payload.user);
    };

    const login = async (email: string, password: string) => {
        const payload = await apiPost<AuthResponse>('/auth/login', { email, password });
        saveSession(payload.token, payload.user);
    };

    const logout = async () => {
        clearToken();
        clearStoredUser();
        setTokenState(null);
        setCurrentUser(null);
    };

    useEffect(() => {
        let isMounted = true;

        const load = async () => {
            try {
                if (getToken()) {
                    await refreshUser();
                }
            } catch (error) {
                console.error('Помилка перевірки сесії:', error);
                clearToken();
                clearStoredUser();
                if (isMounted) {
                    setCurrentUser(null);
                    setTokenState(null);
                }
            } finally {
                if (isMounted) setLoading(false);
            }
        };

        load();
        return () => {
            isMounted = false;
        };
    }, []);

    const value = useMemo(() => ({
        currentUser,
        token: tokenState,
        loading,
        register,
        login,
        logout,
        refreshUser,
    }), [currentUser, tokenState, loading]);

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};
