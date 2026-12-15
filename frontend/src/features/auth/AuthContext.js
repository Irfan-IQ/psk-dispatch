import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, setToken } from '@/lib/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const token = localStorage.getItem('psk_token');
        if (!token) {
            setLoading(false);
            return;
        }
        api('/auth/me')
            .then((d) => setUser(d.user))
            .catch(() => {
            setToken(null);
        })
            .finally(() => setLoading(false));
    }, []);
    const login = useCallback(async (username, password) => {
        const data = await api('/auth/login', {
            method: 'POST',
            body: { username, password },
        });
        setToken(data.token);
        setUser(data.user);
    }, []);
    const logout = useCallback(async () => {
        try {
            await api('/auth/logout', { method: 'POST' });
        }
        catch {
            /* ignore */
        }
        setToken(null);
        setUser(null);
    }, []);
    const value = useMemo(() => ({ user, loading, login, logout }), [user, loading, login, logout]);
    return _jsx(AuthContext.Provider, { value: value, children: children });
}
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx)
        throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}
