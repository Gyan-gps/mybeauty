'use client';

import { LogOut, Menu } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useAdmin } from './AdminDataProvider';

const titles: Record<string, { eyebrow: string; title: React.ReactNode }> = {
  '/admin/appointments': { eyebrow: 'A GOOD DAY STARTS HERE', title: <>Daily <em>appointments.</em></> },
  '/admin/customers': { eyebrow: 'YOUR CLIENTS', title: <>Customer <em>directory.</em></> },
  '/admin/services': { eyebrow: 'THE MENU', title: <>Service <em>catalog.</em></> },
  '/admin/stylists': { eyebrow: 'THE TEAM', title: <>Stylists & <em>hours.</em></> },
  '/admin/blocks': { eyebrow: 'PROTECT THE CALENDAR', title: <>Blocked <em>times.</em></> }
};

export function AdminHeader({ onMenu }: { onMenu: () => void }) {
  const path = usePathname();
  const { logout } = useAdmin();
  const meta = titles[path] || { eyebrow: 'SALON MANAGEMENT', title: <>Salon <em>dashboard.</em></> };

  return <header className="admin-topbar">
    <div className="admin-topbar-heading">
      <button type="button" className="icon-button admin-menu-toggle" aria-label="Open navigation" onClick={onMenu}>
        <Menu size={18} />
      </button>
      <div>
        {/* <div className="eyebrow hidden md:block">{meta.eyebrow}</div> */}
        <h1>{meta.title}</h1>
      </div>
    </div>
    <button className="text-link" onClick={() => logout()}>
      <LogOut size={16} /> Sign out
    </button>
  </header>;
}
