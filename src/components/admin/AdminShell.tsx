'use client';

import { useEffect, useState } from 'react';
import { Loading } from '@/components/Loading';
import { AdminDataProvider, useAdmin } from './AdminDataProvider';
import { AdminHeader } from './AdminHeader';
import { AdminLogin } from './AdminLogin';
import { AdminSidebar } from './AdminSidebar';

function AdminShellInner({ children }: { children: React.ReactNode }) {
  const { loading, authenticated, data, error, message, setMessage, load } = useAdmin();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(''), 2300);
    return () => clearTimeout(timer);
  }, [message, setMessage]);

  if (loading) {
    return <div className="admin-boot">
      <Loading label="Opening your salon dashboard…" />
    </div>;
  }

  if (!authenticated) return <AdminLogin />;

  if (!data) {
    return <div className="admin-boot">
      <p className="error">{error || 'Dashboard could not load.'}</p>
      <button className="button" onClick={load}>Try again</button>
    </div>;
  }

  return <div className="admin-app">
    <div className="sa-layout">
      <div
        className={`sa-sidebar-backdrop${mobileOpen ? ' is-open' : ''}`}
        onClick={() => setMobileOpen(false)}
        aria-hidden={!mobileOpen}
      />
      <AdminSidebar mobileOpen={mobileOpen} onNavigate={() => setMobileOpen(false)} />
      <main className="sa-main">
        <AdminHeader onMenu={() => setMobileOpen(true)} />
        <div className="sa-content">
          {error && <p className="error" role="alert">{error}</p>}
          {children}
        </div>
      </main>
    </div>
    <div className={`sa-toast${message ? ' is-show' : ''}`} role="status">{message}</div>
  </div>;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return <AdminDataProvider>
    <AdminShellInner>{children}</AdminShellInner>
  </AdminDataProvider>;
}
