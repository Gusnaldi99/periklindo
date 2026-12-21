'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const adminNavLinks = [
  { href: '/admin/berita', label: 'Berita' },
  { href: '/admin/anggota', label: 'Anggota' },
] as const;

function isAdminSectionActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminNav({ initialPath }: { initialPath: string }) {
  const pathname = usePathname() || initialPath;

  return (
    <>
      {adminNavLinks.map((link) => {
        const isActive = isAdminSectionActive(pathname, link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'inline-flex min-h-[44px] items-center rounded-md px-3 text-sm font-semibold',
              isActive
                ? 'bg-white text-navy'
                : 'text-white/90 hover:bg-white/10'
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </>
  );
}
