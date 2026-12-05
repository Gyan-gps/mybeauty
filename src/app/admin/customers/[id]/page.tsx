'use client';

import { use } from 'react';
import { CustomerDetailPanel } from '@/components/admin/modules/CustomerDetailPanel';

export default function CustomerDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <CustomerDetailPanel userId={id} />;
}
