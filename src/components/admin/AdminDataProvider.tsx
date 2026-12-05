'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/client';
import type { AdminData } from './types';

type AdminContextValue = {
  data: AdminData | null;
  loading: boolean;
  authenticated: boolean;
  busy: boolean;
  error: string;
  message: string;
  setError: (value: string) => void;
  setMessage: (value: string) => void;
  load: () => Promise<void>;
  login: (password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  action: (path: string, body: unknown, method?: string) => Promise<boolean>;
};

const AdminContext = createContext<AdminContextValue | null>(null);

export function AdminDataProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AdminData | null>(null);
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setError('');
    try {
      const me = await api('me');
      if (me.user?.role !== 'admin') {
        setAuthenticated(false);
        setData(null);
        return;
      }
      setAuthenticated(true);
      const d = await api<AdminData>('admin/data');
      setData({
        ...d,
        categories: d.categories || [],
        expenses: d.expenses || [],
        settings: d.settings
      });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const login = useCallback(async (password: string) => {
    setBusy(true);
    setError('');
    try {
      await api('auth/admin', { method: 'POST', body: JSON.stringify({ password }) });
      await load();
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }, [load]);

  const logout = useCallback(async () => {
    try {
      await api('auth/logout', { method: 'POST' });
      setAuthenticated(false);
      setData(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  const action = useCallback(async (path: string, body: unknown, method = 'POST') => {
    setBusy(true);
    setError('');
    setMessage('');
    try {
      await api(path, { method, body: JSON.stringify(body) });
      const messages: Record<string, string> = {
        'admin/appointments': 'Appointment added',
        'admin/customers': 'Customer added',
        'admin/expenses': method === 'DELETE' ? 'Expense removed' : 'Expense recorded',
        'admin/settings': 'Salon details saved',
        'admin/services': 'Service saved',
        'admin/categories': method === 'DELETE' ? 'Category removed' : 'Category saved',
        'admin/stylists': 'Staff member saved',
        'admin/blocks': method === 'DELETE' ? 'Block removed' : 'Time blocked',
        appointments: 'Appointment updated'
      };
      setMessage(messages[path] || 'Changes saved.');
      await load();
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }, [load]);

  const value = useMemo(() => ({
    data,
    loading,
    authenticated,
    busy,
    error,
    message,
    setError,
    setMessage,
    load,
    login,
    logout,
    action
  }), [data, loading, authenticated, busy, error, message, load, login, logout, action]);

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>;
}

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminDataProvider');
  return ctx;
}
