import type { Metadata } from 'next';

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: 'Admin',
    template: '%s | Admin PERIKLINDO',
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
