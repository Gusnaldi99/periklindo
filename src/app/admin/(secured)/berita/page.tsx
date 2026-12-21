import Link from 'next/link';
import NewsAdminTable from '@/components/admin/NewsAdminTable';
import SetupStatusPanel from '@/components/admin/SetupStatusPanel';
import { getAdminSetupStatus } from '@/lib/admin-auth';
import { formatDateId } from '@/lib/content';
import { NEWS_CATEGORIES, isNewsPublished } from '@/lib/news';
import { listAdminNewsArticles } from '@/lib/news-service';
import type { NewsCategory } from '@/types';

export const instant = false;

export const metadata = {
  title: 'Kelola Berita',
};

type BeritaAdminPageProps = {
  searchParams: Promise<{ status?: string; category?: string }>;
};

export default async function AdminBeritaPage({
  searchParams,
}: BeritaAdminPageProps) {
  const params = await searchParams;
  const statusFilter =
    params.status === 'draft' || params.status === 'published'
      ? params.status
      : 'all';
  const categoryFilter =
    params.category && NEWS_CATEGORIES.includes(params.category as NewsCategory)
      ? (params.category as NewsCategory)
      : 'all';

  const setup = getAdminSetupStatus();
  const list = await listAdminNewsArticles();

  const filtered = list.articles.filter((article) => {
    const published = isNewsPublished(article);
    if (statusFilter === 'published' && !published) return false;
    if (statusFilter === 'draft' && published) return false;
    if (categoryFilter !== 'all' && article.category !== categoryFilter) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-navy">
            Kelola berita
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Draft, terbit, dan featured untuk konten publik `/berita`.
          </p>
        </div>
        <Link
          href="/admin/berita/baru"
          className="inline-flex min-h-[44px] items-center justify-center rounded-md bg-electric px-4 text-sm font-bold text-white hover:bg-electric-hover"
        >
          Tambah artikel
        </Link>
      </div>

      {!setup.ready || list.source === 'unavailable' ? (
        <SetupStatusPanel status={setup} />
      ) : null}

      {list.message ? (
        <p className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
          {list.message}
        </p>
      ) : null}

      <form className="flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <div>
          <label
            htmlFor="filter-status"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Status
          </label>
          <select
            id="filter-status"
            name="status"
            defaultValue={statusFilter}
            className="min-h-[44px] rounded-md border border-slate-300 bg-white px-3 text-sm"
          >
            <option value="all">Semua</option>
            <option value="published">Terbit</option>
            <option value="draft">Draft</option>
          </select>
        </div>
        <div>
          <label
            htmlFor="filter-category"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500"
          >
            Kategori
          </label>
          <select
            id="filter-category"
            name="category"
            defaultValue={categoryFilter}
            className="min-h-[44px] min-w-[12rem] rounded-md border border-slate-300 bg-white px-3 text-sm"
          >
            <option value="all">Semua kategori</option>
            {NEWS_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex min-h-[44px] items-center rounded-md border border-slate-300 px-4 text-sm font-semibold text-navy hover:border-electric hover:text-electric"
        >
          Terapkan filter
        </button>
        <p className="w-full text-xs text-slate-500 sm:ml-auto sm:w-auto">
          {filtered.length} artikel
          {list.articles[0]
            ? ` · terbaru ${formatDateId(list.articles[0].publishedAt, 'short')}`
            : null}
        </p>
      </form>

      <NewsAdminTable articles={filtered} />
    </div>
  );
}
