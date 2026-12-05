'use client';

import { use } from 'react';
import { StaffDetailPanel } from '@/components/admin/modules/StaffDetailPanel';

export default function StaffDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return <StaffDetailPanel staffId={id} />;
}
