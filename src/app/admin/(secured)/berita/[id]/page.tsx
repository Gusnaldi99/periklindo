import Link from 'next/link';
import { notFound } from 'next/navigation';
import NewsForm from '@/components/admin/NewsForm';
import SetupStatusPanel from '@/components/admin/SetupStatusPanel';
import { getAdminSetupStatus } from '@/lib/admin-auth';
import { getAdminNewsArticleById } from '@/lib/news-service';

export const instant = false;

export const metadata = {
  title: 'Edit Artikel',
};

type EditPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminBeritaEditPage({ params }: EditPageProps) {
  const { id } = await params;
  const setup = getAdminSetupStatus();
  const article = await getAdminNewsArticleById(id);

  if (!article) {
    if (!setup.firebaseConfigured) {
      return (
        <div className="space-y-4">
          <Link
            href="/admin/berita"
            className="text-sm font-semibold text-slate-500 hover:text-electric"
          >
            ← Kembali ke daftar
          </Link>
          <SetupStatusPanel status={setup} />
          <p className="text-sm text-slate-600">
            Artikel tidak dapat dimuat sebelum Firebase terhubung.
          </p>
        </div>
      );
    }
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/berita"
          className="text-sm font-semibold text-slate-500 hover:text-electric"
        >
          ← Kembali ke daftar
        </Link>
        <h1 className="mt-2 font-heading text-2xl font-extrabold text-navy">
          Edit artikel
        </h1>
        <p className="mt-1 text-sm text-slate-600">{article.title}</p>
      </div>

      {!setup.ready ? <SetupStatusPanel status={setup} /> : null}

      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <NewsForm mode="edit" initial={article} />
      </div>
    </div>
  );
}
