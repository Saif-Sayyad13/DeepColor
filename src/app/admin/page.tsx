'use client';

import { AdminDashboard } from '@/components/features/AdminDashboard';
import { Providers } from '@/providers';
import { AdminGate } from '@/components/features/AdminGate';

export default function AdminPage() {
  return (
    <Providers>
      <AdminGate isOpen={true} onUnlock={<AdminDashboard />} />
    </Providers>
  );
}