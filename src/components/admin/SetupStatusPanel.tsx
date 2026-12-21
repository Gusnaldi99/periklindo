import type { AdminSetupStatus } from '@/lib/admin-session-crypto';

type SetupStatusPanelProps = {
  status: AdminSetupStatus;
  compact?: boolean;
};

export default function SetupStatusPanel({
  status,
  compact = false,
}: SetupStatusPanelProps) {
  if (status.ready) {
    return (
      <div
        className={`rounded-lg border border-teal/30 bg-teal/10 text-slate-800 ${
          compact ? 'px-3 py-2 text-sm' : 'px-4 py-3 text-sm'
        }`}
      >
        Backend Firebase dan sesi admin siap dikonfigurasi. Pastikan akun
        Authentication email/password sudah dibuat di C03.
      </div>
    );
  }

  return (
    <div
      className={`rounded-lg border border-amber-300/80 bg-amber-50 text-slate-800 ${
        compact ? 'px-3 py-2' : 'px-4 py-3'
      }`}
      role="status"
    >
      <p className="font-heading text-sm font-bold text-navy">
        Setup admin belum lengkap
      </p>
      <p className="mt-1 text-sm text-slate-600">
        Halaman publik tetap memakai data mock. Login dan mutasi berita aktif
        setelah C03 menyambungkan Firebase +{' '}
        <code className="rounded bg-white px-1 text-xs">SESSION_SECRET</code>.
      </p>
      {status.missing.length > 0 ? (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
          {status.missing.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
