'use client';

import { useState } from 'react';
import { Loading } from '@/components/Loading';
import { AdminDataProvider, useAdmin } from './AdminDataProvider';
import { AdminHeader } from './AdminHeader';
import { AdminLogin } from './AdminLogin';
import { AdminSidebar } from './AdminSidebar';

function AdminShellInner({ children }: { children: React.ReactNode }) {
  const { loading, authenticated, data, error, message, load } = useAdmin();
  const [mobileOpen, setMobileOpen] = useState(false);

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
    <div
      className={`admin-sidebar-backdrop${mobileOpen ? ' is-open' : ''}`}
      onClick={() => setMobileOpen(false)}
      aria-hidden={!mobileOpen}
    />
    <AdminSidebar mobileOpen={mobileOpen} onNavigate={() => setMobileOpen(false)} />
    <div className="admin-main">
      <AdminHeader onMenu={() => setMobileOpen(true)} />
      <div className="admin-content">
        {error && <p className="error" role="alert">{error}</p>}
        {message && <p className="notice" role="status">{message}</p>}
        {children}
      </div>
    </div>
  </div>;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return <AdminDataProvider>
    <AdminShellInner>{children}</AdminShellInner>
  </AdminDataProvider>;
}
