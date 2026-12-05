'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SALON_NAME } from '@/lib/config';
import { useAdmin } from './AdminDataProvider';

type NavItem = { href: string; label: string; icon: React.ReactNode };

const navItems: NavItem[] = [
  {
    href: '/admin',
    label: 'Dashboard',
    icon: <svg viewBox="0 0 24 24"><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="5" rx="2" /><rect x="13" y="10" width="8" height="11" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /></svg>
  },
  {
    href: '/admin/appointments',
    label: 'Appointments',
    icon: <svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></svg>
  },
  {
    href: '/admin/customers',
    label: 'Customers',
    icon: <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM19 8v6M22 11h-6" /></svg>
  },
  {
    href: '/admin/staff',
    label: 'Staff',
    icon: <svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM19 8v6M22 11h-6" /></svg>
  },
  {
    href: '/admin/services',
    label: 'Services & Pricing',
    icon: <svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h10" /><circle cx="18" cy="17" r="2" /></svg>
  },
  {
    href: '/admin/expenses',
    label: 'Expenses',
    icon: <svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M7 9h10M7 13h6" /></svg>
  },
  {
    href: '/admin/settings',
    label: 'Salon settings',
    icon: <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3" /><path d="M19 13.5a7 7 0 0 0 0-3l2-1.5-2-3.5-2.3.8a7 7 0 0 0-2.6-1.5L13.7 2h-4l-.4 2.8a7 7 0 0 0-2.6 1.5L4.4 5.5l-2 3.5 2 1.5a7 7 0 0 0 0 3l-2 1.5 2 3.5 2.3-.8a7 7 0 0 0 2.6 1.5l.4 2.8h4l.4-2.8a7 7 0 0 0 2.6-1.5l2.3.8 2-3.5-2-1.5Z" /></svg>
  }
];

function isActive(path: string, href: string) {
  if (href === '/admin') return path === '/admin';
  return path === href || path.startsWith(`${href}/`);
}

export function AdminSidebar({ mobileOpen, onNavigate }: { mobileOpen?: boolean; onNavigate?: () => void }) {
  const path = usePathname();
  const { logout } = useAdmin();

  return <aside className={`sa-sidebar${mobileOpen ? ' is-open' : ''}`} aria-label="Admin navigation">
    <Link className="sa-brand" href="/admin" onClick={onNavigate}>
      <div className="sa-brand-icon">m</div>
      <div>
        <b>my<span>beauty</span></b>
        <small>salon admin</small>
      </div>
    </Link>

    <div className="sa-nav-title">Main menu</div>
    <nav className="sa-nav">
      {navItems.map(item => {
        const active = isActive(path, item.href);
        return <Link
          key={item.href}
          href={item.href}
          className={active ? 'active' : ''}
          aria-current={active ? 'page' : undefined}
          onClick={onNavigate}
        >
          {item.icon}
          {item.label}
        </Link>;
      })}
    </nav>

    <div className="sa-sidebar-note">
      <b>Simple salon management</b><br />
      Manage your bookings, customers and team from one place.
    </div>

    <div className="sa-profile">
      <div className="sa-avatar">AS</div>
      <div>
        <b>{SALON_NAME}</b>
        <small>Salon owner</small>
      </div>
      <button type="button" className="sa-profile-logout" onClick={() => logout()}>Sign out</button>
    </div>
  </aside>;
}
