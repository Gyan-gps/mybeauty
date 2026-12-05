'use client';

import { usePathname } from 'next/navigation';
import { SALON_NAME } from '@/lib/config';

const titles: Record<string, string> = {
  '/admin': 'Dashboard',
  '/admin/appointments': 'Appointments',
  '/admin/customers': 'Customers',
  '/admin/staff': 'Staff',
  '/admin/stylists': 'Staff',
  '/admin/services': 'Services & Pricing',
  '/admin/expenses': 'Expenses',
  '/admin/settings': 'Salon settings',
  '/admin/blocks': 'Blocked times'
};

export function AdminHeader({ onMenu }: { onMenu: () => void }) {
  const path = usePathname();
  const crumb = titles[path]
    || (path.startsWith('/admin/customers/') ? 'Customer profile'
      : path.startsWith('/admin/staff/') || path.startsWith('/admin/stylists/') ? 'Staff profile'
        : 'Salon admin');

  return <header className="sa-topbar">
    <div className="sa-topbar-left">
      <button type="button" className="sa-menu-btn" aria-label="Open navigation" onClick={onMenu}>☰</button>
      <div className="sa-breadcrumb">MyBeauty / <b>{crumb}</b></div>
    </div>
    <div className="sa-top-right">
      <span className="sa-salon-label">{SALON_NAME} Salon</span>
    </div>
  </header>;
}
