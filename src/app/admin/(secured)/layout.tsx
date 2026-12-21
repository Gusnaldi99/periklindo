import { Suspense } from 'react';
import { headers } from 'next/headers';
import AdminPageLoader from '@/components/admin/AdminPageLoader';
import AdminShell from '@/components/admin/AdminShell';
import { requireAdminSession } from '@/lib/admin-auth';

export const instant = false;

function AdminAuthFallback() {
  return <AdminPageLoader />;
}

async function AdminSecuredGate({ children }: { children: React.ReactNode }) {
  const session = await requireAdminSession();
  const pathname = (await headers()).get('x-pathname') ?? '';
  return (
    <AdminShell email={session.email} pathname={pathname}>
      {children}
    </AdminShell>
  );
}

export default function AdminSecuredLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<AdminAuthFallback />}>
      <AdminSecuredGate>{children}</AdminSecuredGate>
    </Suspense>
  );
}
