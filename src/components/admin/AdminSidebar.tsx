'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import {
  CalendarDays,
  ChevronDown,
  Clock3,
  Scissors,
  Users,
  Ban
} from 'lucide-react';
import { SALON_NAME } from '@/lib/config';

type NavItem = { href: string; label: string; icon: React.ReactNode };
type NavGroup = { id: string; label: string; items: NavItem[] };

const groups: NavGroup[] = [
  {
    id: 'operations',
    label: 'Operations',
    items: [
      { href: '/admin/appointments', label: 'Appointments', icon: <CalendarDays size={16} /> },
      { href: '/admin/blocks', label: 'Blocked times', icon: <Ban size={16} /> }
    ]
  },
  {
    id: 'people',
    label: 'People',
    items: [
      { href: '/admin/customers', label: 'Customers', icon: <Users size={16} /> },
      { href: '/admin/stylists', label: 'Stylists & hours', icon: <Clock3 size={16} /> }
    ]
  },
  {
    id: 'catalog',
    label: 'Catalog',
    items: [
      { href: '/admin/services', label: 'Services', icon: <Scissors size={16} /> }
    ]
  }
];

export function AdminSidebar({ mobileOpen, onNavigate }: { mobileOpen?: boolean; onNavigate?: () => void }) {
  const path = usePathname();
  const [open, setOpen] = useState<Record<string, boolean>>({
    operations: true,
    people: true,
    catalog: true
  });

  return <aside className={`admin-sidebar${mobileOpen ? ' is-open' : ''}`} aria-label="Admin navigation">
    <Link className="admin-brand" href="/admin/appointments" onClick={onNavigate}>
      <span className="brand-mark"><Scissors size={18} /></span>
      <span>
        <strong>{SALON_NAME}</strong>
        <small>Salon admin</small>
      </span>
    </Link>

    <nav className="admin-nav">
      {groups.map(group => {
        const expanded = open[group.id] !== false;
        return <div className="admin-nav-group" key={group.id}>
          <button
            type="button"
            className="admin-nav-group-toggle"
            aria-expanded={expanded}
            onClick={() => setOpen(s => ({ ...s, [group.id]: !expanded }))}
          >
            {group.label}
            <ChevronDown size={14} className={expanded ? 'is-open' : ''} />
          </button>
          {expanded && <ul>
            {group.items.map(item => {
              const active = path === item.href || path.startsWith(`${item.href}/`);
              return <li key={item.href}>
                <Link
                  href={item.href}
                  className={active ? 'active' : ''}
                  aria-current={active ? 'page' : undefined}
                  onClick={onNavigate}
                >
                  {item.icon}
                  {item.label}
                </Link>
              </li>;
            })}
          </ul>}
        </div>;
      })}
    </nav>
  </aside>;
}
