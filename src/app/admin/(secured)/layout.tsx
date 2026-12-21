import { Suspense } from 'react';
import AdminShell from '@/components/admin/AdminShell';
import { requireAdminSession } from '@/lib/admin-auth';

export const instant = false;

function AdminAuthFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <p className="text-sm text-slate-600">Memuat sesi admin…</p>
    </div>
  );
}

async function AdminSecuredGate({ children }: { children: React.ReactNode }) {
  const session = await requireAdminSession();
  return <AdminShell email={session.email}>{children}</AdminShell>;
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
